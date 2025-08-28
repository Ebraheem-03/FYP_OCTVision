import MedicineMention from './MedicineMention';
import { Save, PictureAsPdf } from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import Breadcrumbs from '../Breadcrumbs';
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Button,
  Paper,
  Divider,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  LinearProgress,
  Fade,
  Container,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Snackbar,
  Alert
} from "@mui/material";
import {
  Person as PersonIcon,
  MedicalServices as DoctorIcon,
  Assignment as ReportIcon,
  Image as ImageIcon,
  Home as HomeIcon,
  CloudUpload as UploadIcon,
  Description as DescriptionIcon,
  LocalHospital as ConditionIcon,
  Verified as ConfidenceIcon,
  Warning as SeverityIcon,
  PieChart as AreaIcon,
  CheckCircle as NormalIcon
} from "@mui/icons-material";
import axios from "axios";
import { blue, grey } from '@mui/material/colors';

const ResultPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const resultData = location.state;

  const isNormal = resultData?.classification?.class?.toLowerCase() === 'normal';
  const hasAbnormality = ['cnv', 'drusen', 'dme'].includes(resultData?.classification?.class?.toLowerCase());

  const cleanAssessmentText = (text) => {
    if (!text) return '';
    let cleanedText = text.replace(/\*\*/g, '');
    cleanedText = cleanedText
      .replace(/Ophthalmology OCT Report[\s\S]*?Patient Information:[\s\S]*?(?=\n\w)/, '')
      .replace(/Introduction:[\s\S]*?(?=\n\w)/, '')
      .replace(/Patient Information:[\s\S]*?(?=\n\w)/, '')
      .replace(/Conclusion:[\s\S]*/g, '')
      .replace(/Condition:/g, '')
      .replace(/Implications:/g, '')
      .replace(/Recommendations:/g, '');
    cleanedText = cleanedText
      .replace(/\n\s*\n\s*\n+/g, '\n\n')
      .trim();
    return cleanedText;
  };

  const [soapNote, setSoapNote] = useState({
    subjective: location.state?.doctorNotes || '',
    objective: location.state?.classification?.class || '',
    assessment: cleanAssessmentText(location.state?.report || ''),
    plan: '',
    diseaseCategory: location.state?.classification?.class || ''
  });

  const [mentionAnchorEl, setMentionAnchorEl] = useState(null);
  const [mentionSearch, setMentionSearch] = useState('');
  const [mentionPosition, setMentionPosition] = useState({ start: -1, end: -1 });
  const [allMedicines, setAllMedicines] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [heatmapRef, setHeatmapRef] = useState('');
  const [heatmapAnimationRef, setHeatmapAnimationRef] = useState('');
  const [heatmapLoading, setHeatmapLoading] = useState(true);
  const [heatmapAnimationLoading, setHeatmapAnimationLoading] = useState(true);

  useEffect(() => {
    const fetchAllMedicines = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/marketplace');
        setAllMedicines(response.data);
      } catch (error) {
        console.error('Error fetching medicines:', error);
      }
    };
    fetchAllMedicines();
  }, []);

  useEffect(() => {
    if (resultData?.Scans?.length > 0) {
      const latestScan = resultData.Scans[resultData.Scans.length - 1];
      setHeatmapLoading(true);
      setHeatmapAnimationLoading(true);
      setHeatmapRef(latestScan.heatmap_ref);
      setHeatmapAnimationRef(latestScan.heatmap_animation_ref);
    }
  }, [resultData]);

  const handlePlanChange = (e) => {
    const value = e.target.value;
    setSoapNote({...soapNote, plan: value});
    
    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = value.substring(0, cursorPos);
    const lastAtPos = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtPos >= 0 && 
        (cursorPos === lastAtPos + 1 || 
         /^[a-zA-Z0-9]*$/.test(textBeforeCursor.substring(lastAtPos + 1)))) {
      const searchTerm = textBeforeCursor.substring(lastAtPos + 1);
      setMentionSearch(searchTerm);
      setMentionPosition({ start: lastAtPos, end: cursorPos });
      setMentionAnchorEl(e.target);
    } else {
      setMentionAnchorEl(null);
    }
  };

  const handleMedicineSelect = (medicineName) => {
    const { start, end } = mentionPosition;
    const currentText = soapNote.plan;
    const newText = currentText.substring(0, start) + medicineName + currentText.substring(end);
    
    setSoapNote({...soapNote, plan: newText});
    setMentionAnchorEl(null);
    setMentionSearch('');
    
    setTimeout(() => {
      const textField = document.querySelector('[placeholder*="Use @ to mention medicines"]');
      if (textField) {
        const newCursorPos = start + medicineName.length;
        textField.focus();
        textField.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const handleMentionClose = () => {
    setMentionAnchorEl(null);
    setMentionSearch('');
  };

  const handleSaveSOAP = async () => {
    setIsSaving(true);
    try {
      const cleanedAssessment = soapNote.assessment
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/Ophthalmology OCT Report.*?Patient Information:[\s\S]*?(?=\n\n)/, '')
        .replace(/Introduction:[\s\S]*?(?=\n\n)/, '')
        .replace(/Patient Information:[\s\S]*?(?=\n\n)/, '')
        .replace(/Conclusion:[\s\S]*/g, '');

      const soapData = {
        ...soapNote,
        assessment: cleanedAssessment
      };

      const response = await axios.post(
        `http://localhost:8080/api/patients/${location.state.patient.id}/${location.state.doctor.name}/soap`,
        soapData
      );

      setSnackbarMessage('SOAP note saved successfully!');
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
      
      setSoapNote(prev => ({
        ...prev,
        subjective: '',
        plan: ''
      }));
    } catch (error) {
      console.error('Error saving SOAP note:', error);
      setSnackbarMessage('Failed to save SOAP note');
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleGeneratePDF = () => {
    const input = document.getElementById('soap-note-container');
    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`SOAP_${location.state.patient.name}_${new Date().toISOString().split('T')[0]}.pdf`);
    });
  };

  const getConfidenceValue = () => {
    if (!resultData?.classification?.confidence) return 0;
    const confidence = parseFloat(resultData.classification.confidence);
    return isNaN(confidence) ? 0 : Math.min(Math.max(confidence, 0), 1); 
  };

  const confidenceValue = getConfidenceValue();
  const confidencePercentage = Math.round(confidenceValue * 100);

  const formatReportText = (text) => {
    if (!text) return null;
    return text.split('\n').map((paragraph, i) => {
      if (!paragraph.trim()) return null;
      return (
        <Typography key={i} variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
          {paragraph}
        </Typography>
      );
    });
  };

  if (!resultData) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Fade in={true}>
          <Box textAlign="center" p={4}>
            <Typography variant={isMobile ? "h5" : "h4"} color="textSecondary" gutterBottom>
              No Prediction Data Found
            </Typography>
            <Typography variant="body1" color="textSecondary" paragraph>
              It seems you arrived here without any prediction data. Please upload a scan to get results.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              size={isMobile ? "medium" : "large"}
              startIcon={<HomeIcon />}
              onClick={() => navigate("/")}
              sx={{ mt: 3 }}
            >
              Return Home
            </Button>
          </Box>
        </Fade>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: isMobile ? 0 : 1, px: isMobile ? 0 : 2 }}>
      <Fade in={true}>
        <Box>
          <Box textAlign="center" mb={isMobile ? 3 : 6} px={isMobile ? 2 : 0}>
            <Typography 
              variant={isMobile ? "h4" : "h3"} 
              component="h1" 
              fontWeight="bold" 
              color={isNormal ? "#009cad" : "#009cad"}
              sx={{ 
                mb: 1,
                textShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                letterSpacing: '0.5px',
                fontSize: isMobile ? '1.8rem' : '2.4rem'
              }}
            >
              Ophthalmology OCT Report
            </Typography>
            {isNormal && (
              <Typography variant="h6"  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <NormalIcon fontSize="medium" />
                No abnormalities detected
              </Typography>
            )}
          </Box>

          <Grid container spacing={isMobile ? 0 : 4}>
            {/* Left Sidebar */}
            <Grid item xs={12} md={4} sx={{
              position: isTablet ? 'static' : 'sticky',
              top: 20,
              height: isTablet ? 'auto' : 'calc(100vh - 40px)',
              overflowY: 'auto',
              alignSelf: 'flex-start',
              mb: isMobile ? 3 : 0
            }}>
              <Card elevation={isMobile ? 0 : 3} sx={{ 
                borderRadius: isMobile ? 0 : 3,
                height: '100%',
                boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                border: isMobile ? 'none' : undefined,
                borderLeft: isNormal ? '4px solid #009cad' : undefined
              }}>
                <CardContent sx={{ p: isMobile ? 2 : 3, flex: 1 }}>
                  {/* Patient Section */}
                  <Box display="flex" alignItems="center" mb={2}>
                    <Avatar sx={{ 
                      bgcolor: isNormal ? "#009cad" : "#009cad", 
                      mr: 2,
                      width: isMobile ? 40 : 48,
                      height: isMobile ? 40 : 48
                    }}>
                      <PersonIcon fontSize={isMobile ? "small" : "medium"} />
                    </Avatar>
                    <Typography variant={isMobile ? "h6" : "h5"} fontWeight="600">Patient Information</Typography>
                  </Box>

                  <Box sx={{ 
                    mb: 1,
                    p: 2,
                    backgroundColor: 'lightgray',
                    borderRadius: 2
                  }}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Full Name
                    </Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {resultData.patient?.name || "Not specified"}
                    </Typography>
                  </Box>

                  <Box sx={{ 
                    mb: 1,
                    p: 2,
                    backgroundColor: 'lightgray',
                    borderRadius: 2
                  }}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Patient ID
                    </Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {resultData.patient?.id || "Not specified"}
                    </Typography>
                  </Box>

                  <Divider sx={{ 
                    my: 1, 
                    borderColor: 'rgba(0,0,0,0.08)',
                    borderBottomWidth: '2px'
                  }} />

                  {/* Doctor Section */}
                  <Box display="flex" alignItems="center" mb={2}>
                    <Avatar sx={{ 
                      bgcolor: isNormal ? "#009cad" : "#009cad", 
                      mr: 2,
                      width: isMobile ? 40 : 48,
                      height: isMobile ? 40 : 48
                    }}>
                      <DoctorIcon fontSize={isMobile ? "small" : "medium"} />
                    </Avatar>
                    <Typography variant={isMobile ? "h6" : "h5"} fontWeight="600">Doctor Information</Typography>
                  </Box>

                  <Box sx={{ 
                    mb: 1,
                    p: 2,
                    backgroundColor: 'lightgray',
                    borderRadius: 2
                  }}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Doctor Name
                    </Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {resultData.doctor?.name || "Not specified"}
                    </Typography>
                  </Box>

                  <Box sx={{ 
                    p: 2,
                    backgroundColor: 'lightgray',
                    borderRadius: 2
                  }}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Doctor ID
                    </Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {resultData.doctor?.id || "Not specified"}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Main Content Area */}
            <Grid item xs={12} md={8}>
              {/* Diagnosis Summary Card */}
              <Card elevation={isMobile ? 0 : 3} sx={{ 
                borderRadius: isMobile ? 0 : 3, 
                mb: isMobile ? 2 : 4,
                boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
                border: isMobile ? 'none' : undefined,
                borderLeft: isNormal ? '4px solid #009cad' : undefined
              }}>
                <CardContent sx={{ p: isMobile ? 2 : 4 }}>
                  <Typography 
                    variant={isMobile ? "h6" : "h5"} 
                    gutterBottom 
                    fontWeight="bold" 
                    color={isNormal ? "#009cad" : "black"}
                    sx={{ mb: 3 }}
                  >
                    <ConditionIcon sx={{ 
                      verticalAlign: 'middle', 
                      mr: 1.5,
                      fontSize: isMobile ? '24px' : '28px',
                      color: isNormal ? "#009cad" : "#009cad"
                    }} />
                    {isNormal ? "Scan Results" : "Diagnosis Summary"}
                  </Typography>

                  <Grid container spacing={isMobile ? 1 : 3}>
                    {/* Condition */}
                    <Grid item xs={12} sm={6} md={isNormal ? 6 : 3}>
                      <Paper elevation={0} sx={{ 
                        p: isMobile ? 1.5 : 2.5, 
                        borderRadius: 3, 
                        height: '100%',
                        border: '1px solid',
                        borderColor: 'divider',
                        backgroundColor: theme.palette.background.paper
                      }}>
                        <Box display="flex" alignItems="center" mb={1.5}>
                          {isNormal ? (
                            <NormalIcon sx={{ 
                              color: theme.palette.text.secondary, 
                              mr: 1,
                              fontSize: isMobile ? '18px' : '20px'
                            }} />
                          ) : (
                            <DescriptionIcon sx={{ 
                              color: theme.palette.text.secondary, 
                              mr: 1,
                              fontSize: isMobile ? '18px' : '20px'
                            }} />
                          )}
                          <Typography variant="subtitle2" color="textSecondary">
                            {isNormal ? "Result" : "Condition"}
                          </Typography>
                        </Box>
                        <Chip
                          label={resultData.classification?.class || "Unknown"}
                          size={isMobile ? "small" : "medium"}
                          sx={{ 
                            fontWeight: "bold",
                            fontSize: isMobile ? '0.75rem' : '0.875rem',
                            height: isMobile ? '24px' : '28px',
                            backgroundColor: isNormal ? "#009cad" : "#009cad",
                            color: "#fff"
                          }}
                        />
                      </Paper>
                    </Grid>

                    {/* Confidence Level */}
                    <Grid item xs={12} sm={6} md={isNormal ? 6 : 3}>
                      <Paper elevation={0} sx={{ 
                        p: isMobile ? 1.5 : 2.5, 
                        borderRadius: 3, 
                        height: '100%',
                        border: '1px solid',
                        borderColor: 'divider',
                        backgroundColor: theme.palette.background.paper
                      }}>
                        <Box display="flex" alignItems="center" mb={1.5}>
                          <ConfidenceIcon sx={{ 
                            color: theme.palette.text.secondary, 
                            mr: 1,
                            fontSize: isMobile ? '18px' : '20px'
                          }} />
                          <Typography variant="subtitle2" color="textSecondary">
                            Confidence
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center">
                          <Box width="100%" mr={1.5}>
                            <LinearProgress
                              variant="determinate"
                              value={confidenceValue * 100}
                              sx={{ 
                                height: 8, 
                                borderRadius: 4,
                                backgroundColor: 'rgba(0, 0, 0, 0.05)',
                                '& .MuiLinearProgress-bar': {
                                  backgroundColor: isNormal ? "#009cad" : "#009cad",
                                }
                              }}
                            />
                          </Box>
                          <Typography variant="body2" fontWeight="bold">
                            {confidencePercentage}%
                          </Typography>
                        </Box>
                      </Paper>
                    </Grid>

                    {/* Only show Severity and Activation Area if not normal */}
                    {!isNormal && (
                      <>
                        {/* Severity */}
                        <Grid item xs={12} sm={6} md={3}>
                          <Paper elevation={0} sx={{ 
                            p: isMobile ? 1.5 : 2.5, 
                            borderRadius: 3, 
                            height: '100%',
                            border: '1px solid',
                            borderColor: 'divider',
                            backgroundColor: theme.palette.background.paper
                          }}>
                            <Box display="flex" alignItems="center" mb={1.5}>
                              <SeverityIcon sx={{ 
                                color: theme.palette.text.secondary, 
                                mr: 1,
                                fontSize: isMobile ? '18px' : '20px'
                              }} />
                              <Typography variant="subtitle2" color="textSecondary">
                                Severity
                              </Typography>
                            </Box>
                            <Typography variant={isMobile ? "body1" : "h6"} fontWeight="bold" sx={{ 
                              color: "#009cad"
                            }}>
                              {resultData.severity || "Not specified"}
                            </Typography>
                          </Paper>
                        </Grid>

                        {/* Activation Area */}
                        <Grid item xs={12} sm={6} md={3}>
                          <Paper elevation={0} sx={{ 
                            p: isMobile ? 1.5 : 2.5, 
                            borderRadius: 3, 
                            height: '100%',
                            border: '1px solid',
                            borderColor: 'divider',
                            backgroundColor: theme.palette.background.paper
                          }}>
                            <Box display="flex" alignItems="center" mb={1.5}>
                              <AreaIcon sx={{ 
                                color: theme.palette.text.secondary, 
                                mr: 1,
                                fontSize: isMobile ? '18px' : '20px'
                              }} />
                              <Typography variant="subtitle2" color="textSecondary">
                                Activation Area
                              </Typography>
                            </Box>
                            <Typography variant={isMobile ? "body1" : "h6"} fontWeight="bold">
                              {resultData.activation_area_percent || "Not specified"}
                            </Typography>
                          </Paper>
                        </Grid>
                      </>
                    )}
                  </Grid>

                  {/* Additional message for normal results */}
                  {isNormal && (
                    <Box mt={3} p={2} sx={{
                      borderRadius: 2,
                      borderLeft: '4px solid #009cad'
                    }}>
                      <Typography variant="body1"  sx={{ lineHeight: 1.6 }}>
                        The OCT scan appears normal with no signs of abnormalities. No immediate treatment is required, 
                        but regular eye check-ups are recommended as part of routine eye care.
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>

              {/* Only show SOAP Notes and Visualizations if not normal */}
              {hasAbnormality && (
                <>
                  {/* Detailed Analysis Card */}
                  {resultData.report && (
                    <Card elevation={isMobile ? 0 : 3} sx={{ 
                      borderRadius: isMobile ? 0 : 3, 
                      mb: isMobile ? 2 : 4,
                      boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
                      border: isMobile ? 'none' : undefined
                    }} id="soap-note-container">
                      <CardContent sx={{ p: 0 }}>
                        <Box 
                          display="flex" 
                          alignItems="center" 
                          p={isMobile ? 2 : 3}
                          sx={{
                            backgroundColor: "#009cad",
                            borderTopLeftRadius: isMobile ? 0 : '12px',
                            borderTopRightRadius: isMobile ? 0 : '12px'
                          }}
                        >
                          <Avatar sx={{ 
                            bgcolor: "white", 
                            mr: 2,
                            width: isMobile ? 40 : 48,
                            height: isMobile ? 40 : 48,
                            color: "#009cad"
                          }}>
                            <ReportIcon fontSize={isMobile ? "small" : "medium"} />
                          </Avatar>
                          <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold" color="white">
                            SOAP Notes
                          </Typography>
                        </Box>
                        
                        <Box p={isMobile ? 2 : 4}>
                          {/* Patient and Doctor Information */}
                          <Paper elevation={0} sx={{ 
                            p: isMobile ? 1.5 : 3, 
                            mb: isMobile ? 2 : 4,
                            borderRadius: 2,
                            backgroundColor: '#f5f5f5',
                            borderLeft: '4px solid #009cad'
                          }}>
                            <Grid container spacing={isMobile ? 1 : 2}>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle1" fontWeight="600" color="#009cad">
                                  Patient Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.patient?.name || "Not specified"}</span>
                                </Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle1" fontWeight="600" color="#009cad">
                                  Doctor Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.doctor?.name || "Not specified"}</span>
                                </Typography>
                              </Grid>
                            </Grid>
                          </Paper>

                          {/* SOAP Sections */}
                          <Box sx={{ 
                            border: '1px solid #e0e0e0',
                            borderRadius: 2,
                            overflow: 'hidden'
                          }}>
                            {/* Subjective */}
                            <Box sx={{ 
                              borderBottom: '1px solid #e0e0e0',
                              backgroundColor: '#f9f9f9'
                            }}>
                              <Box sx={{ 
                                p: isMobile ? 1 : 2,
                                backgroundColor: '#009cad10',
                                borderLeft: '4px solid #009cad',
                                display: 'flex',
                                alignItems: 'center',
                                gap: isMobile ? 1 : 2
                              }}>
                                <Box sx={{
                                  width: isMobile ? 28 : 32,
                                  height: isMobile ? 28 : 32,
                                  bgcolor: '#009cad',
                                  color: 'white',
                                  borderRadius: '50%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 'bold',
                                  fontSize: isMobile ? '0.875rem' : '1rem'
                                }}>
                                  S
                                </Box>
                                <Box>
                                  <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
                                    Subjective
                                  </Typography>
                                  <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
                                    Patient's symptoms and concerns
                                  </Typography>
                                </Box>
                              </Box>
                              <Box p={isMobile ? 1 : 2}>
                                <TextField
                                  fullWidth
                                  multiline
                                  rows={isMobile ? 2 : 4}
                                  value={soapNote.subjective}
                                  onChange={(e) => setSoapNote({...soapNote, subjective: e.target.value})}
                                  variant="outlined"
                                  placeholder="Enter patient's symptoms and concerns..."
                                  size={isMobile ? "small" : "medium"}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      '& fieldset': {
                                        borderColor: '#e0e0e0',
                                      },
                                      '&:hover fieldset': {
                                        borderColor: '#009cad',
                                      },
                                    }
                                  }}
                                />
                              </Box>
                            </Box>

                            {/* Objective */}
                            <Box sx={{ 
                              borderBottom: '1px solid #e0e0e0',
                              backgroundColor: '#f9f9f9'
                            }}>
                              <Box sx={{ 
                                p: isMobile ? 1 : 2,
                                backgroundColor: '#009cad10',
                                borderLeft: '4px solid #009cad',
                                display: 'flex',
                                alignItems: 'center',
                                gap: isMobile ? 1 : 2
                              }}>
                                <Box sx={{
                                  width: isMobile ? 28 : 32,
                                  height: isMobile ? 28 : 32,
                                  bgcolor: '#009cad',
                                  color: 'white',
                                  borderRadius: '50%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 'bold',
                                  fontSize: isMobile ? '0.875rem' : '1rem'
                                }}>
                                  O
                                </Box>
                                <Box>
                                  <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
                                    Objective
                                  </Typography>
                                  <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
                                    Clinical findings and measurements
                                  </Typography>
                                </Box>
                              </Box>
                              <Box p={isMobile ? 1 : 2}>
                                <TextField
                                  fullWidth
                                  multiline
                                  rows={isMobile ? 2 : 4}
                                  value={soapNote.objective}
                                  onChange={(e) => setSoapNote({...soapNote, objective: e.target.value})}
                                  variant="outlined"
                                  placeholder="Enter clinical findings and measurements..."
                                  size={isMobile ? "small" : "medium"}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      '& fieldset': {
                                        borderColor: '#e0e0e0',
                                      },
                                      '&:hover fieldset': {
                                        borderColor: '#009cad',
                                      },
                                    }
                                  }}
                                />
                              </Box>
                            </Box>

                            {/* Assessment */}
                            <Box sx={{ 
                              borderBottom: '1px solid #e0e0e0',
                              backgroundColor: '#f9f9f9'
                            }}>
                              <Box sx={{ 
                                p: isMobile ? 1 : 2,
                                backgroundColor: '#009cad10',
                                borderLeft: '4px solid #009cad',
                                display: 'flex',
                                alignItems: 'center',
                                gap: isMobile ? 1 : 2
                              }}>
                                <Box sx={{
                                  width: isMobile ? 28 : 32,
                                  height: isMobile ? 28 : 32,
                                  bgcolor: '#009cad',
                                  color: 'white',
                                  borderRadius: '50%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 'bold',
                                  fontSize: isMobile ? '0.875rem' : '1rem'
                                }}>
                                  A
                                </Box>
                                <Box>
                                  <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
                                    Assessment
                                  </Typography>
                                  <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
                                    Diagnosis and analysis
                                  </Typography>
                                </Box>
                              </Box>
                              <Box p={isMobile ? 1 : 2}>
                                <TextField
                                  fullWidth
                                  multiline
                                  rows={isMobile ? 3 : 6}
                                  value={soapNote.assessment}
                                  onChange={(e) => setSoapNote({...soapNote, assessment: e.target.value})}
                                  variant="outlined"
                                  placeholder="Enter diagnosis and analysis..."
                                  size={isMobile ? "small" : "medium"}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      '& fieldset': {
                                        borderColor: '#e0e0e0',
                                      },
                                      '&:hover fieldset': {
                                        borderColor: '#009cad',
                                      },
                                    }
                                  }}
                                />
                              </Box>
                            </Box>

                            {/* Plan */}
                            <Box sx={{ backgroundColor: '#f9f9f9' }}>
                              <Box sx={{ 
                                p: isMobile ? 1 : 2,
                                backgroundColor: '#009cad10',
                                borderLeft: '4px solid #009cad',
                                display: 'flex',
                                alignItems: 'center',
                                gap: isMobile ? 1 : 2
                              }}>
                                <Box sx={{
                                  width: isMobile ? 28 : 32,
                                  height: isMobile ? 28 : 32,
                                  bgcolor: '#009cad',
                                  color: 'white',
                                  borderRadius: '50%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 'bold',
                                  fontSize: isMobile ? '0.875rem' : '1rem'
                                }}>
                                  P
                                </Box>
                                <Box>
                                  <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
                                    Plan
                                  </Typography>
                                  <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
                                    Treatment plan
                                  </Typography>
                                </Box>
                              </Box>
                              <Box p={isMobile ? 1 : 2}>
                                <TextField
                                  fullWidth
                                  multiline
                                  rows={isMobile ? 2 : 4}
                                  value={soapNote.plan}
                                  onChange={handlePlanChange}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Escape' || (e.key === 'Backspace' && mentionAnchorEl)) {
                                      handleMentionClose();
                                    }
                                  }}
                                  variant="outlined"
                                  placeholder="Enter treatment plan... (Use @ to mention medicines)"
                                  size={isMobile ? "small" : "medium"}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      '& fieldset': {
                                        borderColor: '#e0e0e0',
                                      },
                                      '&:hover fieldset': {
                                        borderColor: '#009cad',
                                      },
                                    }
                                  }}
                                />
                                <MedicineMention
                                  anchorEl={mentionAnchorEl}
                                  searchTerm={mentionSearch}
                                  onSelect={handleMedicineSelect}
                                  onClose={handleMentionClose}
                                />
                              </Box>
                            </Box>
                          </Box>

                          {/* Disease Category */}
                          <Box mt={isMobile ? 2 : 4}>
                            <FormControl fullWidth size={isMobile ? "small" : "medium"}>
                              <InputLabel sx={{ color: '#009cad' }}>Disease Category</InputLabel>
                              <Select
                                value={soapNote.diseaseCategory}
                                onChange={(e) => setSoapNote({...soapNote, diseaseCategory: e.target.value})}
                                label="Disease Category"
                                sx={{
                                  '& .MuiOutlinedInput-notchedOutline': {
                                    borderColor: '#e0e0e0',
                                  },
                                  '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: '#009cad',
                                  },
                                }}
                              >
                                <MenuItem value="Drusen">Drusen</MenuItem>
                                <MenuItem value="CNV">Choroidal Neovascularization (CNV)</MenuItem>
                                <MenuItem value="DME">Diabetic Macular Edema (DME)</MenuItem>
                                <MenuItem value="Normal">Normal</MenuItem>
                              </Select>
                            </FormControl>
                          </Box>
                          
                          {/* Action Buttons */}
                          <Box sx={{ 
                            display: 'flex', 
                            justifyContent: isMobile ? 'center' : 'flex-end', 
                            gap: 2, 
                            mt: isMobile ? 3 : 4,
                            pt: 3,
                            borderTop: '1px solid #e0e0e0',
                            flexDirection: isMobile ? 'column' : 'row'
                          }}>
                            <Button
                              variant="outlined"
                              startIcon={<PictureAsPdf />}
                              onClick={handleGeneratePDF}
                              size={isMobile ? "medium" : "large"}
                              sx={{ 
                                color: '#d32f2f',
                                borderColor: '#d32f2f',
                                '&:hover': {
                                  backgroundColor: '#d32f2f10',
                                  borderColor: '#b71c1c'
                                },
                                width: isMobile ? '100%' : 'auto'
                              }}
                            >
                              Export PDF
                            </Button>
                            <Button
                              variant="contained"
                              startIcon={isSaving ? <CircularProgress size={20} color="inherit" /> : <Save />}
                              onClick={handleSaveSOAP}
                              disabled={isSaving}
                              size={isMobile ? "medium" : "large"}
                              sx={{ 
                                backgroundColor: "#009cad",
                                '&:hover': { 
                                  backgroundColor: "#007a8a",
                                  boxShadow: '0px 2px 4px rgba(0, 156, 173, 0.3)'
                                },
                                width: isMobile ? '100%' : 'auto'
                              }}
                            >
                              {isSaving ? 'Saving...' : 'Save SOAP Note'}
                            </Button>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  )}

                  {/* Visualizations Card */}
                  {(heatmapRef || heatmapAnimationRef) && (
                    <Card elevation={isMobile ? 0 : 3} sx={{ 
                      borderRadius: isMobile ? 0 : 3,
                      boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
                      border: isMobile ? 'none' : undefined
                    }}>
                      <CardContent sx={{ p: 0 }}>
                        <Box 
                          display="flex" 
                          alignItems="center" 
                          p={isMobile ? 2 : 3}
                          sx={{
                            backgroundColor: "#009cad",
                            borderTopLeftRadius: isMobile ? 0 : '12px',
                            borderTopRightRadius: isMobile ? 0 : '12px'
                          }}
                        >
                          <Avatar sx={{ 
                            bgcolor: "white", 
                            mr: 2,
                            width: isMobile ? 40 : 48,
                            height: isMobile ? 40 : 48,
                            color: "#009cad"
                          }}>
                            <ImageIcon fontSize={isMobile ? "small" : "medium"} />
                          </Avatar>
                          <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold" color="white">
                            Visualizations
                          </Typography>
                        </Box>

                        <Box p={isMobile ? 2 : 3}>
                          {/* Static Heatmap */}
                          {heatmapRef && (
                            <Box mt={2} mb={4}>
                              <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom fontWeight="600" color="text.primary">
                                Visualization - Static
                              </Typography>
                              <Paper elevation={2} sx={{ 
                                p: isMobile ? 1 : 2, 
                                borderRadius: 3,
                                backgroundColor: theme.palette.background.default,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                minHeight: isMobile ? 200 : 300
                              }}>
                                {heatmapLoading ? (
                                  <CircularProgress size={isMobile ? 40 : 60} sx={{ color: "#009cad" }} />
                                ) : null}
                                <img
                                  src={`http://localhost:8080/api/patients/scan/image/${heatmapRef}`}
                                  alt="Heatmap"
                                  onLoad={() => setHeatmapLoading(false)}
                                  onError={() => {
                                    setHeatmapLoading(false);
                                    console.error("Failed to load static heatmap");
                                  }}
                                  style={{
                                    width: "100%",
                                    borderRadius: "12px",
                                    boxShadow: theme.shadows[2],
                                    border: `1px solid ${theme.palette.divider}`,
                                    display: heatmapLoading ? 'none' : 'block',
                                    objectFit: "contain"
                                  }}
                                />
                              </Paper>
                            </Box>
                          )}

                          {/* Animated Heatmap */}
                          {heatmapAnimationRef && (
                            <Box mt={2}>
                              <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom fontWeight="600" color="text.primary">
                                Visualization - Animated
                              </Typography>
                              <Paper elevation={2} sx={{ 
                                p: isMobile ? 1 : 2, 
                                borderRadius: 3,
                                backgroundColor: theme.palette.background.default,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                minHeight: isMobile ? 200 : 300
                              }}>
                                {heatmapAnimationLoading ? (
                                  <CircularProgress size={isMobile ? 40 : 60} sx={{ color: "#009cad" }} />
                                ) : null}
                                <img
                                  src={`http://localhost:8080/api/patients/scan/image/${heatmapAnimationRef}`}
                                  alt="Animated Heatmap"
                                  onLoad={() => setHeatmapAnimationLoading(false)}
                                  onError={() => {
                                    setHeatmapAnimationLoading(false);
                                    console.error("Failed to load animated heatmap");
                                  }}
                                  style={{
                                    width: "100%",
                                    borderRadius: "12px",
                                    boxShadow: theme.shadows[2],
                                    border: `1px solid ${theme.palette.divider}`,
                                    display: heatmapAnimationLoading ? 'none' : 'block',
                                    objectFit: "contain"
                                  }}
                                />
                              </Paper>
                            </Box>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </Grid>
          </Grid>
        </Box>
      </Fade>

      {/* Snackbar for save confirmation */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ResultPage;




// import MedicineMention from './MedicineMention';
// import { Save, PictureAsPdf } from '@mui/icons-material';
// import { jsPDF } from 'jspdf';
// import html2canvas from 'html2canvas';
// import Breadcrumbs from '../Breadcrumbs';
// import React, { useState, useEffect } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import {
//   TextField,
//   FormControl,
//   InputLabel,
//   Select,
//   MenuItem,
//   Box,
//   Typography,
//   Button,
//   Paper,
//   Divider,
//   Grid,
//   Card,
//   CardContent,
//   Avatar,
//   Chip,
//   LinearProgress,
//   Fade,
//   Container,
//   useTheme,
//   useMediaQuery,
//   CircularProgress,
//   Snackbar,
//   Alert
// } from "@mui/material";
// import {
//   Person as PersonIcon,
//   MedicalServices as DoctorIcon,
//   Assignment as ReportIcon,
//   Image as ImageIcon,
//   Home as HomeIcon,
//   CloudUpload as UploadIcon,
//   Description as DescriptionIcon,
//   LocalHospital as ConditionIcon,
//   Verified as ConfidenceIcon,
//   Warning as SeverityIcon,
//   PieChart as AreaIcon
// } from "@mui/icons-material";
// import axios from "axios";

// const ResultPage = () => {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
//   const isTablet = useMediaQuery(theme.breakpoints.down('md'));
//   const location = useLocation();
//   const navigate = useNavigate();
//   const resultData = location.state;

//   const cleanAssessmentText = (text) => {
//     if (!text) return '';
//     let cleanedText = text.replace(/\*\*/g, '');
//     cleanedText = cleanedText
//       .replace(/Ophthalmology OCT Report[\s\S]*?Patient Information:[\s\S]*?(?=\n\w)/, '')
//       .replace(/Introduction:[\s\S]*?(?=\n\w)/, '')
//       .replace(/Patient Information:[\s\S]*?(?=\n\w)/, '')
//       .replace(/Conclusion:[\s\S]*/g, '')
//       .replace(/Condition:/g, '')
//       .replace(/Implications:/g, '')
//       .replace(/Recommendations:/g, '');
//     cleanedText = cleanedText
//       .replace(/\n\s*\n\s*\n+/g, '\n\n')
//       .trim();
//     return cleanedText;
//   };

//   const [soapNote, setSoapNote] = useState({
//     subjective: location.state?.doctorNotes || '',
//     objective: location.state?.classification?.class || '',
//     assessment: cleanAssessmentText(location.state?.report || ''),
//     plan: '',
//     diseaseCategory: location.state?.classification?.class || ''
//   });

//   const [mentionAnchorEl, setMentionAnchorEl] = useState(null);
//   const [mentionSearch, setMentionSearch] = useState('');
//   const [mentionPosition, setMentionPosition] = useState({ start: -1, end: -1 });
//   const [allMedicines, setAllMedicines] = useState([]);
//   const [isSaving, setIsSaving] = useState(false);
//   const [snackbarOpen, setSnackbarOpen] = useState(false);
//   const [snackbarMessage, setSnackbarMessage] = useState('');
//   const [snackbarSeverity, setSnackbarSeverity] = useState('success');
//   const [heatmapRef, setHeatmapRef] = useState('');
//   const [heatmapAnimationRef, setHeatmapAnimationRef] = useState('');
//   const [heatmapLoading, setHeatmapLoading] = useState(true);
//   const [heatmapAnimationLoading, setHeatmapAnimationLoading] = useState(true);

//   useEffect(() => {
//     const fetchAllMedicines = async () => {
//       try {
//         const response = await axios.get('http://localhost:8080/api/marketplace');
//         setAllMedicines(response.data);
//       } catch (error) {
//         console.error('Error fetching medicines:', error);
//       }
//     };
//     fetchAllMedicines();
//   }, []);

//   useEffect(() => {
//     if (resultData?.Scans?.length > 0) {
//       const latestScan = resultData.Scans[resultData.Scans.length - 1];
//       setHeatmapLoading(true);
//       setHeatmapAnimationLoading(true);
//       setHeatmapRef(latestScan.heatmap_ref);
//       setHeatmapAnimationRef(latestScan.heatmap_animation_ref);
//     }
//   }, [resultData]);

//   const handlePlanChange = (e) => {
//     const value = e.target.value;
//     setSoapNote({...soapNote, plan: value});
    
//     const cursorPos = e.target.selectionStart;
//     const textBeforeCursor = value.substring(0, cursorPos);
//     const lastAtPos = textBeforeCursor.lastIndexOf('@');
    
//     if (lastAtPos >= 0 && 
//         (cursorPos === lastAtPos + 1 || 
//          /^[a-zA-Z0-9]*$/.test(textBeforeCursor.substring(lastAtPos + 1)))) {
//       const searchTerm = textBeforeCursor.substring(lastAtPos + 1);
//       setMentionSearch(searchTerm);
//       setMentionPosition({ start: lastAtPos, end: cursorPos });
//       setMentionAnchorEl(e.target);
//     } else {
//       setMentionAnchorEl(null);
//     }
//   };

//   const handleMedicineSelect = (medicineName) => {
//     const { start, end } = mentionPosition;
//     const currentText = soapNote.plan;
//     const newText = currentText.substring(0, start) + medicineName + currentText.substring(end);
    
//     setSoapNote({...soapNote, plan: newText});
//     setMentionAnchorEl(null);
//     setMentionSearch('');
    
//     setTimeout(() => {
//       const textField = document.querySelector('[placeholder*="Use @ to mention medicines"]');
//       if (textField) {
//         const newCursorPos = start + medicineName.length;
//         textField.focus();
//         textField.setSelectionRange(newCursorPos, newCursorPos);
//       }
//     }, 0);
//   };

//   const handleMentionClose = () => {
//     setMentionAnchorEl(null);
//     setMentionSearch('');
//   };

//   const handleSaveSOAP = async () => {
//     setIsSaving(true);
//     try {
//       const cleanedAssessment = soapNote.assessment
//         .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
//         .replace(/Ophthalmology OCT Report.*?Patient Information:[\s\S]*?(?=\n\n)/, '')
//         .replace(/Introduction:[\s\S]*?(?=\n\n)/, '')
//         .replace(/Patient Information:[\s\S]*?(?=\n\n)/, '')
//         .replace(/Conclusion:[\s\S]*/g, '');

//       const soapData = {
//         ...soapNote,
//         assessment: cleanedAssessment
//       };

//       const response = await axios.post(
//         `http://localhost:8080/api/patients/${location.state.patient.id}/${location.state.doctor.name}/soap`,
//         soapData
//       );

//       setSnackbarMessage('SOAP note saved successfully!');
//       setSnackbarSeverity('success');
//       setSnackbarOpen(true);
      
//       setSoapNote(prev => ({
//         ...prev,
//         subjective: '',
//         plan: ''
//       }));
//     } catch (error) {
//       console.error('Error saving SOAP note:', error);
//       setSnackbarMessage('Failed to save SOAP note');
//       setSnackbarSeverity('error');
//       setSnackbarOpen(true);
//     } finally {
//       setIsSaving(false);
//     }
//   };
  
//   const handleGeneratePDF = () => {
//     const input = document.getElementById('soap-note-container');
//     html2canvas(input).then((canvas) => {
//       const imgData = canvas.toDataURL('image/png');
//       const pdf = new jsPDF('p', 'mm', 'a4');
//       const imgProps = pdf.getImageProperties(imgData);
//       const pdfWidth = pdf.internal.pageSize.getWidth();
//       const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
//       pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
//       pdf.save(`SOAP_${location.state.patient.name}_${new Date().toISOString().split('T')[0]}.pdf`);
//     });
//   };

//   const getConfidenceValue = () => {
//     if (!resultData?.classification?.confidence) return 0;
//     const confidence = parseFloat(resultData.classification.confidence);
//     return isNaN(confidence) ? 0 : Math.min(Math.max(confidence, 0), 1); 
//   };

//   const confidenceValue = getConfidenceValue();
//   const confidencePercentage = Math.round(confidenceValue * 100);

//   const formatReportText = (text) => {
//     if (!text) return null;
//     return text.split('\n').map((paragraph, i) => {
//       if (!paragraph.trim()) return null;
//       return (
//         <Typography key={i} variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
//           {paragraph}
//         </Typography>
//       );
//     });
//   };

//   if (!resultData) {
//     return (
//       <Container maxWidth="sm" sx={{ mt: 8 }}>
//         <Fade in={true}>
//           <Box textAlign="center" p={4}>
//             <Typography variant={isMobile ? "h5" : "h4"} color="textSecondary" gutterBottom>
//               No Prediction Data Found
//             </Typography>
//             <Typography variant="body1" color="textSecondary" paragraph>
//               It seems you arrived here without any prediction data. Please upload a scan to get results.
//             </Typography>
//             <Button
//               variant="contained"
//               color="primary"
//               size={isMobile ? "medium" : "large"}
//               startIcon={<HomeIcon />}
//               onClick={() => navigate("/")}
//               sx={{ mt: 3 }}
//             >
//               Return Home
//             </Button>
//           </Box>
//         </Fade>
//       </Container>
//     );
//   }

//   return (
//     <Container maxWidth="lg" sx={{ py: isMobile ? 0 : 1, px: isMobile ? 0 : 2 }}>
//       <Fade in={true}>
//         <Box>
//           <Box textAlign="center" mb={isMobile ? 3 : 6} px={isMobile ? 2 : 0}>
//             <Typography 
//               variant={isMobile ? "h4" : "h3"} 
//               component="h1" 
//               fontWeight="bold" 
//               color="#009cad"
//               sx={{ 
//                 mb: 1,
//                 textShadow: '0px 2px 4px rgba(0,0,0,0.1)',
//                 letterSpacing: '0.5px',
//                 fontSize: isMobile ? '1.8rem' : '2.4rem'
//               }}
//             >
//               Ophthalmology OCT Report
//             </Typography>
//           </Box>

//           <Grid container spacing={isMobile ? 0 : 4}>
//             {/* Left Sidebar */}
//             <Grid item xs={12} md={4} sx={{
//               position: isTablet ? 'static' : 'sticky',
//               top: 20,
//               height: isTablet ? 'auto' : 'calc(100vh - 40px)',
//               overflowY: 'auto',
//               alignSelf: 'flex-start',
//               mb: isMobile ? 3 : 0
//             }}>
//               <Card elevation={isMobile ? 0 : 3} sx={{ 
//                 borderRadius: isMobile ? 0 : 3,
//                 height: '100%',
//                 boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
//                 display: 'flex',
//                 flexDirection: 'column',
//                 border: isMobile ? 'none' : undefined
//               }}>
//                 <CardContent sx={{ p: isMobile ? 2 : 3, flex: 1 }}>
//                   {/* Patient Section */}
//                   <Box display="flex" alignItems="center" mb={2}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: isMobile ? 40 : 48,
//                       height: isMobile ? 40 : 48
//                     }}>
//                       <PersonIcon fontSize={isMobile ? "small" : "medium"} />
//                     </Avatar>
//                     <Typography variant={isMobile ? "h6" : "h5"} fontWeight="600">Patient Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 1,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Full Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 1,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Patient ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.id || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Divider sx={{ 
//                     my: 1, 
//                     borderColor: 'rgba(0,0,0,0.08)',
//                     borderBottomWidth: '2px'
//                   }} />

//                   {/* Doctor Section */}
//                   <Box display="flex" alignItems="center" mb={2}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: isMobile ? 40 : 48,
//                       height: isMobile ? 40 : 48
//                     }}>
//                       <DoctorIcon fontSize={isMobile ? "small" : "medium"} />
//                     </Avatar>
//                     <Typography variant={isMobile ? "h6" : "h5"} fontWeight="600">Doctor Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 1,
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.id || "Not specified"}
//                     </Typography>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>

//             {/* Main Content Area */}
//             <Grid item xs={12} md={8}>
//               {/* Diagnosis Summary Card */}
//               <Card elevation={isMobile ? 0 : 3} sx={{ 
//                 borderRadius: isMobile ? 0 : 3, 
//                 mb: isMobile ? 2 : 4,
//                 boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
//                 border: isMobile ? 'none' : undefined
//               }}>
//                 <CardContent sx={{ p: isMobile ? 2 : 4 }}>
//                   <Typography 
//                     variant={isMobile ? "h6" : "h5"} 
//                     gutterBottom 
//                     fontWeight="bold" 
//                     color="black"
//                     sx={{ mb: 3 }}
//                   >
//                     <ConditionIcon sx={{ 
//                       verticalAlign: 'middle', 
//                       mr: 1.5,
//                       fontSize: isMobile ? '24px' : '28px',
//                       color: "#009cad"
//                     }} />
//                     Diagnosis Summary
//                   </Typography>

//                   <Grid container spacing={isMobile ? 1 : 3}>
//                     {/* Condition */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: isMobile ? 1.5 : 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <DescriptionIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: isMobile ? '18px' : '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Condition
//                           </Typography>
//                         </Box>
//                         <Chip
//                           label={resultData.classification?.class || "Unknown"}
//                           size={isMobile ? "small" : "medium"}
//                           sx={{ 
//                             fontWeight: "bold",
//                             fontSize: isMobile ? '0.75rem' : '0.875rem',
//                             height: isMobile ? '24px' : '28px',
//                             backgroundColor: "#009cad",
//                             color: "#fff"
//                           }}
//                         />
//                       </Paper>
//                     </Grid>

//                     {/* Confidence Level */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: isMobile ? 1.5 : 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <ConfidenceIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: isMobile ? '18px' : '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Confidence
//                           </Typography>
//                         </Box>
//                         <Box display="flex" alignItems="center">
//                           <Box width="100%" mr={1.5}>
//                             <LinearProgress
//                               variant="determinate"
//                               value={confidenceValue * 100}
//                               sx={{ 
//                                 height: 8, 
//                                 borderRadius: 4,
//                                 backgroundColor: 'rgba(0, 0, 0, 0.05)',
//                                 '& .MuiLinearProgress-bar': {
//                                   backgroundColor: '#009cad',
//                                 }
//                               }}
//                             />
//                           </Box>
//                           <Typography variant="body2" fontWeight="bold">
//                             {confidencePercentage}%
//                           </Typography>
//                         </Box>
//                       </Paper>
//                     </Grid>

//                     {/* Severity */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: isMobile ? 1.5 : 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <SeverityIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: isMobile ? '18px' : '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Severity
//                           </Typography>
//                         </Box>
//                         <Typography variant={isMobile ? "body1" : "h6"} fontWeight="bold" sx={{ 
//                           color: "#009cad"
//                         }}>
//                           {resultData.severity || "Not specified"}
//                         </Typography>
//                       </Paper>
//                     </Grid>

//                     {/* Activation Area */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: isMobile ? 1.5 : 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <AreaIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: isMobile ? '18px' : '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Activation Area
//                           </Typography>
//                         </Box>
//                         <Typography variant={isMobile ? "body1" : "h6"} fontWeight="bold">
//                           {resultData.activation_area_percent || "Not specified"}
//                         </Typography>
//                       </Paper>
//                     </Grid>
//                   </Grid>
//                 </CardContent>
//               </Card>

//               {/* Detailed Analysis Card */}
//               {resultData.report && (
//                 <Card elevation={isMobile ? 0 : 3} sx={{ 
//                   borderRadius: isMobile ? 0 : 3, 
//                   mb: isMobile ? 2 : 4,
//                   boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
//                   border: isMobile ? 'none' : undefined
//                 }} id="soap-note-container">
//                   <CardContent sx={{ p: 0 }}>
//                     <Box 
//                       display="flex" 
//                       alignItems="center" 
//                       p={isMobile ? 2 : 3}
//                       sx={{
//                         backgroundColor: "#009cad",
//                         borderTopLeftRadius: isMobile ? 0 : '12px',
//                         borderTopRightRadius: isMobile ? 0 : '12px'
//                       }}
//                     >
//                       <Avatar sx={{ 
//                         bgcolor: "white", 
//                         mr: 2,
//                         width: isMobile ? 40 : 48,
//                         height: isMobile ? 40 : 48,
//                         color: "#009cad"
//                       }}>
//                         <ReportIcon fontSize={isMobile ? "small" : "medium"} />
//                       </Avatar>
//                       <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold" color="white">
//                         SOAP Notes
//                       </Typography>
//                     </Box>
                    
//                     <Box p={isMobile ? 2 : 4}>
//                       {/* Patient and Doctor Information */}
//                       <Paper elevation={0} sx={{ 
//                         p: isMobile ? 1.5 : 3, 
//                         mb: isMobile ? 2 : 4,
//                         borderRadius: 2,
//                         backgroundColor: '#f5f5f5',
//                         borderLeft: '4px solid #009cad'
//                       }}>
//                         <Grid container spacing={isMobile ? 1 : 2}>
//                           <Grid item xs={12} sm={6}>
//                             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//                               Patient Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.patient?.name || "Not specified"}</span>
//                             </Typography>
//                           </Grid>
//                           <Grid item xs={12} sm={6}>
//                             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//                               Doctor Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.doctor?.name || "Not specified"}</span>
//                             </Typography>
//                           </Grid>
//                         </Grid>
//                       </Paper>

//                       {/* SOAP Sections */}
//                       <Box sx={{ 
//                         border: '1px solid #e0e0e0',
//                         borderRadius: 2,
//                         overflow: 'hidden'
//                       }}>
//                         {/* Subjective */}
//                         <Box sx={{ 
//                           borderBottom: '1px solid #e0e0e0',
//                           backgroundColor: '#f9f9f9'
//                         }}>
//                           <Box sx={{ 
//                             p: isMobile ? 1 : 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: isMobile ? 1 : 2
//                           }}>
//                             <Box sx={{
//                               width: isMobile ? 28 : 32,
//                               height: isMobile ? 28 : 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold',
//                               fontSize: isMobile ? '0.875rem' : '1rem'
//                             }}>
//                               S
//                             </Box>
//                             <Box>
//                               <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
//                                 Subjective
//                               </Typography>
//                               <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
//                                 Patient's symptoms and concerns
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={isMobile ? 1 : 2}>
//                             <TextField
//                               fullWidth
//                               multiline
//                               rows={isMobile ? 2 : 4}
//                               value={soapNote.subjective}
//                               onChange={(e) => setSoapNote({...soapNote, subjective: e.target.value})}
//                               variant="outlined"
//                               placeholder="Enter patient's symptoms and concerns..."
//                               size={isMobile ? "small" : "medium"}
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             />
//                           </Box>
//                         </Box>

//                         {/* Objective */}
//                         <Box sx={{ 
//                           borderBottom: '1px solid #e0e0e0',
//                           backgroundColor: '#f9f9f9'
//                         }}>
//                           <Box sx={{ 
//                             p: isMobile ? 1 : 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: isMobile ? 1 : 2
//                           }}>
//                             <Box sx={{
//                               width: isMobile ? 28 : 32,
//                               height: isMobile ? 28 : 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold',
//                               fontSize: isMobile ? '0.875rem' : '1rem'
//                             }}>
//                               O
//                             </Box>
//                             <Box>
//                               <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
//                                 Objective
//                               </Typography>
//                               <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
//                                 Clinical findings and measurements
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={isMobile ? 1 : 2}>
//                             <TextField
//                               fullWidth
//                               multiline
//                               rows={isMobile ? 2 : 4}
//                               value={soapNote.objective}
//                               onChange={(e) => setSoapNote({...soapNote, objective: e.target.value})}
//                               variant="outlined"
//                               placeholder="Enter clinical findings and measurements..."
//                               size={isMobile ? "small" : "medium"}
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             />
//                           </Box>
//                         </Box>

//                         {/* Assessment */}
//                         <Box sx={{ 
//                           borderBottom: '1px solid #e0e0e0',
//                           backgroundColor: '#f9f9f9'
//                         }}>
//                           <Box sx={{ 
//                             p: isMobile ? 1 : 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: isMobile ? 1 : 2
//                           }}>
//                             <Box sx={{
//                               width: isMobile ? 28 : 32,
//                               height: isMobile ? 28 : 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold',
//                               fontSize: isMobile ? '0.875rem' : '1rem'
//                             }}>
//                               A
//                             </Box>
//                             <Box>
//                               <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
//                                 Assessment
//                               </Typography>
//                               <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
//                                 Diagnosis and analysis
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={isMobile ? 1 : 2}>
//                             <TextField
//                               fullWidth
//                               multiline
//                               rows={isMobile ? 3 : 6}
//                               value={soapNote.assessment}
//                               onChange={(e) => setSoapNote({...soapNote, assessment: e.target.value})}
//                               variant="outlined"
//                               placeholder="Enter diagnosis and analysis..."
//                               size={isMobile ? "small" : "medium"}
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             />
//                           </Box>
//                         </Box>

//                         {/* Plan */}
//                         <Box sx={{ backgroundColor: '#f9f9f9' }}>
//                           <Box sx={{ 
//                             p: isMobile ? 1 : 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: isMobile ? 1 : 2
//                           }}>
//                             <Box sx={{
//                               width: isMobile ? 28 : 32,
//                               height: isMobile ? 28 : 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold',
//                               fontSize: isMobile ? '0.875rem' : '1rem'
//                             }}>
//                               P
//                             </Box>
//                             <Box>
//                               <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight="600" color="#009cad">
//                                 Plan
//                               </Typography>
//                               <Typography variant={isMobile ? "caption" : "body2"} color="text.secondary">
//                                 Treatment plan
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={isMobile ? 1 : 2}>
//                             <TextField
//                               fullWidth
//                               multiline
//                               rows={isMobile ? 2 : 4}
//                               value={soapNote.plan}
//                               onChange={handlePlanChange}
//                               onKeyDown={(e) => {
//                                 if (e.key === 'Escape' || (e.key === 'Backspace' && mentionAnchorEl)) {
//                                   handleMentionClose();
//                                 }
//                               }}
//                               variant="outlined"
//                               placeholder="Enter treatment plan... (Use @ to mention medicines)"
//                               size={isMobile ? "small" : "medium"}
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             />
//                             <MedicineMention
//                               anchorEl={mentionAnchorEl}
//                               searchTerm={mentionSearch}
//                               onSelect={handleMedicineSelect}
//                               onClose={handleMentionClose}
//                             />
//                           </Box>
//                         </Box>
//                       </Box>

//                       {/* Disease Category */}
//                       <Box mt={isMobile ? 2 : 4}>
//                         <FormControl fullWidth size={isMobile ? "small" : "medium"}>
//                           <InputLabel sx={{ color: '#009cad' }}>Disease Category</InputLabel>
//                           <Select
//                             value={soapNote.diseaseCategory}
//                             onChange={(e) => setSoapNote({...soapNote, diseaseCategory: e.target.value})}
//                             label="Disease Category"
//                             sx={{
//                               '& .MuiOutlinedInput-notchedOutline': {
//                                 borderColor: '#e0e0e0',
//                               },
//                               '&:hover .MuiOutlinedInput-notchedOutline': {
//                                 borderColor: '#009cad',
//                               },
//                             }}
//                           >
//                             <MenuItem value="Drusen">Drusen</MenuItem>
//                             <MenuItem value="CNV">Choroidal Neovascularization (CNV)</MenuItem>
//                             <MenuItem value="DME">Diabetic Macular Edema (DME)</MenuItem>
//                             <MenuItem value="Normal">Normal</MenuItem>
//                           </Select>
//                         </FormControl>
//                       </Box>
                      
//                       {/* Action Buttons */}
//                       <Box sx={{ 
//                         display: 'flex', 
//                         justifyContent: isMobile ? 'center' : 'flex-end', 
//                         gap: 2, 
//                         mt: isMobile ? 3 : 4,
//                         pt: 3,
//                         borderTop: '1px solid #e0e0e0',
//                         flexDirection: isMobile ? 'column' : 'row'
//                       }}>
//                         <Button
//                           variant="outlined"
//                           startIcon={<PictureAsPdf />}
//                           onClick={handleGeneratePDF}
//                           size={isMobile ? "medium" : "large"}
//                           sx={{ 
//                             color: '#d32f2f',
//                             borderColor: '#d32f2f',
//                             '&:hover': {
//                               backgroundColor: '#d32f2f10',
//                               borderColor: '#b71c1c'
//                             },
//                             width: isMobile ? '100%' : 'auto'
//                           }}
//                         >
//                           Export PDF
//                         </Button>
//                         <Button
//                           variant="contained"
//                           startIcon={isSaving ? <CircularProgress size={20} color="inherit" /> : <Save />}
//                           onClick={handleSaveSOAP}
//                           disabled={isSaving}
//                           size={isMobile ? "medium" : "large"}
//                           sx={{ 
//                             backgroundColor: "#009cad",
//                             '&:hover': { 
//                               backgroundColor: "#007a8a",
//                               boxShadow: '0px 2px 4px rgba(0, 156, 173, 0.3)'
//                             },
//                             width: isMobile ? '100%' : 'auto'
//                           }}
//                         >
//                           {isSaving ? 'Saving...' : 'Save SOAP Note'}
//                         </Button>
//                       </Box>
//                     </Box>
//                   </CardContent>
//                 </Card>
//               )}

//               {/* Visualizations Card */}
//               {/* Visualizations Card */}
// {(heatmapRef || heatmapAnimationRef) && (
//   <Card elevation={isMobile ? 0 : 3} sx={{ 
//     borderRadius: isMobile ? 0 : 3,
//     boxShadow: isMobile ? 'none' : '0px 8px 24px rgba(0,0,0,0.08)',
//     border: isMobile ? 'none' : undefined
//   }}>
//     <CardContent sx={{ p: 0 }}>
//       <Box 
//         display="flex" 
//         alignItems="center" 
//         p={isMobile ? 2 : 3}
//         sx={{
//           backgroundColor: "#009cad",
//           borderTopLeftRadius: isMobile ? 0 : '12px',
//           borderTopRightRadius: isMobile ? 0 : '12px'
//         }}
//       >
//         <Avatar sx={{ 
//           bgcolor: "#009cad", 
//           mr: 2,
//           width: isMobile ? 40 : 48,
//           height: isMobile ? 40 : 48
//         }}>
//           <ImageIcon fontSize={isMobile ? "small" : "medium"} />
//         </Avatar>
//         <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold" color="success.contrastText">
//           Visualizations
//         </Typography>
//       </Box>

//       <Box p={isMobile ? 2 : 3}>
//         {/* Static Heatmap */}
//         {heatmapRef && (
//           <Box mt={2} mb={4}>
//             <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom fontWeight="600" color="text.primary">
//               Visualization - Static
//             </Typography>
//             <Paper elevation={2} sx={{ 
//               p: isMobile ? 1 : 2, 
//               borderRadius: 3,
//               backgroundColor: theme.palette.background.default,
//               display: 'flex',
//               justifyContent: 'center',
//               alignItems: 'center',
//               minHeight: isMobile ? 200 : 300
//             }}>
//               {heatmapLoading ? (
//                 <CircularProgress size={isMobile ? 40 : 60} sx={{ color: "#009cad" }} />
//               ) : null}
//               <img
//                 src={`http://localhost:8080/api/patients/scan/image/${heatmapRef}`}
//                 alt="Heatmap"
//                 onLoad={() => setHeatmapLoading(false)}
//                 onError={() => {
//                   setHeatmapLoading(false);
//                   console.error("Failed to load static heatmap");
//                 }}
//                 style={{
//                   width: "100%",
//                   borderRadius: "12px",
//                   boxShadow: theme.shadows[2],
//                   border: `1px solid ${theme.palette.divider}`,
//                   display: heatmapLoading ? 'none' : 'block',
//                   objectFit: "contain"
//                 }}
//               />
//             </Paper>
//           </Box>
//         )}

//         {/* Animated Heatmap */}
//         {heatmapAnimationRef && (
//           <Box mt={2}>
//             <Typography variant={isMobile ? "subtitle1" : "h6"} gutterBottom fontWeight="600" color="text.primary">
//               Visualization - Animated
//             </Typography>
//             <Paper elevation={2} sx={{ 
//               p: isMobile ? 1 : 2, 
//               borderRadius: 3,
//               backgroundColor: theme.palette.background.default,
//               display: 'flex',
//               justifyContent: 'center',
//               alignItems: 'center',
//               minHeight: isMobile ? 200 : 300
//             }}>
//               {heatmapAnimationLoading ? (
//                 <CircularProgress size={isMobile ? 40 : 60} sx={{ color: "#009cad" }} />
//               ) : null}
//               <img
//                 src={`http://localhost:8080/api/patients/scan/image/${heatmapAnimationRef}`}
//                 alt="Animated Heatmap"
//                 onLoad={() => setHeatmapAnimationLoading(false)}
//                 onError={() => {
//                   setHeatmapAnimationLoading(false);
//                   console.error("Failed to load animated heatmap");
//                 }}
//                 style={{
//                   width: "100%",
//                   borderRadius: "12px",
//                   boxShadow: theme.shadows[2],
//                   border: `1px solid ${theme.palette.divider}`,
//                   display: heatmapAnimationLoading ? 'none' : 'block',
//                   objectFit: "contain"
//                 }}
//               />
//             </Paper>
//           </Box>
//         )}
//       </Box>
//     </CardContent>
//   </Card>
// )}

//             </Grid>
//           </Grid>
//         </Box>
//       </Fade>

//       {/* Snackbar for save confirmation */}
//       <Snackbar
//         open={snackbarOpen}
//         autoHideDuration={6000}
//         onClose={() => setSnackbarOpen(false)}
//         anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
//       >
//         <Alert 
//           onClose={() => setSnackbarOpen(false)} 
//           severity={snackbarSeverity}
//           sx={{ width: '100%' }}
//         >
//           {snackbarMessage}
//         </Alert>
//       </Snackbar>
//     </Container>
//   );
// };

// export default ResultPage;










// import MedicineMention from './MedicineMention';
// import { Save, PictureAsPdf } from '@mui/icons-material';
// import { jsPDF } from 'jspdf';
// import html2canvas from 'html2canvas';
// import Breadcrumbs from '../Breadcrumbs';
// import React, { useState, useEffect } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import {
//   TextField,
//   FormControl,
//   InputLabel,
//   Select,
//   MenuItem,
//   Box,
//   Typography,
//   Button,
//   Paper,
//   Divider,
//   Grid,
//   Card,
//   CardContent,
//   Avatar,
//   Chip,
//   LinearProgress,
//   Fade,
//   Container,
//   useTheme,
//   useMediaQuery,
//   CircularProgress,
//   Snackbar,
//   Alert
// } from "@mui/material";
// import {
//   Person as PersonIcon,
//   MedicalServices as DoctorIcon,
//   Assignment as ReportIcon,
//   Image as ImageIcon,
//   Home as HomeIcon,
//   CloudUpload as UploadIcon,
//   Description as DescriptionIcon,
//   LocalHospital as ConditionIcon,
//   Verified as ConfidenceIcon,
//   Warning as SeverityIcon,
//   PieChart as AreaIcon
// } from "@mui/icons-material";
// import axios from "axios";

// const ResultPage = () => {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
//   const location = useLocation();
//   const navigate = useNavigate();
//   const resultData = location.state;

//   const cleanAssessmentText = (text) => {
//   if (!text) return '';
  
//   // First remove double asterisks
//   let cleanedText = text.replace(/\*\*/g, '');
  
//   // Remove specific sections with their content
//   cleanedText = cleanedText
//     .replace(/Ophthalmology OCT Report[\s\S]*?Patient Information:[\s\S]*?(?=\n\w)/, '')
//     .replace(/Introduction:[\s\S]*?(?=\n\w)/, '')
//     .replace(/Patient Information:[\s\S]*?(?=\n\w)/, '')
//     .replace(/Conclusion:[\s\S]*/g, '')
//     .replace(/Condition:/g, '')
//     .replace(/Implications:/g, '')
//     .replace(/Recommendations:/g, '');

//   // Clean up excessive newlines (reduce to max 2 newlines between paragraphs)
//   cleanedText = cleanedText
//     .replace(/\n\s*\n\s*\n+/g, '\n\n')  // Replace 3+ newlines with 2
//     .trim();

//   return cleanedText;
// };

//   const [soapNote, setSoapNote] = useState({
//   subjective: location.state?.doctorNotes || '',
//   objective: location.state?.classification?.class || '',
//   assessment: cleanAssessmentText(location.state?.report || ''),
//   plan: '',
//   diseaseCategory: location.state?.classification?.class || ''
// });

//   // const [soapNote, setSoapNote] = useState({
//   //   subjective: location.state?.doctorNotes || '',
//   //   objective: location.state?.classification?.class || '',
//   //   assessment: location.state?.report || '',
//   //   plan: '',
//   //   diseaseCategory: location.state?.classification?.class || ''
//   // });

//   const [mentionAnchorEl, setMentionAnchorEl] = useState(null);
//   const [mentionSearch, setMentionSearch] = useState('');
//   const [mentionPosition, setMentionPosition] = useState({ start: -1, end: -1 });
//   const [allMedicines, setAllMedicines] = useState([]);
//   const [isSaving, setIsSaving] = useState(false);
//   const [snackbarOpen, setSnackbarOpen] = useState(false);
//   const [snackbarMessage, setSnackbarMessage] = useState('');
//   const [snackbarSeverity, setSnackbarSeverity] = useState('success');
//   const [heatmapRef, setHeatmapRef] = useState('');
//   const [heatmapAnimationRef, setHeatmapAnimationRef] = useState('');
//   const [heatmapLoading, setHeatmapLoading] = useState(true);
//   const [heatmapAnimationLoading, setHeatmapAnimationLoading] = useState(true);

//   useEffect(() => {
//     const fetchAllMedicines = async () => {
//       try {
//         const response = await axios.get('http://localhost:8080/api/marketplace');
//         setAllMedicines(response.data);
//       } catch (error) {
//         console.error('Error fetching medicines:', error);
//       }
//     };
//     fetchAllMedicines();
//   }, []);

//   useEffect(() => {
//   if (resultData?.Scans?.length > 0) {
//     const latestScan = resultData.Scans[resultData.Scans.length - 1];
    
//     // Reset loading states when new refs come in
//     setHeatmapLoading(true);
//     setHeatmapAnimationLoading(true);
    
//     setHeatmapRef(latestScan.heatmap_ref);
//     setHeatmapAnimationRef(latestScan.heatmap_animation_ref);
//   }
// }, [resultData]);

//   const handlePlanChange = (e) => {
//     const value = e.target.value;
//     setSoapNote({...soapNote, plan: value});
    
//     const cursorPos = e.target.selectionStart;
//     const textBeforeCursor = value.substring(0, cursorPos);
//     const lastAtPos = textBeforeCursor.lastIndexOf('@');
    
//     if (lastAtPos >= 0 && 
//         (cursorPos === lastAtPos + 1 || 
//          /^[a-zA-Z0-9]*$/.test(textBeforeCursor.substring(lastAtPos + 1)))) {
//       const searchTerm = textBeforeCursor.substring(lastAtPos + 1);
//       setMentionSearch(searchTerm);
//       setMentionPosition({ start: lastAtPos, end: cursorPos });
//       setMentionAnchorEl(e.target);
//     } else {
//       setMentionAnchorEl(null);
//     }
//   };

//   const handleMedicineSelect = (medicineName) => {
//     const { start, end } = mentionPosition;
//     const currentText = soapNote.plan;
//     const newText = currentText.substring(0, start) + medicineName + currentText.substring(end);
    
//     setSoapNote({...soapNote, plan: newText});
//     setMentionAnchorEl(null);
//     setMentionSearch('');
    
//     setTimeout(() => {
//       const textField = document.querySelector('[placeholder*="Use @ to mention medicines"]');
//       if (textField) {
//         const newCursorPos = start + medicineName.length;
//         textField.focus();
//         textField.setSelectionRange(newCursorPos, newCursorPos);
//       }
//     }, 0);
//   };

//   const handleMentionClose = () => {
//     setMentionAnchorEl(null);
//     setMentionSearch('');
//   };
// const handleSaveSOAP = async () => {
//   setIsSaving(true);
//   try {
//     // Clean up assessment text - remove headings and format bold text
//     const cleanedAssessment = soapNote.assessment
//       .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Make text between ** bold
//       .replace(/Ophthalmology OCT Report.*?Patient Information:[\s\S]*?(?=\n\n)/, '') // Remove intro and patient info
//       .replace(/Introduction:[\s\S]*?(?=\n\n)/, '') // Remove introduction
//       .replace(/Patient Information:[\s\S]*?(?=\n\n)/, '') // Remove patient info
//       .replace(/Conclusion:[\s\S]*/g, ''); // Remove conclusion

//     const soapData = {
//       ...soapNote,
//       assessment: cleanedAssessment
//     };

//         const response = await axios.post(
//         `http://localhost:8080/api/patients/${location.state.patient.id}/${location.state.doctor.name}/soap`,
//         soapData
//       );
      
//       setSnackbarMessage('SOAP note saved successfully!');
//       setSnackbarSeverity('success');
//       setSnackbarOpen(true);
      
//       // Clear subjective and plan fields
//       setSoapNote(prev => ({
//         ...prev,
//         subjective: '',
//         plan: ''
//       }));
//     } catch (error) {
//       console.error('Error saving SOAP note:', error);
//       setSnackbarMessage('Failed to save SOAP note');
//       setSnackbarSeverity('error');
//       setSnackbarOpen(true);
//     } finally {
//       setIsSaving(false);
  
//     // Rest of the function remains the same
//     // ...
//   }
// };

//   // const handleSaveSOAP = async () => {
//   //   setIsSaving(true);
//   //   try {
//   //     // Clean up assessment text
//   //     const cleanedAssessment = soapNote.assessment
//   //       .replace(/\*\*/g, '') // Remove double asterisks
//   //       .replace(/Ophthalmology OCT Report/g, '') // Remove specific text
//   //       .replace(/Patient Information:\s*- Name:.*- ID:.*- Doctor:.*/s, '') // Remove patient info block
//   //       .replace(/Conclusion:.*/s, ''); // Remove conclusion

//   //     const soapData = {
//   //       ...soapNote,
//   //       assessment: cleanedAssessment
//   //     };

//   //     const response = await axios.post(
//   //       `http://localhost:8080/api/patients/${location.state.patient.id}/${location.state.doctor.name}/soap`,
//   //       soapData
//   //     );
      
//   //     setSnackbarMessage('SOAP note saved successfully!');
//   //     setSnackbarSeverity('success');
//   //     setSnackbarOpen(true);
      
//   //     // Clear subjective and plan fields
//   //     setSoapNote(prev => ({
//   //       ...prev,
//   //       subjective: '',
//   //       plan: ''
//   //     }));
//   //   } catch (error) {
//   //     console.error('Error saving SOAP note:', error);
//   //     setSnackbarMessage('Failed to save SOAP note');
//   //     setSnackbarSeverity('error');
//   //     setSnackbarOpen(true);
//   //   } finally {
//   //     setIsSaving(false);
//   //   }
//   // };
  
//   const handleGeneratePDF = () => {
//     const input = document.getElementById('soap-note-container');
//     html2canvas(input).then((canvas) => {
//       const imgData = canvas.toDataURL('image/png');
//       const pdf = new jsPDF('p', 'mm', 'a4');
//       const imgProps = pdf.getImageProperties(imgData);
//       const pdfWidth = pdf.internal.pageSize.getWidth();
//       const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
//       pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
//       pdf.save(`SOAP_${location.state.patient.name}_${new Date().toISOString().split('T')[0]}.pdf`);
//     });
//   };

//   const getConfidenceValue = () => {
//     if (!resultData?.classification?.confidence) return 0;
//     const confidence = parseFloat(resultData.classification.confidence);
//     return isNaN(confidence) ? 0 : Math.min(Math.max(confidence, 0), 1); 
//   };

//   const confidenceValue = getConfidenceValue();
//   const confidencePercentage = Math.round(confidenceValue * 100);

//   const formatReportText = (text) => {
//   if (!text) return null;
  
//   return text.split('\n').map((paragraph, i) => {
//     if (!paragraph.trim()) return null;
    
//     return (
//       <Typography key={i} variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
//         {paragraph}
//       </Typography>
//     );
//   });
// };

//   // const formatReportText = (text) => {
//   //   if (!text) return null;
    
//   //   return text.split('\n').map((paragraph, i) => (
//   //     <Typography key={i} variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
//   //       {paragraph.split('**').map((segment, j) => 
//   //         j % 2 === 1 ? (
//   //           <Typography key={j} component="span" fontWeight="bold" color="#009cad">
//   //             {segment}
//   //           </Typography>
//   //         ) : (
//   //           <Typography key={j} component="span">
//   //             {segment}
//   //           </Typography>
//   //         )
//   //       )}
//   //     </Typography>
//   //   ));
//   // };

//   if (!resultData) {
//     return (
//       <Container maxWidth="sm" sx={{ mt: 8 }}>
//         <Fade in={true}>
//           <Box textAlign="center" p={4}>
//             <Typography variant="h4" color="textSecondary" gutterBottom>
//               No Prediction Data Found
//             </Typography>
//             <Typography variant="body1" color="textSecondary" paragraph>
//               It seems you arrived here without any prediction data. Please upload a scan to get results.
//             </Typography>
//             <Button
//               variant="contained"
//               color="primary"
//               size="large"
//               startIcon={<HomeIcon />}
//               onClick={() => navigate("/")}
//               sx={{ mt: 3 }}
//             >
//               Return Home
//             </Button>
//           </Box>
//         </Fade>
//       </Container>
//     );
//   }

//   return (
//     <Container maxWidth="lg" sx={{ py: 1 }}>
//       {/* <Breadcrumbs /> */}
      
//       <Fade in={true}>
//         <Box>
//           <Box textAlign="center" mb={6}>
//             <Typography 
//               variant={isMobile ? "h4" : "h3"} 
//               component="h1" 
//               fontWeight="bold" 
//               color="#009cad"
//               sx={{ 
//                 mb: 1,
//                 textShadow: '0px 2px 4px rgba(0,0,0,0.1)',
//                 letterSpacing: '0.5px'
//               }}
//             >
//               Ophthalmology OCT Report
//             </Typography>
//           </Box>

//           <Grid container spacing={4}>
//             {/* Left Sidebar - Fixed Position */}
//             <Grid item xs={12} md={4} sx={{
//               position: 'sticky',
//               top: 20,
//               height: 'calc(100vh - 40px)',
//               overflowY: 'auto',
//               alignSelf: 'flex-start'
//             }}>
//               <Card elevation={3} sx={{ 
//                 borderRadius: 3,
//                 height: '100%',
//                 boxShadow: '0px 8px 24px rgba(0,0,0,0.08)',
//                 display: 'flex',
//                 flexDirection: 'column'
//               }}>
//                 <CardContent sx={{ p: 3, flex: 1 }}>
//                   {/* Patient Section */}
//                   <Box display="flex" alignItems="center" mb={2}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: 48,
//                       height: 48
//                     }}>
//                       <PersonIcon fontSize="medium" />
//                     </Avatar>
//                     <Typography variant="h5" fontWeight="600">Patient Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 1,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Full Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 1,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Patient ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.id || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Divider sx={{ 
//                     my: 1, 
//                     borderColor: 'rgba(0,0,0,0.08)',
//                     borderBottomWidth: '2px'
//                   }} />

//                   {/* Doctor Section */}
//                   <Box display="flex" alignItems="center" mb={2}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: 48,
//                       height: 48
//                     }}>
//                       <DoctorIcon fontSize="medium" />
//                     </Avatar>
//                     <Typography variant="h5" fontWeight="600">Doctor Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 1,
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.id || "Not specified"}
//                     </Typography>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>

//             {/* Main Content Area - Scrollable */}
//             <Grid item xs={12} md={8}>
//               {/* Diagnosis Summary Card */}
//               <Card elevation={3} sx={{ 
//                 borderRadius: 3, 
//                 mb: 4,
//                 boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//               }}>
//                 <CardContent sx={{ p: 4 }}>
//                   <Typography 
//                     variant="h5" 
//                     gutterBottom 
//                     fontWeight="bold" 
//                     color="black"
//                     sx={{ mb: 3 }}
//                   >
//                     <ConditionIcon sx={{ 
//                       verticalAlign: 'middle', 
//                       mr: 1.5,
//                       fontSize: '28px',
//                       color: "#009cad"
//                     }} />
//                     Diagnosis Summary
//                   </Typography>

//                   <Grid container spacing={3}>
//                     {/* Condition */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <DescriptionIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Condition
//                           </Typography>
//                         </Box>
//                         <Chip
//                           label={resultData.classification?.class || "Unknown"}
//                           size="medium"
//                           sx={{ 
//                             fontWeight: "bold",
//                             fontSize: '0.875rem',
//                             height: '28px',
//                             backgroundColor: "#009cad",
//                             color: "#fff"
//                           }}
//                         />
//                       </Paper>
//                     </Grid>

//                     {/* Confidence Level */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <ConfidenceIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Confidence
//                           </Typography>
//                         </Box>
//                         <Box display="flex" alignItems="center">
//                           <Box width="100%" mr={1.5}>
//                             <LinearProgress
//                               variant="determinate"
//                               value={confidenceValue * 100}
//                               sx={{ 
//                                 height: 8, 
//                                 borderRadius: 4,
//                                 backgroundColor: 'rgba(0, 0, 0, 0.05)',
//                                 '& .MuiLinearProgress-bar': {
//                                   backgroundColor: '#009cad',
//                                 }
//                               }}
//                             />
//                           </Box>
//                           <Typography variant="body2" fontWeight="bold">
//                             {confidencePercentage}%
//                           </Typography>
//                         </Box>
//                       </Paper>
//                     </Grid>

//                     {/* Severity */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <SeverityIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Severity
//                           </Typography>
//                         </Box>
//                         <Typography variant="h6" fontWeight="bold" sx={{ 
//                           color: "#009cad"
//                         }}>
//                           {resultData.severity || "Not specified"}
//                         </Typography>
//                       </Paper>
//                     </Grid>

//                     {/* Activation Area */}
//                     <Grid item xs={12} sm={6} md={3}>
//   <Paper elevation={0} sx={{ 
//     p: 2.5, 
//     borderRadius: 3, 
//     height: '100%',
//     border: '1px solid',
//     borderColor: 'divider',
//     backgroundColor: theme.palette.background.paper
//   }}>
//     <Box display="flex" alignItems="center" mb={1.5}>
//       <AreaIcon sx={{ 
//         color: theme.palette.text.secondary, 
//         mr: 1,
//         fontSize: '20px'
//       }} />
//       <Typography variant="subtitle2" color="textSecondary">
//         Activation Area
//       </Typography>
//     </Box>
//     <Typography variant="h6" fontWeight="bold">
//       {resultData.activation_area_percent || "Not specified"} {/* Removed one % symbol */}
//     </Typography>
//   </Paper>
// </Grid>

//                   </Grid>
//                 </CardContent>
//               </Card>

//               {/* Detailed Analysis Card */}
//               {resultData.report && (
//                 <Card elevation={3} sx={{ 
//                   borderRadius: 3, 
//                   mb: 4,
//                   boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//                 }} id="soap-note-container">
//                   <CardContent sx={{ p: 0 }}>
//                     <Box 
//                       display="flex" 
//                       alignItems="center" 
//                       p={3}
//                       sx={{
//                         backgroundColor: "#009cad",
//                         borderTopLeftRadius: '12px',
//                         borderTopRightRadius: '12px'
//                       }}
//                     >
//                       <Avatar sx={{ 
//                         bgcolor: "white", 
//                         mr: 2,
//                         width: 48,
//                         height: 48,
//                         color: "#009cad"
//                       }}>
//                         <ReportIcon fontSize="medium" />
//                       </Avatar>
//                       <Typography variant="h5" fontWeight="bold" color="white">
//                         SOAP Notes
//                       </Typography>
//                     </Box>
                    
//                     <Box p={4}>
//                       {/* Patient and Doctor Information */}
//                       <Paper elevation={0} sx={{ 
//   p: 3, 
//   mb: 4,
//   borderRadius: 2,
//   backgroundColor: '#f5f5f5',
//   borderLeft: '4px solid #009cad'
// }}>
//   <Grid container spacing={2}>
//     <Grid item xs={12} sm={6}>
//       <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//         Patient Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.patient?.name || "Not specified"}</span>
//       </Typography>
//     </Grid>
//     <Grid item xs={12} sm={6}>
//       <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//         Doctor Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.doctor?.name || "Not specified"}</span>
//       </Typography>
//     </Grid>
//   </Grid>
// </Paper>

//                       {/* SOAP Sections */}
//                       <Box sx={{ 
//                         border: '1px solid #e0e0e0',
//                         borderRadius: 2,
//                         overflow: 'hidden'
//                       }}>
//                         {/* Subjective */}
//                         <Box sx={{ 
//                           borderBottom: '1px solid #e0e0e0',
//                           backgroundColor: '#f9f9f9'
//                         }}>
//                           <Box sx={{ 
//                             p: 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: 2
//                           }}>
//                             <Box sx={{
//                               width: 32,
//                               height: 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold'
//                             }}>
//                               S
//                             </Box>
//                             <Box>
//                               <Typography variant="h6" fontWeight="600" color="#009cad">
//                                 Subjective
//                               </Typography>
//                               <Typography variant="body2" color="text.secondary">
//                                 Patient's symptoms and concerns
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={2}>
//                             <TextField
//                               fullWidth
//                               multiline
//                               rows={4}
//                               value={soapNote.subjective}
//                               onChange={(e) => setSoapNote({...soapNote, subjective: e.target.value})}
//                               variant="outlined"
//                               placeholder="Enter patient's symptoms and concerns..."
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             />
//                           </Box>
//                         </Box>

//                         {/* Objective */}
//                         <Box sx={{ 
//                           borderBottom: '1px solid #e0e0e0',
//                           backgroundColor: '#f9f9f9'
//                         }}>
//                           <Box sx={{ 
//                             p: 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: 2
//                           }}>
//                             <Box sx={{
//                               width: 32,
//                               height: 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold'
//                             }}>
//                               O
//                             </Box>
//                             <Box>
//                               <Typography variant="h6" fontWeight="600" color="#009cad">
//                                 Objective
//                               </Typography>
//                               <Typography variant="body2" color="text.secondary">
//                                 Clinical findings and measurements
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={2}>
//                             <TextField
//                               fullWidth
//                               multiline
//                               rows={4}
//                               value={soapNote.objective}
//                               onChange={(e) => setSoapNote({...soapNote, objective: e.target.value})}
//                               variant="outlined"
//                               placeholder="Enter clinical findings and measurements..."
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             />
//                           </Box>
//                         </Box>

//                         {/* Assessment */}
//                         <Box sx={{ 
//                           borderBottom: '1px solid #e0e0e0',
//                           backgroundColor: '#f9f9f9'
//                         }}>
//                           <Box sx={{ 
//                             p: 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: 2
//                           }}>
//                             <Box sx={{
//                               width: 32,
//                               height: 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold'
//                             }}>
//                               A
//                             </Box>
//                             <Box>
//                               <Typography variant="h6" fontWeight="600" color="#009cad">
//                                 Assessment
//                               </Typography>
//                               <Typography variant="body2" color="text.secondary">
//                                 Diagnosis and analysis
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={2}>
//                             <TextField
//   fullWidth
//   multiline
//   rows={6}
//   value={soapNote.assessment}
//   onChange={(e) => setSoapNote({...soapNote, assessment: e.target.value})}
//   variant="outlined"
//   placeholder="Enter diagnosis and analysis..."
//   sx={{
//     '& .MuiOutlinedInput-root': {
//       '& fieldset': {
//         borderColor: '#e0e0e0',
//       },
//       '&:hover fieldset': {
//         borderColor: '#009cad',
//       },
//     }
//   }}
// />
//                             {/* <TextField
//                               fullWidth
//                               multiline
//                               rows={6}
//                               value={soapNote.assessment}
//                               onChange={(e) => setSoapNote({...soapNote, assessment: e.target.value})}
//                               variant="outlined"
//                               placeholder="Enter diagnosis and analysis..."
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             /> */}
//                           </Box>
//                         </Box>

//                         {/* Plan */}
//                         <Box sx={{ backgroundColor: '#f9f9f9' }}>
//                           <Box sx={{ 
//                             p: 2,
//                             backgroundColor: '#009cad10',
//                             borderLeft: '4px solid #009cad',
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: 2
//                           }}>
//                             <Box sx={{
//                               width: 32,
//                               height: 32,
//                               bgcolor: '#009cad',
//                               color: 'white',
//                               borderRadius: '50%',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               fontWeight: 'bold'
//                             }}>
//                               P
//                             </Box>
//                             <Box>
//                               <Typography variant="h6" fontWeight="600" color="#009cad">
//                                 Plan
//                               </Typography>
//                               <Typography variant="body2" color="text.secondary">
//                                 Treatment plan
//                               </Typography>
//                             </Box>
//                           </Box>
//                           <Box p={2}>
//                             <TextField
//                               fullWidth
//                               multiline
//                               rows={4}
//                               value={soapNote.plan}
//                               onChange={handlePlanChange}
//                               onKeyDown={(e) => {
//                                 if (e.key === 'Escape' || (e.key === 'Backspace' && mentionAnchorEl)) {
//                                   handleMentionClose();
//                                 }
//                               }}
//                               variant="outlined"
//                               placeholder="Enter treatment plan... (Use @ to mention medicines)"
//                               sx={{
//                                 '& .MuiOutlinedInput-root': {
//                                   '& fieldset': {
//                                     borderColor: '#e0e0e0',
//                                   },
//                                   '&:hover fieldset': {
//                                     borderColor: '#009cad',
//                                   },
//                                 }
//                               }}
//                             />
//                             <MedicineMention
//                               anchorEl={mentionAnchorEl}
//                               searchTerm={mentionSearch}
//                               onSelect={handleMedicineSelect}
//                               onClose={handleMentionClose}
//                             />
//                           </Box>
//                         </Box>
//                       </Box>

//                       {/* Disease Category */}
//                       <Box mt={4}>
//                         <FormControl fullWidth>
//                           <InputLabel sx={{ color: '#009cad' }}>Disease Category</InputLabel>
//                           <Select
//                             value={soapNote.diseaseCategory}
//                             onChange={(e) => setSoapNote({...soapNote, diseaseCategory: e.target.value})}
//                             label="Disease Category"
//                             sx={{
//                               '& .MuiOutlinedInput-notchedOutline': {
//                                 borderColor: '#e0e0e0',
//                               },
//                               '&:hover .MuiOutlinedInput-notchedOutline': {
//                                 borderColor: '#009cad',
//                               },
//                             }}
//                           >
//                             <MenuItem value="Drusen">Drusen</MenuItem>
//                             <MenuItem value="CNV">Choroidal Neovascularization (CNV)</MenuItem>
//                             <MenuItem value="DME">Diabetic Macular Edema (DME)</MenuItem>
//                             <MenuItem value="Normal">Normal</MenuItem>
//                           </Select>
//                         </FormControl>
//                       </Box>
                      
//                       {/* Action Buttons */}
//                       <Box sx={{ 
//                         display: 'flex', 
//                         justifyContent: 'flex-end', 
//                         gap: 2, 
//                         mt: 4,
//                         pt: 3,
//                         borderTop: '1px solid #e0e0e0'
//                       }}>
//                         <Button
//                           variant="outlined"
//                           startIcon={<PictureAsPdf />}
//                           onClick={handleGeneratePDF}
//                           sx={{ 
//                             color: '#d32f2f',
//                             borderColor: '#d32f2f',
//                             '&:hover': {
//                               backgroundColor: '#d32f2f10',
//                               borderColor: '#b71c1c'
//                             }
//                           }}
//                         >
//                           Export PDF
//                         </Button>
//                         <Button
//                           variant="contained"
//                           startIcon={isSaving ? <CircularProgress size={20} color="inherit" /> : <Save />}
//                           onClick={handleSaveSOAP}
//                           disabled={isSaving}
//                           sx={{ 
//                             backgroundColor: "#009cad",
//                             '&:hover': { 
//                               backgroundColor: "#007a8a",
//                               boxShadow: '0px 2px 4px rgba(0, 156, 173, 0.3)'
//                             }
//                           }}
//                         >
//                           {isSaving ? 'Saving...' : 'Save SOAP Note'}
//                         </Button>
//                       </Box>
//                     </Box>
//                   </CardContent>
//                 </Card>
//               )}

//               {/* Visualizations Card */}
//               {(resultData.heatmap_base64 || resultData.heatmap_animation_base64) && (
//                 <Card elevation={3} sx={{ 
//                   borderRadius: 3,
//                   boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//                 }}>
//                   <CardContent sx={{ p: 0 }}>
//                     <Box 
//                       display="flex" 
//                       alignItems="center" 
//                       p={3}
//                       sx={{
//                         backgroundColor: "#009cad",
//                         borderTopLeftRadius: '12px',
//                         borderTopRightRadius: '12px'
//                       }}
//                     >
//                       <Avatar sx={{ 
//                         bgcolor: "#009cad", 
//                         mr: 2,
//                         width: 48,
//                         height: 48
//                       }}>
//                         <ImageIcon fontSize="medium" />
//                       </Avatar>
//                       <Typography variant="h5" fontWeight="bold" color="success.contrastText">
//                         Visualizations
//                       </Typography>
//                     </Box>

//                     <Box p={3}>
//                       {resultData.heatmap_base64 && (
//   <Box mt={2} mb={4}>
//     <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//       Visualization - Static
//     </Typography>
//     <Paper elevation={2} sx={{ 
//       p: 2, 
//       borderRadius: 3,
//       backgroundColor: theme.palette.background.default,
//       display: 'flex',
//       justifyContent: 'center',
//       alignItems: 'center',
//       minHeight: 300
//     }}>
//       {heatmapLoading ? (
//         <CircularProgress size={60} color="#009cad" />
//       ) : null}
//       <img
//         src={`http://localhost:8080/api/patients/scan/image/${heatmapRef}`}
//         alt="Heatmap"
//         style={{
//           width: "100%",
//           borderRadius: "12px",
//           boxShadow: theme.shadows[2],
//           border: `1px solid ${theme.palette.divider}`,
//           display: heatmapLoading ? 'none' : 'block'
//         }}
//         onLoad={() => setHeatmapLoading(false)}
//         onError={() => setHeatmapLoading(false)}
//       />
//     </Paper>
//   </Box>
// )}

// {resultData.heatmap_animation_base64 && (
//   <Box mt={2}>
//     <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//       Visualization - Animated
//     </Typography>
//     <Paper elevation={2} sx={{ 
//       p: 2, 
//       borderRadius: 3,
//       backgroundColor: theme.palette.background.default,
//       display: 'flex',
//       justifyContent: 'center',
//       alignItems: 'center',
//       minHeight: 300
//     }}>
//       {heatmapAnimationLoading ? (
//         <CircularProgress size={60} color="#009cad" />
//       ) : null}
//       <img
//         src={`http://localhost:8080/api/patients/scan/image/${heatmapAnimationRef}`}
//         alt="Animated Heatmap"
//         style={{
//           width: "100%",
//           borderRadius: "12px",
//           boxShadow: theme.shadows[2],
//           border: `1px solid ${theme.palette.divider}`,
//           display: heatmapAnimationLoading ? 'none' : 'block'
//         }}
//         onLoad={() => setHeatmapAnimationLoading(false)}
//         onError={() => setHeatmapAnimationLoading(false)}
//       />
//     </Paper>
//   </Box>
// )}
//                       {/* {resultData.heatmap_base64 && (
//                         <Box mt={2} mb={4}>
//                           <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//                             Visualization - Static
//                           </Typography>
//                           <Paper elevation={2} sx={{ 
//                             p: 2, 
//                             borderRadius: 3,
//                             backgroundColor: theme.palette.background.default
//                           }}>
                            
//                             <img
//                               src={`http://localhost:8080/api/patients/scan/image/${heatmapRef}`} 
//                              // src={`data:image/jpeg;base64,${resultData.heatmap_base64}`}
//                               alt="Heatmap"
//                               style={{
//                                 width: "100%",
//                                 borderRadius: "12px",
//                                 boxShadow: theme.shadows[2],
//                                 border: `1px solid ${theme.palette.divider}`
//                               }}
//                             />
//                           </Paper>
//                         </Box>
//                       )}

//                       {resultData.heatmap_animation_base64 && (
//                         <Box mt={2}>
//                           <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//                            Visualization - Animated
//                           </Typography>
//                           <Paper elevation={2} sx={{ 
//                             p: 2, 
//                             borderRadius: 3,
//                             backgroundColor: theme.palette.background.default
//                           }}>
//                             <img
//                              src={`http://localhost:8080/api/patients/scan/image/${heatmapAnimationRef}`} 
//                               // src={`data:image/gif;base64,${resultData.heatmap_animation_base64}`}
//                               alt="Animated Heatmap"
//                               style={{
//                                 width: "100%",
//                                 borderRadius: "12px",
//                                 boxShadow: theme.shadows[2],
//                                 border: `1px solid ${theme.palette.divider}`
//                               }}
//                             />
//                           </Paper>
//                         </Box>
//                       )} */}
//                     </Box>
//                   </CardContent>
//                 </Card>
//               )}
//             </Grid>
//           </Grid>
//         </Box>
//       </Fade>

//       {/* Snackbar for save confirmation */}
//       <Snackbar
//         open={snackbarOpen}
//         autoHideDuration={6000}
//         onClose={() => setSnackbarOpen(false)}
//         anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
//       >
//         <Alert 
//           onClose={() => setSnackbarOpen(false)} 
//           severity={snackbarSeverity}
//           sx={{ width: '100%' }}
//         >
//           {snackbarMessage}
//         </Alert>
//       </Snackbar>
//     </Container>
//   );
// };

// export default ResultPage;




// import MedicineMention from './MedicineMention'; // Adjust path as neede
// import { Save, PictureAsPdf } from '@mui/icons-material';
// import { jsPDF } from 'jspdf';
// import html2canvas from 'html2canvas';

// import Breadcrumbs from '../Breadcrumbs';
// import React,{useState,useEffect} from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import {
//   TextField,
//   FormControl,
//   InputLabel,
//   Select,
//   MenuItem,
//   Box,
//   Typography,
//   Button,
//   Paper,
//   Divider,
//   Grid,
//   Card,
//   CardContent,
//   Avatar,
//   Chip,
//   LinearProgress,
//   Fade,
//   Container,
//   useTheme,
//   useMediaQuery
// } from "@mui/material";
// import {
//   Person as PersonIcon,
//   MedicalServices as DoctorIcon,
//   Assignment as ReportIcon,
//   Image as ImageIcon,
//   Home as HomeIcon,
//   CloudUpload as UploadIcon,
//   Description as DescriptionIcon,
//   LocalHospital as ConditionIcon,
//   Verified as ConfidenceIcon,
//   Warning as SeverityIcon,
//   PieChart as AreaIcon
// } from "@mui/icons-material";
// import axios from "axios";


// const ResultPage = () => {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
//   const location = useLocation();
//   const navigate = useNavigate();
//   const resultData = location.state;
      
//   const [soapNote, setSoapNote] = useState({
//     subjective: location.state?.doctorNotes || '',
//     objective: location.state?.classification?.class || '',
//     assessment: location.state?.report || '',
//     plan: '',
//     diseaseCategory: location.state?.classification?.class || ''
//   });

//   const [mentionAnchorEl, setMentionAnchorEl] = useState(null);
//   const [mentionSearch, setMentionSearch] = useState('');
//   const [mentionPosition, setMentionPosition] = useState({ start: -1, end: -1 });
//   const [allMedicines, setAllMedicines] = useState([]);

// useEffect(() => {
//   const fetchAllMedicines = async () => {
//     try {
//       const response = await axios.get('http://localhost:8080/api/marketplace');
//       setAllMedicines(response.data);
//     } catch (error) {
//       console.error('Error fetching medicines:', error);
//     }
//   };
//   fetchAllMedicines();
// }, []);

// // Add this handler for the Plan textfield changes
// const handlePlanChange = (e) => {
//   const value = e.target.value;
//   setSoapNote({...soapNote, plan: value});
  
//   // Check for @ mentions
//   const cursorPos = e.target.selectionStart;
//   const textBeforeCursor = value.substring(0, cursorPos);
//   const lastAtPos = textBeforeCursor.lastIndexOf('@');
  
//   if (lastAtPos >= 0 && 
//       (cursorPos === lastAtPos + 1 || 
//        /^[a-zA-Z0-9]*$/.test(textBeforeCursor.substring(lastAtPos + 1)))) {
//     // Show mention popup - empty search term will fetch all medicines
//     const searchTerm = textBeforeCursor.substring(lastAtPos + 1);
//     setMentionSearch(searchTerm);
//     setMentionPosition({ start: lastAtPos, end: cursorPos });
//     setMentionAnchorEl(e.target);
//   } else {
//     // Hide mention popup if no valid @ mention
//     setMentionAnchorEl(null);
//   }
// };

// // Add this handler for medicine selection
// const handleMedicineSelect = (medicineName) => {
//   const { start, end } = mentionPosition;
//   const currentText = soapNote.plan;
  
//   // Replace the @mention with the selected medicine (without @)
//   const newText = currentText.substring(0, start) + medicineName + currentText.substring(end);
  
//   setSoapNote({...soapNote, plan: newText});
//   setMentionAnchorEl(null);
//   setMentionSearch('');
  
//   // Focus back on the text field after selection
//   setTimeout(() => {
//     const textField = document.querySelector('[placeholder*="Use @ to mention medicines"]');
//     if (textField) {
//       const newCursorPos = start + medicineName.length;
//       textField.focus();
//       textField.setSelectionRange(newCursorPos, newCursorPos);
//     }
//   }, 0);
// };

// // Add this handler to close the mention popup
// const handleMentionClose = () => {
//   setMentionAnchorEl(null);
//   setMentionSearch('');
// };

//   const handleSaveSOAP = async () => {
//     try {
//       const response = await axios.post(
//         `http://localhost:8080/api/patients/${location.state.patient.id}/${location.state.doctor.name}/soap`,
//         soapNote
//       );
//       alert('SOAP note saved successfully!');
//     } catch (error) {
//       console.error('Error saving SOAP note:', error);
//       alert('Failed to save SOAP note');
//     }
//   };
  
//   const handleGeneratePDF = () => {
//     const input = document.getElementById('soap-note-container');
//     html2canvas(input).then((canvas) => {
//       const imgData = canvas.toDataURL('image/png');
//       const pdf = new jsPDF('p', 'mm', 'a4');
//       const imgProps = pdf.getImageProperties(imgData);
//       const pdfWidth = pdf.internal.pageSize.getWidth();
//       const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
//       pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
//       pdf.save(`SOAP_${location.state.patient.name}_${new Date().toISOString().split('T')[0]}.pdf`);
//     });
//   };

//   const getConfidenceValue = () => {
//     if (!resultData?.classification?.confidence) return 0;
//     const confidence = parseFloat(resultData.classification.confidence);
//     return isNaN(confidence) ? 0 : Math.min(Math.max(confidence, 0), 1); 
//   };

//   const confidenceValue = getConfidenceValue();
//   const confidencePercentage = Math.round(confidenceValue * 100);

//   const formatReportText = (text) => {
//     if (!text) return null;
    
//     return text.split('\n').map((paragraph, i) => (
//       <Typography key={i} variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
//         {paragraph.split('**').map((segment, j) => 
//           j % 2 === 1 ? (
//             <Typography key={j} component="span" fontWeight="bold" color="#009cad">
//               {segment}
//             </Typography>
//           ) : (
//             <Typography key={j} component="span">
//               {segment}
//             </Typography>
//           )
//         )}
//       </Typography>
//     ));
//   };

//   if (!resultData) {
//     return (
//       <Container maxWidth="sm" sx={{ mt: 8 }}>
//         <Fade in={true}>
//           <Box textAlign="center" p={4}>
//             <Typography variant="h4" color="textSecondary" gutterBottom>
//               No Prediction Data Found
//             </Typography>
//             <Typography variant="body1" color="textSecondary" paragraph>
//               It seems you arrived here without any prediction data. Please upload a scan to get results.
//             </Typography>
//             <Button
//               variant="contained"
//               color="primary"
//               size="large"
//               startIcon={<HomeIcon />}
//               onClick={() => navigate("/")}
//               sx={{ mt: 3 }}
//             >
//               Return Home
//             </Button>
//           </Box>
//         </Fade>
//       </Container>
//     );
//   }

//   return (
//     <Container maxWidth="lg" sx={{ py: 1 }}>
//   <Breadcrumbs />
  
//   {/* Rest of your existing ResultPage content */}
//   <Fade in={true}>
//     <Box>
//       {/* ... */}
//     <Box textAlign="center" mb={6}>
//             <Typography 
//               variant={isMobile ? "h4" : "h3"} 
//               component="h1" 
//               fontWeight="bold" 
//               color="#009cad"
//               sx={{ 
//                 mb: 1,
//                 textShadow: '0px 2px 4px rgba(0,0,0,0.1)',
//                 letterSpacing: '0.5px'
//               }}
//             >
//               Ophthalmology OCT Report
//             </Typography>
//           </Box>

//           <Grid container spacing={4}>
//             {/* Patient & Doctor Information (Left Sidebar) */}
//             <Grid item xs={12} md={4}>
//               <Card elevation={3} sx={{ 
//                 borderRadius: 3,
//                 height: '100%',
//                 boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//               }}>
//                 <CardContent sx={{ p: 3 }}>
//                   {/* Patient Section */}
//                   <Box display="flex" alignItems="center" mb={3}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: 48,
//                       height: 48
//                     }}>
//                       <PersonIcon fontSize="medium" />
//                     </Avatar>
//                     <Typography variant="h5" fontWeight="600">Patient Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 2,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Full Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 3,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Patient ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.id || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Divider sx={{ 
//                     my: 3, 
//                     borderColor: 'rgba(0,0,0,0.08)',
//                     borderBottomWidth: '2px'
//                   }} />

//                   {/* Doctor Section */}
//                   <Box display="flex" alignItems="center" mb={3}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: 48,
//                       height: 48
//                     }}>
//                       <DoctorIcon fontSize="medium" />
//                     </Avatar>
//                     <Typography variant="h5" fontWeight="600">Doctor Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 2,
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.id || "Not specified"}
//                     </Typography>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>

//             {/* Main Content Area */}
//             <Grid item xs={12} md={8}>
//               {/* Diagnosis Summary Card */}
//               <Card elevation={3} sx={{ 
//                 borderRadius: 3, 
//                 mb: 4,
//                 boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//               }}>
//                 <CardContent sx={{ p: 4 }}>
//                   <Typography 
//                     variant="h5" 
//                     gutterBottom 
//                     fontWeight="bold" 
//                     color="black"
//                     sx={{ mb: 3 }}
//                   >
//                     <ConditionIcon sx={{ 
//                       verticalAlign: 'middle', 
//                       mr: 1.5,
//                       fontSize: '28px',
//                       color: "#009cad"
//                     }} />
//                     Diagnosis Summary
//                   </Typography>

//                   <Grid container spacing={3}>
//                     {/* Condition */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <DescriptionIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Condition
//                           </Typography>
//                         </Box>
//                         <Chip
//                           label={resultData.classification?.class || "Unknown"}
//                           size="medium"
//                           sx={{ 
//                             fontWeight: "bold",
//                             fontSize: '0.875rem',
//                             height: '28px',
//                             backgroundColor: "#009cad",
//                             color: "#fff"
//                           }}
//                         />
//                       </Paper>
//                     </Grid>

//                     {/* Confidence Level */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <ConfidenceIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Confidence
//                           </Typography>
//                         </Box>
//                         <Box display="flex" alignItems="center">
//   <Box width="100%" mr={1.5}>
//     <LinearProgress
//       variant="determinate"
//       value={confidenceValue * 100}
//       sx={{ 
//         height: 8, 
//         borderRadius: 4,
//         backgroundColor: 'rgba(0, 0, 0, 0.05)',
//         '& .MuiLinearProgress-bar': {
//           backgroundColor: '#009cad', // This sets the progress bar color
//         }
//       }}
//     />
//   </Box>
//   <Typography variant="body2" fontWeight="bold">
//     {confidencePercentage}%
//   </Typography>
// </Box>
//                       </Paper>
//                     </Grid>

//                     {/* Severity */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <SeverityIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Severity
//                           </Typography>
//                         </Box>
//                         <Typography variant="h6" fontWeight="bold" sx={{ 
//                           color: "#009cad"
//                             // resultData.severity === "High" ? theme.palette.error.main : 
//                             // resultData.severity === "Medium" ? theme.palette.warning.main : theme.palette.success.main
//                         }}>
//                           {resultData.severity || "Not specified"}
//                         </Typography>
//                       </Paper>
//                     </Grid>

//                     {/* Activation Area */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <AreaIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Activation Area
//                           </Typography>
//                         </Box>
//                         <Typography variant="h6" fontWeight="bold">
//                           {resultData.activation_area_percent || "Not specified"}%
//                         </Typography>
//                       </Paper>
//                     </Grid>
//                   </Grid>
//                 </CardContent>
//               </Card>

//               {/* Detailed Analysis Card */}
//               {resultData.report && (
              
// <Card elevation={3} sx={{ 
//   borderRadius: 3, 
//   mb: 4,
//   boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
// }} id="soap-note-container">
//   <CardContent sx={{ p: 0 }}>
//     <Box 
//       display="flex" 
//       alignItems="center" 
//       p={3}
//       sx={{
//         backgroundColor: "#009cad",
//         borderTopLeftRadius: '12px',
//         borderTopRightRadius: '12px'
//       }}
//     >
//       <Avatar sx={{ 
//         bgcolor: "white", 
//         mr: 2,
//         width: 48,
//         height: 48,
//         color: "#009cad"
//       }}>
//         <ReportIcon fontSize="medium" />
//       </Avatar>
//       <Typography variant="h5" fontWeight="bold" color="white">
//         SOAP Notes
//       </Typography>
//     </Box>
    
//     <Box p={4}>
//       {/* Patient and Doctor Information */}
//       <Paper elevation={0} sx={{ 
//         p: 3, 
//         mb: 4,
//         borderRadius: 2,
//         backgroundColor: '#f5f5f5',
//         borderLeft: '4px solid #009cad'
//       }}>
//         <Grid container spacing={2}>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Patient ID: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.patient?.id || "Not specified"}</span>
//             </Typography>
//           </Grid>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Patient Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.patient?.name || "Not specified"}</span>
//             </Typography>
//           </Grid>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Doctor ID: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.doctor?.id || "Not specified"}</span>
//             </Typography>
//           </Grid>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Doctor Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.doctor?.name || "Not specified"}</span>
//             </Typography>
//           </Grid>
//         </Grid>
//       </Paper>

//       {/* SOAP Sections */}
//       <Box sx={{ 
//         border: '1px solid #e0e0e0',
//         borderRadius: 2,
//         overflow: 'hidden'
//       }}>
//         {/* Subjective */}
//         <Box sx={{ 
//           borderBottom: '1px solid #e0e0e0',
//           backgroundColor: '#f9f9f9'
//         }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Subjective
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Patient's symptoms and concerns
//             </Typography>
//           </Box>
//           <Box p={2}>
//             <TextField
//               fullWidth
//               multiline
//               rows={4}
//               value={soapNote.subjective}
//               onChange={(e) => setSoapNote({...soapNote, subjective: e.target.value})}
//               variant="outlined"
//               placeholder="Enter patient's symptoms and concerns..."
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   '& fieldset': {
//                     borderColor: '#e0e0e0',
//                   },
//                   '&:hover fieldset': {
//                     borderColor: '#009cad',
//                   },
//                 }
//               }}
//             />
//           </Box>
//         </Box>

//         {/* Objective */}
//         <Box sx={{ 
//           borderBottom: '1px solid #e0e0e0',
//           backgroundColor: '#f9f9f9'
//         }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Objective
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Clinical findings and measurements
//             </Typography>
//           </Box>
//           <Box p={2}>
//             <TextField
//               fullWidth
//               multiline
//               rows={4}
//               value={soapNote.objective}
//               onChange={(e) => setSoapNote({...soapNote, objective: e.target.value})}
//               variant="outlined"
//               placeholder="Enter clinical findings and measurements..."
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   '& fieldset': {
//                     borderColor: '#e0e0e0',
//                   },
//                   '&:hover fieldset': {
//                     borderColor: '#009cad',
//                   },
//                 }
//               }}
//             />
//           </Box>
//         </Box>

//         {/* Assessment */}
//         <Box sx={{ 
//           borderBottom: '1px solid #e0e0e0',
//           backgroundColor: '#f9f9f9'
//         }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Assessment
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Diagnosis and analysis
//             </Typography>
//           </Box>
//           <Box p={2}>
//             <TextField
//               fullWidth
//               multiline
//               rows={4}
//               value={soapNote.assessment}
//               onChange={(e) => setSoapNote({...soapNote, assessment: e.target.value})}
//               variant="outlined"
//               placeholder="Enter diagnosis and analysis..."
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   '& fieldset': {
//                     borderColor: '#e0e0e0',
//                   },
//                   '&:hover fieldset': {
//                     borderColor: '#009cad',
//                   },
//                 }
//               }}
//             />
//           </Box>
//         </Box>

//         {/* Plan */}
//         <Box sx={{ backgroundColor: '#f9f9f9' }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Plan
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Treatment plan and recommendations
//             </Typography>
//           </Box>
//           <Box p={2}>
//   <TextField
//     fullWidth
//     multiline
//     rows={4}
//     value={soapNote.plan}
//     onChange={handlePlanChange}
//     onKeyDown={(e) => {
//       if (e.key === 'Escape' || (e.key === 'Backspace' && mentionAnchorEl)) {
//         handleMentionClose();
//       }
//     }}
//     variant="outlined"
//     placeholder="Enter treatment plan and recommendations... (Use @ to mention medicines)"
//     sx={{
//       '& .MuiOutlinedInput-root': {
//         '& fieldset': {
//           borderColor: '#e0e0e0',
//         },
//         '&:hover fieldset': {
//           borderColor: '#009cad',
//         },
//       }
//     }}
//   />
//   {/* Medicine Mention dropdown positioned right after the TextField */}
//   <MedicineMention
//     anchorEl={mentionAnchorEl}
//     searchTerm={mentionSearch}
//     onSelect={handleMedicineSelect}
//     onClose={handleMentionClose}
//   />
//           </Box>
//         </Box>
//       </Box>

//       {/* Disease Category */}
//       <Box mt={4}>
//   <FormControl fullWidth>
//     <InputLabel sx={{ color: '#009cad' }}>Disease Category</InputLabel>
//     <Select
//       value={soapNote.diseaseCategory}
//       onChange={(e) => setSoapNote({...soapNote, diseaseCategory: e.target.value})}
//       label="Disease Category"
//       sx={{
//         '& .MuiOutlinedInput-notchedOutline': {
//           borderColor: '#e0e0e0',
//         },
//         '&:hover .MuiOutlinedInput-notchedOutline': {
//           borderColor: '#009cad',
//         },
//       }}
//     >
//       <MenuItem value="Drusen">Drusen</MenuItem>
//       <MenuItem value="CNV">Choroidal Neovascularization (CNV)</MenuItem>
//       <MenuItem value="DME">Diabetic Macular Edema (DME)</MenuItem>
//       <MenuItem value="Normal">Normal</MenuItem>
//     </Select>
//   </FormControl>
// </Box>
      
//       {/* Action Buttons */}
//       <Box sx={{ 
//         display: 'flex', 
//         justifyContent: 'flex-end', 
//         gap: 2, 
//         mt: 4,
//         pt: 3,
//         borderTop: '1px solid #e0e0e0'
//       }}>
//         <Button
//           variant="outlined"
//           startIcon={<PictureAsPdf />}
//           onClick={handleGeneratePDF}
//           sx={{ 
//             color: '#d32f2f',
//             borderColor: '#d32f2f',
//             '&:hover': {
//               backgroundColor: '#d32f2f10',
//               borderColor: '#b71c1c'
//             }
//           }}
//         >
//           Export PDF
//         </Button>
//         <Button
//           variant="contained"
//           startIcon={<Save />}
//           onClick={handleSaveSOAP}
//           sx={{ 
//             backgroundColor: "#009cad",
//             '&:hover': { 
//               backgroundColor: "#007a8a",
//               boxShadow: '0px 2px 4px rgba(0, 156, 173, 0.3)'
//             }
//           }}
//         >
//           Save SOAP Note
//         </Button>
//       </Box>
//     </Box>
//   </CardContent>
// </Card>
//               )}

//               {/* Visualizations Card */}
//               {(resultData.heatmap_base64 || resultData.heatmap_animation_base64) && (
//                 <Card elevation={3} sx={{ 
//                   borderRadius: 3,
//                   boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//                 }}>
//                   <CardContent sx={{ p: 0 }}>
//                     <Box 
//                       display="flex" 
//                       alignItems="center" 
//                       p={3}
//                       sx={{
//                         backgroundColor: "#009cad",
//                         borderTopLeftRadius: '12px',
//                         borderTopRightRadius: '12px'
//                       }}
//                     >
//                       <Avatar sx={{ 
//                         bgcolor: "#009cad", 
//                         mr: 2,
//                         width: 48,
//                         height: 48
//                       }}>
//                         <ImageIcon fontSize="medium" />
//                       </Avatar>
//                       <Typography variant="h5" fontWeight="bold" color="success.contrastText">
//                         Visualizations
//                       </Typography>
//                     </Box>

//                     <Box p={3}>
//                       {resultData.heatmap_base64 && (
//                         <Box mt={2} mb={4}>
//                           <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//                             Visualization - Static
//                           </Typography>
//                           <Paper elevation={2} sx={{ 
//                             p: 2, 
//                             borderRadius: 3,
//                             backgroundColor: theme.palette.background.default
//                           }}>
//                             <img
//                               src={`data:image/jpeg;base64,${resultData.heatmap_base64}`}
//                               alt="Heatmap"
//                               style={{
//                                 width: "100%",
//                                 borderRadius: "12px",
//                                 boxShadow: theme.shadows[2],
//                                 border: `1px solid ${theme.palette.divider}`
//                               }}
//                             />
//                           </Paper>
//                         </Box>
//                       )}

//                       {resultData.heatmap_animation_base64 && (
//                         <Box mt={2}>
//                           <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//                            Visualization - Animated
//                           </Typography>
//                           <Paper elevation={2} sx={{ 
//                             p: 2, 
//                             borderRadius: 3,
//                             backgroundColor: theme.palette.background.default
//                           }}>
//                             <img
//                               src={`data:image/gif;base64,${resultData.heatmap_animation_base64}`}
//                               alt="Animated Heatmap"
//                               style={{
//                                 width: "100%",
//                                 borderRadius: "12px",
//                                 boxShadow: theme.shadows[2],
//                                 border: `1px solid ${theme.palette.divider}`
//                               }}
//                             />
//                           </Paper>
//                         </Box>
//                       )}
//                     </Box>
//                   </CardContent>
//                 </Card>
//               )}
//             </Grid>
//           </Grid>
//     </Box>
//   </Fade>
// </Container>
//   );
// };

// export default ResultPage;





//     <Container maxWidth="lg" sx={{ py: 0 }}>
//       <Fade in={true}>
//         <Box>
//           {/* Header Section */}
//           <Box textAlign="center" mb={6}>
//             <Typography 
//               variant={isMobile ? "h4" : "h3"} 
//               component="h1" 
//               fontWeight="bold" 
//               color="#009cad"
//               sx={{ 
//                 mb: 1,
//                 textShadow: '0px 2px 4px rgba(0,0,0,0.1)',
//                 letterSpacing: '0.5px'
//               }}
//             >
//               Ophthalmology OCT Report
//             </Typography>
//           </Box>

//           <Grid container spacing={4}>
//             {/* Patient & Doctor Information (Left Sidebar) */}
//             <Grid item xs={12} md={4}>
//               <Card elevation={3} sx={{ 
//                 borderRadius: 3,
//                 height: '100%',
//                 boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//               }}>
//                 <CardContent sx={{ p: 3 }}>
//                   {/* Patient Section */}
//                   <Box display="flex" alignItems="center" mb={3}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: 48,
//                       height: 48
//                     }}>
//                       <PersonIcon fontSize="medium" />
//                     </Avatar>
//                     <Typography variant="h5" fontWeight="600">Patient Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 2,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Full Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 3,
//                     p: 2,
//                     backgroundColor: 'rgba(25, 118, 210, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Patient ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.patient?.id || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Divider sx={{ 
//                     my: 3, 
//                     borderColor: 'rgba(0,0,0,0.08)',
//                     borderBottomWidth: '2px'
//                   }} />

//                   {/* Doctor Section */}
//                   <Box display="flex" alignItems="center" mb={3}>
//                     <Avatar sx={{ 
//                       bgcolor: "#009cad", 
//                       mr: 2,
//                       width: 48,
//                       height: 48
//                     }}>
//                       <DoctorIcon fontSize="medium" />
//                     </Avatar>
//                     <Typography variant="h5" fontWeight="600">Doctor Information</Typography>
//                   </Box>

//                   <Box sx={{ 
//                     mb: 2,
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor Name
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.name || "Not specified"}
//                     </Typography>
//                   </Box>

//                   <Box sx={{ 
//                     p: 2,
//                     backgroundColor: 'rgba(156, 39, 176, 0.05)',
//                     borderRadius: 2
//                   }}>
//                     <Typography variant="subtitle2" color="textSecondary">
//                       Doctor ID
//                     </Typography>
//                     <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                       {resultData.doctor?.id || "Not specified"}
//                     </Typography>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>

//             {/* Main Content Area */}
//             <Grid item xs={12} md={8}>
//               {/* Diagnosis Summary Card */}
//               <Card elevation={3} sx={{ 
//                 borderRadius: 3, 
//                 mb: 4,
//                 boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//               }}>
//                 <CardContent sx={{ p: 4 }}>
//                   <Typography 
//                     variant="h5" 
//                     gutterBottom 
//                     fontWeight="bold" 
//                     color="black"
//                     sx={{ mb: 3 }}
//                   >
//                     <ConditionIcon sx={{ 
//                       verticalAlign: 'middle', 
//                       mr: 1.5,
//                       fontSize: '28px',
//                       color: "#009cad"
//                     }} />
//                     Diagnosis Summary
//                   </Typography>

//                   <Grid container spacing={3}>
//                     {/* Condition */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <DescriptionIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Condition
//                           </Typography>
//                         </Box>
//                         <Chip
//                           label={resultData.classification?.class || "Unknown"}
//                           size="medium"
//                           sx={{ 
//                             fontWeight: "bold",
//                             fontSize: '0.875rem',
//                             height: '28px',
//                             backgroundColor: "#009cad",
//                             color: "#fff"
//                           }}
//                         />
//                       </Paper>
//                     </Grid>

//                     {/* Confidence Level */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <ConfidenceIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Confidence
//                           </Typography>
//                         </Box>
//                         <Box display="flex" alignItems="center">
//   <Box width="100%" mr={1.5}>
//     <LinearProgress
//       variant="determinate"
//       value={confidenceValue * 100}
//       sx={{ 
//         height: 8, 
//         borderRadius: 4,
//         backgroundColor: 'rgba(0, 0, 0, 0.05)',
//         '& .MuiLinearProgress-bar': {
//           backgroundColor: '#009cad', // This sets the progress bar color
//         }
//       }}
//     />
//   </Box>
//   <Typography variant="body2" fontWeight="bold">
//     {confidencePercentage}%
//   </Typography>
// </Box>
//                       </Paper>
//                     </Grid>

//                     {/* Severity */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <SeverityIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Severity
//                           </Typography>
//                         </Box>
//                         <Typography variant="h6" fontWeight="bold" sx={{ 
//                           color: "#009cad"
//                             // resultData.severity === "High" ? theme.palette.error.main : 
//                             // resultData.severity === "Medium" ? theme.palette.warning.main : theme.palette.success.main
//                         }}>
//                           {resultData.severity || "Not specified"}
//                         </Typography>
//                       </Paper>
//                     </Grid>

//                     {/* Activation Area */}
//                     <Grid item xs={12} sm={6} md={3}>
//                       <Paper elevation={0} sx={{ 
//                         p: 2.5, 
//                         borderRadius: 3, 
//                         height: '100%',
//                         border: '1px solid',
//                         borderColor: 'divider',
//                         backgroundColor: theme.palette.background.paper
//                       }}>
//                         <Box display="flex" alignItems="center" mb={1.5}>
//                           <AreaIcon sx={{ 
//                             color: theme.palette.text.secondary, 
//                             mr: 1,
//                             fontSize: '20px'
//                           }} />
//                           <Typography variant="subtitle2" color="textSecondary">
//                             Activation Area
//                           </Typography>
//                         </Box>
//                         <Typography variant="h6" fontWeight="bold">
//                           {resultData.activation_area_percent || "Not specified"}%
//                         </Typography>
//                       </Paper>
//                     </Grid>
//                   </Grid>
//                 </CardContent>
//               </Card>

//               {/* Detailed Analysis Card */}
//               {resultData.report && (
              
// <Card elevation={3} sx={{ 
//   borderRadius: 3, 
//   mb: 4,
//   boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
// }} id="soap-note-container">
//   <CardContent sx={{ p: 0 }}>
//     <Box 
//       display="flex" 
//       alignItems="center" 
//       p={3}
//       sx={{
//         backgroundColor: "#009cad",
//         borderTopLeftRadius: '12px',
//         borderTopRightRadius: '12px'
//       }}
//     >
//       <Avatar sx={{ 
//         bgcolor: "white", 
//         mr: 2,
//         width: 48,
//         height: 48,
//         color: "#009cad"
//       }}>
//         <ReportIcon fontSize="medium" />
//       </Avatar>
//       <Typography variant="h5" fontWeight="bold" color="white">
//         SOAP Notes
//       </Typography>
//     </Box>
    
//     <Box p={4}>
//       {/* Patient and Doctor Information */}
//       <Paper elevation={0} sx={{ 
//         p: 3, 
//         mb: 4,
//         borderRadius: 2,
//         backgroundColor: '#f5f5f5',
//         borderLeft: '4px solid #009cad'
//       }}>
//         <Grid container spacing={2}>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Patient ID: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.patient?.id || "Not specified"}</span>
//             </Typography>
//           </Grid>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Patient Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.patient?.name || "Not specified"}</span>
//             </Typography>
//           </Grid>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Doctor ID: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.doctor?.id || "Not specified"}</span>
//             </Typography>
//           </Grid>
//           <Grid item xs={12} sm={6}>
//             <Typography variant="subtitle1" fontWeight="600" color="#009cad">
//               Doctor Name: <span style={{ color: 'black', fontWeight: 'normal' }}>{resultData.doctor?.name || "Not specified"}</span>
//             </Typography>
//           </Grid>
//         </Grid>
//       </Paper>

//       {/* SOAP Sections */}
//       <Box sx={{ 
//         border: '1px solid #e0e0e0',
//         borderRadius: 2,
//         overflow: 'hidden'
//       }}>
//         {/* Subjective */}
//         <Box sx={{ 
//           borderBottom: '1px solid #e0e0e0',
//           backgroundColor: '#f9f9f9'
//         }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Subjective
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Patient's symptoms and concerns
//             </Typography>
//           </Box>
//           <Box p={2}>
//             <TextField
//               fullWidth
//               multiline
//               rows={4}
//               value={soapNote.subjective}
//               onChange={(e) => setSoapNote({...soapNote, subjective: e.target.value})}
//               variant="outlined"
//               placeholder="Enter patient's symptoms and concerns..."
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   '& fieldset': {
//                     borderColor: '#e0e0e0',
//                   },
//                   '&:hover fieldset': {
//                     borderColor: '#009cad',
//                   },
//                 }
//               }}
//             />
//           </Box>
//         </Box>

//         {/* Objective */}
//         <Box sx={{ 
//           borderBottom: '1px solid #e0e0e0',
//           backgroundColor: '#f9f9f9'
//         }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Objective
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Clinical findings and measurements
//             </Typography>
//           </Box>
//           <Box p={2}>
//             <TextField
//               fullWidth
//               multiline
//               rows={4}
//               value={soapNote.objective}
//               onChange={(e) => setSoapNote({...soapNote, objective: e.target.value})}
//               variant="outlined"
//               placeholder="Enter clinical findings and measurements..."
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   '& fieldset': {
//                     borderColor: '#e0e0e0',
//                   },
//                   '&:hover fieldset': {
//                     borderColor: '#009cad',
//                   },
//                 }
//               }}
//             />
//           </Box>
//         </Box>

//         {/* Assessment */}
//         <Box sx={{ 
//           borderBottom: '1px solid #e0e0e0',
//           backgroundColor: '#f9f9f9'
//         }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Assessment
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Diagnosis and analysis
//             </Typography>
//           </Box>
//           <Box p={2}>
//             <TextField
//               fullWidth
//               multiline
//               rows={4}
//               value={soapNote.assessment}
//               onChange={(e) => setSoapNote({...soapNote, assessment: e.target.value})}
//               variant="outlined"
//               placeholder="Enter diagnosis and analysis..."
//               sx={{
//                 '& .MuiOutlinedInput-root': {
//                   '& fieldset': {
//                     borderColor: '#e0e0e0',
//                   },
//                   '&:hover fieldset': {
//                     borderColor: '#009cad',
//                   },
//                 }
//               }}
//             />
//           </Box>
//         </Box>

//         {/* Plan */}
//         <Box sx={{ backgroundColor: '#f9f9f9' }}>
//           <Box sx={{ 
//             p: 2,
//             backgroundColor: '#009cad10',
//             borderLeft: '4px solid #009cad'
//           }}>
//             <Typography variant="h6" fontWeight="600" color="#009cad">
//               Plan
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               Treatment plan and recommendations
//             </Typography>
//           </Box>
//           <Box p={2}>
//   <TextField
//     fullWidth
//     multiline
//     rows={4}
//     value={soapNote.plan}
//     onChange={handlePlanChange}
//     onKeyDown={(e) => {
//       if (e.key === 'Escape' || (e.key === 'Backspace' && mentionAnchorEl)) {
//         handleMentionClose();
//       }
//     }}
//     variant="outlined"
//     placeholder="Enter treatment plan and recommendations... (Use @ to mention medicines)"
//     sx={{
//       '& .MuiOutlinedInput-root': {
//         '& fieldset': {
//           borderColor: '#e0e0e0',
//         },
//         '&:hover fieldset': {
//           borderColor: '#009cad',
//         },
//       }
//     }}
//   />
//   {/* Medicine Mention dropdown positioned right after the TextField */}
//   <MedicineMention
//     anchorEl={mentionAnchorEl}
//     searchTerm={mentionSearch}
//     onSelect={handleMedicineSelect}
//     onClose={handleMentionClose}
//   />
//           </Box>
//         </Box>
//       </Box>

//       {/* Disease Category */}
//       <Box mt={4}>
//   <FormControl fullWidth>
//     <InputLabel sx={{ color: '#009cad' }}>Disease Category</InputLabel>
//     <Select
//       value={soapNote.diseaseCategory}
//       onChange={(e) => setSoapNote({...soapNote, diseaseCategory: e.target.value})}
//       label="Disease Category"
//       sx={{
//         '& .MuiOutlinedInput-notchedOutline': {
//           borderColor: '#e0e0e0',
//         },
//         '&:hover .MuiOutlinedInput-notchedOutline': {
//           borderColor: '#009cad',
//         },
//       }}
//     >
//       <MenuItem value="Drusen">Drusen</MenuItem>
//       <MenuItem value="CNV">Choroidal Neovascularization (CNV)</MenuItem>
//       <MenuItem value="DME">Diabetic Macular Edema (DME)</MenuItem>
//       <MenuItem value="Normal">Normal</MenuItem>
//     </Select>
//   </FormControl>
// </Box>
      
//       {/* Action Buttons */}
//       <Box sx={{ 
//         display: 'flex', 
//         justifyContent: 'flex-end', 
//         gap: 2, 
//         mt: 4,
//         pt: 3,
//         borderTop: '1px solid #e0e0e0'
//       }}>
//         <Button
//           variant="outlined"
//           startIcon={<PictureAsPdf />}
//           onClick={handleGeneratePDF}
//           sx={{ 
//             color: '#d32f2f',
//             borderColor: '#d32f2f',
//             '&:hover': {
//               backgroundColor: '#d32f2f10',
//               borderColor: '#b71c1c'
//             }
//           }}
//         >
//           Export PDF
//         </Button>
//         <Button
//           variant="contained"
//           startIcon={<Save />}
//           onClick={handleSaveSOAP}
//           sx={{ 
//             backgroundColor: "#009cad",
//             '&:hover': { 
//               backgroundColor: "#007a8a",
//               boxShadow: '0px 2px 4px rgba(0, 156, 173, 0.3)'
//             }
//           }}
//         >
//           Save SOAP Note
//         </Button>
//       </Box>
//     </Box>
//   </CardContent>
// </Card>
//               )}

//               {/* Visualizations Card */}
//               {(resultData.heatmap_base64 || resultData.heatmap_animation_base64) && (
//                 <Card elevation={3} sx={{ 
//                   borderRadius: 3,
//                   boxShadow: '0px 8px 24px rgba(0,0,0,0.08)'
//                 }}>
//                   <CardContent sx={{ p: 0 }}>
//                     <Box 
//                       display="flex" 
//                       alignItems="center" 
//                       p={3}
//                       sx={{
//                         backgroundColor: "#009cad",
//                         borderTopLeftRadius: '12px',
//                         borderTopRightRadius: '12px'
//                       }}
//                     >
//                       <Avatar sx={{ 
//                         bgcolor: "#009cad", 
//                         mr: 2,
//                         width: 48,
//                         height: 48
//                       }}>
//                         <ImageIcon fontSize="medium" />
//                       </Avatar>
//                       <Typography variant="h5" fontWeight="bold" color="success.contrastText">
//                         Visualizations
//                       </Typography>
//                     </Box>

//                     <Box p={3}>
//                       {resultData.heatmap_base64 && (
//                         <Box mt={2} mb={4}>
//                           <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//                             Visualization - Static
//                           </Typography>
//                           <Paper elevation={2} sx={{ 
//                             p: 2, 
//                             borderRadius: 3,
//                             backgroundColor: theme.palette.background.default
//                           }}>
//                             <img
//                               src={`data:image/jpeg;base64,${resultData.heatmap_base64}`}
//                               alt="Heatmap"
//                               style={{
//                                 width: "100%",
//                                 borderRadius: "12px",
//                                 boxShadow: theme.shadows[2],
//                                 border: `1px solid ${theme.palette.divider}`
//                               }}
//                             />
//                           </Paper>
//                         </Box>
//                       )}

//                       {resultData.heatmap_animation_base64 && (
//                         <Box mt={2}>
//                           <Typography variant="h6" gutterBottom fontWeight="600" color="text.primary">
//                            Visualization - Animated
//                           </Typography>
//                           <Paper elevation={2} sx={{ 
//                             p: 2, 
//                             borderRadius: 3,
//                             backgroundColor: theme.palette.background.default
//                           }}>
//                             <img
//                               src={`data:image/gif;base64,${resultData.heatmap_animation_base64}`}
//                               alt="Animated Heatmap"
//                               style={{
//                                 width: "100%",
//                                 borderRadius: "12px",
//                                 boxShadow: theme.shadows[2],
//                                 border: `1px solid ${theme.palette.divider}`
//                               }}
//                             />
//                           </Paper>
//                         </Box>
//                       )}
//                     </Box>
//                   </CardContent>
//                 </Card>
//               )}
//             </Grid>
//           </Grid>
//         </Box>
//       </Fade>
//     </Container>
