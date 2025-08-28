const router = require("express").Router();
 const joi = require('joi');
 const bcrypt = require("bcrypt");
 const crypto = require("crypto");
 const Patient = require("../models/patient");
 const User = require("../models/user");
 const auth = require("../Middlewares/auth");
 const Report = require('../models/report'); // newly added
const axios = require('axios'); // required for SMS API
const sendSMS = require('../Middlewares/sendSMS');
const generateHashedCode = require('../Middlewares/generateCode');
const { storeFile } = require('../Middlewares/storage');



const { OpenAI } = require('openai');
const openai = new OpenAI(process.env.OPENAI_API_KEY);

router.get("/patient/:contact", async (req, res) => {
  try {
    const reports = await Report.find({ contact: req.params.contact })
      .sort({ "soapNote.date": -1 }); // Sort by date descending
    
    res.status(200).send(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).send({ message: "Error fetching reports" });
  }
});

router.get('/current-user', auth, async (req, res) => {
  try {
    const user = await Patient.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/search', async (req, res) => {
  try {
    const { name, userId, contact } = req.query;
    let query = {};
    
    if (contact) {
      query.Contact = contact;
    }
    
    if (userId) {
      query.UserID = userId;
    }
    
    if (name) {
      query.PatientName = { $regex: name, $options: 'i' };
    }
    
    const patients = await Patient.find(query);
    res.status(200).send(patients);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).send('Server error');
  }
});

router.post('/transcribe', async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const audioFile = req.files.file;
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(audioFile.tempFilePath),
      model: "whisper-1"
    });

    fs.unlinkSync(audioFile.tempFilePath);

    res.json({ text: transcription.text });
  } catch (error) {
    console.error('Transcription error:', error);
    res.status(500).json({ error: 'Transcription failed' });
  }
});

// function generate14DigitCode() {
//   return crypto.randomBytes(10).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 14);
// }

router.post("/:id/:name/soap", async (req, res) => {
  try {
    const patient = await Patient.findOne({ PatientID: req.params.id });
    if (!patient) return res.status(404).send({ message: "Patient not found" });

    const lastScan = patient.Scans[patient.Scans.length - 1];
    if (!lastScan) return res.status(400).send({ message: "No scan found" });

    const soapNote = {
      subjective: req.body.subjective,
      objective: req.body.objective,
      assessment: req.body.assessment,
      plan: req.body.plan,
      diseaseCategory: req.body.diseaseCategory,
      date: new Date()
    };

    lastScan.soapNote = soapNote;
  
    await patient.save();

    const { plainCode, hashedCode } = await generateHashedCode();
    console.log(plainCode);
    await Report.create({
      contact: patient.Contact,
      accessCode: hashedCode, // Store hashed code
      doctorName: req.params.name,
      patientName: patient.PatientName,
      soapNote
    });

    await sendSMS(patient.Contact, plainCode);

    res.status(201).send({ message: "SOAP note saved, code sent to patient." });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error processing SOAP note", error });
  }
});

// router.post('/:id/:name/soap', async (req, res) => {
//   try {
//     const patient = await Patient.findOne({ PatientID: req.params.id });
//     if (!patient) return res.status(404).send({ message: "Patient not found" });

//     const lastScan = patient.Scans[patient.Scans.length - 1];
//     if (!lastScan) return res.status(400).send({ message: "No scan found" });

//     const soapNote = {
//       subjective: req.body.subjective,
//       objective: req.body.objective,
//       assessment: req.body.assessment,
//       plan: req.body.plan,
//       diseaseCategory: req.body.diseaseCategory,
//       date: new Date()
//     };

//     lastScan.soapNote = soapNote;
//     await patient.save();

//     const { plainCode, hashedCode } = await generateHashedCode();

//     await Report.create({
//       contact: patient.Contact,
//       accessCode: hashedCode,
//       doctorName: req.params.name,
//       patientName: patient.PatientName,
//       soapNote
//     });

//     await sendSMS(patient.Contact, plainCode); // send unencrypted code to patient

//     res.status(201).send({ message: "SOAP note saved, code sent to patient." });
//   } catch (error) {
//     console.error(error);
//     res.status(500).send({ message: "Error processing SOAP note", error });
//   }
// });

// router.post('/:id/:name/soap', async (req, res) => {
//   try {
//     console.log(`Next: ${req.body.drname}`);
//     const patient = await Patient.findOne({ PatientID: req.params.id });
//     if (!patient) return res.status(404).send({ message: "Patient not found" });

//     const lastScan = patient.Scans[patient.Scans.length - 1];
//     if (!lastScan) return res.status(400).send({ message: "No scan found" });

//     const soapNote = {
//       subjective: req.body.subjective,
//       objective: req.body.objective,
//       assessment: req.body.assessment,
//       plan: req.body.plan,
//       diseaseCategory: req.body.diseaseCategory,
//       date: new Date()
//     };

//     // Assign SOAP note to the scan
//     lastScan.soapNote = soapNote;
//     await patient.save();

//     // Generate unique access code
//     const accessCode = generate14DigitCode();

//     // Save in reports collection
//     await Report.create({
//       contact: patient.Contact,
//       accessCode,
//       doctorName: req.params.name,    // from frontend/form
//       patientName: patient.PatientName,   // from patient record
//       soapNote
//     });

//     // Send SMS to patient (Step 3)
//     await sendSMS(patient.Contact, accessCode);

//     res.status(201).send({ message: "SOAP note saved and access code sent via SMS." });
//   } catch (error) {
//     console.error(error);
//     res.status(500).send({ message: "Error saving SOAP note", error });
//   }
// });


// router.post('/:id/soap', async (req, res) => {
//   try {
//     const patient = await Patient.findOne({ PatientID: req.params.id });
//     if (!patient) return res.status(404).send({ message: "Patient not found" });

//     const lastScan = patient.Scans[patient.Scans.length - 1];
//     if (!lastScan) return res.status(400).send({ message: "No scan found" });

//     lastScan.soapNote = {
//       subjective: req.body.subjective,
//       objective: req.body.objective,
//       assessment: req.body.assessment,
//       plan: req.body.plan,
//       diseaseCategory: req.body.diseaseCategory,
//       date: new Date()
//     };

//     await patient.save();
//     res.status(201).send(patient);
//   } catch (error) {
//     res.status(500).send({ message: "Error saving SOAP note", error });
//   }
// });

router.get("/patients", async (req, res) => {
   const { search, userID } = req.query;
   try {
     const query = {
       UserID: userID, 
     }; 
     if (search) {
       query.PatientName = { $regex: search, $options: "i" }; 
     }
     const patients = await PatientModel.find(query);
     res.status(200).json(patients);
   } catch (error) {
     res.status(500).send("Error fetching patients");
   }
 });
 
 router.get('/viewpatient/:id', async (req, res) => {
  const id = req.params.id;
  const patient = await Patient.findById(id);
  res.json(patient);
});

router.get("/viewpatients/:id", async (req, res) => {
  try {
    const patientId = isNaN(req.params.id) ? req.params.id : Number(req.params.id);
    const patient = await Patient.findOne({ PatientID: patientId })
      .select('-Scans.heatmap_ref -Scans.heatmap_animation_ref'); // Exclude large fields
    
    if (!patient) return res.status(404).send({ message: "Patient not found" });
    res.status(200).send(patient);
  } catch (error) {
    res.status(500).send({ message: "Error fetching patient details", error });
  }
});

router.get("/viewpatientinfo/:id", async (req, res) => {
  try {
    const patientId = isNaN(req.params.id) ? req.params.id : Number(req.params.id);
    const patient = await Patient.findOne({ PatientID: patientId });
    
    if (!patient) return res.status(404).send({ message: "Patient not found" });
    res.status(200).send(patient);
  } catch (error) {
    res.status(500).send({ message: "Error fetching patient details", error });
  }
});

router.get("/scan/image/:filename", async (req, res) => {
  try {
    const { getFileStream } = require('../Middlewares/storage');
    const readStream = getFileStream(req.params.filename);
    readStream.pipe(res);
  } catch (error) {
    res.status(500).send({ message: "Error fetching image", error });
  }
});

//  router.get("/viewpatients/:id", async (req, res) => {
//    try {
//      const patientId = isNaN(req.params.id) ? req.params.id : Number(req.params.id);
//      const patient = await Patient.findOne({ PatientID: patientId });
//      if (!patient) return res.status(404).send({ message: "Patient not found" });
//      res.status(200).send(patient);
//    } catch (error) {
//      res.status(500).send({ message: "Error fetching patient details", error });
//    }
//  });
 
 router.get("/viewpatients", async (req, res) => {
  try {
    const { userID, page = 1, limit = 10, search = "", sortField = "PatientName", sortOrder = "asc", filter = "all" } = req.query;

    if (!userID) return res.status(400).send({ message: "User ID is required" });

    const query = { UserID: userID };

    if (search) {
      query.$or = [
        { PatientName: { $regex: search, $options: "i" } },
        { Contact: { $regex: search, $options: "i" } }
      ];
    }

    if (filter === "withScans") {
      query.Scans = { $exists: true, $not: { $size: 0 } };
    } else if (filter === "withoutScans") {
      query.$or = [{ Scans: { $exists: false } }, { Scans: { $size: 0 } }];
    }

    const sortOptions = {};
    if (sortField === "LastScan") {
      sortOptions["Scans.Date"] = sortOrder === "asc" ? 1 : -1;
    } else {
      sortOptions[sortField] = sortOrder === "asc" ? 1 : -1;
    }

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .sort(sortOptions)
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.status(200).send({ patients, total });
  } catch (error) {
    console.error("Error fetching patients with filters:", error);
    res.status(500).send({ message: "Error fetching patients", error });
  }
});

 
 router.post("/", async (req, res) => {
     try {
       const lastPatient = await Patient.findOne().sort({ PatientID: -1 });
       const newPatientID = lastPatient ? lastPatient.PatientID + 1 : 1;
       const newPatient = new Patient({
         PatientID: newPatientID,
         PatientName: req.body.PatientName,
         Age: req.body.Age,
         Gender: req.body.Gender,
         Contact: req.body.Contact,
         UserID: req.body.UserID,
         UserName: req.body.UserName
       });
       await newPatient.save();
       res.status(201).send(newPatient);
     } catch (error) {
       res.status(500).send({ message: "Error adding patient", error });
     }
   });
 
   router.post("/:id/getpatient", async (req, res) => {
     try {
       const patient = await Patient.findOne({ PatientID: req.params.id });
       if (!patient) return res.status(404).send({ message: "Patient not found" });
       res.status(201).send(patient);
     } catch (error) {
       res.status(500).send({ message: "Error", error });
     }
   });
 
    // routes/patients.js

router.post("/:id/scans", async (req, res) => {
  try {
    const patient = await Patient.findOne({ PatientID: req.params.id });
    if (!patient) return res.status(404).send({ message: "Patient not found" });

    // Convert base64 to buffer
    const heatmapBuffer = Buffer.from(req.body.heatmap_base64, 'base64');
    const animationBuffer = Buffer.from(req.body.heatmap_animation_base64, 'base64');
    
    // Store files
    const heatmapRef = await storeFile(heatmapBuffer, `heatmap-${Date.now()}`);
    const animationRef = await storeFile(animationBuffer, `animation-${Date.now()}`);

    const lastScan = patient.Scans.length > 0 ? patient.Scans[patient.Scans.length - 1] : null;
    const newScanID = lastScan ? lastScan.ScanID + 1 : 1;

    patient.Scans.push({
      ScanID: newScanID,
      Date: new Date(),
      Disease: req.body.Disease,
      heatmap_ref: heatmapRef,
      heatmap_animation_ref: animationRef,
      Report: req.body.Report
    });

    await patient.save();
    res.status(201).send(patient);
  } catch (error) {
    res.status(500).send({ message: "Error adding scan", error });
  }
});

router.post("/:id/scansoap", async (req, res) => {
  try {
    const patient = await Patient.findOne({ PatientID: req.params.id });
    if (!patient) return res.status(404).send({ message: "Patient not found" });

    const soapNotes = {
       subjective: req.body.subjective,
        objective: req.body.objective,
        assessment: req.body.assessment,
        plan: req.body.plan,
        diseaseCategory: req.body.diseaseCategory
  };

    const lastScan = patient.Scans.length > 0 ? patient.Scans[patient.Scans.length - 1] : null;
    
    lastScan.push({
      soap
    });

    await patient.save();
    res.status(201).send(patient);
  } catch (error) {
    res.status(500).send({ message: "Error adding scan", error });
  }
});

   router.get("/", async (req, res) => {
     try {
       const { searchQuery } = req.query;
       const regex = new RegExp(`^${searchQuery}`, "i"); 
       const patients = await Patient.find({
         $or: [
           { PatientName: regex },
           { Contact: regex },
         ],
       }).limit(10); 
       res.status(200).send(patients);
     } catch (error) {
       res.status(500).send({ message: "Error fetching patients", error });
     }
   });
  
  router.delete("/:id", async (req, res) => {
     try {
       const product = await Patient.findById(req.params.id);
       if (!product) {
         return res.status(404).send("Patient not found");
       }  
       await Patient.findByIdAndDelete(req.params.id);
       res.json({ message: "Patient deleted successfully" });
     } catch (error) {
       console.error("Error deleting patient:", error);
       res.status(500).send("Server Error");
     }
   });
   
// router.post("/:id/scans", async (req, res) => {
//   try {
//     const patient = await Patient.findOne({ PatientID: req.params.id });
//     if (!patient) return res.status(404).send({ message: "Patient not found" });

//     // Convert base64 to buffer
//     const heatmapBuffer = Buffer.from(req.body.heatmap_base64, 'base64');
//     const animationBuffer = Buffer.from(req.body.heatmap_animation_base64, 'base64');
    
//     // Store files
//     const heatmapRef = await storeFile(heatmapBuffer, `heatmap-${Date.now()}`);
//     const animationRef = await storeFile(animationBuffer, `animation-${Date.now()}`);

//     const lastScan = patient.Scans.length > 0 ? patient.Scans[patient.Scans.length - 1] : null;
//     const newScanID = lastScan ? lastScan.ScanID + 1 : 1;

//     patient.Scans.push({
//       ScanID: newScanID,
//       Date: new Date(),
//       Disease: req.body.Disease,
//       heatmap_base64: heatmapRef,
//       heatmap_animated_base64: animationRef,
//       Report: req.body.Report
//     });

//     await patient.save();
//     res.status(201).send(patient);
//   } catch (error) {
//     res.status(500).send({ message: "Error adding scan", error });
//   }
// });

router.get("/:id", auth, async (req, res) => {
  try {
    if (req.user.type === "Patient" && req.user._id !== req.params.id) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json(patient);
  } catch (error) {
    console.error("Error fetching patient:", error);
    res.status(500).json({ message: "Server error" });
  }
});

   module.exports = router;