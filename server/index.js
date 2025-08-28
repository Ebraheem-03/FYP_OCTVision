require('dotenv').config();
const path = require("path");
const express = require('express');
const app = express();
const cors = require('cors');
const connection = require('./db');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const marketplaceRoutes = require('./routes/marketplaces');
const predictRoute = require('./routes/predict');

// Add this near your other route imports
const reportsRouter = require('./routes/reports');

// Add this near your other app.use() routes


connection();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors());
app.use('/public', express.static(path.join(__dirname, 'public')));

app.use("/api", predictRoute);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/admin", adminRoutes);
app.use("/api/users",userRoutes);
app.use("/api/auth",authRoutes);
app.use("/api/patients",patientRoutes);
app.use("/api/marketplace",marketplaceRoutes);
app.use('/api/reports', reportsRouter);

const port = process.env.PORT || 8080;
app.listen(port,()=>console.log(`Listening on PORT ${port}`));