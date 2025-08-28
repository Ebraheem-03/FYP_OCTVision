const router = require("express").Router();
const { User } = require("../models/user");
const  Patient  = require("../models/patient");
const authMiddleware = require("../Middlewares/authMiddleware"); 
const jwt = require("jsonwebtoken");
const Admin = require("../models/admin");
const nodemailer = require("nodemailer");


router.post("/send-status-email", async (req, res) => {
  try {
    const { email, status, name } = req.body;
    
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Your Account Status Update - ${status}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #009cad;">Account Status Update</h2>
          <p>Dear Dr. ${name},</p>
          <p>Your account status has been updated to: <strong>${status}</strong></p>
          
          ${status === 'Approved' ? `
            <p>Congratulations! Your account has been approved. You can now login and access all features.</p>
            <a href="http://localhost:3000/login" style="
              display: inline-block;
              padding: 10px 20px;
              background-color: #009cad;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              margin: 15px 0;
            ">Login to Your Account</a>
          ` : ''}
          
          ${status === 'Rejected' ? `
            <p>We regret to inform you that your account application has been rejected.</p>
            <p>If you believe this is an error, please contact our support team.</p>
          ` : ''}
          
          <p>Best regards,<br/>The Admin Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    res.status(200).send({ message: "Status email sent successfully" });
  } catch (error) {
    console.error("Error sending status email:", error);
    res.status(500).send({ message: "Error sending status email" });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    const newAdmin = new Admin({ email, password });
    await newAdmin.save();
    res.status(201).json({ message: "Admin created successfully" });
  } catch (err) {
    console.error("Admin register error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWTPRIVATEKEY, {
      expiresIn: "1d",
    });
    res.json({ token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", async (req, res) => {
    try {
        const users = await User.find({}, "-password"); 
        res.status(200).send(users);
    } catch (error) {
        res.status(500).send({ message: "Error fetching users", error });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const deletePatientsResult = await Patient.deleteMany({ 
        UserID: req.params.id 
      });
      console.log(`Deleted ${deletePatientsResult.deletedCount} patients associated with user ${req.params.id}`);
      await User.findByIdAndDelete(req.params.id);
    res.json({ 
        message: 'User and associated patients deleted successfully',
        patientsDeleted: deletePatientsResult.deletedCount,
      });
    } catch (error) {
      console.error('Error deleting user and patients:', error);
      res.status(500).json({ message: 'Server error' });
    }
});

router.put("/:id", async (req, res) => {
    try {
        const { approved } = req.body;
        if (!["Approved", "Rejected", "Pending"].includes(approved)) {
            return res.status(400).send({ message: "Invalid approval status" });
        }
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { approved },
            { new: true }
        );
        if (!user) return res.status(404).send({ message: "User not found" });
        res.status(200).send({ message: `User status updated to ${approved}`, user });
    } catch (error) {
        console.error("Error updating user status:", error);
        res.status(500).send({ message: "Internal Server Error" });
    }
});

module.exports = router;