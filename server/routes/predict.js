const express = require('express');
const router = express.Router();
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const PatientGet = require("../models/patient");

const upload = multer({ dest: 'uploads/' });

router.post('/predict', upload.single('file'), async (req, res) => {
  try {
    const lastPatient = await PatientGet.findOne().sort({ PatientID: -1 });
    const newPatientID = lastPatient ? lastPatient.PatientID + 1 : 1;
    const form = new FormData();
    form.append('file', fs.createReadStream(req.file.path));
    form.append('patient_name', );
    form.append('patient_id', newPatientID);
    form.append('doctor_name', req.body.doctor_name);
    form.append('doctor_id', req.body.doctor_id);
    const flaskRes = await axios.post('http://127.0.0.1:8000/predict/', form, {
      headers: form.getHeaders(),
    });
    fs.unlinkSync(req.file.path);
    res.json(flaskRes.data); 
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Prediction failed' });
  }
});

module.exports = router;
