const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  contact: {
    type: String,
    required: true,
    index: true // fast lookup
  },
  accessCode: {
    type: String,
    required: true,
    index: true,
    unique: true
  },
  doctorName: {
    type: String,
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  soapNote: {
    subjective: String,
    objective: String,
    assessment: String,
    plan: String,
    diseaseCategory: String,
    date: Date
  }
});

module.exports = mongoose.model("Report", reportSchema);