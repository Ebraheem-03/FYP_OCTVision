const router = require("express").Router();
const Report = require("../models/report");

// Get reports by patient contact
router.get("/patient/:contact", async (req, res) => {
  try {
  const accessKey = req.headers['access-key'];
      console.log(`Func: ${accessKey}`)
    const reports = await Report.find({ contact: req.params.contact, accessCode: accessKey});
    
    if (!reports || reports.length === 0) {
      return res.status(404).send({ message: "No reports found for this patient" });
    }

    res.status(200).send(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).send({ message: "Error fetching reports" });
  }
});

module.exports = router;