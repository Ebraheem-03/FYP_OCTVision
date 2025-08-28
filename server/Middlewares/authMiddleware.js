const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).send({ message: "Access Denied: No token provided." });

    const decoded = jwt.verify(token, process.env.JWTPRIVATEKEY);
    req.user = decoded; 
    next(); 
  } catch (error) {
    res.status(400).send({ message: "Invalid token." });
  }
};

module.exports = authMiddleware;
