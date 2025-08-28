const jwt = require("jsonwebtoken");
const Patient = require("../models/patient");
const User = require("../models/user");

const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    
    if (!token) {
      return res.status(401).send({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWTPRIVATEKEY);
    
    if (decoded.type === "Patient") {
      const patient = await Patient.findById(decoded._id);
      if (!patient) {
        return res.status(401).send({ message: "Patient not found" });
      }
      req.user = {
        _id: patient._id,
        type: "Patient",
        Contact: patient.Contact
      };
      req.token = token;
      return next();
    }
    
    const user = await User.findById(decoded._id);
    if (!user) {
      return res.status(401).send({ message: "User not found" });
    }
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(401).send({ message: "Please authenticate", error: error.message });
  }
};

module.exports = auth;