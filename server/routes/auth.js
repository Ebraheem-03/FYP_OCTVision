const router = require("express").Router();
const { User } = require("../models/user");
const Patient = require("../models/patient");
const joi = require('joi');
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require('google-auth-library');
const mongoose = require('mongoose');
 const Report = require('../models/report'); // newly added

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post("/patient-report", async (req, res) => {
  try {
    const { Contact, accessKey } = req.body;
    if (!Contact || !accessKey) {
      return res.status(400).json({ 
        message: "Contact number and Access Key are required" 
      });
    }

    // Find all reports for this contact number
    const reports = await Report.find({ contact: Contact.trim() });

    // Check if any report has a matching access key
    let validReport = null;
    for (const report of reports) {
      const isMatch = await bcrypt.compare(accessKey.trim(), report.accessCode);
      if (isMatch) {
        validReport = report;
        break;
      }
    }

    if (!validReport) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      {
        _id: validReport._id,
        name: validReport.patientName,
        role: "Patient",
        contact: validReport.contact,
        doctorName: validReport.doctorName,
        accessKey: validReport.accessCode
      },
      process.env.JWTPRIVATEKEY,
      { expiresIn: "7d" }
    );

    console.log(validReport.accessCode)
    res.status(200).json({
      token,
      patient: {
        id: validReport._id,
        name: validReport.patientName,
        Contact: validReport.contact
      },
      doctorName: validReport.doctorName,
      accessKey: validReport.accessCode
    });
  } catch (error) {
    console.error("Patient login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const storedOtp = otpStore[email];
    
    if (!storedOtp || storedOtp.otp !== otp || Date.now() > storedOtp.expiresAt) {
      return res.status(400).send({ valid: false, message: "Invalid or expired OTP" });
    }
    
    res.status(200).send({ valid: true, message: "OTP verified successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

router.post("/google", async (req, res) => {
  try {
    const { token, name, email } = req.body;
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    let user = await User.findOne({ email: payload.email });
    if (!user) {
        user = new User({
        name: payload.name,
        email: payload.email,
        type: "Doctor", 
        approved: "Approved", 
      });
      await user.save();
    }
    const authToken = user.generateAuthToken();
    res.status(200).send({
      message: "Logged in successfully",
      token: authToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        type: user.type,
        approved: user.approved,
      },
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

let otpStore = {}; 

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).send({ message: "User not found" });
    const otp = crypto.randomInt(100000, 999999).toString();
    otpStore[email] = { otp, expiresAt: Date.now() + 10 * 60 * 1000 }; 
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASSWORD, 
      },
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset OTP - OCTVision",
      text: `Your OTP for password reset is ${otp}. It will expire in 10 minutes.`,
    };
    await transporter.sendMail(mailOptions);
    res.status(200).send({ message: "OTP sent to your email." });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const storedOtp = otpStore[email];
    if (!storedOtp || storedOtp.otp !== otp || Date.now() > storedOtp.expiresAt) {
      return res.status(400).send({ message: "Invalid or expired OTP" });
    }
    const user = await User.findOne({ email });
    if (!user) return res.status(404).send({ message: "User not found" });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    user.password = hashedPassword;
    await user.save();
    delete otpStore[email];
    res.status(200).send({ message: "Password reset successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

router.post("/patient", async (req, res) => {
  try {
    const { Contact, accessKey } = req.body;
    if (!Contact || !accessKey) {
      return res.status(400).json({ 
        message: "Contact number and Access Key are required" 
      });
    }
    const patient = await Patient.findOne({
      Contact: Contact.trim(),
      _id: accessKey.trim()
    });
    if (!patient) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }
    const token = jwt.sign(
      {
        _id: patient._id,
        name: patient.PatientName,
        role: "Patient",
        contact: patient.Contact
      },
      process.env.JWTPRIVATEKEY,
      { expiresIn: "7d" }
    );
    res.status(200).json({
      token,
      patient: {
        id: patient._id,
        name: patient.PatientName,
        Contact: patient.Contact
      }
    });
  } catch (error) {
    console.error("Patient login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { error } = validate(req.body);
    if (error) return res.status(400).send({ message: error.details[0].message });
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(401).send({ message: "Invalid Email or Password!" });
    const validPassword = await bcrypt.compare(req.body.password, user.password);
    if (!validPassword) return res.status(401).send({ message: "Invalid Email or Password!" });
    if (user.approved === "Pending") {
      return res.status(403).send({ message: "Your approval is still pending. Please wait for admin approval." });
    } else if (user.approved === "Rejected") {
      return res.status(403).send({ message: "Your account has been rejected by the admin." });
    }

    const token = user.generateAuthToken();
    console.log(token);
    res.status(200).send({ data: token, message: "Logged In Successfully" });

  } catch (error) {
    console.error("Error in Login:", error);
    res.status(500).send({ message: "Internal Server Error!" });
  }
});

const validate = (data)=>{
    const schema = joi.object({
        email: joi.string().required().label("Email"),
        password: joi.string().required().label("Password"),
    });
    return schema.validate(data); 
};

module.exports = router;