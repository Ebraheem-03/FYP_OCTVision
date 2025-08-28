const router = require("express").Router();
const { User, validate } = require("../models/user");
const bcrypt = require("bcrypt");
const authMiddleware = require("../Middlewares/authMiddleware");
const multer = require("multer");
const path = require("path");
const nodemailer = require("nodemailer");

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, path.basename(file.originalname, ext) + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage, 
  limits: { fileSize: 5 * 1024 * 1024 }, 
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PNG, JPEG, and PDF files are allowed!"), false);
    }
  },
});

// Send notification to admin
const sendAdminNotification = async (userData) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: 'New Doctor Registration - Approval Required',
      html: `
        <h2>New Doctor Registration</h2>
        <p>A new doctor has registered and is awaiting approval:</p>
        <ul>
          <li><strong>Name:</strong> ${userData.name}</li>
          <li><strong>Email:</strong> ${userData.email}</li>
        </ul>
        <p>Please log in to the admin dashboard to review and approve this registration.</p>
        <a href="${process.env.ADMIN_DASHBOARD_URL}">Go to Admin Dashboard</a>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log('Admin notification email sent');
  } catch (error) {
    console.error('Error sending admin notification email:', error);
  }
};

router.get("/me", authMiddleware, async (req, res) => {
  try {
    res.status(200).send({
      message: "Current user fetched successfully",
      user: req.user,
    });
  } catch (error) {
    res.status(500).send({
      message: "Error fetching current user",
      error,
    });
  }
});

router.post("/", upload.single("degree"), async (req, res) => {
  try {
    const { error } = validate(req.body);
    if (error) {
      return res.status(400).send({ message: error.details[0].message });
    }

    if (req.body.password !== req.body.confirmPassword) {
      return res.status(400).send({ message: "Passwords do not match" });
    }

    // Check for existing email
    const existingEmail = await User.findOne({ email: req.body.email });
    if (existingEmail) {
      return res.status(409).send({ message: "User with this email already exists!" });
    }

    // Check for existing CNIC
    const existingCnic = await User.findOne({ cnic: req.body.cnic });
    if (existingCnic) {
      return res.status(409).send({ message: "User with this CNIC already exists!" });
    }

    // Check for existing medical certificate number
    const existingMedicalCert = await User.findOne({ 
      medicalCertificateNumber: req.body.medicalCertificateNumber 
    });
    if (existingMedicalCert) {
      return res.status(409).send({ 
        message: "User with this medical certificate number already exists!" 
      });
    }

    const salt = await bcrypt.genSalt(Number(process.env.SALT) || 10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    const newUser = new User({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
      cnic: req.body.cnic,
      medicalCertificateType: req.body.medicalCertificateType,
      medicalCertificateNumber: req.body.medicalCertificateNumber,
      degree: req.file.path,
      role: "doctor",
      approved: "Pending",
    });

    await newUser.save();

    // Send notification to admin
    await sendAdminNotification({
      name: req.body.name,
      email: req.body.email,
      cnic: req.body.cnic,
      medicalCertificateType: req.body.medicalCertificateType,
      medicalCertificateNumber: req.body.medicalCertificateNumber,
    });

    res.status(201).send({ 
      message: "User registered successfully! Awaiting approval." 
    });

  } catch (error) {
    console.error("User Registration Error:", error);
    
    if (error.message.includes("medical certificate")) {
      return res.status(400).send({ 
        message: "Invalid medical certificate number format" 
      });
    }
    
    if (error.message.includes("file")) {
      return res.status(400).send({ 
        message: "Invalid file type. Only PNG, JPEG, and PDF are allowed!" 
      });
    }
    
    res.status(500).send({ message: "Internal Server Error" });
  }
});

// New route to handle admin notifications
router.post("/send-admin-notification", async (req, res) => {
  try {
    await sendAdminNotification(req.body);
    res.status(200).send({ message: "Admin notification sent successfully" });
  } catch (error) {
    console.error("Error sending admin notification:", error);
    res.status(500).send({ message: "Failed to send admin notification" });
  }
});

module.exports = router;




// const router = require("express").Router();
// const { User, validate } = require("../models/user");
// const bcrypt = require("bcrypt");
// const authMiddleware = require("../Middlewares/authMiddleware");
// const multer = require("multer");
// const path = require("path");

// const storage = multer.diskStorage({
//   destination: "uploads/",
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//     const ext = path.extname(file.originalname);
//     cb(null, path.basename(file.originalname, ext) + '-' + uniqueSuffix + ext);
//   }
// });

// const upload = multer({
//   storage: storage, 
//   limits: { fileSize: 5 * 1024 * 1024 }, 
//   fileFilter: (req, file, cb) => {
//     const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];
//     if (allowedTypes.includes(file.mimetype)) {
//       cb(null, true);
//     } else {
//       cb(new Error("Only PNG, JPEG, and PDF files are allowed!"), false);
//     }
//   },
// });

// router.get("/me", authMiddleware, async (req, res) => {
//     try {
//         res.status(200).send({
//             message: "Current user fetched successfully",
//             user: req.user,
//         });
//     } catch (error) {
//         res.status(500).send({
//             message: "Error fetching current user",
//             error,
//         });
//     }
// });

// router.post("/", upload.single("degree"), async (req, res) => {
//   try {
//       const { error } = validate(req.body);
//       if (error) return res.status(400).send({ message: error.details[0].message });
//       if (req.body.password !== req.body.confirmPassword) {
//         return res.status(400).send({ message: "Passwords do not match" });
//       }

//       const existingUser = await User.findOne({ email: req.body.email });
//       if (existingUser) return res.status(409).send({ message: "User already exists!" });

//       const salt = await bcrypt.genSalt(Number(process.env.SALT) || 10);
//       const hashedPassword = await bcrypt.hash(req.body.password, salt);

//       const newUser = new User({
//           name: req.body.name,
//           email: req.body.email,
//           password: hashedPassword, 
//           cnic: req.body.cnic,
//           medicalCertificateNumber: req.body.medicalCertificateNumber,
//           degree: req.file.path,
//           type: "Doctor",
//           approved: "Pending",
//       });

//       await newUser.save();
//       res.status(201).send({ message: "User registered successfully! Awaiting approval." });

//   } catch (error) {
//       console.error("User Registration Error:", error);
//       res.status(500).send({ message: "Internal Server Error" });
//   }
// });

// module.exports = router;