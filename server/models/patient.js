const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const patientSchema = new mongoose.Schema({
  PatientID: { type: Number, required: true },
  PatientName: { type: String, required: true },
  Age: { type: Number, required: true },
  Gender: { type: String, required: true },
  Contact: { 
    type: String, 
    required: true,
    validate: {
      validator: function(v) {
        return /^\+923[\-\s]?\d{3}[\-\s]?\d{6}$/.test(v);
      },
      message: props => `${props.value} is not a valid contact number!`
    }
  },
  UserID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  UserName: { type: String },
  Scans: [
    {
      ScanID: { type: Number, default: 0 },
      Date: { type: Date, default: Date.now },
      Disease: { type: String, default: null },
      heatmap_ref: { type: String }, // Reference to file in GridFS/S3
      heatmap_animation_ref: { type: String }, // Reference to file in GridFS/S3
      Report: { type: String, default: null },
      soapNote: {
        subjective: String,
        objective: String,
        assessment: String,
        plan: String,
        diseaseCategory: String,
        date: { type: Date, default: Date.now }
      }
    },
  ],
}, { timestamps: true });

// Add indexes for faster queries
patientSchema.index({ PatientID: 1 }); // Index on PatientID (ascending)
patientSchema.index({ Contact: 1 });   // Index on Contact (ascending)
patientSchema.index({ UserID: 1 });    // Index on UserID (ascending)
patientSchema.index({ PatientName: 'text' }); // Text index for PatientName search

patientSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { _id: this._id, type: "Patient" },
    process.env.JWTPRIVATEKEY,
    { expiresIn: "7d" }
  );
};

const Patient = mongoose.model("Patient", patientSchema);
module.exports = Patient;




// const mongoose = require("mongoose");
// const jwt = require("jsonwebtoken");

// const patientSchema = new mongoose.Schema({
//   PatientID: { type: Number, required: true },
//   PatientName: { type: String, required: true },
//   Age: { type: Number, required: true },
//   Gender: { type: String, required: true },
//   Contact: { 
//     type: String, 
//     required: true,
//     validate: {
//       validator: function(v) {
//         return /^\+923[\-\s]?\d{3}[\-\s]?\d{6}$/.test(v);
//       },
//       message: props => `${props.value} is not a valid contact number!`
//     }
//   },
//   UserID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//   UserName: { type: String },
//   Scans: [
//     {
//       ScanID: { type: Number, default: 0 },
//       Date: { type: Date, default: Date.now },
//       Disease: { type: String, default: null },
//       heatmap_base64: { type: String, default: null }, 
//       heatmap_animation_base64: { type: String, default: null },
//       Report: { type: String, default: null },
//       soapNote: {
//         subjective: String,
//         objective: String,
//         assessment: String,
//         plan: String,
//         diseaseCategory: String,
//         date: { type: Date, default: Date.now }
//       }
//     },
//   ],
// }, { timestamps: true });

// patientSchema.methods.generateAuthToken = function () {
//   return jwt.sign(
//     { _id: this._id, type: "Patient" },
//     process.env.JWTPRIVATEKEY,
//     { expiresIn: "7d" }
//   );
// };

// const Patient = mongoose.model("Patient", patientSchema);
// module.exports = Patient;