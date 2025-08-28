// src/components/AdminPanel/DoctorManagement.jsx
// src/components/AdminPanel/DoctorManagement.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Button,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
  Box,
  TablePagination,
  TextField,
  InputAdornment,
  Tooltip,
  useMediaQuery,
  useTheme
} from "@mui/material";
import {
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  Delete as DeleteIcon,
  Description as DegreeIcon,
  Search as SearchIcon
} from "@mui/icons-material";

const DoctorManagement = () => {
    const theme = useTheme();
   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("adminToken");
      const response = await axios.get("http://localhost:8080/api/admin", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filter out pending doctors (only show approved/rejected)
      const filtered = response.data.filter(doctor => 
        doctor.approved === "Approved" || doctor.approved === "Rejected"
      ) || [];
      
      setDoctors(filtered);
      setFilteredDoctors(filtered);
      setError("");
    } catch (error) {
      setError("Error fetching doctors.");
      console.error("Error:", error);
      showSnackbar("Error fetching doctors", "error");
      setDoctors([]);
      setFilteredDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (!doctors) return;
    
    const filtered = doctors.filter(doctor => 
      (doctor.name && doctor.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (doctor.email && doctor.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (doctor.cnic && doctor.cnic.toLowerCase().includes(searchTerm.toLowerCase()))
    ) || [];
    
    setFilteredDoctors(filtered);
    setPage(0);
  }, [searchTerm, doctors]);

    const handleDeleteClick = (doctor) => {
    setDoctorToDelete(doctor);
    setOpenDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
  setDeleting(true);
  try {
    const token = localStorage.getItem("adminToken");
    await axios.delete(`http://localhost:8080/api/admin/${doctorToDelete._id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    await axios.post("http://localhost:8080/api/admin/send-status-email", {
      email: doctorToDelete.email,
      status: "Deleted",
      name: doctorToDelete.name
    });

    showSnackbar("Doctor deleted successfully! Notification sent.", "success");
    await fetchDoctors();
  } catch (error) {
    console.error("Error deleting doctor:", error);
    showSnackbar("Error deleting doctor", "error");
  } finally {
    setDeleting(false);
    setOpenDeleteDialog(false);
    setDoctorToDelete(null);
  }
};

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getStatusChip = (status) => {
    switch (status) {
      case "Approved":
        return <Chip label="Approved" color="success" icon={<ApprovedIcon />} size="small" />;
      case "Rejected":
        return <Chip label="Rejected" color="error" icon={<RejectedIcon />} size="small" />;
      default:
        return <Chip label={status} color="default" size="small" />;
    }
  };

  // Function to truncate long text
  const truncateText = (text, length = 15) => {
    if (text.length > length) {
      return text.substring(0, length) + '...';
    }
    return text;
  };


  // ... (rest of your functions remain the same until the return statement)

  return (
    <Container maxWidth="xl" sx={{ py: isMobile ? 2 : 4, px: isMobile ? 1 : 3 }}
    // sx={{ px: { xs: 1, sm: 2 } }}
    >
      <Typography 
              variant={isMobile ? 'h5' : 'h4'} 
              component="h1" 
              sx={{ 
                fontWeight: 600, 
                color: '#00343a', 
                mb: isMobile ? 2 : 4,
                fontSize: isMobile ? '1.5rem' : '2.125rem'
              }}
            >
        Doctors Management
      </Typography>

      <Box sx={{ 
        mb: 3, 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between', 
        alignItems: isMobile ? 'flex-start' : 'center',
        gap: isMobile ? 2 : 0
        }}>
        <TextField
  variant="outlined"
  placeholder="Search doctors..."
  size="small"
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  InputProps={{
    startAdornment: (
      <InputAdornment position="start">
        <SearchIcon />
      </InputAdornment>
    ),
  }}
  sx={{
    width: isMobile ? 450 : 350,
            '& .MuiOutlinedInput-root': {
              '&.Mui-focused fieldset': {
                borderColor: '#009cad',
              }
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: '#009cad',
            }
  }}
/>

      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress size={60} sx={{ color: '#009cad' }} />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : (filteredDoctors && filteredDoctors.length === 0) ? (
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant="h6" color="textSecondary">
            No doctors found
          </Typography>
        </Paper>
      ) : (
        <Paper elevation={3} sx={{ paddingRight: -1, borderRadius: 2, overflowX: 'auto' }}>
          <TableContainer sx={{ maxWidth: '100%' }}>
            <Table sx={{ minWidth: 650 }} size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#009cad' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '5%' }}>#</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '15%' }}>Name</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '20%' }}>Email</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>CNIC</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '20%' }}>Certificate</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>Degree</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>Status</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDoctors && filteredDoctors.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((doctor, index) => (
                  <TableRow key={doctor._id} hover>
                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                    <TableCell>
                      <Tooltip title={doctor.name || ''} arrow>
                        <span>{truncateText(doctor.name || '', 20)}</span>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={doctor.email || ''} arrow>
                        <span>{truncateText(doctor.email || '', 20)}</span>
                      </Tooltip>
                    </TableCell>
                    <TableCell>{doctor.cnic || ''}</TableCell>
                    <TableCell>
                      <Tooltip title={`${doctor.medicalCertificateType || ''} (${doctor.medicalCertificateNumber || ''})`} arrow>
                        <span>
                          {truncateText(doctor.medicalCertificateType || '', 10)} ({truncateText(doctor.medicalCertificateNumber || '', 10)})
                        </span>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<DegreeIcon />}
                        href={doctor.degree ? `http://localhost:8080/${doctor.degree}` : '#'}
                        target="_blank"
                        disabled={!doctor.degree}
                        sx={{
                          color: '#009cad',
                          borderColor: '#009cad',
                          '&:hover': {
                            backgroundColor: '#e6f7f9',
                            borderColor: '#007a8a'
                          },
                          fontSize: '0.75rem',
                          padding: '4px 8px'
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                    <TableCell>
                      {getStatusChip(doctor.approved)}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteClick(doctor)}
                        aria-label="delete"
                        size="small"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredDoctors ? filteredDoctors.length : 0}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ overflow: 'hidden' }}
          />
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete doctor: {doctorToDelete?.name} ({doctorToDelete?.email})?
            This will notify the doctor via email.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button 
  onClick={handleDeleteConfirm} 
  color="error" 
  variant="contained"
  disabled={deleting}
  startIcon={deleting ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : null}
>
  {deleting ? 'Deleting...' : 'Delete'}
</Button>

        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* ... (rest of your dialog and snackbar code remains the same) */}
    </Container>
  );
};

export default DoctorManagement;




// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   Button,
//   Container,
//   Typography,
//   Paper,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   IconButton,
//   Chip,
//   CircularProgress,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogContentText,
//   DialogActions,
//   Snackbar,
//   Alert,
//   Box,
//   TablePagination,
//   TextField,
//   InputAdornment,
//   Tooltip
// } from "@mui/material";
// import {
//   CheckCircle as ApprovedIcon,
//   Cancel as RejectedIcon,
//   Delete as DeleteIcon,
//   Description as DegreeIcon,
//   Search as SearchIcon
// } from "@mui/icons-material";

// const DoctorManagement = () => {
//   const [doctors, setDoctors] = useState([]);
//   const [filteredDoctors, setFilteredDoctors] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
//   const [doctorToDelete, setDoctorToDelete] = useState(null);
//   const [snackbar, setSnackbar] = useState({
//     open: false,
//     message: "",
//     severity: "success"
//   });
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [searchTerm, setSearchTerm] = useState("");

//   const fetchDoctors = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem("adminToken");
//       const response = await axios.get("http://localhost:8080/api/admin", {
//         headers: { Authorization: `Bearer ${token}` }
//       });
      
//       // Filter out pending doctors (only show approved/rejected)
//       const filtered = response.data.filter(doctor => 
//         doctor.approved === "Approved" || doctor.approved === "Rejected"
//       );
      
//       setDoctors(filtered);
//       setFilteredDoctors(filtered);
//     } catch (error) {
//       setError("Error fetching doctors.");
//       console.error("Error:", error);
//       showSnackbar("Error fetching doctors", "error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchDoctors();
//   }, []);

//   useEffect(() => {
//     const filtered = doctors.filter(doctor => 
//       doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       doctor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       doctor.cnic.toLowerCase().includes(searchTerm.toLowerCase())
//     );
//     setFilteredDoctors(filtered);
//     setPage(0);
//   }, [searchTerm, doctors]);

//   const handleDeleteClick = (doctor) => {
//     setDoctorToDelete(doctor);
//     setOpenDeleteDialog(true);
//   };

//   const handleDeleteConfirm = async () => {
//     try {
//       const token = localStorage.getItem("adminToken");
//       await axios.delete(`http://localhost:8080/api/admin/${doctorToDelete._id}`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
      
//       // Send deletion email
//       await axios.post("http://localhost:8080/api/admin/send-status-email", {
//         email: doctorToDelete.email,
//         status: "Deleted",
//         name: doctorToDelete.name
//       });
      
//       showSnackbar("Doctor deleted successfully! Notification sent.", "success");
//       fetchDoctors();
//     } catch (error) {
//       console.error("Error deleting doctor:", error);
//       showSnackbar("Error deleting doctor", "error");
//     } finally {
//       setOpenDeleteDialog(false);
//       setDoctorToDelete(null);
//     }
//   };

//   const showSnackbar = (message, severity) => {
//     setSnackbar({ open: true, message, severity });
//   };

//   const handleSnackbarClose = () => {
//     setSnackbar({ ...snackbar, open: false });
//   };

//   const handleChangePage = (event, newPage) => {
//     setPage(newPage);
//   };

//   const handleChangeRowsPerPage = (event) => {
//     setRowsPerPage(parseInt(event.target.value, 10));
//     setPage(0);
//   };

//   const getStatusChip = (status) => {
//     switch (status) {
//       case "Approved":
//         return <Chip label="Approved" color="success" icon={<ApprovedIcon />} size="small" />;
//       case "Rejected":
//         return <Chip label="Rejected" color="error" icon={<RejectedIcon />} size="small" />;
//       default:
//         return <Chip label={status} color="default" size="small" />;
//     }
//   };

//   // Function to truncate long text
//   const truncateText = (text, length = 15) => {
//     if (text.length > length) {
//       return text.substring(0, length) + '...';
//     }
//     return text;
//   };

//   return (
//     <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2 } }}>
//       <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: '#00343a', mb: 4, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
//         Doctors Management
//       </Typography>

//       <Box sx={{ mb: 3 }}>
//         <TextField
//           variant="outlined"
//           placeholder="Search doctors..."
//           size="small"
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           InputProps={{
//             startAdornment: (
//               <InputAdornment position="start">
//                 <SearchIcon />
//               </InputAdornment>
//             ),
//           }}
//           sx={{ width: { xs: '100%', sm: 300 } }}
//         />
//       </Box>

//       {loading ? (
//         <Box display="flex" justifyContent="center" mt={4}>
//           <CircularProgress size={60} sx={{ color: '#009cad' }} />
//         </Box>
//       ) : error ? (
//         <Alert severity="error" sx={{ mb: 3 }}>
//           {error}
//         </Alert>
//       ) : filteredDoctors.length === 0 ? (
//         <Paper elevation={3} sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
//           <Typography variant="h6" color="textSecondary">
//             No doctors found
//           </Typography>
//         </Paper>
//       ) : (
//         <Paper elevation={3} sx={{ p: 2, borderRadius: 2, overflowX: 'auto' }}>
//           <TableContainer sx={{ maxWidth: '100%' }}>
//             <Table sx={{ minWidth: 650 }} size="small">
//               <TableHead>
//                 <TableRow sx={{ backgroundColor: '#009cad' }}>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '5%' }}>#</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '15%' }}>Name</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '20%' }}>Email</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>CNIC</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '20%' }}>Certificate</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>Degree</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>Status</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600, width: '10%' }}>Action</TableCell>
//                 </TableRow>
//               </TableHead>
//               <TableBody>
//                 {filteredDoctors.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((doctor, index) => (
//                   <TableRow key={doctor._id} hover>
//                     <TableCell>{page * rowsPerPage + index + 1}</TableCell>
//                     <TableCell>
//                       <Tooltip title={doctor.name} arrow>
//                         <span>{truncateText(doctor.name, 20)}</span>
//                       </Tooltip>
//                     </TableCell>
//                     <TableCell>
//                       <Tooltip title={doctor.email} arrow>
//                         <span>{truncateText(doctor.email, 20)}</span>
//                       </Tooltip>
//                     </TableCell>
//                     <TableCell>{doctor.cnic}</TableCell>
//                     <TableCell>
//                       <Tooltip title={`${doctor.medicalCertificateType} (${doctor.medicalCertificateNumber})`} arrow>
//                         <span>
//                           {truncateText(doctor.medicalCertificateType, 10)} ({truncateText(doctor.medicalCertificateNumber, 10)})
//                         </span>
//                       </Tooltip>
//                     </TableCell>
//                     <TableCell>
//                       <Button
//                         variant="outlined"
//                         size="small"
//                         startIcon={<DegreeIcon />}
//                         href={`http://localhost:8080/${doctor.degree}`}
//                         target="_blank"
//                         sx={{
//                           color: '#009cad',
//                           borderColor: '#009cad',
//                           '&:hover': {
//                             backgroundColor: '#e6f7f9',
//                             borderColor: '#007a8a'
//                           },
//                           fontSize: '0.75rem',
//                           padding: '4px 8px'
//                         }}
//                       >
//                         View
//                       </Button>
//                     </TableCell>
//                     <TableCell>
//                       {getStatusChip(doctor.approved)}
//                     </TableCell>
//                     <TableCell>
//                       <IconButton
//                         color="error"
//                         onClick={() => handleDeleteClick(doctor)}
//                         aria-label="delete"
//                         size="small"
//                       >
//                         <DeleteIcon fontSize="small" />
//                       </IconButton>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </TableContainer>
//           <TablePagination
//             rowsPerPageOptions={[5, 10, 25]}
//             component="div"
//             count={filteredDoctors.length}
//             rowsPerPage={rowsPerPage}
//             page={page}
//             onPageChange={handleChangePage}
//             onRowsPerPageChange={handleChangeRowsPerPage}
//             sx={{ overflow: 'hidden' }}
//           />
//         </Paper>
//       )}

//       {/* Delete Confirmation Dialog */}
//       <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
//         <DialogTitle>Confirm Delete</DialogTitle>
//         <DialogContent>
//           <DialogContentText>
//             Are you sure you want to delete doctor: {doctorToDelete?.name} ({doctorToDelete?.email})?
//             This will notify the doctor via email.
//           </DialogContentText>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
//           <Button 
//             onClick={handleDeleteConfirm} 
//             color="error" 
//             variant="contained"
//           >
//             Delete
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Snackbar */}
//       <Snackbar
//         open={snackbar.open}
//         autoHideDuration={6000}
//         onClose={handleSnackbarClose}
//         anchorOrigin={{ vertical: "top", horizontal: "right" }}
//       >
//         <Alert onClose={handleSnackbarClose} severity={snackbar.severity}>
//           {snackbar.message}
//         </Alert>
//       </Snackbar>
//     </Container>
//   );
// };

// export default DoctorManagement;