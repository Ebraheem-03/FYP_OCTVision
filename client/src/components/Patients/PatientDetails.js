import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../NavBar';
import {
  Container,
  Typography,
  Paper,
  Box,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  CircularProgress,
  Pagination,
  Tabs,
  Tab,
  Alert,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Person as PersonIcon,
  MedicalServices as DoctorIcon,
  Image as ImageIcon,
  DateRange as DateIcon,
  LocalHospital as ConditionIcon,
  Description as ReportIcon
} from '@mui/icons-material';

const PatientDetails = () => {
  const { id } = useParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [currentScanPage, setCurrentScanPage] = useState(1);
  const [imageLoadingStates, setImageLoadingStates] = useState({});

  const scansPerPage = 3;

  useEffect(() => {
    const fetchPatientDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:8080/api/patients/viewpatientinfo/${id}`);
        setPatient(response.data);
        
        // Initialize loading states for all images
        const initialLoadingStates = {};
        response.data.Scans.forEach(scan => {
          if (scan.heatmap_ref) initialLoadingStates[`heatmap-${scan.ScanID}`] = true;
          if (scan.heatmap_animation_ref) initialLoadingStates[`animation-${scan.ScanID}`] = true;
        });
        setImageLoadingStates(initialLoadingStates);
        
        setError('');
      } catch (err) {
        console.error('Error fetching patient details:', err);
        setError('Failed to load patient details');
        setPatient(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientDetails();
  }, [id]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleScanPageChange = (event, value) => {
    setCurrentScanPage(value);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // const formatReportText = (report) => {
  //   if (!report) return '';
  //   return report.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // };

  const handleImageLoad = (scanId, type) => {
    setImageLoadingStates(prev => ({
      ...prev,
      [`${type}-${scanId}`]: false
    }));
  };

  const handleImageError = (scanId, type) => {
    setImageLoadingStates(prev => ({
      ...prev,
      [`${type}-${scanId}`]: false
    }));
    console.error(`Failed to load ${type} image for scan ${scanId}`);
  };

  const formatReportText = (report) => {
  if (!report) return '';
  
  // First replace double asterisks with bold tags and add line breaks
  let formatted = report.replace(/\*\*(.*?)\*\*/g, '<br/><strong>$1</strong>');
  
  // Then clean up any double line breaks
  formatted = formatted.replace(/(<br\/>)+/g, '<br/>');
  
  // Remove any leading <br/> if it exists
  if (formatted.startsWith('<br/>')) {
    formatted = formatted.substring(5);
  }
  
  return formatted;
};

const renderScanImage = (scan, type) => {
  const imageRef = type === 'heatmap' ? scan.heatmap_ref : scan.heatmap_animation_ref;
  const isLoading = imageLoadingStates[`${type}-${scan.ScanID}`];

  return (
    <Paper elevation={2} sx={{ 
      p: 1, 
      borderRadius: 2,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: 200,
      backgroundColor: theme.palette.background.default,
      position: 'relative',
      border: isLoading ? 'none' : `1px solid ${theme.palette.divider}` // Remove border when loading
    }}>
      {!imageRef ? (
        <Box textAlign="center">
          <ImageIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
          <Typography color="textSecondary">
            {type === 'heatmap' ? "No heatmap available" : "No animation available"}
          </Typography>
        </Box>
      ) : (
        <>
          {isLoading && (
            <CircularProgress 
              size={40} 
              sx={{ 
                color: "#009cad",
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)'
              }} 
            />
          )}
          <img
            src={`http://localhost:8080/api/patients/scan/image/${imageRef}`}
            alt={type === 'heatmap' ? `Heatmap ${scan.ScanID}` : `Animated Heatmap ${scan.ScanID}`}
            onLoad={() => handleImageLoad(scan.ScanID, type)}
            onError={() => handleImageError(scan.ScanID, type)}
            style={{
              width: "100%",
              borderRadius: "8px",
              maxHeight: 300,
              objectFit: "contain",
              border: `1px solid ${theme.palette.divider}`,
              display: isLoading ? 'none' : 'block'
            }}
          />
        </>
      )}
    </Paper>
  );
};

  // const renderScanImage = (scan, type) => {
  //   const imageRef = type === 'heatmap' ? scan.heatmap_ref : scan.heatmap_animation_ref;
  //   const isLoading = imageLoadingStates[`${type}-${scan.ScanID}`];

  //   return (
  //     <Paper elevation={2} sx={{ 
  //       p: 1, 
  //       borderRadius: 2,
  //       display: 'flex',
  //       justifyContent: 'center',
  //       alignItems: 'center',
  //       minHeight: 200,
  //       backgroundColor: theme.palette.background.default,
  //       position: 'relative'
  //     }}>
  //       {!imageRef ? (
  //         <Box textAlign="center">
  //           <ImageIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
  //           <Typography color="textSecondary">
  //             {type === 'heatmap' ? "No heatmap available" : "No animation available"}
  //           </Typography>
  //         </Box>
  //       ) : (
  //         <>
  //           {isLoading && (
  //             <CircularProgress 
  //               size={40} 
  //               sx={{ 
  //                 color: "#009cad",
  //                 position: 'absolute',
  //                 top: '50%',
  //                 left: '50%',
  //                 transform: 'translate(-50%, -50%)'
  //               }} 
  //             />
  //           )}
  //           <img
  //             src={`http://localhost:8080/api/patients/scan/image/${imageRef}`}
  //             alt={type === 'heatmap' ? `Heatmap ${scan.ScanID}` : `Animated Heatmap ${scan.ScanID}`}
  //             onLoad={() => handleImageLoad(scan.ScanID, type)}
  //             onError={() => handleImageError(scan.ScanID, type)}
  //             style={{
  //               width: "100%",
  //               borderRadius: "8px",
  //               maxHeight: 300,
  //               objectFit: "contain",
  //               border: `1px solid ${theme.palette.divider}`,
  //               display: isLoading ? 'none' : 'block'
  //             }}
  //           />
  //         </>
  //       )}
  //     </Paper>
  //   );
  // };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress size={60} sx={{ color: '#009cad' }} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
      </Container>
    );
  }

  if (!patient) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h5" color="textSecondary">Patient not found</Typography>
      </Container>
    );
  }

  const totalScanPages = Math.ceil(patient.Scans.length / scansPerPage);
  const currentScans = patient.Scans.slice(
    (currentScanPage - 1) * scansPerPage,
    currentScanPage * scansPerPage
  );

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ py: isMobile ? 2 : 4 }}>
        <Box>
          <Typography variant="h4" sx={{ 
            fontWeight: 600, 
            color: '#009cad',
            // borderBottom: '2px solid #009cad',
            pb: 1,
            mb: 2
          }}>
            Patient Details
          </Typography>
        </Box>

        <Tabs 
          value={activeTab} 
          onChange={handleTabChange} 
          sx={{ 
            mb: 3, 
            '& .MuiTabs-indicator': {
              backgroundColor: '#009cad'
            }
          }}
          variant={isMobile ? 'scrollable' : 'standard'}
        >
          <Tab label="Overview" sx={{ '&.Mui-selected': { color: '#009cad' } }} />
          <Tab label={`Scans (${patient.Scans.length})`} sx={{ '&.Mui-selected': { color: '#009cad' } }} />
        </Tabs>

        {activeTab === 0 && (
          <Grid container spacing={isMobile ? 1 : 3}>
            {/* Patient Information */}
            <Grid item xs={12} md={4}>
              <Card elevation={3} sx={{ 
                borderRadius: 3, 
                height: '100%',
                borderTop: '4px solid #009cad'
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={3}>
                    <Avatar sx={{ bgcolor: '#009cad', mr: 2 }}>
                      <PersonIcon />
                    </Avatar>
                    <Typography variant="h5" fontWeight="600" color="#009cad">
                      Patient Information
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="textSecondary">Full Name</Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {patient.PatientName}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="textSecondary">Age</Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {patient.Age} years
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="textSecondary">Gender</Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {patient.Gender}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="textSecondary">Contact</Typography>
                    <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
                      {patient.Contact}
                    </Typography>
                  </Box>

                </CardContent>
              </Card>
            </Grid>

            {/* Summary Section */}
            <Grid item xs={12} md={8}>
              <Card elevation={3} sx={{ 
                borderRadius: 3, 
                mb: 3,
                borderTop: '4px solid #009cad'
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={3}>
                    <Avatar sx={{ bgcolor: '#009cad', mr: 2 }}>
                      <DoctorIcon />
                    </Avatar>
                    <Typography variant="h5" fontWeight="600" color="#009cad">
                      Medical Summary
                    </Typography>
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Paper elevation={0} sx={{ 
                        p: 2, 
                        borderRadius: 2, 
                        border: '1px solid', 
                        borderColor: 'divider',
                        borderTop: '3px solid #009cad'
                      }}>
                        <Typography variant="subtitle2" color="textSecondary">Total Scans</Typography>
                        <Typography variant="h4" fontWeight="bold" sx={{ color: '#009cad' }}>
                          {patient.Scans.length}
                        </Typography>
                      </Paper>
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Paper elevation={0} sx={{ 
                        p: 2, 
                        borderRadius: 2, 
                        border: '1px solid', 
                        borderColor: 'divider',
                        borderTop: '3px solid #009cad'
                      }}>
                        <Typography variant="subtitle2" color="textSecondary">Last Scan Date</Typography>
                        <Typography variant="h6" fontWeight="bold" color="#009cad">
                          {patient.Scans.length > 0 
                            ? formatDate(patient.Scans[patient.Scans.length - 1].Date) 
                            : 'N/A'}
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>

                  {patient.Scans.length > 0 && (
                    <Box mt={3}>
                      <Typography variant="h6" fontWeight="600" mb={2} color="#009cad">
                        Recent Conditions
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {[...new Set(patient.Scans.map(scan => scan.Disease))]
                          .filter(disease => disease)
                          .map((disease, index) => (
                            <Chip 
                              key={index} 
                              label={disease} 
                              icon={<ConditionIcon />} 
                              sx={{ 
                                backgroundColor: '#009cad10', 
                                color: '#00343a',
                                border: '1px solid #009cad'
                              }}
                            />
                          ))}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {activeTab === 1 && (
          <Box>
            {currentScans.length === 0 ? (
              <Paper elevation={3} sx={{ 
                p: 4, 
                textAlign: 'center', 
                borderRadius: 3,
                borderTop: '4px solid #009cad'
              }}>
                <Typography variant="h6" color="textSecondary">No scans available for this patient</Typography>
              </Paper>
            ) : (
              <Box>
                <Grid container spacing={3}>
                  {currentScans.map((scan) => (
                    <Grid item xs={12} key={scan.ScanID}>
                      <Card elevation={3} sx={{ 
                        borderRadius: 3,
                        borderTop: '4px solid #009cad'
                      }}>
                        <CardContent>
                          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="h6" fontWeight="600" color="#009cad">
                              Scan #{scan.ScanID}
                            </Typography>
                            <Chip 
                              label={formatDate(scan.Date)} 
                              icon={<DateIcon sx={{ color: '#009cad' }} />} 
                              size="small"
                              sx={{ 
                                backgroundColor: '#009cad10',
                                color: '#00343a',
                                border: '1px solid #009cad'
                              }}
                            />
                          </Box>

                          {scan.Disease && (
                            <Box mb={2}>
                              <Typography variant="subtitle2" color="textSecondary">Condition Detected</Typography>
                              <Chip 
                                label={scan.Disease} 
                                icon={<ConditionIcon sx={{ color: '#009cad' }} />} 
                                sx={{ 
                                  mt: 1,
                                  backgroundColor: '#009cad10',
                                  color: '#00343a',
                                  fontWeight: '500',
                                  border: '1px solid #009cad'
                                }}
                              />
                            </Box>
                          )}

                          {/* Check if scan is normal */}
                          {scan.Disease?.toLowerCase() === 'normal' ? (
                            <Box mb={3}>
                              <Typography variant="subtitle2" color="textSecondary">Report Summary</Typography>
                              <Paper elevation={0} sx={{ 
                                p: 2, 
                                mt: 1,
                                backgroundColor: '#f5fdff',
                                borderRadius: 2,
                                borderLeft: '4px solid #009cad'
                              }}>
                                <Typography variant="body1">
                                  The scan appears normal without any abnormalities detected.
                                </Typography>
                              </Paper>
                            </Box>
                          ) : (
                            <>
                              {scan.Report && (
                                <Box mb={3}>
                                  <Typography variant="subtitle2" color="textSecondary">Report Summary</Typography>
                                  {/* <Paper elevation={0} sx={{ 
                                    p: 2, 
                                    mt: 1,
                                    backgroundColor: '#f5fdff',
                                    borderRadius: 2,
                                    borderLeft: '4px solid #009cad'
                                  }}>
                                    <Typography variant="body1" dangerouslySetInnerHTML={{
                                      __html: formatReportText(scan.Report)
                                    }} />
                                  </Paper> */}
                                  <Paper elevation={0} sx={{ 
  p: 2, 
  mt: 1,
  backgroundColor: '#f5fdff',
  borderRadius: 2,
  borderLeft: '4px solid #009cad'
}}>
  <Typography variant="body1" dangerouslySetInnerHTML={{
    __html: formatReportText(scan.Report)
  }} sx={{
    '& strong': {
      display: 'block',
      margin: '8px 0'
    }
  }} />
</Paper>
                                </Box>
                              )}

                              <Grid container spacing={2}>
                                {/* Heatmap Image */}
                                {scan.heatmap_ref && (
                                  <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle1" gutterBottom fontWeight="600" color="#009cad">
                                      Heatmap Visualization
                                    </Typography>
                                    {renderScanImage(scan, 'heatmap')}
                                  </Grid>
                                )}

                                {/* Animated Heatmap */}
                                {scan.heatmap_animation_ref && (
                                  <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle1" gutterBottom fontWeight="600" color="#009cad">
                                      Animated Visualization
                                    </Typography>
                                    {renderScanImage(scan, 'animation')}
                                  </Grid>
                                )}
                              </Grid>

                              {/* SOAP Note if available */}
                              {scan.soapNote && (
                                <Box mt={3}>
                                  <div>
                                    {/* SOAP Note Header */}
                                    <Box sx={{
                                      bgcolor: '#009cad',
                                      color: 'white',
                                      p: 2,
                                      borderRadius: '4px 4px 0 0',
                                      display: 'flex',
                                      justifyContent: 'center',
                                      alignItems: 'center'
                                    }}>
                                      <Typography variant="h6" fontWeight="600">
                                        OCTVision - Medical Report
                                      </Typography>
                                    </Box>

                                    {/* Patient/Doctor Info */}
                                    <Box sx={{
                                      bgcolor: '#f5fdff',
                                      p: 2,
                                      borderBottom: '1px solid #e0e0e0',
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                    }}>
                                      <Box>
                                        <Typography variant="subtitle2" color="text.secondary">Patient Name</Typography>
                                        <Typography variant="body1">{patient.PatientName}</Typography>
                                      </Box>
                                      <Box>
                                        <Typography variant="subtitle2" color="text.secondary">Patient Contact</Typography>
                                        <Typography variant="body1">{patient.Contact}</Typography>
                                      </Box>
                                      {/* <Box>
                                        <Typography variant="subtitle2" color="text.secondary">Doctor </Typography>
                                        <Typography variant="body1">{localStorage.getItem('doctorName') || 'Not specified'}</Typography>
                                      </Box> */}
                                      <Box>
                                        <Typography variant="subtitle2" color="text.secondary">Date</Typography>
                                        <Typography variant="body1">{new Date(scan.Date).toLocaleDateString()}
                                        </Typography>
                                      </Box>
                                    </Box>

                                    {/* Subjective */}
                                    <Box sx={{ borderBottom: '1px solid #e0e0e0' }}>
                                      <Box sx={{ 
                                        p: 2,
                                        backgroundColor: '#009cad10',
                                        borderLeft: '4px solid #009cad',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                      }}>
                                        <Box sx={{
                                          width: 24,
                                          height: 24,
                                          bgcolor: '#009cad',
                                          color: 'white',
                                          borderRadius: '50%',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold'
                                        }}>
                                          S
                                        </Box>
                                        <Box>
                                          <Typography variant="h6" fontWeight="600" color="#009cad">
                                            Subjective
                                          </Typography>
                                          <Typography variant="body2" color="text.secondary">
                                            Patient's symptoms and concerns
                                          </Typography>
                                        </Box>
                                      </Box>
                                      <Box p={2}>
                                        <Paper sx={{ 
                                          p: 2, 
                                          backgroundColor: '#ffffff',
                                          borderLeft: '2px solid #009cad'
                                        }}>
                                          <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                                            {scan.soapNote.subjective || 'Not provided'}
                                          </Typography>
                                        </Paper>
                                      </Box>
                                    </Box>

                                    {/* Objective */}
                                    <Box sx={{ borderBottom: '1px solid #e0e0e0' }}>
                                      <Box sx={{ 
                                        p: 2,
                                        backgroundColor: '#009cad10',
                                        borderLeft: '4px solid #009cad',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                      }}>
                                        <Box sx={{
                                          width: 24,
                                          height: 24,
                                          bgcolor: '#009cad',
                                          color: 'white',
                                          borderRadius: '50%',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold'
                                        }}>
                                          O
                                        </Box>
                                        <Box>
                                          <Typography variant="h6" fontWeight="600" color="#009cad">
                                            Objective
                                          </Typography>
                                          <Typography variant="body2" color="text.secondary">
                                            Clinical findings and measurements
                                          </Typography>
                                        </Box>
                                      </Box>
                                      <Box p={2}>
                                        <Paper sx={{ 
                                          p: 2, 
                                          backgroundColor: '#ffffff',
                                          borderLeft: '2px solid #009cad'
                                        }}>
                                          <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                                            {scan.soapNote.objective || 'Not provided'}
                                          </Typography>
                                        </Paper>
                                      </Box>
                                    </Box>

                                    {/* Assessment */}
                                    <Box sx={{ borderBottom: '1px solid #e0e0e0' }}>
                                      <Box sx={{ 
                                        p: 2,
                                        backgroundColor: '#009cad10',
                                        borderLeft: '4px solid #009cad',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                      }}>
                                        <Box sx={{
                                          width: 24,
                                          height: 24,
                                          bgcolor: '#009cad',
                                          color: 'white',
                                          borderRadius: '50%',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold'
                                        }}>
                                          A
                                        </Box>
                                        <Box>
                                          <Typography variant="h6" fontWeight="600" color="#009cad">
                                            Assessment
                                          </Typography>
                                          <Typography variant="body2" color="text.secondary">
                                            Diagnosis and analysis
                                          </Typography>
                                        </Box>
                                      </Box>
                                      <Box p={2}>
                                        <Paper sx={{ 
                                          p: 2, 
                                          backgroundColor: '#ffffff',
                                          borderLeft: '2px solid #009cad'
                                        }}>
                                          <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                                            {scan.soapNote.assessment || 'Not provided'}
                                          </Typography>
                                        </Paper>
                                      </Box>
                                    </Box>

                                    {/* Plan */}
                                    <Box>
                                      <Box sx={{ 
                                        p: 2,
                                        backgroundColor: '#009cad10',
                                        borderLeft: '4px solid #009cad',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1
                                      }}>
                                        <Box sx={{
                                          width: 24,
                                          height: 24,
                                          bgcolor: '#009cad',
                                          color: 'white',
                                          borderRadius: '50%',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold'
                                        }}>
                                          P
                                        </Box>
                                        <Box>
                                          <Typography variant="h6" fontWeight="600" color="#009cad">
                                            Plan
                                          </Typography>
                                          <Typography variant="body2" color="text.secondary">
                                            Treatment plan and recommendations
                                          </Typography>
                                        </Box>
                                      </Box>
                                      <Box p={2}>
                                        <Paper sx={{ 
                                          p: 2, 
                                          backgroundColor: '#ffffff',
                                          borderLeft: '2px solid #009cad'
                                        }}>
                                          <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                                            {scan.soapNote.plan || 'Not provided'}
                                          </Typography>
                                        </Paper>
                                      </Box>
                                    </Box>

                                    {scan.soapNote.diseaseCategory && (
                                      <Box mt={2} p={2} sx={{
                                        bgcolor: '#f5fdff',
                                        borderRadius: 1,
                                        borderLeft: '4px solid #009cad'
                                      }}>
                                        <Typography variant="subtitle2" sx={{ color: '#009cad', mb: 1 }}>
                                          Diagnosis:
                                        </Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                          {scan.soapNote.diseaseCategory}
                                        </Typography>
                                      </Box>
                                    )}
                                  </div>
                                </Box>
                              )}
                            </>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>

                {totalScanPages > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <Pagination
                      count={totalScanPages}
                      page={currentScanPage}
                      onChange={handleScanPageChange}
                      sx={{
                        '& .MuiPaginationItem-root': {
                          color: '#00343a',
                        },
                        '& .Mui-selected': {
                          backgroundColor: '#009cad !important',
                          color: 'white',
                        },
                        '& .MuiPaginationItem-page:hover': {
                          backgroundColor: '#009cad20',
                        }
                      }}
                    />
                  </Box>
                )}
              </Box>
            )}
          </Box>
        )}
      </Container>
    </>
  );
};

export default PatientDetails;






// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import Navbar from '../NavBar';
// import {
//   Container,
//   Typography,
//   Paper,
//   Box,
//   Grid,
//   Card,
//   CardContent,
//   Avatar,
//   Divider,
//   Chip,
//   Button,
//   IconButton,
//   CircularProgress,
//   Pagination,
//   Tabs,
//   Tab,
//   Alert,
//   useTheme,
//   useMediaQuery
// } from '@mui/material';
// import {
//   Person as PersonIcon,
//   MedicalServices as DoctorIcon,
//   Image as ImageIcon,
//   ArrowBack as BackIcon,
//   Description as ReportIcon,
//   DateRange as DateIcon,
//   LocalHospital as ConditionIcon
// } from '@mui/icons-material';

// const PatientDetails = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
//   const [patient, setPatient] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [activeTab, setActiveTab] = useState(0);
//   const [currentScanPage, setCurrentScanPage] = useState(1);
//   const [heatmapLoading, setHeatmapLoading] = useState({});
//   const [heatmapAnimationLoading, setHeatmapAnimationLoading] = useState({});

//   const scansPerPage = 3;

//   useEffect(() => {
//     const fetchPatientDetails = async () => {
//       try {
//         setLoading(true);
//         const response = await axios.get(`http://localhost:8080/api/patients/viewpatientinfo/${id}`);
//         setPatient(response.data);
//         setError('');
//       } catch (err) {
//         console.error('Error fetching patient details:', err);
//         setError('Failed to load patient details');
//         setPatient(null);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchPatientDetails();
//   }, [id]);

//   const handleTabChange = (event, newValue) => {
//     setActiveTab(newValue);
//   };

//   const handleScanPageChange = (event, value) => {
//     setCurrentScanPage(value);
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return 'N/A';
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'long',
//       day: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit'
//     });
//   };

//   const renderScanImage = (scan, type) => {
//     const imageRef = type === 'heatmap' ? scan.heatmap_ref : scan.heatmap_animation_ref;
//     const isLoading = type === 'heatmap' 
//       ? heatmapLoading[scan.ScanID] 
//       : heatmapAnimationLoading[scan.ScanID];

//     // Initialize loading state if not set
//     if (isLoading === undefined && imageRef) {
//       type === 'heatmap'
//         ? setHeatmapLoading(prev => ({ ...prev, [scan.ScanID]: true }))
//         : setHeatmapAnimationLoading(prev => ({ ...prev, [scan.ScanID]: true }));
//     }

//     return (
//       <Paper elevation={2} sx={{ 
//         p: 1, 
//         borderRadius: 2,
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         minHeight: 200,
//         backgroundColor: theme.palette.background.default
//       }}>
//         {!imageRef ? (
//           <Box textAlign="center">
//             <ImageIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
//             <Typography color="textSecondary">
//               {type === 'heatmap' ? "No heatmap available" : "No animation available"}
//             </Typography>
//           </Box>
//         ) : isLoading ? (
//           <CircularProgress size={40} sx={{ color: "#009cad" }} />
//         ) : (
//           <img
//             src={`http://localhost:8080/api/patients/scan/image/${imageRef}`}
//             alt={type === 'heatmap' ? `Heatmap ${scan.ScanID}` : `Animated Heatmap ${scan.ScanID}`}
//             onLoad={() => {
//               type === 'heatmap'
//                 ? setHeatmapLoading(prev => ({ ...prev, [scan.ScanID]: false }))
//                 : setHeatmapAnimationLoading(prev => ({ ...prev, [scan.ScanID]: false }));
//             }}
//             onError={() => {
//               type === 'heatmap'
//                 ? setHeatmapLoading(prev => ({ ...prev, [scan.ScanID]: false }))
//                 : setHeatmapAnimationLoading(prev => ({ ...prev, [scan.ScanID]: false }));
//               console.error(`Failed to load ${type} image`);
//             }}
//             style={{
//               width: "100%",
//               borderRadius: "8px",
//               maxHeight: 300,
//               objectFit: "contain",
//               border: `1px solid ${theme.palette.divider}`
//             }}
//           />
//         )}
//       </Paper>
//     );
//   };

//   if (loading) {
//     return (
//       <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
//         <CircularProgress size={60} sx={{ color: '#009cad' }} />
//       </Container>
//     );
//   }

//   if (error) {
//     return (
//       <Container maxWidth="lg" sx={{ mt: 4 }}>
//         <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
//         <Button 
//           variant="outlined" 
//           startIcon={<BackIcon />} 
//           onClick={() => navigate(-1)}
//           sx={{ color: '#009cad', borderColor: '#009cad' }}
//         >
//           Back to Patients
//         </Button>
//       </Container>
//     );
//   }

//   if (!patient) {
//     return (
//       <Container maxWidth="lg" sx={{ mt: 4 }}>
//         <Typography variant="h5" color="textSecondary">Patient not found</Typography>
//         <Button 
//           variant="outlined" 
//           startIcon={<BackIcon />} 
//           onClick={() => navigate(-1)}
//           sx={{ mt: 2, color: '#009cad', borderColor: '#009cad' }}
//         >
//           Back to Patients
//         </Button>
//       </Container>
//     );
//   }

//   const totalScanPages = Math.ceil(patient.Scans.length / scansPerPage);
//   const currentScans = patient.Scans.slice(
//     (currentScanPage - 1) * scansPerPage,
//     currentScanPage * scansPerPage
//   );

//   return (
//   <>
//   <Navbar />
//   <Container maxWidth="lg" sx={{ py: isMobile ? 2 : 4 }}>
//       <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
//         <IconButton onClick={() => navigate(-1)} sx={{ mr: 1, color: '#009cad' }}>
//           <BackIcon />
//         </IconButton>
//         <Typography variant="h4" sx={{ fontWeight: 600, color: '#00343a' }}>
//           Patient Details
//         </Typography>
//       </Box>

//       <Tabs 
//         value={activeTab} 
//         onChange={handleTabChange} 
//         sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
//         variant={isMobile ? 'scrollable' : 'standard'}
//       >
//         <Tab label="Overview" />
//         <Tab label={`Scans (${patient.Scans.length})`} />
//       </Tabs>

//       {activeTab === 0 && (
//         <Grid container spacing={isMobile ? 1 : 3}>
//           {/* Patient Information */}
//           <Grid item xs={12} md={4}>
//             <Card elevation={3} sx={{ borderRadius: 3, height: '100%' }}>
//               <CardContent>
//                 <Box display="flex" alignItems="center" mb={3}>
//                   <Avatar sx={{ bgcolor: '#009cad', mr: 2 }}>
//                     <PersonIcon />
//                   </Avatar>
//                   <Typography variant="h5" fontWeight="600">Patient Information</Typography>
//                 </Box>

//                 <Box sx={{ mb: 2 }}>
//                   <Typography variant="subtitle2" color="textSecondary">Full Name</Typography>
//                   <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                     {patient.PatientName}
//                   </Typography>
//                 </Box>

//                 <Box sx={{ mb: 2 }}>
//                   <Typography variant="subtitle2" color="textSecondary">Patient ID</Typography>
//                   <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                     {patient.PatientID}
//                   </Typography>
//                 </Box>

//                 <Box sx={{ mb: 2 }}>
//                   <Typography variant="subtitle2" color="textSecondary">Age</Typography>
//                   <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                     {patient.Age} years
//                   </Typography>
//                 </Box>

//                 <Box sx={{ mb: 2 }}>
//                   <Typography variant="subtitle2" color="textSecondary">Gender</Typography>
//                   <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                     {patient.Gender}
//                   </Typography>
//                 </Box>

//                 <Box sx={{ mb: 2 }}>
//                   <Typography variant="subtitle2" color="textSecondary">Contact</Typography>
//                   <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                     {patient.Contact}
//                   </Typography>
//                 </Box>

//                 <Box sx={{ mb: 2 }}>
//                   <Typography variant="subtitle2" color="textSecondary">Created By</Typography>
//                   <Typography variant="body1" fontWeight="medium" sx={{ mt: 0.5 }}>
//                     {patient.UserName}
//                   </Typography>
//                 </Box>
//               </CardContent>
//             </Card>
//           </Grid>

//           {/* Summary Section */}
//           <Grid item xs={12} md={8}>
//             <Card elevation={3} sx={{ borderRadius: 3, mb: 3 }}>
//               <CardContent>
//                 <Box display="flex" alignItems="center" mb={3}>
//                   <Avatar sx={{ bgcolor: '#009cad', mr: 2 }}>
//                     <DoctorIcon />
//                   </Avatar>
//                   <Typography variant="h5" fontWeight="600">Medical Summary</Typography>
//                 </Box>

//                 <Grid container spacing={2}>
//                   <Grid item xs={12} sm={6}>
//                     <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
//                       <Typography variant="subtitle2" color="textSecondary">Total Scans</Typography>
//                       <Typography variant="h4" fontWeight="bold" sx={{ color: '#009cad' }}>
//                         {patient.Scans.length}
//                       </Typography>
//                     </Paper>
//                   </Grid>

//                   <Grid item xs={12} sm={6}>
//                     <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
//                       <Typography variant="subtitle2" color="textSecondary">Last Scan Date</Typography>
//                       <Typography variant="h6" fontWeight="bold">
//                         {patient.Scans.length > 0 
//                           ? formatDate(patient.Scans[patient.Scans.length - 1].Date) 
//                           : 'N/A'}
//                       </Typography>
//                     </Paper>
//                   </Grid>
//                 </Grid>

//                 {patient.Scans.length > 0 && (
//                   <Box mt={3}>
//                     <Typography variant="h6" fontWeight="600" mb={2}>Recent Conditions</Typography>
//                     <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
//                       {[...new Set(patient.Scans.map(scan => scan.Disease))]
//                         .filter(disease => disease)
//                         .map((disease, index) => (
//                           <Chip 
//                             key={index} 
//                             label={disease} 
//                             icon={<ConditionIcon />} 
//                             sx={{ backgroundColor: '#009cad10', color: '#00343a' }}
//                           />
//                         ))}
//                     </Box>
//                   </Box>
//                 )}
//               </CardContent>
//             </Card>

//             {/* Recent SOAP Notes */}
//             {patient.Scans.some(scan => scan.soapNote) && (
//               <Card elevation={3} sx={{ borderRadius: 3 }}>
//                 <CardContent>
//                   <Box display="flex" alignItems="center" mb={3}>
//                     <Avatar sx={{ bgcolor: '#009cad', mr: 2 }}>
//                       <ReportIcon />
//                     </Avatar>
//                     <Typography variant="h5" fontWeight="600">Recent SOAP Notes</Typography>
//                   </Box>

//                   {patient.Scans
//                     .filter(scan => scan.soapNote)
//                     .slice(0, 2)
//                     .map((scan, index) => (
//                       <Box key={index} mb={3}>
//                         <Box display="flex" alignItems="center" mb={1}>
//                           <DateIcon color="action" sx={{ mr: 1 }} />
//                           <Typography variant="subtitle1" fontWeight="500">
//                             {formatDate(scan.Date)}
//                           </Typography>
//                         </Box>
//                         <Paper elevation={0} sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 2 }}>
//                           <Typography variant="subtitle2" color="textSecondary">Assessment</Typography>
//                           <Typography variant="body1" paragraph sx={{ mt: 1 }}>
//                             {scan.soapNote.assessment || 'No assessment provided'}
//                           </Typography>
//                           <Typography variant="subtitle2" color="textSecondary">Plan</Typography>
//                           <Typography variant="body1" sx={{ mt: 1 }}>
//                             {scan.soapNote.plan || 'No plan provided'}
//                           </Typography>
//                         </Paper>
//                       </Box>
//                     ))}
//                 </CardContent>
//               </Card>
//             )}
//           </Grid>
//         </Grid>
//       )}

//       {activeTab === 1 && (
//         <Box>
//           {currentScans.length === 0 ? (
//             <Paper elevation={3} sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
//               <Typography variant="h6" color="textSecondary">No scans available for this patient</Typography>
//             </Paper>
//           ) : (
//             <Box>
//               <Grid container spacing={3}>
//                 {currentScans.map((scan) => 
//                 {
//   console.log("Scan object:", scan); // <--- ADD THIS
//   return (
                
//                   <Grid item xs={12} key={scan.ScanID}>
//                     <Card elevation={3} sx={{ borderRadius: 3 }}>
//                       <CardContent>
//                         <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
//                           <Typography variant="h6" fontWeight="600">
//                             Scan #{scan.ScanID}
//                           </Typography>
//                           <Chip 
//                             label={formatDate(scan.Date)} 
//                             icon={<DateIcon />} 
//                             size="small"
//                             sx={{ backgroundColor: '#009cad10' }}
//                           />
//                         </Box>

//                         {scan.Disease && (
//                           <Box mb={2}>
//                             <Typography variant="subtitle2" color="textSecondary">Condition Detected</Typography>
//                             <Chip 
//                               label={scan.Disease} 
//                               icon={<ConditionIcon />} 
//                               sx={{ 
//                                 mt: 1,
//                                 backgroundColor: '#009cad10',
//                                 color: '#00343a',
//                                 fontWeight: '500'
//                               }}
//                             />
//                           </Box>
//                         )}

//                         {scan.Report && (
//                           <Box mb={3}>
//                             <Typography variant="subtitle2" color="textSecondary">Report Summary</Typography>
//                             <Paper elevation={0} sx={{ 
//                               p: 2, 
//                               mt: 1,
//                               backgroundColor: '#f5f5f5',
//                               borderRadius: 2
//                             }}>
//                               <Typography variant="body1">
//                                 {scan.Report.length > 200 
//                                   ? `${scan.Report.substring(0, 200)}...` 
//                                   : scan.Report}
//                               </Typography>
//                             </Paper>
//                           </Box>
//                         )}

//                         <Grid container spacing={2}>
//                           {/* Heatmap Image */}
//                          {scan.heatmap_ref && (
                       
//                           <Grid item xs={12} md={6}>
//                             <Typography variant="subtitle1" gutterBottom fontWeight="600">
//                               Heatmap
//                             </Typography>
//                             <img
//                 src={`http://localhost:8080/api/patients/scan/image/${scan.
// heatmap_ref}`}
//                 alt="Heatmap"
//                 // onLoad={() => setHeatmapLoading(false)}
//                 // onError={() => {
//                 //   setHeatmapLoading(false);
//                 //   console.error("Failed to load static heatmap");
//                 // }}
//                 style={{
//                   width: "100%",
//                   borderRadius: "12px",
//                   boxShadow: theme.shadows[2],
//                   border: `1px solid ${theme.palette.divider}`,
//                   // display: heatmapLoading ? 'none' : 'block',
//                   objectFit: "contain"
//                 }}
//               />
//                           </Grid>
// )}

//                           {/* Animated Heatmap */}
//                    {scan.heatmap_animation_ref && (
                  
//                           <Grid item xs={12} md={6}>
//                             <Typography variant="subtitle1" gutterBottom fontWeight="600">
//                               Animated Heatmap
//                             </Typography>
//                             <img
//                 src={`http://localhost:8080/api/patients/scan/image/${scan.heatmap_animation_ref}`}
//                 alt="Heatmap"
//                 // onLoad={() => setHeatmapLoading(false)}
//                 // onError={() => {
//                 //   setHeatmapLoading(false);
//                 //   console.error("Failed to load static heatmap");
//                 // }}
//                 style={{
//                   width: "100%",
//                   borderRadius: "12px",
//                   boxShadow: theme.shadows[2],
//                   border: `1px solid ${theme.palette.divider}`,
//                   // display: heatmapLoading ? 'none' : 'block',
//                   objectFit: "contain"
//                 }}
//               />
//                             {/* {renderScanImage(scan, 'animation')} */}
//                           </Grid>
//                          )}
//                         </Grid>
                        

//                         {/* SOAP Note if available */}
//                         {scan.soapNote && (
//                           <Box mt={3}>
//                             <Typography variant="subtitle1" gutterBottom fontWeight="600">
//                               SOAP Note
//                             </Typography>
//                             <Paper elevation={0} sx={{ 
//                               p: 2, 
//                               backgroundColor: '#f5f5f5',
//                               borderRadius: 2
//                             }}>
//                               <Box mb={2}>
//                                 <Typography variant="subtitle2" color="textSecondary">Subjective</Typography>
//                                 <Typography variant="body1" sx={{ mt: 1 }}>
//                                   {scan.soapNote.subjective || 'Not provided'}
//                                 </Typography>
//                               </Box>
//                               <Box mb={2}>
//                                 <Typography variant="subtitle2" color="textSecondary">Objective</Typography>
//                                 <Typography variant="body1" sx={{ mt: 1 }}>
//                                   {scan.soapNote.objective || 'Not provided'}
//                                 </Typography>
//                               </Box>
//                               <Box mb={2}>
//                                 <Typography variant="subtitle2" color="textSecondary">Assessment</Typography>
//                                 <Typography variant="body1" sx={{ mt: 1 }}>
//                                   {scan.soapNote.assessment || 'Not provided'}
//                                 </Typography>
//                               </Box>
//                               <Box>
//                                 <Typography variant="subtitle2" color="textSecondary">Plan</Typography>
//                                 <Typography variant="body1" sx={{ mt: 1 }}>
//                                   {scan.soapNote.plan || 'Not provided'}
//                                 </Typography>
//                               </Box>
//                             </Paper>
//                           </Box>
//                         )}
//                       </CardContent>
//                     </Card>
//                   </Grid>
//                 )})}
//               </Grid>
                

//               {totalScanPages > 1 && (
//                 <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
//                   <Pagination
//                     count={totalScanPages}
//                     page={currentScanPage}
//                     onChange={handleScanPageChange}
//                     color="primary"
//                     sx={{
//                       '& .MuiPaginationItem-root': {
//                         color: '#00343a',
//                       },
//                       '& .Mui-selected': {
//                         backgroundColor: '#009cad !important',
//                         color: 'white',
//                       },
//                     }}
//                   />
//                 </Box>
//               )}
//             </Box>
//           )}
//         </Box>
//       )}
//     </Container>
//   </>
//   );
// };

// export default PatientDetails;