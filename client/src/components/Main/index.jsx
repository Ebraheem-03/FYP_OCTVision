import { Mic, Stop, PlayArrow } from '@mui/icons-material';
import { useAudioRecorder } from 'react-audio-voice-recorder';
// import Breadcrumbs from '../Breadcrumbs';
import React, { useState, useEffect } from "react";
import NavBar from "../NavBar";
import Footer from "../Footer";
import getCurrentUser from "../getCurrentUser";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  TextField,
  Paper,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Radio,
  RadioGroup,
  FormControlLabel,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  IconButton,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Avatar,
  Divider,
  Chip,
  Stepper,
  Step,
  StepLabel,
  useMediaQuery,
} from "@mui/material";
import { styled, useTheme } from "@mui/system";
import { Link, useNavigate } from "react-router-dom";
import {
  Search as SearchIcon,
  CloudUpload as UploadIcon,
  PersonAdd as AddPatientIcon,
  People as ExistingPatientIcon,
  Image as ImageIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import axios from "axios";

const StyledContainer = styled(Box)(({ theme }) => ({
  marginTop: "-20px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "column",
  padding: theme.spacing(2),
}));

const StyledUploadContainer = styled(Card)(({ theme }) => ({
  width: "100%",
  maxWidth: "1200px",
  margin: theme.spacing(2, 0),
  boxShadow: theme.shadows[4],
  borderRadius: theme.shape.borderRadius * 2,
  overflow: "hidden",
  [theme.breakpoints.down('sm')]: {
    margin: theme.spacing(1, 0),
    boxShadow: 'none',
    border: `1px solid ${theme.palette.divider}`,
  },
}));

const StyledPatientList = styled(Box)(({ theme }) => ({
  maxHeight: 'calc(48px * 5)', 
  overflowY: 'auto',
  marginTop: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  "&::-webkit-scrollbar": {
    width: "6px",
  },
  "&::-webkit-scrollbar-track": {
    background: theme.palette.grey[100],
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: "#009cad",
    borderRadius: "4px",
  },
  '& .MuiTableContainer-root': {
    overflow: 'unset',
  },
  '& .MuiTableHead-root': {
    position: 'sticky',
    top: 0,
    backgroundColor: theme.palette.background.paper,
    zIndex: 1,
    boxShadow: theme.shadows[1],
  },
  '& .MuiTableRow-root': {
    height: 48,
  },
  [theme.breakpoints.down('sm')]: {
    maxHeight: 'calc(48px * 3)',
    '& .MuiTableCell-root': {
      padding: theme.spacing(1),
    },
  },
}));

const UploadPreview = styled(Box)(({ theme }) => ({
  height: "100%",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(3),
  backgroundColor: theme.palette.grey[50],
  borderLeft: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('md')]: {
    borderLeft: 'none',
    borderTop: `1px solid ${theme.palette.divider}`,
    padding: theme.spacing(2),
  },
}));

const Main = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [patientType, setPatientType] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [newPatient, setNewPatient] = useState({
    name: "",
    age: "",
    gender: "",
    contact: "",
  });
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [errorPopup, setErrorPopup] = useState("");
  const [openPopup, setOpenPopup] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [searchLoading, setSearchLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [noPatientsFound, setNoPatientsFound] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcription, setTranscription] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  const theme = useTheme();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const steps = ["Select Patient Type", "Enter Patient Details", "Upload OCT Scan"];

  const {
    startRecording,
    stopRecording,
    recordingBlob,
  } = useAudioRecorder();
  
  useEffect(() => {
    if (recordingBlob) {
      setAudioBlob(recordingBlob);
      handleTranscribeAudio(recordingBlob);
    }
  }, [recordingBlob]);
  
  const handleTranscribeAudio = async (audioBlob) => {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.wav');
      
      const response = await axios.post('http://localhost:8080/api/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setTranscription(response.data.text);
    } catch (error) {
      console.error('Transcription error:', error);
    }
  };

  // ... (keep all other handler functions the same as in your original code)

    const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      setSelectedFile(URL.createObjectURL(file));
      setActiveStep(2);
    }
  };

  const handleSearch = async () => {
    setSearchLoading(true);
    setNoPatientsFound(false);
    try {
      const res = await axios.get(`http://localhost:8080/api/patients/search`, {
        params: {
          name: searchTerm,
          userId: currentUser?._id,
        },
      });
      setSearchResults(res.data);
      if (res.data.length === 0) {
        setNoPatientsFound(true);
      }
    } catch (error) {
      console.error("Search failed:", error);
      setNoPatientsFound(true);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleViewAllPatients = async () => {
    setViewLoading(true);
    setNoPatientsFound(false);
    try {
      const res = await axios.get(`http://localhost:8080/api/patients/search`, {
        params: {
          userId: currentUser?._id,
        },
      });
      setSearchResults(res.data);
      if (res.data.length === 0) {
        setNoPatientsFound(true);
      }
    } catch (error) {
      console.error("Failed to fetch patients:", error);
      setNoPatientsFound(true);
    } finally {
      setViewLoading(false);
    }
  };

  const handlePatientSelection = (patient) => {
    setSelectedPatient(patient);
    setActiveStep(1);
  };

  const handleNewPatientChange = (e) => {
    const { name, value } = e.target;
    setNewPatient((prev) => ({ ...prev, [name]: value }));
  };

  // Restrict name field to alphabets only
  const handleNameChange = (e) => {
    const { value } = e.target;
    if (/^[a-zA-Z\s]*$/.test(value)) {
      setNewPatient(prev => ({ ...prev, name: value }));
    }
  };

  // Ensure age is greater than 0
  const handleAgeChange = (e) => {
    const { value } = e.target;
    const age = parseInt(value);
    if (value === "" || (age > 0 && age <= 120)) {
      setNewPatient(prev => ({ ...prev, age: value }));
    }
  };

  // Validate contact number format (+92 followed by 10 digits)
  const handleContactChange = (e) => {
    const { value } = e.target;
    if (value === "" || /^\+?\d{0,12}$/.test(value)) {
      setNewPatient(prev => ({ ...prev, contact: value }));
    }
  };

  const validateFields = () => {
    if (patientType === "new") {
      if (
        !newPatient.name ||
        !newPatient.age ||
        !newPatient.gender ||
        !newPatient.contact
      ) {
        alert("Please fill all fields for new patient.");
        return false;
      }
      if (newPatient.age <= 0) {
        alert("Age must be a positive number.");
        return false;
      }
      if (!/^\+923\d{9}$/.test(newPatient.contact)) {
        alert("Invalid phone number. Use format: +923XXXXXXXXX.");
        return false;
      }
    } else if (patientType === "existing" && !selectedPatient) {
      alert("Please select an existing patient.");
      return false;
    }
    if (!selectedFile) {
      alert("Please upload an image.");
      return false;
    }
    return true;
  };

  const handleUpload = async () => {
    if (!validateFields()) return;
    setLoading(true);
    try {
      if (patientType === "new") {
        // Create new patient
        const res = await axios.post("http://localhost:8080/api/patients", {
          PatientName: newPatient.name,
          Age: newPatient.age,
          Gender: newPatient.gender,
          Contact: newPatient.contact,
          UserID: currentUser?._id,
          UserName: currentUser?.name,
        });
  
        const formData = new FormData();
        formData.append("file", selectedImage);
        formData.append("patient_name", res.data.PatientName);
        formData.append("patient_id", res.data.PatientID);
        formData.append("doctor_name", currentUser?.name);
        formData.append("doctor_id", currentUser?._id);
        
        // if (audioBlob) {
        //   formData.append("audio", audioBlob, 'doctor_notes.wav');
        // }
  
        const response = await axios.post(
          "http://localhost:8000/predict",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        console.log(response);
  
        const res2 = await axios.post(
          `http://localhost:8080/api/patients/${res.data.PatientID}/scans`,
          {
            Date: new Date().toISOString(),
            Disease: response.data.classification.class,
            heatmap_base64: response.data.heatmap_base64,
            heatmap_animation_base64: response.data.heatmap_animation_base64,
            Report: response.data.report,
            soapNote: {
              subjective: transcription, 
              objective: response.data.classification.class, 
              assessment: response.data.report, 
              plan: "", 
              diseaseCategory: response.data.classification.class,
              date: new Date()
            }
          }
        );
  
        setOpenDialog(true);
        setTimeout(() => {
          navigate("/result", { 
            state: {
              ...response.data,
               ...res2.data,
              doctorNotes: transcription,
              patient: {
                name: newPatient.name,
                id: res.data.PatientID
              },
              doctor: {
                name: currentUser?.name,
                id: currentUser?._id
              },
              soapNote: {
                subjective: transcription,
                objective: response.data.classification.class,
                assessment: response.data.report,
                plan: "",
                diseaseCategory: response.data.classification.class
              }
            }
          });
        }, 2000);
  
      } else {
        // Existing patient flow
        const res3 = await axios.post(
          `http://localhost:8080/api/patients/${selectedPatient.PatientID}/getpatient`
        );
  
        const formData2 = new FormData();
        formData2.append("file", selectedImage);
        formData2.append("patient_name", res3.data.PatientName);
        formData2.append("patient_id", res3.data.PatientID);
        formData2.append("doctor_name", currentUser?.name);
        formData2.append("doctor_id", currentUser?._id);
        
        if (audioBlob) {
          formData2.append("audio", audioBlob, 'doctor_notes.wav');
        }
  
        const response2 = await axios.post(
          "http://localhost:8000/predict",
          formData2,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
  
        const res2 = await axios.post(
          `http://localhost:8080/api/patients/${selectedPatient.PatientID}/scans`,
          {
            Date: new Date().toISOString(),
            Disease: response2.data.classification.class,
            heatmap_base64: response2.data.heatmap_base64,
            heatmap_animation_base64: response2.data.heatmap_animation_base64,
            Report: response2.data.report,
            soapNote: {
              subjective: transcription, 
              objective: response2.data.classification.class, 
              assessment: response2.data.report, 
              plan: "", 
              diseaseCategory: response2.data.classification.class,
              date: new Date()
            }
          }
        );
  
        setOpenDialog(true);
        setTimeout(() => {
          navigate("/result", { 
            state: {
              ...response2.data,
              ...res2.data,
              doctorNotes: transcription,
              patient: {
                name: selectedPatient.PatientName,
                id: selectedPatient.PatientID
              },
              doctor: {
                name: currentUser?.name,
                id: currentUser?._id
              },
              soapNote: {
                subjective: transcription,
                objective: response2.data.classification.class,
                assessment: response2.data.report,
                plan: "",
                diseaseCategory: response2.data.classification.class
              }
            }
          });
        }, 2000);
      }
    } catch (error) {
      console.error(
        "❌ Error during upload:",
        error.response?.data || error.message
      );
      if (error.response && error.response.data && error.response.data.error) {
        setErrorPopup(error.response.data.error);
      } else {
        setErrorPopup("An error occurred. Please try again.");
      }
      setOpenPopup(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />

      <Container maxWidth="lg" sx={{mt: 4, mb: 4, py: 1, px: isMobile ? 0 : 2 }}>
        {/* <Breadcrumbs /> */}
        
        <StyledContainer>
          <Typography variant={isMobile ? "h4" : "h3"} gutterBottom sx={{ 
            fontWeight: 700,
            color: "#009cad",
            mb: isMobile ? 2 : 4,
            textAlign: 'center',
            px: isMobile ? 2 : 0,
            fontSize: isMobile ? '1.8rem' : '2.4rem'
          }}>
            OCT Scan Analysis
          </Typography>
          
          <Stepper
            activeStep={activeStep}
            alternativeLabel
            sx={{
              width: '100%',
              mb: isMobile ? 2 : 4,
              px: isMobile ? 1 : 0,
              '& .MuiStepLabel-root': {
                padding: isMobile ? '8px' : '16px',
              },
              '& .Mui-completed .MuiStepIcon-root': {
                color: '#009cad', 
              },
              '& .Mui-active .MuiStepIcon-root': {
                color: '#009cad', 
              },
              '& .Mui-active .MuiStepLabel-label': {
                color: '#009cad', 
              },
              '& .Mui-completed .MuiStepLabel-label': {
                color: '#009cad',
              },
            }}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel sx={{
                  '& .MuiStepLabel-label': {
                    fontSize: isMobile ? '0.7rem' : '0.875rem',
                  }
                }}>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <StyledUploadContainer>
            <Grid container>
              <Grid item xs={12} md={7}>
                <CardContent sx={{ p: isMobile ? 2 : 3 }}>
                  <Typography variant={isMobile ? "h6" : "h5"} gutterBottom sx={{ 
                    fontWeight: 600,
                    mb: isMobile ? 1 : 3,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    fontSize: isMobile ? '1.2rem' : '1.5rem'
                  }}>
                    {patientType === "new" ? <AddPatientIcon fontSize={isMobile ? "small" : "medium"} /> : <ExistingPatientIcon fontSize={isMobile ? "small" : "medium"} />}
                    {patientType === "new" ? "New Patient Details" : "Patient Information"}
                  </Typography>

                  <FormControl fullWidth sx={{ mb: isMobile ? 2 : 3 }}>
                    <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
                      Select Patient Type
                    </Typography>
                    <Select
                      value={patientType}
                      onChange={(e) => {
                        setPatientType(e.target.value);
                        setActiveStep(0);
                        setSearchResults([]);
                        setNoPatientsFound(false);
                      }}
                      sx={{
                        "& .MuiSelect-select": {
                          padding: isMobile ? "8px 14px" : "12px 14px",
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#009cad", 
                        },
                      }}
                    >
                      <MenuItem value="existing">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <ExistingPatientIcon fontSize={isMobile ? "small" : "medium"} />
                          <Typography>Existing Patient</Typography>
                        </Box>
                      </MenuItem>
                      <MenuItem value="new">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AddPatientIcon fontSize={isMobile ? "small" : "medium"} />
                          <Typography>New Patient</Typography>
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>

                  {patientType === "existing" && (
                    <>
                      <Box sx={{ display: 'flex', gap: 2, mb: isMobile ? 1 : 3, flexDirection: isMobile ? 'column' : 'row' }}>
                        <TextField
                          fullWidth
                          label="Search Patient"
                          variant="outlined"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          size={isMobile ? "small" : "medium"}
                          InputProps={{
                            startAdornment: (
                              <SearchIcon color="action" sx={{ mr: 1 }} />
                            ),
                          }}
                          sx={{
                            "& label.Mui-focused": {
                              color: "#009cad", 
                            },
                            "& .MuiOutlinedInput-root": {
                              "&.Mui-focused fieldset": {
                                borderColor: "#009cad", 
                              },
                            },
                          }}
                        />
                        <Button
                          variant="contained"
                          onClick={handleSearch}
                          sx={{ 
                            px: 4, 
                            backgroundColor: "#009cad",
                            minWidth: isMobile ? '100%' : 'auto'
                          }}
                          disabled={searchLoading || viewLoading}
                          size={isMobile ? "small" : "medium"}
                        >
                          {searchLoading ? (
                            <CircularProgress size={24} color="inherit" />
                          ) : (
                            'Search'
                          )}
                        </Button>
                      </Box>
                      
                      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
                        Select Patient
                      </Typography>
                      
                      <StyledPatientList>
                        {searchLoading || viewLoading ? (
                          <Box sx={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            height: '200px',
                          }}>
                            <CircularProgress color="inherit" />
                          </Box>
                        ) : searchResults.length === 0 ? (
                          <Box sx={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            height: '200px',
                            color: 'text.secondary'
                          }}>
                            {noPatientsFound ? (
                              <>
                                <PeopleIcon sx={{ fontSize: 40, mb: 1, color: "#009cad" }} />
                                <Typography>No Patient Found</Typography>
                              </>
                            ) : (
                              <>
                                <PeopleIcon sx={{ fontSize: 40, mb: 1, color: "#009cad" }} />
                                <Button
                                  variant="outlined"
                                  onClick={handleViewAllPatients}
                                  sx={{ mt: 2, borderColor: "#009cad", color: "#009cad" }}
                                  disabled={searchLoading || viewLoading}
                                  size={isMobile ? "small" : "medium"}
                                >
                                  View All Patients
                                </Button>
                              </>
                            )}
                          </Box>
                        ) : (
                          <TableContainer component={Paper}>
                            <Table size="small" stickyHeader>
                              <TableHead>
                                <TableRow>
                                  {!isMobile && <TableCell padding="checkbox" />}
                                  <TableCell>Name</TableCell>
                                  {!isMobile && <TableCell>Age</TableCell>}
                                  {!isMobile && <TableCell>Gender</TableCell>}
                                  {!isMobile && <TableCell>Contact</TableCell>}
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {searchResults.map((patient) => (
                                  <TableRow 
                                    key={patient.PatientID} 
                                    hover 
                                    selected={selectedPatient?.PatientID === patient.PatientID}
                                    onClick={() => handlePatientSelection(patient)}
                                    sx={{ cursor: 'pointer', color:"#009cad" }}
                                  >
                                    {!isMobile && (
                                      <TableCell padding="checkbox">
                                        <Radio
                                          checked={selectedPatient?.PatientID === patient.PatientID}
                                          color="#009cad"
                                        />
                                      </TableCell>
                                    )}
                                    <TableCell>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        {patient.PatientName}
                                      </Box>
                                    </TableCell>
                                    {!isMobile && <TableCell>{patient.Age}</TableCell>}
                                    {!isMobile && (
                                      <TableCell>
                                        <Chip 
                                          label={patient.Gender} 
                                          size="small"
                                          sx={{backgroundColor: "black",
                                            color: 'white'}}
                                        />
                                      </TableCell>
                                    )}
                                    {!isMobile && <TableCell>{patient.Contact}</TableCell>}
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        )}
                      </StyledPatientList>
                    </>
                  )}

                  {patientType === "new" && (
                    <Grid container spacing={isMobile ? 1 : 2}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Full Name"
                          name="name"
                          value={newPatient.name}
                          onChange={handleNameChange}
                          margin="normal"
                          size={isMobile ? "small" : "medium"}
                          inputProps={{
                            pattern: "[a-zA-Z ]*",
                            title: "Only alphabets are allowed"
                          }}
                          sx={{
                            "& label.Mui-focused": {
                              color: "#009cad", 
                            },
                            "& .MuiOutlinedInput-root": {
                              "&.Mui-focused fieldset": {
                                borderColor: "#009cad", 
                              },
                            },
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          type="number"
                          label="Age"
                          name="age"
                          value={newPatient.age}
                          onChange={handleAgeChange}
                          margin="normal"
                          size={isMobile ? "small" : "medium"}
                          inputProps={{ min: "1", max: "99" }}
                          sx={{
                            "& label.Mui-focused": {
                              color: "#009cad", 
                            },
                            "& .MuiOutlinedInput-root": {
                              "&.Mui-focused fieldset": {
                                borderColor: "#009cad", 
                              },
                            },
                          }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <FormControl component="fieldset" margin="normal">
                          <Typography variant="subtitle2" sx={{ mb: 1 }}>
                            Gender
                          </Typography>
                          <RadioGroup
                            row
                            name="gender"
                            value={newPatient.gender}
                            onChange={handleNewPatientChange}
                          >
                            <FormControlLabel
                              value="Male"
                              control={<Radio size={isMobile ? "small" : "medium"} color="#009cad" />}
                              label="Male"
                            />
                            <FormControlLabel
                              value="Female"
                              control={<Radio size={isMobile ? "small" : "medium"} color="#009cad" />}
                              label="Female"
                            />
                          </RadioGroup>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Contact Number"
                          name="contact"
                          value={newPatient.contact}
                          onChange={handleContactChange}
                          margin="normal"
                          size={isMobile ? "small" : "medium"}
                          placeholder="+923XXXXXXXXX"
                          inputProps={{ maxLength: 13 }}
                          sx={{
                            "& label.Mui-focused": {
                              color: "#009cad", 
                            },
                            "& .MuiOutlinedInput-root": {
                              "&.Mui-focused fieldset": {
                                borderColor: "#009cad", 
                              },
                            },
                          }}
                        />
                      </Grid>
                    </Grid>
                  )}
                </CardContent>
              </Grid>

              <Grid item xs={12} md={5}>
                <UploadPreview>
                  <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom sx={{ 
                    fontWeight: 600,
                    mb: isMobile ? 1 : 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    fontSize: isMobile ? '1rem' : '1.25rem'
                  }}>
                    <ImageIcon fontSize={isMobile ? "small" : "medium"} />
                    OCT Scan Preview
                  </Typography>
                  
                  <input
                    accept="image/*"
                    type="file"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                    id="upload-file"
                  />
                  
                  {!selectedFile ? (
                    <label htmlFor="upload-file">
                      <Button
                        variant="contained"
                        component="span"
                        startIcon={<UploadIcon />}
                        size={isMobile ? "medium" : "large"}
                        sx={{ 
                          mt: 2,
                          px: isMobile ? 3 : 4,
                          py: isMobile ? 1 : 1.5,
                          fontSize: isMobile ? '0.875rem' : '1rem',
                          backgroundColor: "#009cad"
                        }}
                      >
                        Upload OCT Scan
                      </Button>
                    </label>
                  ) : (
                    <>
                      <Box sx={{
                        width: '100%',
                        height: isMobile ? '200px' : '300px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        borderRadius: theme.shape.borderRadius,
                        boxShadow: theme.shadows[4],
                        mb: isMobile ? 1 : 3,
                        backgroundColor: theme.palette.grey[100],
                      }}>
                        <img
                          src={selectedFile}
                          alt="Selected OCT Scan"
                          style={{
                            maxHeight: '100%',
                            maxWidth: '100%',
                            objectFit: 'contain'
                          }}
                        />
                      </Box>
                      <Button
                        variant="outlined"
                        component="span"
                        onClick={() => document.getElementById('upload-file').click()}
                        sx={{ 
                          mt: 1, 
                          borderColor: "#009cad", 
                          color: "#009cad",
                          fontSize: isMobile ? '0.875rem' : '1rem'
                        }}
                        size={isMobile ? "small" : "medium"}
                      >
                        Change Image
                      </Button>
                    </>
                  )}
                  
                  <Typography variant="body2" color="text.secondary" sx={{ 
                    mt: isMobile ? 1 : 3,
                    textAlign: 'center',
                    maxWidth: '90%',
                    fontSize: isMobile ? '0.75rem' : '0.875rem'
                  }}>
                    Supported formats: JPEG, PNG. Maximum file size: 5MB.
                  </Typography>
                </UploadPreview>
              </Grid>
            </Grid>
          </StyledUploadContainer>

          {transcription && (
            <Box sx={{ 
              mt: 2, 
              p: 2, 
              border: '1px dashed #009cad', 
              borderRadius: 2,
              width: '100%',
              maxWidth: '1200px'
            }}>
              <Typography variant="subtitle2" color="textSecondary">
                Transcription Preview:
              </Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                {transcription}
              </Typography>
            </Box>
          )}

          <Box sx={{ 
            display: 'flex',
            gap: 2,
            mt: 3,
            width: '100%',
            maxWidth: '1200px',
            justifyContent: isMobile ? 'center' : 'flex-end',
            px: isMobile ? 2 : 0,
            mb: isMobile ? 2 : 0
          }}>
            <Button
              variant="contained"
              size={isMobile ? "medium" : "large"}
              onClick={handleUpload}
              disabled={loading || !selectedFile || (patientType === "existing" && !selectedPatient) || (patientType === "new" && (!newPatient.name || !newPatient.age || !newPatient.gender || !newPatient.contact))}
              sx={{ 
                px: isMobile ? 4 : 5, 
                backgroundColor: "#009cad",
                width: isMobile ? '100%' : 'auto'
              }}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {loading ? 'Processing...' : 'Analyze Scan'}
            </Button>
          </Box>

          <Dialog 
            open={openDialog} 
            onClose={() => setOpenDialog(false)}
            maxWidth="sm"
            fullWidth
            fullScreen={isMobile}
          >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SuccessIcon color="success" />
              <span>Upload Successful</span>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                py: 3
              }}>
                <CheckCircleIcon color="success" sx={{ fontSize: 60, mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Scan Analysis Complete!
                </Typography>
                <Typography color="text.secondary">
                  Redirecting to results page...
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)} color="primary">
                Close
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog 
            open={openPopup} 
            onClose={() => setOpenPopup(false)}
            maxWidth="sm"
            fullWidth
            fullScreen={isMobile}
          >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ErrorIcon color="error" />
              <span>Error</span>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ py: 2 }}>
                <Typography>{errorPopup}</Typography>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => setOpenPopup(false)}
                color="primary"
                autoFocus
              >
                OK
              </Button>
            </DialogActions>
          </Dialog>
        </StyledContainer>
      </Container>

      <Footer />
    </>
  );
};

export default Main;







// import { Mic, Stop, PlayArrow } from '@mui/icons-material';
// import { useAudioRecorder } from 'react-audio-voice-recorder';

// import Breadcrumbs from '../Breadcrumbs';

// import React, { useState, useEffect } from "react";
// import NavBar from "../NavBar";
// import Footer from "../Footer";
// import getCurrentUser from "../getCurrentUser";
// import {
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   DialogContentText,
//   AppBar,
//   Toolbar,
//   Typography,
//   Button,
//   Box,
//   Container,
//   TextField,
//   Paper,
//   MenuItem,
//   Select,
//   InputLabel,
//   FormControl,
//   Radio,
//   RadioGroup,
//   FormControlLabel,
//   Table,
//   TableContainer,
//   TableHead,
//   TableRow,
//   TableCell,
//   TableBody,
//   CircularProgress,
//   IconButton,
//   Grid,
//   Card,
//   CardContent,
//   CardMedia,
//   Avatar,
//   Divider,
//   Chip,
//   Stepper,
//   Step,
//   StepLabel,
// } from "@mui/material";
// import { styled, useTheme } from "@mui/system";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   Search as SearchIcon,
//   CloudUpload as UploadIcon,
//   PersonAdd as AddPatientIcon,
//   People as ExistingPatientIcon,
//   Image as ImageIcon,
//   CheckCircle as SuccessIcon,
//   Error as ErrorIcon,
//   People as PeopleIcon,
//   CheckCircle as CheckCircleIcon,
// } from "@mui/icons-material";
// import axios from "axios";

// const StyledContainer = styled(Box)(({ theme }) => ({
//   marginTop: "-20px",
//   display: "flex",
//   justifyContent: "center",
//   alignItems: "center",
//   flexDirection: "column",
// }));

// const StyledUploadContainer = styled(Card)(({ theme }) => ({
//   width: "90%",
//   maxWidth: "1200px",
//   margin: theme.spacing(4, 0),
//   boxShadow: theme.shadows[10],
//   borderRadius: theme.shape.borderRadius * 2,
//   overflow: "hidden",
// }));

// const StyledPatientList = styled(Box)(({ theme }) => ({
//   maxHeight: 'calc(48px * 5)', 
//   overflowY: 'auto',
//   marginTop: theme.spacing(2),
//   border: `1px solid ${theme.palette.divider}`,
//   borderRadius: theme.shape.borderRadius,
//   "&::-webkit-scrollbar": {
//     width: "8px",
//   },
//   "&::-webkit-scrollbar-track": {
//     background: theme.palette.grey[100],
//   },
//   "&::-webkit-scrollbar-thumb": {
//     backgroundColor: "#009cad",
//     borderRadius: "4px",
//   },
//   '& .MuiTableContainer-root': {
//     overflow: 'unset',
//   },
//   '& .MuiTableHead-root': {
//     position: 'sticky',
//     top: 0,
//     backgroundColor: theme.palette.background.paper,
//     zIndex: 1,
//     boxShadow: theme.shadows[1],
//   },
//   '& .MuiTableRow-root': {
//     height: 48,
//   },
// }));

// const UploadPreview = styled(Box)(({ theme }) => ({
//   height: "100%",
//   display: "flex",
//   flexDirection: "column",
//   alignItems: "center",
//   justifyContent: "center",
//   padding: theme.spacing(4),
//   backgroundColor: theme.palette.grey[50],
//   borderLeft: `1px solid ${theme.palette.divider}`,
// }));

// const Main = () => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [patientType, setPatientType] = useState("");
//   const [selectedPatient, setSelectedPatient] = useState(null);
//   const [searchResults, setSearchResults] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [newPatient, setNewPatient] = useState({
//     name: "",
//     age: "",
//     gender: "",
//     contact: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [openDialog, setOpenDialog] = useState(false);
//   const [errorPopup, setErrorPopup] = useState("");
//   const [openPopup, setOpenPopup] = useState(false);
//   const [activeStep, setActiveStep] = useState(0);
//   const [searchLoading, setSearchLoading] = useState(false);
//   const [viewLoading, setViewLoading] = useState(false);
//   const [noPatientsFound, setNoPatientsFound] = useState(false);

//   const [audioBlob, setAudioBlob] = useState(null);
//   const [transcription, setTranscription] = useState('');
//   const [isRecording, setIsRecording] = useState(false);

//   const theme = useTheme();
//   const navigate = useNavigate();
//   const currentUser = getCurrentUser();

//   const steps = ["Select Patient Type", "Enter Patient Details", "Upload OCT Scan"];

//   const {
//     startRecording,
//     stopRecording,
//     recordingBlob,
//   } = useAudioRecorder();
  
//   useEffect(() => {
//     if (recordingBlob) {
//       setAudioBlob(recordingBlob);
//       handleTranscribeAudio(recordingBlob);
//     }
//   }, [recordingBlob]);
  
//   const handleTranscribeAudio = async (audioBlob) => {
//     try {
//       const formData = new FormData();
//       formData.append('file', audioBlob, 'recording.wav');
      
//       const response = await axios.post('http://localhost:8080/api/transcribe', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//       });
      
//       setTranscription(response.data.text);
//     } catch (error) {
//       console.error('Transcription error:', error);
//     }
//   };

//   const handleFileChange = (event) => {
//     const file = event.target.files[0];
//     if (file) {
//       setSelectedImage(file);
//       setSelectedFile(URL.createObjectURL(file));
//       setActiveStep(2);
//     }
//   };

//   const handleSearch = async () => {
//     setSearchLoading(true);
//     setNoPatientsFound(false);
//     try {
//       const res = await axios.get(`http://localhost:8080/api/patients/search`, {
//         params: {
//           name: searchTerm,
//           userId: currentUser?._id,
//         },
//       });
//       setSearchResults(res.data);
//       if (res.data.length === 0) {
//         setNoPatientsFound(true);
//       }
//     } catch (error) {
//       console.error("Search failed:", error);
//       setNoPatientsFound(true);
//     } finally {
//       setSearchLoading(false);
//     }
//   };

//   const handleViewAllPatients = async () => {
//     setViewLoading(true);
//     setNoPatientsFound(false);
//     try {
//       const res = await axios.get(`http://localhost:8080/api/patients/search`, {
//         params: {
//           userId: currentUser?._id,
//         },
//       });
//       setSearchResults(res.data);
//       if (res.data.length === 0) {
//         setNoPatientsFound(true);
//       }
//     } catch (error) {
//       console.error("Failed to fetch patients:", error);
//       setNoPatientsFound(true);
//     } finally {
//       setViewLoading(false);
//     }
//   };

//   const handlePatientSelection = (patient) => {
//     setSelectedPatient(patient);
//     setActiveStep(1);
//   };

//   const handleNewPatientChange = (e) => {
//     const { name, value } = e.target;
//     setNewPatient((prev) => ({ ...prev, [name]: value }));
//   };

//   // Restrict name field to alphabets only
//   const handleNameChange = (e) => {
//     const { value } = e.target;
//     if (/^[a-zA-Z\s]*$/.test(value)) {
//       setNewPatient(prev => ({ ...prev, name: value }));
//     }
//   };

//   // Ensure age is greater than 0
//   const handleAgeChange = (e) => {
//     const { value } = e.target;
//     const age = parseInt(value);
//     if (value === "" || (age > 0 && age <= 120)) {
//       setNewPatient(prev => ({ ...prev, age: value }));
//     }
//   };

//   // Validate contact number format (+92 followed by 10 digits)
//   const handleContactChange = (e) => {
//     const { value } = e.target;
//     if (value === "" || /^\+?\d{0,12}$/.test(value)) {
//       setNewPatient(prev => ({ ...prev, contact: value }));
//     }
//   };

//   const validateFields = () => {
//     if (patientType === "new") {
//       if (
//         !newPatient.name ||
//         !newPatient.age ||
//         !newPatient.gender ||
//         !newPatient.contact
//       ) {
//         alert("Please fill all fields for new patient.");
//         return false;
//       }
//       if (newPatient.age <= 0) {
//         alert("Age must be a positive number.");
//         return false;
//       }
//       if (!/^\+923\d{9}$/.test(newPatient.contact)) {
//         alert("Invalid phone number. Use format: +923XXXXXXXXX.");
//         return false;
//       }
//     } else if (patientType === "existing" && !selectedPatient) {
//       alert("Please select an existing patient.");
//       return false;
//     }
//     if (!selectedFile) {
//       alert("Please upload an image.");
//       return false;
//     }
//     return true;
//   };

//   const handleUpload = async () => {
//     if (!validateFields()) return;
//     setLoading(true);
//     try {
//       if (patientType === "new") {
//         // Create new patient
//         const res = await axios.post("http://localhost:8080/api/patients", {
//           PatientName: newPatient.name,
//           Age: newPatient.age,
//           Gender: newPatient.gender,
//           Contact: newPatient.contact,
//           UserID: currentUser?._id,
//           UserName: currentUser?.name,
//         });
  
//         const formData = new FormData();
//         formData.append("file", selectedImage);
//         formData.append("patient_name", res.data.PatientName);
//         formData.append("patient_id", res.data.PatientID);
//         formData.append("doctor_name", currentUser?.name);
//         formData.append("doctor_id", currentUser?._id);
        
//         if (audioBlob) {
//           formData.append("audio", audioBlob, 'doctor_notes.wav');
//         }
  
//         const response = await axios.post(
//           "http://localhost:8000/predict",
//           formData,
//           {
//             headers: {
//               "Content-Type": "multipart/form-data",
//             },
//           }
//         );
  
//         const res2 = await axios.post(
//           `http://localhost:8080/api/patients/${res.data.PatientID}/scans`,
//           {
//             Date: new Date().toISOString(),
//             Disease: response.data.classification.class,
//             heatmap_base64: response.data.heatmap_base64,
//             heatmap_animation_base64: response.data.heatmap_animation_base64,
//             Report: response.data.report,
//             soapNote: {
//               subjective: transcription, 
//               objective: response.data.classification.class, 
//               assessment: response.data.report, 
//               plan: "", 
//               diseaseCategory: response.data.classification.class,
//               date: new Date()
//             }
//           }
//         );
  
//         setOpenDialog(true);
//         setTimeout(() => {
//           navigate("/result", { 
//             state: {
//               ...response.data,
//               doctorNotes: transcription,
//               patient: {
//                 name: newPatient.name,
//                 id: res.data.PatientID
//               },
//               doctor: {
//                 name: currentUser?.name,
//                 id: currentUser?._id
//               },
//               soapNote: {
//                 subjective: transcription,
//                 objective: response.data.classification.class,
//                 assessment: response.data.report,
//                 plan: "",
//                 diseaseCategory: response.data.classification.class
//               }
//             }
//           });
//         }, 2000);
  
//       } else {
//         // Existing patient flow
//         const res3 = await axios.post(
//           `http://localhost:8080/api/patients/${selectedPatient.PatientID}/getpatient`
//         );
  
//         const formData2 = new FormData();
//         formData2.append("file", selectedImage);
//         formData2.append("patient_name", res3.data.PatientName);
//         formData2.append("patient_id", res3.data.PatientID);
//         formData2.append("doctor_name", currentUser?.name);
//         formData2.append("doctor_id", currentUser?._id);
        
//         if (audioBlob) {
//           formData2.append("audio", audioBlob, 'doctor_notes.wav');
//         }
  
//         const response2 = await axios.post(
//           "http://localhost:8000/predict",
//           formData2,
//           {
//             headers: {
//               "Content-Type": "multipart/form-data",
//             },
//           }
//         );
  
//         const res2 = await axios.post(
//           `http://localhost:8080/api/patients/${selectedPatient.PatientID}/scans`,
//           {
//             Date: new Date().toISOString(),
//             Disease: response2.data.classification.class,
//             heatmap_base64: response2.data.heatmap_base64,
//             heatmap_animation_base64: response2.data.heatmap_animation_base64,
//             Report: response2.data.report,
//             soapNote: {
//               subjective: transcription, 
//               objective: response2.data.classification.class, 
//               assessment: response2.data.report, 
//               plan: "", 
//               diseaseCategory: response2.data.classification.class,
//               date: new Date()
//             }
//           }
//         );
  
//         setOpenDialog(true);
//         setTimeout(() => {
//           navigate("/result", { 
//             state: {
//               ...response2.data,
//               ...res2.data,
//               doctorNotes: transcription,
//               patient: {
//                 name: selectedPatient.PatientName,
//                 id: selectedPatient.PatientID
//               },
//               doctor: {
//                 name: currentUser?.name,
//                 id: currentUser?._id
//               },
//               soapNote: {
//                 subjective: transcription,
//                 objective: response2.data.classification.class,
//                 assessment: response2.data.report,
//                 plan: "",
//                 diseaseCategory: response2.data.classification.class
//               }
//             }
//           });
//         }, 2000);
//       }
//     } catch (error) {
//       console.error(
//         "❌ Error during upload:",
//         error.response?.data || error.message
//       );
//       if (error.response && error.response.data && error.response.data.error) {
//         setErrorPopup(error.response.data.error);
//       } else {
//         setErrorPopup("An error occurred. Please try again.");
//       }
//       setOpenPopup(true);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <>
//       <NavBar />

//       <Container maxWidth="lg" sx={{ py: 1 }}>
//         <Breadcrumbs />
        
//         <StyledContainer>
//           <Typography variant="h3" gutterBottom sx={{ 
//             fontWeight: 700,
//             color: "#009cad",
//             mb: 4,
//             textAlign: 'center'
//           }}>
//             OCT Scan Analysis
//           </Typography>
          
//           <Stepper
//             activeStep={activeStep}
//             alternativeLabel
//             sx={{
//               width: '100%',
//               mb: 4,
//               '& .Mui-completed .MuiStepIcon-root': {
//                 color: '#009cad', 
//               },
//               '& .Mui-active .MuiStepIcon-root': {
//                 color: '#009cad', 
//               },
//               '& .Mui-active .MuiStepLabel-label': {
//                 color: '#009cad', 
//               },
//               '& .Mui-completed .MuiStepLabel-label': {
//                 color: '#009cad',
//               },
//             }}
//           >
//             {steps.map((label) => (
//               <Step key={label}>
//                 <StepLabel>{label}</StepLabel>
//               </Step>
//             ))}
//           </Stepper>

//           <StyledUploadContainer>
//             <Grid container>
//               <Grid item xs={12} md={7}>
//                 <CardContent>
//                   <Typography variant="h5" gutterBottom sx={{ 
//                     fontWeight: 600,
//                     mb: 3,
//                     display: 'flex',
//                     alignItems: 'center',
//                     gap: 1
//                   }}>
//                     {patientType === "new" ? <AddPatientIcon /> : <ExistingPatientIcon />}
//                     {patientType === "new" ? "New Patient Details" : "Patient Information"}
//                   </Typography>

//                   <FormControl fullWidth sx={{ mb: 3 }}>
//                     <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
//                       Select Patient Type
//                     </Typography>
//                     <Select
//                       value={patientType}
//                       onChange={(e) => {
//                         setPatientType(e.target.value);
//                         setActiveStep(0);
//                         setSearchResults([]);
//                         setNoPatientsFound(false);
//                       }}
//                       sx={{
//                         "& .MuiSelect-select": {
//                           padding: "12px 14px",
//                         },
//                         "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
//                           borderColor: "#009cad", 
//                         },
//                       }}
//                     >
//                       <MenuItem value="existing">
//                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                           <ExistingPatientIcon fontSize="small" />
//                           Existing Patient
//                         </Box>
//                       </MenuItem>
//                       <MenuItem value="new">
//                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                           <AddPatientIcon fontSize="small" />
//                           New Patient
//                         </Box>
//                       </MenuItem>
//                     </Select>
//                   </FormControl>

//                   {patientType === "existing" && (
//                     <>
//                       <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
//                         <TextField
//                           fullWidth
//                           label="Search Patient"
//                           variant="outlined"
//                           value={searchTerm}
//                           onChange={(e) => setSearchTerm(e.target.value)}
//                           InputProps={{
//                             startAdornment: (
//                               <SearchIcon color="action" sx={{ mr: 1 }} />
//                             ),
//                           }}
//                           sx={{
//                             "& label.Mui-focused": {
//                               color: "#009cad", 
//                             },
//                             "& .MuiOutlinedInput-root": {
//                               "&.Mui-focused fieldset": {
//                                 borderColor: "#009cad", 
//                               },
//                             },
//                           }}
//                         />
//                         <Button
//                           variant="contained"
//                           onClick={handleSearch}
//                           sx={{ px: 4, backgroundColor: "#009cad" }}
//                           disabled={searchLoading || viewLoading}
//                         >
//                           {searchLoading ? (
//                             <CircularProgress size={24} color="inherit" />
//                           ) : (
//                             'Search'
//                           )}
//                         </Button>
//                       </Box>
                      
//                       <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
//                         Select Patient
//                       </Typography>
                      
//                       <StyledPatientList>
//                         {searchLoading || viewLoading ? (
//                           <Box sx={{ 
//                             display: 'flex', 
//                             flexDirection: 'column', 
//                             alignItems: 'center', 
//                             justifyContent: 'center', 
//                             height: '200px',
//                           }}>
//                             <CircularProgress color="inherit" />
//                           </Box>
//                         ) : searchResults.length === 0 ? (
//                           <Box sx={{ 
//                             display: 'flex', 
//                             flexDirection: 'column', 
//                             alignItems: 'center', 
//                             justifyContent: 'center', 
//                             height: '200px',
//                             color: 'text.secondary'
//                           }}>
//                             {noPatientsFound ? (
//                               <>
//                                 <PeopleIcon sx={{ fontSize: 40, mb: 1, color: "#009cad" }} />
//                                 <Typography>No Patient Found</Typography>
//                               </>
//                             ) : (
//                               <>
//                                 <PeopleIcon sx={{ fontSize: 40, mb: 1, color: "#009cad" }} />
//                                 <Button
//                                   variant="outlined"
//                                   onClick={handleViewAllPatients}
//                                   sx={{ mt: 2, borderColor: "#009cad", color: "#009cad" }}
//                                   disabled={searchLoading || viewLoading}
//                                 >
//                                   View All Patients
//                                 </Button>
//                               </>
//                             )}
//                           </Box>
//                         ) : (
//                           <TableContainer component={Paper}>
//                             <Table size="small" stickyHeader>
//                               <TableHead>
//                                 <TableRow>
//                                   <TableCell padding="checkbox" />
//                                   <TableCell>Name</TableCell>
//                                   <TableCell>Age</TableCell>
//                                   <TableCell>Gender</TableCell>
//                                   <TableCell>Contact</TableCell>
//                                 </TableRow>
//                               </TableHead>
//                               <TableBody>
//                                 {searchResults.map((patient) => (
//                                   <TableRow 
//                                     key={patient.PatientID} 
//                                     hover 
//                                     selected={selectedPatient?.PatientID === patient.PatientID}
//                                     onClick={() => handlePatientSelection(patient)}
//                                     sx={{ cursor: 'pointer', color:"#009cad" }}
//                                   >
//                                     <TableCell padding="checkbox">
//                                       <Radio
//                                         checked={selectedPatient?.PatientID === patient.PatientID}
//                                         color="#009cad"
//                                       />
//                                     </TableCell>
//                                     <TableCell>
//                                       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                                         {patient.PatientName}
//                                       </Box>
//                                     </TableCell>
//                                     <TableCell>{patient.Age}</TableCell>
//                                     <TableCell>
//                                       <Chip 
//                                         label={patient.Gender} 
//                                         size="small"
//                                         sx={{backgroundColor: "black",
//                                           color: 'white'}}
//                                       />
//                                     </TableCell>
//                                     <TableCell>{patient.Contact}</TableCell>
//                                   </TableRow>
//                                 ))}
//                               </TableBody>
//                             </Table>
//                           </TableContainer>
//                         )}
//                       </StyledPatientList>
//                     </>
//                   )}

//                   {patientType === "new" && (
//                     <Grid container spacing={2}>
//                       <Grid item xs={12} md={6}>
//                         <TextField
//                           fullWidth
//                           label="Full Name"
//                           name="name"
//                           value={newPatient.name}
//                           onChange={handleNameChange}
//                           margin="normal"
//                           inputProps={{
//                             pattern: "[a-zA-Z ]*",
//                             title: "Only alphabets are allowed"
//                           }}
//                           sx={{
//                             "& label.Mui-focused": {
//                               color: "#009cad", 
//                             },
//                             "& .MuiOutlinedInput-root": {
//                               "&.Mui-focused fieldset": {
//                                 borderColor: "#009cad", 
//                               },
//                             },
//                           }}
//                         />
//                       </Grid>
//                       <Grid item xs={12} md={6}>
//                         <TextField
//                           fullWidth
//                           type="number"
//                           label="Age"
//                           name="age"
//                           value={newPatient.age}
//                           onChange={handleAgeChange}
//                           margin="normal"
//                           inputProps={{ min: "1", max: "99" }}
//                           sx={{
//                             "& label.Mui-focused": {
//                               color: "#009cad", 
//                             },
//                             "& .MuiOutlinedInput-root": {
//                               "&.Mui-focused fieldset": {
//                                 borderColor: "#009cad", 
//                               },
//                             },
//                           }}
//                         />
//                       </Grid>
//                       <Grid item xs={12}>
//                         <FormControl component="fieldset" margin="normal">
//                           <Typography variant="subtitle2" sx={{ mb: 1 }}>
//                             Gender
//                           </Typography>
//                           <RadioGroup
//                             row
//                             name="gender"
//                             value={newPatient.gender}
//                             onChange={handleNewPatientChange}
//                           >
//                             <FormControlLabel
//                               value="Male"
//                               control={<Radio color="#009cad" />}
//                               label="Male"
//                             />
//                             <FormControlLabel
//                               value="Female"
//                               control={<Radio color="#009cad" />}
//                               label="Female"
//                             />
//                           </RadioGroup>
//                         </FormControl>
//                       </Grid>
//                       <Grid item xs={12}>
//                         <TextField
//                           fullWidth
//                           label="Contact Number"
//                           name="contact"
//                           value={newPatient.contact}
//                           onChange={handleContactChange}
//                           margin="normal"
//                           placeholder="+923XXXXXXXXX"
//                           inputProps={{ maxLength: 13 }}
//                           sx={{
//                             "& label.Mui-focused": {
//                               color: "#009cad", 
//                             },
//                             "& .MuiOutlinedInput-root": {
//                               "&.Mui-focused fieldset": {
//                                 borderColor: "#009cad", 
//                               },
//                             },
//                           }}
//                         />
//                       </Grid>
//                     </Grid>
//                   )}
//                 </CardContent>
//               </Grid>

//               <Grid item xs={12} md={5}>
//                 <UploadPreview>
//                   <Typography variant="h6" gutterBottom sx={{ 
//                     fontWeight: 600,
//                     mb: 2,
//                     display: 'flex',
//                     alignItems: 'center',
//                     gap: 1
//                   }}>
//                     <ImageIcon />
//                     OCT Scan Preview
//                   </Typography>
                  
//                   <input
//                     accept="image/*"
//                     type="file"
//                     onChange={handleFileChange}
//                     style={{ display: "none" }}
//                     id="upload-file"
//                   />
                  
//                   {!selectedFile ? (
//                     <label htmlFor="upload-file">
//                       <Button
//                         variant="contained"
//                         component="span"
//                         startIcon={<UploadIcon />}
//                         size="large"
//                         sx={{ 
//                           mt: 2,
//                           px: 4,
//                           py: 1.5,
//                           fontSize: '1rem',
//                           backgroundColor: "#009cad"
//                         }}
//                       >
//                         Upload OCT Scan
//                       </Button>
//                     </label>
//                   ) : (
//                     <>
//                       <Box sx={{
//                         width: '100%',
//                         height: '300px',
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         overflow: 'hidden',
//                         borderRadius: theme.shape.borderRadius,
//                         boxShadow: theme.shadows[4],
//                         mb: 3,
//                         backgroundColor: theme.palette.grey[100],
//                       }}>
//                         <img
//                           src={selectedFile}
//                           alt="Selected OCT Scan"
//                           style={{
//                             maxHeight: '100%',
//                             maxWidth: '100%',
//                             objectFit: 'contain'
//                           }}
//                         />
//                       </Box>
//                       <Button
//                         variant="outlined"
//                         component="span"
//                         onClick={() => document.getElementById('upload-file').click()}
//                         sx={{ mt: 1, borderColor: "#009cad", color: "#009cad" }}
//                       >
//                         Change Image
//                       </Button>
//                     </>
//                   )}
                  
//                   <Typography variant="body2" color="text.secondary" sx={{ 
//                     mt: 3,
//                     textAlign: 'center',
//                     maxWidth: '80%'
//                   }}>
//                     Supported formats: JPEG, PNG. Maximum file size: 5MB.
//                   </Typography>
//                 </UploadPreview>
//               </Grid>
//             </Grid>
//           </StyledUploadContainer>

//           {transcription && (
//             <Box sx={{ mt: 2, p: 2, border: '1px dashed #009cad', borderRadius: 2 }}>
//               <Typography variant="subtitle2" color="textSecondary">
//                 Transcription Preview:
//               </Typography>
//               <Typography variant="body1" sx={{ mt: 1 }}>
//                 {transcription}
//               </Typography>
//             </Box>
//           )}

//           <Box sx={{ 
//             display: 'flex',
//             gap: 2,
//             mt: 3,
//             width: '90%',
//             maxWidth: '1200px',
//             justifyContent: 'flex-end'
//           }}>
//             <Button
//               variant="contained"
//               size="large"
//               onClick={handleUpload}
//               disabled={loading || !selectedFile || (patientType === "existing" && !selectedPatient) || (patientType === "new" && (!newPatient.name || !newPatient.age || !newPatient.gender || !newPatient.contact))}
//               sx={{ px: 5, backgroundColor: "#009cad" }}
//               startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
//             >
//               {loading ? 'Processing...' : 'Analyze Scan'}
//             </Button>
//           </Box>

//           <Dialog 
//             open={openDialog} 
//             onClose={() => setOpenDialog(false)}
//             maxWidth="sm"
//             fullWidth
//           >
//             <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//               <SuccessIcon color="success" />
//               <span>Upload Successful</span>
//             </DialogTitle>
//             <DialogContent>
//               <Box sx={{ 
//                 display: 'flex',
//                 flexDirection: 'column',
//                 alignItems: 'center',
//                 py: 3
//               }}>
//                 <CheckCircleIcon color="success" sx={{ fontSize: 60, mb: 2 }} />
//                 <Typography variant="h6" gutterBottom>
//                   Scan Analysis Complete!
//                 </Typography>
//                 <Typography color="text.secondary">
//                   Redirecting to results page...
//                 </Typography>
//               </Box>
//             </DialogContent>
//             <DialogActions>
//               <Button onClick={() => setOpenDialog(false)} color="primary">
//                 Close
//               </Button>
//             </DialogActions>
//           </Dialog>

//           <Dialog 
//             open={openPopup} 
//             onClose={() => setOpenPopup(false)}
//             maxWidth="sm"
//             fullWidth
//           >
//             <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//               <ErrorIcon color="error" />
//               <span>Error</span>
//             </DialogTitle>
//             <DialogContent>
//               <Box sx={{ py: 2 }}>
//                 <Typography>{errorPopup}</Typography>
//               </Box>
//             </DialogContent>
//             <DialogActions>
//               <Button
//                 onClick={() => setOpenPopup(false)}
//                 color="primary"
//                 autoFocus
//               >
//                 OK
//               </Button>
//             </DialogActions>
//           </Dialog>
//         </StyledContainer>
//       </Container>

//       <Footer />
//     </>
//   );
// };

// export default Main;


























// import { Mic, Stop, PlayArrow } from '@mui/icons-material';
// import { useAudioRecorder } from 'react-audio-voice-recorder';

// import Breadcrumbs from '../Breadcrumbs';


// import React, { useState,useEffect } from "react";
// import NavBar from "../NavBar";
// import Footer from "../Footer";
// import getCurrentUser from "../getCurrentUser";
// import {
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   DialogContentText,
//   AppBar,
//   Toolbar,
//   Typography,
//   Button,
//   Box,
//   Container,
//   TextField,
//   Paper,
//   MenuItem,
//   Select,
//   InputLabel,
//   FormControl,
//   Radio,
//   RadioGroup,
//   FormControlLabel,
//   Table,
//   TableContainer,
//   TableHead,
//   TableRow,
//   TableCell,
//   TableBody,
//   CircularProgress,
//   IconButton,
//   Grid,
//   Card,
//   CardContent,
//   CardMedia,
//   Avatar,
//   Divider,
//   Chip,
//   Stepper,
//   Step,
//   StepLabel,
// } from "@mui/material";
// import { styled, useTheme } from "@mui/system";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   Search as SearchIcon,
//   CloudUpload as UploadIcon,
//   PersonAdd as AddPatientIcon,
//   People as ExistingPatientIcon,
//   Image as ImageIcon,
//   CheckCircle as SuccessIcon,
//   Error as ErrorIcon,
//   People as PeopleIcon,
//   CheckCircle as CheckCircleIcon,
// } from "@mui/icons-material";
// import axios from "axios";

// const StyledContainer = styled(Box)(({ theme }) => ({
//   marginTop: "-20px",
//   display: "flex",
//   justifyContent: "center",
//   alignItems: "center",
//   flexDirection: "column",
//   // padding: theme.spacing(0),
// }));

// const StyledUploadContainer = styled(Card)(({ theme }) => ({
//   width: "90%",
//   maxWidth: "1200px",
//   margin: theme.spacing(4, 0),
//   boxShadow: theme.shadows[10],
//   borderRadius: theme.shape.borderRadius * 2,
//   overflow: "hidden",
// }));

// const StyledPatientList = styled(Box)(({ theme }) => ({
//   maxHeight: 'calc(48px * 5)', 
//   overflowY: 'auto',
//   marginTop: theme.spacing(2),
//   border: `1px solid ${theme.palette.divider}`,
//   borderRadius: theme.shape.borderRadius,
//   "&::-webkit-scrollbar": {
//     width: "8px",
//   },
//   "&::-webkit-scrollbar-track": {
//     background: theme.palette.grey[100],
//   },
//   "&::-webkit-scrollbar-thumb": {
//     backgroundColor: "#009cad",
//     borderRadius: "4px",
//   },
//   '& .MuiTableContainer-root': {
//     overflow: 'unset',
//   },
//   '& .MuiTableHead-root': {
//     position: 'sticky',
//     top: 0,
//     backgroundColor: theme.palette.background.paper,
//     zIndex: 1,
//     boxShadow: theme.shadows[1],
//   },
//   '& .MuiTableRow-root': {
//     height: 48,
//   },
// }));

// const UploadPreview = styled(Box)(({ theme }) => ({
//   height: "100%",
//   display: "flex",
//   flexDirection: "column",
//   alignItems: "center",
//   justifyContent: "center",
//   padding: theme.spacing(4),
//   backgroundColor: theme.palette.grey[50],
//   borderLeft: `1px solid ${theme.palette.divider}`,
// }));

// const Main = () => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [patientType, setPatientType] = useState("");
//   const [selectedPatient, setSelectedPatient] = useState(null);
//   const [searchResults, setSearchResults] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [newPatient, setNewPatient] = useState({
//     name: "",
//     age: "",
//     gender: "",
//     contact: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [openDialog, setOpenDialog] = useState(false);
//   const [errorPopup, setErrorPopup] = useState("");
//   const [openPopup, setOpenPopup] = useState(false);
//   const [activeStep, setActiveStep] = useState(0);
//   const [searchLoading, setSearchLoading] = useState(false);
//   const [viewLoading, setViewLoading] = useState(false);

  
//   const [audioBlob, setAudioBlob] = useState(null);
// const [transcription, setTranscription] = useState('');
// const [isRecording, setIsRecording] = useState(false);

//   const theme = useTheme();
//   const navigate = useNavigate();
//   const currentUser = getCurrentUser();

//   const steps = ["Select Patient Type", "Enter Patient Details", "Upload OCT Scan"];

//   const {
//     startRecording,
//     stopRecording,
//     recordingBlob,
//   } = useAudioRecorder();
  
//   useEffect(() => {
//     if (recordingBlob) {
//       setAudioBlob(recordingBlob);
//       handleTranscribeAudio(recordingBlob);
//     }
//   }, [recordingBlob]);
  
//   const handleTranscribeAudio = async (audioBlob) => {
//     try {
//       const formData = new FormData();
//       formData.append('file', audioBlob, 'recording.wav');
      
//       const response = await axios.post('http://localhost:8080/api/transcribe', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//       });
      
//       setTranscription(response.data.text);
//     } catch (error) {
//       console.error('Transcription error:', error);
//     }
//   };
  
//   const handleFileChange = (event) => {
//     const file = event.target.files[0];
//     if (file) {
//       setSelectedImage(file);
//       setSelectedFile(URL.createObjectURL(file));
//       setActiveStep(2);
//     }
//   };

//   const handleSearch = async () => {
//     setSearchLoading(true);
//     try {
//       const res = await axios.get(`http://localhost:8080/api/patients/search`, {
//         params: {
//           name: searchTerm,
//           userId: currentUser?._id,
//         },
//       });
//       setSearchResults(res.data);
//     } catch (error) {
//       console.error("Search failed:", error);
//     } finally {
//       setSearchLoading(false);
//     }
//   };

//   const handleViewAllPatients = async () => {
//     setViewLoading(true);
//     try {
//       const res = await axios.get(`http://localhost:8080/api/patients/search`, {
//         params: {
//           userId: currentUser?._id,
//         },
//       });
//       setSearchResults(res.data);
//     } catch (error) {
//       console.error("Failed to fetch patients:", error);
//     } finally {
//       setViewLoading(false);
//     }
//   };

//   const handlePatientSelection = (patient) => {
//     setSelectedPatient(patient);
//     setActiveStep(1);
//   };

//   const handleNewPatientChange = (e) => {
//     const { name, value } = e.target;
//     setNewPatient((prev) => ({ ...prev, [name]: value }));
//   };

//   const validateFields = () => {
//     if (patientType === "new") {
//       if (
//         !newPatient.name ||
//         !newPatient.age ||
//         !newPatient.gender ||
//         !newPatient.contact
//       ) {
//         alert("Please fill all fields for new patient.");
//         return false;
//       }
//       if (newPatient.age <= 0) {
//         alert("Age must be a positive number.");
//         return false;
//       }
//       if (!/^\+923\d{9}$/.test(newPatient.contact)) {
//         alert("Invalid phone number. Use format: +923XXXXXXXXX.");
//         return false;
//       }
//     } else if (patientType === "existing" && !selectedPatient) {
//       alert("Please select an existing patient.");
//       return false;
//     }
//     if (!selectedFile) {
//       alert("Please upload an image.");
//       return false;
//     }
//     return true;
//   };
//   const handleUpload = async () => {
//     if (!validateFields()) return;
//     setLoading(true);
//     try {
//       if (patientType === "new") {
//         // Create new patient
//         const res = await axios.post("http://localhost:8080/api/patients", {
//           PatientName: newPatient.name,
//           Age: newPatient.age,
//           Gender: newPatient.gender,
//           Contact: newPatient.contact,
//           UserID: currentUser?._id,
//           UserName: currentUser?.name,
//         });
  
//         const formData = new FormData();
//         formData.append("file", selectedImage);
//         formData.append("patient_name", res.data.PatientName);
//         formData.append("patient_id", res.data.PatientID);
//         formData.append("doctor_name", currentUser?.name);
//         formData.append("doctor_id", currentUser?._id);
        
//         if (audioBlob) {
//           formData.append("audio", audioBlob, 'doctor_notes.wav');
//         }
  
//         const response = await axios.post(
//           "http://localhost:8000/predict",
//           formData,
//           {
//             headers: {
//               "Content-Type": "multipart/form-data",
//             },
//           }
//         );
  
//         const res2 = await axios.post(
//           `http://localhost:8080/api/patients/${res.data.PatientID}/scans`,
//           {
//             Date: new Date().toISOString(),
//             Disease: response.data.classification.class,
//             heatmap_base64: response.data.heatmap_base64,
//             heatmap_animation_base64: response.data.heatmap_animation_base64,
//             Report: response.data.report,
//             soapNote: {
//               subjective: transcription, 
//               objective: response.data.classification.class, 
//               assessment: response.data.report, 
//               plan: "", 
//               diseaseCategory: response.data.classification.class,
//               date: new Date()
//             }
//           }
//         );
  
//         setOpenDialog(true);
//         setTimeout(() => {
//           navigate("/result", { 
//             state: {
//               ...response.data,
//               doctorNotes: transcription,
//               patient: {
//                 name: newPatient.name,
//                 id: res.data.PatientID
//               },
//               doctor: {
//                 name: currentUser?.name,
//                 id: currentUser?._id
//               },
//               soapNote: {
//                 subjective: transcription,
//                 objective: response.data.classification.class,
//                 assessment: response.data.report,
//                 plan: "",
//                 diseaseCategory: response.data.classification.class
//               }
//             }
//           });
//         }, 2000);
  
//       } else {
//         // Existing patient flow
//         const res3 = await axios.post(
//           `http://localhost:8080/api/patients/${selectedPatient.PatientID}/getpatient`
//         );
  
//         const formData2 = new FormData();
//         formData2.append("file", selectedImage);
//         formData2.append("patient_name", res3.data.PatientName);
//         formData2.append("patient_id", res3.data.PatientID);
//         formData2.append("doctor_name", currentUser?.name);
//         formData2.append("doctor_id", currentUser?._id);
        
//         // Include audio transcription if available
//         if (audioBlob) {
//           formData2.append("audio", audioBlob, 'doctor_notes.wav');
//         }
  
//         const response2 = await axios.post(
//           "http://localhost:8000/predict",
//           formData2,
//           {
//             headers: {
//               "Content-Type": "multipart/form-data",
//             },
//           }
//         );
  
//         const res2 = await axios.post(
//           `http://localhost:8080/api/patients/${selectedPatient.PatientID}/scans`,
//           {
//             Date: new Date().toISOString(),
//             Disease: response2.data.classification.class,
//             heatmap_base64: response2.data.heatmap_base64,
//             heatmap_animation_base64: response2.data.heatmap_animation_base64,
//             Report: response2.data.report,
//             soapNote: {
//               subjective: transcription, 
//               objective: response2.data.classification.class, 
//               assessment: response2.data.report, 
//               plan: "", 
//               diseaseCategory: response2.data.classification.class,
//               date: new Date()
//             }
//           }
//         );
  
//         setOpenDialog(true);
//         setTimeout(() => {
//           navigate("/result", { 
//             state: {
//               ...response2.data,
//               doctorNotes: transcription,
//               patient: {
//                 name: selectedPatient.PatientName,
//                 id: selectedPatient.PatientID
//               },
//               doctor: {
//                 name: currentUser?.name,
//                 id: currentUser?._id
//               },
//               soapNote: {
//                 subjective: transcription,
//                 objective: response2.data.classification.class,
//                 assessment: response2.data.report,
//                 plan: "",
//                 diseaseCategory: response2.data.classification.class
//               }
//             }
//           });
//         }, 2000);
//       }
//     } catch (error) {
//       console.error(
//         "❌ Error during upload:",
//         error.response?.data || error.message
//       );
//       if (error.response && error.response.data && error.response.data.error) {
//         setErrorPopup(error.response.data.error);
//       } else {
//         setErrorPopup("An error occurred. Please try again.");
//       }
//       setOpenPopup(true);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // const handleUpload = async () => {
//   //   if (!validateFields()) return;
//   //   setLoading(true);
//   //   try {
//   //     if (patientType === "new") {
//   //       const res = await axios.post("http://localhost:8080/api/patients", {
//   //         PatientName: newPatient.name,
//   //         Age: newPatient.age,
//   //         Gender: newPatient.gender,
//   //         Contact: newPatient.contact,
//   //         UserID: currentUser?._id,
//   //         UserName: currentUser?.name,
//   //       });
//   //       const formData = new FormData();
//   //       formData.append("file", selectedImage);
//   //       formData.append("patient_name", res.data.PatientName);
//   //       formData.append("patient_id", res.data.PatientID);
//   //       formData.append("doctor_name", currentUser?.name);
//   //       formData.append("doctor_id", currentUser?._id);
//   //       const response = await axios.post(
//   //         "http://localhost:8000/predict",
//   //         formData,
//   //         {
//   //           headers: {
//   //             "Content-Type": "multipart/form-data",
//   //           },
//   //         }
//   //       );
//   //       const res2 = await axios.post(
//   //         `http://localhost:8080/api/patients/${res.data.PatientID}/scans`,
//   //         {
//   //           Date: new Date().toISOString(),
//   //           Disease: response.data.classification.class,
//   //           heatmap_base64: response.data.heatmap_base64,
//   //           heatmap_animation_base64: response.data.heatmap_animation_base64,
//   //           Report: response.data.report,
//   //         }
//   //       );
//   //       setOpenDialog(true); 
//   //       setTimeout(() => {
//   //         navigate("/result", { state: response.data });
//   //       }, 2000);
//   //     } else {
//   //       const res3 = await axios.post(
//   //         `http://localhost:8080/api/patients/${selectedPatient.PatientID}/getpatient`
//   //       );
//   //       const formData2 = new FormData();
//   //       formData2.append("file", selectedImage);
//   //       formData2.append("patient_name", res3.data.PatientName);
//   //       formData2.append("patient_id", res3.data.PatientID);
//   //       formData2.append("doctor_name", currentUser?.name);
//   //       formData2.append("doctor_id", currentUser?._id);
//   //       const response2 = await axios.post(
//   //         "http://localhost:8000/predict",
//   //         formData2,
//   //         {
//   //           headers: {
//   //             "Content-Type": "multipart/form-data",
//   //           },
//   //         }
//   //       );
//   //       const res2 = await axios.post(
//   //         `http://localhost:8080/api/patients/${selectedPatient.PatientID}/scans`,
//   //         {
//   //           Date: new Date().toISOString(),
//   //           Disease: response2.data.classification.class,
//   //           heatmap_base64: response2.data.heatmap_base64,
//   //           heatmap_animation_base64: response2.data.heatmap_animation_base64,
//   //           Report: response2.data.report,
//   //         }
//   //       );
//   //       setOpenDialog(true);
//   //       setTimeout(() => {
//   //         navigate("/result", { state: response2.data });
//   //       }, 2000);
//   //     }
//   //   } catch (error) {
//   //     console.error(
//   //       "❌ Error during upload:",
//   //       error.response?.data || error.message
//   //     );
//   //     if (error.response && error.response.data && error.response.data.error) {
//   //       setErrorPopup(error.response.data.error);
//   //     } else {
//   //       setErrorPopup("An error occurred. Please try again.");
//   //     }
//   //     setOpenPopup(true);
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };

//   return (
//     <>
//       <NavBar />

//       <Container maxWidth="lg" sx={{ py: 1 }}>
//   <Breadcrumbs />
  
//   {/* Rest of your existing Home page content */}
//   <StyledContainer>
//         <Typography variant="h3" gutterBottom sx={{ 
//           fontWeight: 700,
//           color: "#009cad",
//           mb: 4,
//           textAlign: 'center'
//         }}>
//           OCT Scan Analysis
//         </Typography>
        
//         <Stepper
//   activeStep={activeStep}
//   alternativeLabel
//   sx={{
//     width: '100%',
//     mb: 4,
//     '& .Mui-completed .MuiStepIcon-root': {
//       color: '#009cad', 
//     },
//     '& .Mui-active .MuiStepIcon-root': {
//       color: '#009cad', 
//     },
//     '& .Mui-active .MuiStepLabel-label': {
//       color: '#009cad', 
//     },
//     '& .Mui-completed .MuiStepLabel-label': {
//       color: '#009cad',
//     },
//   }}
// >
//   {steps.map((label) => (
//     <Step key={label}>
//       <StepLabel>{label}</StepLabel>
//     </Step>
//   ))}
// </Stepper>

//         <StyledUploadContainer>
//           <Grid container>
//             <Grid item xs={12} md={7}>
//               <CardContent>
//                 <Typography variant="h5" gutterBottom sx={{ 
//                   fontWeight: 600,
//                   mb: 3,
//                   display: 'flex',
//                   alignItems: 'center',
//                   gap: 1
//                 }}>
//                   {patientType === "new" ? <AddPatientIcon /> : <ExistingPatientIcon />}
//                   {patientType === "new" ? "New Patient Details" : "Patient Information"}
//                 </Typography>

//                 <FormControl fullWidth sx={{ mb: 3 }}>
//                   <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500 }}>
//                     Select Patient Type
//                   </Typography>
//                   <Select
//                     value={patientType}
//                     onChange={(e) => {
//                       setPatientType(e.target.value);
//                       setActiveStep(0);
//                     }}
//                     sx={{
//                       "& .MuiSelect-select": {
//                         padding: "12px 14px",
//                       },
//                       "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
//                         borderColor: "#009cad", 
//                       },
//                     }}
//                   >
//                     <MenuItem value="existing">
//                       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                         <ExistingPatientIcon fontSize="small" />
//                         Existing Patient
//                       </Box>
//                     </MenuItem>
//                     <MenuItem value="new">
//                       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                         <AddPatientIcon fontSize="small" />
//                         New Patient
//                       </Box>
//                     </MenuItem>
//                   </Select>
//                 </FormControl>

//                 {patientType === "existing" && (
//                   <>
//                     <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
//                       <TextField
//                         fullWidth
//                         label="Search Patient"
//                         variant="outlined"
//                         value={searchTerm}
//                         onChange={(e) => setSearchTerm(e.target.value)}
//                         InputProps={{
//                           startAdornment: (
//                             <SearchIcon color="action" sx={{ mr: 1 }} />
//                           ),
//                         }}
//                         sx={{
//                           "& label.Mui-focused": {
//                             color: "#009cad", 
//                           },
//                           "& .MuiOutlinedInput-root": {
//                             "&.Mui-focused fieldset": {
//                               borderColor: "#009cad", 
//                             },
      
//                           },
//                         }}
//                       />
//                       <Button
//                         variant="contained"
//                         onClick={handleSearch}
//                         sx={{ px: 4 , backgroundColor: "#009cad"}}
//                         disabled={searchLoading}
//                       >
//                         {searchLoading ? (
//                           <CircularProgress size={24} color="#009cad" />
//                         ) : (
//                           'Search'
//                         )}
//                       </Button>
//                     </Box>
                    
//                     <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500, }}>
//                       Select Patient
//                     </Typography>
                    
//                     <StyledPatientList>
//                       {searchResults.length === 0 ? (
//                         <Box sx={{ 
//                           display: 'flex', 
//                           flexDirection: 'column', 
//                           alignItems: 'center', 
//                           justifyContent: 'center', 
//                           height: '200px',
//                           color: 'text.secondary'
//                         }}>
//                           <PeopleIcon sx={{ fontSize: 40, mb: 1,color: "#009cad" }} />
//                           <Button
//                             variant="outlined"
//                             onClick={handleViewAllPatients}
//                             sx={{ mt: 2 , borderColor: "#009cad",
//                               color: "#009cad"}}
//                             disabled={viewLoading}
//                           >
//                             {viewLoading ? (
//                               <CircularProgress size={24} color="#009cad" />
//                             ) : (
//                               'View All Patients'
//                             )}
//                           </Button>
//                         </Box>
//                       ) : (
//                         <TableContainer component={Paper}>
//                           <Table size="small" stickyHeader>
//                             <TableHead>
//                               <TableRow>
//                                 <TableCell padding="checkbox" />
//                                 <TableCell>Name</TableCell>
//                                 <TableCell>Age</TableCell>
//                                 <TableCell>Gender</TableCell>
//                                 <TableCell>Contact</TableCell>
//                               </TableRow>
//                             </TableHead>
//                             <TableBody>
//                               {searchResults.map((patient) => (
//                                 <TableRow 
//                                   key={patient.PatientID} 
//                                   hover 
//                                   selected={selectedPatient?.PatientID === patient.PatientID}
//                                   onClick={() => handlePatientSelection(patient)}
//                                   sx={{ cursor: 'pointer', color:"#009cad" }}
//                                 >
//                                   <TableCell padding="checkbox">
//                                     <Radio
//                                       checked={selectedPatient?.PatientID === patient.PatientID}
//                                       color="#009cad"
//                                     />
//                                   </TableCell>
//                                   <TableCell>
//                                     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                                       {patient.PatientName}
//                                     </Box>
//                                   </TableCell>
//                                   <TableCell>{patient.Age}</TableCell>
//                                   <TableCell>
//                                     <Chip 
//                                       label={patient.Gender} 
//                                       size="small"
//                                       sx={{backgroundColor: "black",
//                                         color: 'white'}}
//                                     />
//                                   </TableCell>
//                                   <TableCell>{patient.Contact}</TableCell>
//                                 </TableRow>
//                               ))}
//                             </TableBody>
//                           </Table>
//                         </TableContainer>
//                       )}
//                     </StyledPatientList>
//                   </>
//                 )}

//                 {patientType === "new" && (
//                   <Grid container spacing={2}>
//                     <Grid item xs={12} md={6}>
//                       <TextField
//                         fullWidth
//                         label="Full Name"
//                         name="name"
//                         value={newPatient.name}
//                         onChange={handleNewPatientChange}
//                         margin="normal"
//                         sx={{
//                           "& label.Mui-focused": {
//                             color: "#009cad", 
//                           },
//                           "& .MuiOutlinedInput-root": {
//                             "&.Mui-focused fieldset": {
//                               borderColor: "#009cad", 
//                             },
      
//                           },
//                         }}
//                       />
//                     </Grid>
//                     <Grid item xs={12} md={6}>
//                       <TextField
//                         fullWidth
//                         type="number"
//                         label="Age"
//                         name="age"
//                         value={newPatient.age}
//                         onChange={handleNewPatientChange}
//                         margin="normal"
//                         sx={{
//                           "& label.Mui-focused": {
//                             color: "#009cad", 
//                           },
//                           "& .MuiOutlinedInput-root": {
//                             "&.Mui-focused fieldset": {
//                               borderColor: "#009cad", 
//                             },
      
//                           },
//                         }}
//                       />
//                     </Grid>
//                     <Grid item xs={12}>
//                       <FormControl component="fieldset" margin="normal">
//                         <Typography variant="subtitle2" sx={{ mb: 1 }}>
//                           Gender
//                         </Typography>
//                         <RadioGroup
//                           row
//                           name="gender"
//                           value={newPatient.gender}
//                           onChange={handleNewPatientChange}
//                         >
//                           <FormControlLabel
//                             value="Male"
//                             control={<Radio color="#009cad" />}
//                             label="Male"
//                           />
//                           <FormControlLabel
//                             value="Female"
//                             control={<Radio color="#009cad" />}
//                             label="Female"
//                           />
//                         </RadioGroup>
//                       </FormControl>
//                     </Grid>
//                     <Grid item xs={12}>
//                       <TextField
//                         fullWidth
//                         label="Contact Number"
//                         name="contact"
//                         value={newPatient.contact}
//                         onChange={handleNewPatientChange}
//                         margin="normal"
//                         placeholder="+923XXXXXXXXX"
//                         sx={{
//                           "& label.Mui-focused": {
//                             color: "#009cad", 
//                           },
//                           "& .MuiOutlinedInput-root": {
//                             "&.Mui-focused fieldset": {
//                               borderColor: "#009cad", 
//                             },
      
//                           },
//                         }}
//                       />
//                     </Grid>
//                   </Grid>
//                 )}
//               </CardContent>
//             </Grid>

//             <Grid item xs={12} md={5}>
//               <UploadPreview>
//                 <Typography variant="h6" gutterBottom sx={{ 
//                   fontWeight: 600,
//                   mb: 2,
//                   display: 'flex',
//                   alignItems: 'center',
//                   gap: 1
//                 }}>
//                   <ImageIcon />
//                   OCT Scan Preview
//                 </Typography>
                
//                 <input
//                   accept="image/*"
//                   type="file"
//                   onChange={handleFileChange}
//                   style={{ display: "none" }}
//                   id="upload-file"
//                 />
                
//                 {!selectedFile ? (
//                   <label htmlFor="upload-file">
//                     <Button
//                       variant="contained"
//                       component="span"
//                       startIcon={<UploadIcon />}
//                       size="large"
//                       sx={{ 
//                         mt: 2,
//                         px: 4,
//                         py: 1.5,
//                         fontSize: '1rem',
//                         backgroundColor: "#009cad"
//                       }}
//                     >
//                       Upload OCT Scan
//                     </Button>
//                   </label>
//                 ) : (
//                   <>
//                     <Box sx={{
//                       width: '100%',
//                       height: '300px',
//                       display: 'flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       overflow: 'hidden',
//                       borderRadius: theme.shape.borderRadius,
//                       boxShadow: theme.shadows[4],
//                       mb: 3,
//                       backgroundColor: theme.palette.grey[100],
//                     }}>
//                       <img
//                         src={selectedFile}
//                         alt="Selected OCT Scan"
//                         style={{
//                           maxHeight: '100%',
//                           maxWidth: '100%',
//                           objectFit: 'contain'
//                         }}
//                       />
//                     </Box>
//                     <Button
//                       variant="outlined"
//                       component="span"
//                       onClick={() => document.getElementById('upload-file').click()}
//                       sx={{ mt: 1 ,borderColor: "#009cad", color: "#009cad"}}
//                     >
//                       Change Image
//                     </Button>
//                   </>
//                 )}
                
//                 <Typography variant="body2" color="text.secondary" sx={{ 
//                   mt: 3,
//                   textAlign: 'center',
//                   maxWidth: '80%'
//                 }}>
//                   Supported formats: JPEG, PNG. Maximum file size: 5MB.
//                 </Typography>
//               </UploadPreview>
//             </Grid>
//           </Grid>
//         </StyledUploadContainer>

//         {/* <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
//   {!isRecording ? (
//     <Button
//       variant="outlined"
//       startIcon={<Mic />}
//       onClick={() => {
//         startRecording();
//         setIsRecording(true);
//       }}
//       sx={{ borderColor: "#009cad", color: "#009cad" }}
//     >
//       Record Notes
//     </Button>
//   ) : (
//     <Button
//       variant="contained"
//       startIcon={<Stop />}
//       onClick={() => {
//         stopRecording();
//         setIsRecording(false);
//       }}
//       sx={{ backgroundColor: "#ff4444" }}
//     >
//       Stop Recording
//     </Button>
//   )}
  
//   {audioBlob && (
//     <Button
//       variant="outlined"
//       startIcon={<PlayArrow />}
//       onClick={() => {
//         const audioUrl = URL.createObjectURL(audioBlob);
//         const audio = new Audio(audioUrl);
//         audio.play();
//       }}
//       sx={{ borderColor: "#009cad", color: "#009cad" }}
//     >
//       Play Recording
//     </Button>
//   )}
// </Box> */}

// {transcription && (
//   <Box sx={{ mt: 2, p: 2, border: '1px dashed #009cad', borderRadius: 2 }}>
//     <Typography variant="subtitle2" color="textSecondary">
//       Transcription Preview:
//     </Typography>
//     <Typography variant="body1" sx={{ mt: 1 }}>
//       {transcription}
//     </Typography>
//   </Box>
// )}

//         <Box sx={{ 
//           display: 'flex',
//           gap: 2,
//           mt: 3,
//           width: '90%',
//           maxWidth: '1200px',
//           justifyContent: 'flex-end'
//         }}>
//           <Button
//             variant="contained"
//             size="large"
//             onClick={handleUpload}
//             disabled={loading || !selectedFile || (patientType === "existing" && !selectedPatient) || (patientType === "new" && (!newPatient.name || !newPatient.age || !newPatient.gender || !newPatient.contact))}
//             sx={{ px: 5 , backgroundColor: "#009cad"}}
//             startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
//           >
//             {loading ? 'Processing...' : 'Analyze Scan'}
//           </Button>
//         </Box>

//         <Dialog 
//           open={openDialog} 
//           onClose={() => setOpenDialog(false)}
//           maxWidth="sm"
//           fullWidth
//         >
//           <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//             <SuccessIcon color="success" />
//             <span>Upload Successful</span>
//           </DialogTitle>
//           <DialogContent>
//             <Box sx={{ 
//               display: 'flex',
//               flexDirection: 'column',
//               alignItems: 'center',
//               py: 3
//             }}>
//               <CheckCircleIcon color="success" sx={{ fontSize: 60, mb: 2 }} />
//               <Typography variant="h6" gutterBottom>
//                 Scan Analysis Complete!
//               </Typography>
//               <Typography color="text.secondary">
//                 Redirecting to results page...
//               </Typography>
//             </Box>
//           </DialogContent>
//           <DialogActions>
//             <Button onClick={() => setOpenDialog(false)} color="primary">
//               Close
//             </Button>
//           </DialogActions>
//         </Dialog>

//         <Dialog 
//           open={openPopup} 
//           onClose={() => setOpenPopup(false)}
//           maxWidth="sm"
//           fullWidth
//         >
//           <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//             <ErrorIcon color="error" />
//             <span>Error</span>
//           </DialogTitle>
//           <DialogContent>
//             <Box sx={{ py: 2 }}>
//               <Typography>{errorPopup}</Typography>
//             </Box>
//           </DialogContent>
//           <DialogActions>
//             <Button
//               onClick={() => setOpenPopup(false)}
//               color="primary"
//               autoFocus
//             >
//               OK
//             </Button>
//           </DialogActions>
//         </Dialog>
//       </StyledContainer>
// </Container>

      

//       <Footer />
//     </>
//   );
// };

// export default Main;