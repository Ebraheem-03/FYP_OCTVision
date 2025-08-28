// PatientManagement.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import getCurrentUser from "../getCurrentUser";
import Navbar from "../NavBar";
import Footer from "../Footer";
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
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Search as SearchIcon,
  ArrowUpward as AscSortIcon,
  ArrowDownward as DescSortIcon,
  FilterList as FilterIcon
} from "@mui/icons-material";

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: 'PatientName', direction: 'asc' });
  const [totalPatients, setTotalPatients] = useState(0);
  const [filterKey, setFilterKey] = useState('all');
  const navigate = useNavigate();

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const currentUser = getCurrentUser();
      if (!currentUser || !currentUser._id) {
        setError('User not authenticated');
        setLoading(false);
        return;
      }

      const res = await axios.get("http://localhost:8080/api/patients/viewpatients", {
        params: {
          userID: currentUser._id,
          page: page + 1,
          limit: rowsPerPage,
          search: searchTerm,
          sortField: sortConfig.key,
          sortOrder: sortConfig.direction,
          filter: filterKey
        }
      });

      setPatients(res.data.patients || []);
      setTotalPatients(res.data.total || 0);
      setError("");
    } catch (error) {
      setError("Error fetching patients.");
      setPatients([]);
      setTotalPatients(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [page, rowsPerPage, sortConfig, searchTerm, filterKey]);

  const handleDeleteClick = (patient) => {
    setPatientToDelete(patient);
    setOpenDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      setDeleting(true);
      await axios.delete(`http://localhost:8080/api/patients/${patientToDelete._id}`);
      showSnackbar("Patient deleted successfully!", "success");
      fetchPatients();
    } catch (error) {
      showSnackbar("Error deleting patient", "error");
    } finally {
      setDeleting(false);
      setOpenDeleteDialog(false);
      setPatientToDelete(null);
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

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? <AscSortIcon fontSize="small" /> : <DescSortIcon fontSize="small" />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getScanStatusChip = (scans) => {
    const scanCount = scans?.length || 0;
    if (scanCount === 0) {
      return <Chip label="No scans" size="small" sx={{ color: 'white', backgroundColor: '#009cad' }} />;
    }
    return <Chip label={`${scanCount} scan(s)`} size="small" sx={{ color: 'white', backgroundColor: '#009cad' }} />;
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: '#009cad', mb: 4 }}>Patient Management</Typography>

        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
          <TextField
  variant="outlined"
  placeholder="Search patients..."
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
    flexGrow: 1, 
    maxWidth: 400,
    '& .MuiOutlinedInput-root': {
      '&.Mui-focused fieldset': {
        borderColor: '#009cad',
      },
    }
  }}
/>
          {/* <TextField
            variant="outlined"
            placeholder="Search patients..."
            size="small"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1, maxWidth: 400 }}
          /> */}

          {/* <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel><FilterIcon fontSize="small" sx={{ mr: 1 }} />Filter</InputLabel>
            <Select
              value={filterKey}
              onChange={(e) => { setFilterKey(e.target.value); setPage(0); }}
              label="Filter"
            >
              <MenuItem value="all">All Patients</MenuItem>
              <MenuItem value="withScans">With Scans</MenuItem>
              <MenuItem value="withoutScans">Without Scans</MenuItem>
            </Select>
          </FormControl> */}

          <Typography variant="subtitle1" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
            Total Patients: {totalPatients}
          </Typography>
        </Box>

        {loading ? (
          <Box display="flex" justifyContent="center" mt={4}>
            <CircularProgress size={60} sx={{ color: '#009cad' }} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
        ) : patients.length === 0 ? (
          <Paper elevation={3} sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" color="textSecondary">No patients found</Typography>
          </Paper>
        ) : (
          <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#009cad' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 600 }}>#</TableCell>
                    <TableCell onClick={() => handleSort('PatientName')} sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}>
                      <Box display="flex" alignItems="center">Patient {getSortIcon('PatientName')}</Box>
                    </TableCell>
                    <TableCell onClick={() => handleSort('Age')} sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}>
                      <Box display="flex" alignItems="center">Age {getSortIcon('Age')}</Box>
                    </TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600 }}>Gender</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600 }}>Contact</TableCell>
                    <TableCell onClick={() => handleSort('Scans')} sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}>
                      <Box display="flex" alignItems="center">Scans {getSortIcon('Scans')}</Box>
                    </TableCell>
                    <TableCell onClick={() => handleSort('LastScan')} sx={{ color: 'white', fontWeight: 600, cursor: 'pointer' }}>
                      <Box display="flex" alignItems="center">Last Scan {getSortIcon('LastScan')}</Box>
                    </TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {patients.map((patient, index) => (
                    <TableRow key={patient._id} hover onClick={() => navigate(`/viewpatients/${patient.PatientID}`)} sx={{ cursor: 'pointer' }}>
                      <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                      <TableCell>{patient.PatientName}</TableCell>
                      <TableCell>{patient.Age}</TableCell>
                      <TableCell>{patient.Gender}</TableCell>
                      <TableCell>{patient.Contact}</TableCell>
                      <TableCell>{getScanStatusChip(patient.Scans)}</TableCell>
                      <TableCell>
                        {patient.Scans?.length > 0
                          ? formatDate(patient.Scans[patient.Scans.length - 1].Date)
                          : 'N/A'}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Tooltip title="Delete patient">
                          <IconButton color="error" onClick={() => handleDeleteClick(patient)} size="small">
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={totalPatients}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>
        )}

        {/* Delete Dialog */}
        <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete patient: {patientToDelete?.PatientName}? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDeleteDialog(false)} disabled={deleting}>Cancel</Button>
            <Button onClick={handleDeleteConfirm} color="error" variant="contained" startIcon={<DeleteIcon />} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleSnackbarClose} anchorOrigin={{ vertical: "top", horizontal: "right" }}>
          <Alert onClose={handleSnackbarClose} severity={snackbar.severity}>{snackbar.message}</Alert>
        </Snackbar>
      </Container>
      <Footer />
    </>
  );
};

export default PatientManagement;



// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';
// import getCurrentUser from "../getCurrentUser";
// import Navbar from "../NavBar";
// import Footer from "../Footer";

// const PatientManagement = () => {
//   const [patients, setPatients] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPatients, setTotalPatients] = useState(0);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [sortConfig, setSortConfig] = useState({
//     key: 'PatientName',
//     direction: 'ascending'
//   });
//   const navigate = useNavigate();
//   const patientsPerPage = 10;

//   useEffect(() => {
//   const fetchPatients = async () => {
//     try {
//       const currentUser = getCurrentUser();
//       if (!currentUser || !currentUser._id) {
//         setError('User not authenticated');
//         setLoading(false);
//         return;
//       }

//       const res = await axios.get("http://localhost:8080/api/patients/viewpatients", {
//         params: { 
//           userID: currentUser._id,
//           page: currentPage,
//           limit: patientsPerPage,
//           search: searchTerm
//         }
//       });

//       // If response data is the array directly (not nested in patients property)
//       if (Array.isArray(res.data)) {
//         setPatients(res.data);
//         // If you don't have total count in this case, you'll need to:
//         // 1. Get total count separately, or
//         // 2. Modify backend to include it (recommended)
//         setTotalPatients(res.data.length); // This only works if not paginated
//       } 
//       // If response has { data: [], total: number } structure
//       else if (res.data.data && res.data.total) {
//         setPatients(res.data.data);
//         setTotalPatients(res.data.total);
//       }
//       // If response has { patients: [], total: number } structure
//       else if (res.data.patients && res.data.total) {
//         setPatients(res.data.patients);
//         setTotalPatients(res.data.total);
//       }
//       // If response is just the array but total is in headers
//       else if (Array.isArray(res.data) && res.headers['x-total-count']) {
//         setPatients(res.data);
//         setTotalPatients(parseInt(res.headers['x-total-count']));
//       }
//       else {
//         setError('Unexpected response format');
//         console.error('Unexpected API response:', res.data);
//       }

//       setLoading(false);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Error fetching patients');
//       setLoading(false);
//     }
//   };

//   fetchPatients();
// }, [currentPage, searchTerm]);

//   const handleDelete = async (patientId) => {
//     if (window.confirm('Are you sure you want to delete this patient?')) {
//       try {
//         await axios.delete(`http://localhost:8080/api/patients/${patientId}`);
//         setPatients(patients.filter(patient => patient._id !== patientId));
//         setTotalPatients(totalPatients - 1);
//       } catch (err) {
//         setError(err.response?.data?.message || 'Error deleting patient');
//       }
//     }
//   };

//   const handleSort = (key) => {
//     let direction = 'ascending';
//     if (sortConfig.key === key && sortConfig.direction === 'ascending') {
//       direction = 'descending';
//     }
//     setSortConfig({ key, direction });

//     const sortedPatients = [...patients].sort((a, b) => {
//       // Special handling for Last Scan (most recent scan date)
//       if (key === 'LastScan') {
//         const aDate = a.Scans.length > 0 ? new Date(a.Scans[a.Scans.length - 1].Date) : 0;
//         const bDate = b.Scans.length > 0 ? new Date(b.Scans[b.Scans.length - 1].Date) : 0;
//         return direction === 'ascending' ? aDate - bDate : bDate - aDate;
//       }
//       // Special handling for total scans
//       if (key === 'Scans') {
//         return direction === 'ascending' 
//           ? a.Scans.length - b.Scans.length 
//           : b.Scans.length - a.Scans.length;
//       }
//       // Default sorting for other fields
//       if (a[key] < b[key]) {
//         return direction === 'ascending' ? -1 : 1;
//       }
//       if (a[key] > b[key]) {
//         return direction === 'ascending' ? 1 : -1;
//       }
//       return 0;
//     });

//     setPatients(sortedPatients);
//   };

//   const getSortIndicator = (key) => {
//     if (sortConfig.key !== key) return null;
//     return sortConfig.direction === 'ascending' ? '↑' : '↓';
//   };

//   const paginate = (pageNumber) => setCurrentPage(pageNumber);

//   const formatDate = (dateString) => {
//     if (!dateString) return 'N/A';
//     const date = new Date(dateString);
//     return date.toLocaleDateString();
//   };

//   if (loading) return <div className="loading">Loading...</div>;
//   if (error) return <div className="error">Error: {error}</div>;

//   return (
//     <div className="patient-management-container">
//       <Navbar />
      
//       <div className="patient-management-content">
//         <h1>Patient Management</h1>
        
//         <div className="patient-controls">
//           <div className="search-container">
//             <input
//               type="text"
//               placeholder="Search patients..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//             <button onClick={() => setSearchTerm('')}>Clear</button>
//           </div>
          
//           <div className="patient-count">
//             Total Patients: {totalPatients}
//           </div>
//         </div>

//         <div className="table-container">
//           <table className="patients-table">
//             <thead>
//               <tr>
//                 <th onClick={() => handleSort('PatientName')}>
//                   Patient {getSortIndicator('PatientName')}
//                 </th>
//                 <th onClick={() => handleSort('Age')}>
//                   Age {getSortIndicator('Age')}
//                 </th>
//                 <th onClick={() => handleSort('Gender')}>
//                   Gender {getSortIndicator('Gender')}
//                 </th>
//                 <th>Contact</th>
//                 <th onClick={() => handleSort('Scans')}>
//                   Scans {getSortIndicator('Scans')}
//                 </th>
//                 <th onClick={() => handleSort('LastScan')}>
//                   Last Scan {getSortIndicator('LastScan')}
//                 </th>
//                 <th>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {patients.length > 0 ? (
//                 patients.map((patient) => (
//                   <tr key={patient._id}>
//                     <td 
//                       className="patient-name"
//                       onClick={() => navigate(`/viewpatients/${patient.PatientID}`)}
//                     >
//                       {patient.PatientName}
//                     </td>
//                     <td>{patient.Age}</td>
//                     <td>{patient.Gender}</td>
//                     <td>{patient.Contact}</td>
//                     <td>{patient.Scans?.length || 0}</td>
//                     <td>
//                       {patient.Scans?.length > 0 
//                         ? formatDate(patient.Scans[patient.Scans.length - 1].Date) 
//                         : 'N/A'}
//                     </td>
//                     <td>
//                       <button 
//                         className="delete-btn"
//                         onClick={() => handleDelete(patient._id)}
//                       >
//                         Delete
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan="7" className="no-patients">
//                     No patients found
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         {totalPatients > patientsPerPage && (
//           <div className="pagination">
//             <button
//               onClick={() => paginate(currentPage - 1)}
//               disabled={currentPage === 1}
//             >
//               Previous
//             </button>
            
//             {Array.from({ length: Math.ceil(totalPatients / patientsPerPage) }, (_, i) => (
//               <button
//                 key={i + 1}
//                 onClick={() => paginate(i + 1)}
//                 className={currentPage === i + 1 ? 'active' : ''}
//               >
//                 {i + 1}
//               </button>
//             ))}
            
//             <button
//               onClick={() => paginate(currentPage + 1)}
//               disabled={currentPage === Math.ceil(totalPatients / patientsPerPage)}
//             >
//               Next
//             </button>
//           </div>
//         )}
//       </div>
      
//       <Footer />
//     </div>
//   );
// };

// export default PatientManagement;





// import NavBar from "../NavBar";
// import Footer from "../Footer";
// import React, { useEffect, useState } from "react";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Paper,
//   Typography,
//   Button,
//   Pagination,
//   Select,
//   MenuItem,
//   FormControl,
//   InputLabel,
//   Box,
//   TextField,
//   Avatar,
//   Chip,
//   IconButton,
//     Dialog,
//     DialogTitle,
//     DialogContent,
//     DialogActions,
//   LinearProgress,
//   CircularProgress,
//   useTheme,
//   styled
// } from "@mui/material";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import getCurrentUser from "../getCurrentUser";
// import { Delete, Image as ImageIcon, Search, FilterList, Person, ErrorOutline } from "@mui/icons-material";

// const StyledTableRow = styled(TableRow)(({ theme }) => ({
//   '&:nth-of-type(odd)': {
//     backgroundColor: theme.palette.action.hover,
//   },
//   '&:hover': {
//     backgroundColor: theme.palette.action.selected,
//     cursor: 'pointer'
//   },
// }));

// const Patients = () => {
//   const [patients, setPatients] = useState([]);
//   const [filteredPatients, setFilteredPatients] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [sortOption, setSortOption] = useState("");
//   const [searchTerm, setSearchTerm] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
//   const [productToDelete, setProductToDelete] = useState(null);
//   const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
//   const itemsPerPage = 10;
//   const navigate = useNavigate();
//   const theme = useTheme();

//   const currentUser = getCurrentUser();

//   const fetchPatients = async () => {
//   try {
//     setLoading(true);
//     setError(null);
//     const res = await axios.get("http://localhost:8080/api/patients/viewpatients", {
//       params: { userID: currentUser?._id },
//     });
//     console.log("API Response:", res.data);

//     if (!res.data || res.data.length === 0) {
//       // Set patients to empty array and display a message instead of throwing an error
//       setPatients([]);
//       setFilteredPatients([]);
//       setError("No patients found");
//     } else {
//       setPatients(res.data);
//       setFilteredPatients(res.data);
//     }
//   } catch (err) {
//     console.error("Error fetching patients:", err);
//     setError(err.message || "Failed to load patients");
//     setPatients([]);
//     setFilteredPatients([]);
//   } finally {
//     setLoading(false);
//   }
// };
  
//   useEffect(() => {
//     if (currentUser?._id) {
//       fetchPatients();
//     }
//   }, [currentUser]);

//   useEffect(() => {
//     const filtered = patients.filter(patient => 
//       patient.PatientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       patient.PatientID?.toString().includes(searchTerm) ||
//       patient.Contact?.includes(searchTerm)
//     );
//     setFilteredPatients(filtered);
//     setCurrentPage(1);
//   }, [searchTerm, patients]);

//   const handleDeleteClick = (event,product) => {
//     event.stopPropagation();
//     setProductToDelete(product);
//       setOpenDeleteConfirm(true);
//     };
  
//     const handleDeleteConfirm = async () => {
//       try {
//         await axios.delete(`http://localhost:8080/api/patients/${productToDelete}`);
//         showSnackbar('Product deleted successfully', 'success');
//         fetchPatients();
//       } catch (error) {
//         showSnackbar('Failed to delete product', 'error');
//       }
//       setOpenDeleteConfirm(false);
//       setProductToDelete(null);
//     };
  
//     const showSnackbar = (message, severity) => {
//       setSnackbar({ open: true, message, severity });
//     };
  
//     const handleCloseSnackbar = () => {
//       setSnackbar(prev => ({ ...prev, open: false }));
//     };
  
//   const handleChangePage = (event, value) => {
//     setCurrentPage(value);
//   };

//   const handleSortChange = (event) => {
//     setSortOption(event.target.value);
//     const sorted = [...filteredPatients];
    
//     switch(event.target.value) {
//       case 'nameAsc':
//         sorted.sort((a, b) => a.PatientName?.localeCompare(b.PatientName));
//         break;
//       case 'nameDesc':
//         sorted.sort((a, b) => b.PatientName?.localeCompare(a.PatientName));
//         break;
//       case 'recent':
//         sorted.sort((a, b) => {
//           const dateA = getLatestScanTimestamp(a.Scans);
//           const dateB = getLatestScanTimestamp(b.Scans);
//   return dateB - dateA;
//         });
//         break;
//       case 'scansDesc':
//         sorted.sort((a, b) => (b.Scans?.length || 0) - (a.Scans?.length || 0));
//         break;
//       default:
//         break;
//     }
    
//     setFilteredPatients(sorted);
//   };

//   const displayPatients = filteredPatients.slice(
//     (currentPage - 1) * itemsPerPage,
//     currentPage * itemsPerPage
//   );

//   const getGenderColor = (gender) => {
//     return gender === 'Male' ? theme.palette.primary.main : theme.palette.secondary.main;
//   };
//   const getLatestScanTimestamp = (scans) => {
//     if (!scans || scans.length === 0) return 0;
    
//     try {
//       const timestamps = scans.map(scan => {
//         const date = new Date(scan.Date);
//         return isNaN(date.getTime()) ? 0 : date.getTime();
//       });
//       return Math.max(...timestamps);
//     } catch (err) {
//       console.error("Error processing scan dates:", err);
//       return 0;
//     }
//   };

//   const getLatestScanDate = (scans) => {
//     const totalScans = scans.length;
//               const latestScanDate =
//                 scans.length > 0
//                   ? new Date(
//                       Math.max(...scans.map((scan) => new Date(scan.Date)))
//                     ).toLocaleDateString()
//                   : "N/A";
//     return latestScanDate;
//                 };

//   if (!currentUser) {
//     return (
//       <Box sx={{ p: 4, textAlign: 'center' }}>
//         <ErrorOutline sx={{ fontSize: 60, color: 'error.main', mb: 2 }} />
//         <Typography variant="h5" gutterBottom>
//           Authentication Required
//         </Typography>
//         <Typography sx={{ mb: 3 }}>
//           Please log in to view patient records
//         </Typography>
//         <Button 
//           variant="contained" 
//           onClick={() => navigate('/login')}
//         >
//           Go to Login
//         </Button>
//       </Box>
//     );
//   }

//   return (
//     <>
//       <NavBar />
//       <Box sx={{ 
//         padding: { xs: "1rem", md: "2rem" },
//         maxWidth: "1600px",
//         margin: "0 auto"
//       }}>
//         {loading && <LinearProgress sx={{ width: '100%', position: 'fixed', top: 0, left: 0 }} />}
        
//         <Box sx={{
//           display: 'flex',
//           flexDirection: { xs: 'column', md: 'row' },
//           justifyContent: 'space-between',
//           alignItems: 'center',
//           mb: 4,
//           gap: 2
//         }}>
//           <Typography variant="h4" sx={{ 
//             fontWeight: 700,
//             color: "#009cad",
//             textAlign: { xs: 'center', md: 'left' }
//           }}>
//             Patient Management
//           </Typography>
          
//           <Box sx={{
//             display: 'flex',
//             flexDirection: { xs: 'column', sm: 'row' },
//             gap: 2,
//             width: { xs: '100%', md: 'auto' }
//           }}>
//            <FormControl size="small" sx={{ minWidth: 180 }}>
//   <InputLabel sx={{
//     color: '#009cad',
//     '&.Mui-focused': {
//       color: '#009cad',
//     }
//   }}>
//     <FilterList fontSize="small" sx={{ mr: 1 }} /> Sort By
//   </InputLabel>
//   <Select
//     value={sortOption}
//     onChange={handleSortChange}
//     label="Sort By"
//     sx={{
//       '& .MuiOutlinedInput-notchedOutline': {
//         borderColor: '#009cad',
//       },
//       '&:hover .MuiOutlinedInput-notchedOutline': {
//         borderColor: '#009cad',
//         borderWidth: '2px',
//       },
//       '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
//         borderColor: '#009cad',
//         borderWidth: '2px',
//       }
//     }}
//     MenuProps={{
//       disableScrollLock: true,  
//       PaperProps: {
//         sx: {
//           maxHeight: 300,  
//           marginTop: 1,   
//         }
//       }
//     }}
//   >
//     <MenuItem value="">Default</MenuItem>
//     <MenuItem value="nameAsc">Name (A-Z)</MenuItem>
//     <MenuItem value="nameDesc">Name (Z-A)</MenuItem>
//     <MenuItem value="recent">Most Recent</MenuItem>
//     <MenuItem value="scansDesc">Most Scans</MenuItem>
//   </Select>
// </FormControl></Box>
//         </Box>

//         {error ? (
//           <Typography color="error">{error}</Typography>
//         ) : (
//           <>
//             <Box sx={{
//               mb: 3,
//               p: 2,
//               backgroundColor: theme.palette.grey[100],
//               borderRadius: 2,
//               display: 'flex',
//               justifyContent: 'space-between',
//               alignItems: 'center'
//             }}>
//               <Typography variant="subtitle1" sx={{ fontWeight: 600,color: "black", }}>
//                 Total Patients: <Chip label={filteredPatients.length} sx={{backgroundColor: "#009cad",color: "white"}} size="small" />
//               </Typography>
//             </Box>

//             <TableContainer 
//               component={Paper} 
//               sx={{ 
//                 borderRadius: 2,
//                 boxShadow: theme.shadows[3],
//                 overflow: 'hidden'
//               }}
//             >
//               <Table sx={{ minWidth: 650 }}>
//                 <TableHead sx={{ backgroundColor: "#009cad" }}>
//                   <TableRow>
//                     <TableCell sx={{ color: 'white', fontWeight: 600 }}>Patient</TableCell>
//                     <TableCell sx={{ color: 'white', fontWeight: 600 }}>Age</TableCell>
//                     <TableCell sx={{ color: 'white', fontWeight: 600 }}>Gender</TableCell>
//                     <TableCell sx={{ color: 'white', fontWeight: 600 }}>Contact</TableCell>
//                     <TableCell sx={{ color: 'white', fontWeight: 600 }}>Scans</TableCell>
//                     <TableCell sx={{ color: 'white', fontWeight: 600 }}>Last Scan</TableCell>
//                     <TableCell sx={{ color: 'white', fontWeight: 600 }}>Delete Patient</TableCell>
//                   </TableRow>
//                 </TableHead>
//                 <TableBody>
//                   {displayPatients.length > 0 ? (
//                     displayPatients.map((patient) => (
//                       <StyledTableRow 
//                         key={patient.PatientID} 
//                         hover
//                         onClick={() => navigate(`/viewpatients/${patient.PatientID}`)}
//                       >
//                         <TableCell>
//                           <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
//                             <Box>
//                               <Typography fontWeight={600}>{patient.PatientName || 'Unknown'}</Typography>
//                               <Typography variant="body2" color="text.secondary">
//                                 ID: {patient.PatientID || 'N/A'}
//                               </Typography>
//                             </Box>
//                           </Box>
//                         </TableCell>
//                         <TableCell>{patient.Age || 'N/A'}</TableCell>
//                         <TableCell>
//                           <Chip 
//                             label={patient.Gender || 'Unknown'} 
//                             size="small"
//                             sx={{ 
//                               backgroundColor: "#009cad",
//                               color: 'white',
//                               minWidth: 70
//                             }}
//                           />
//                         </TableCell>
//                         <TableCell>{patient.Contact || 'N/A'}</TableCell>
//                         <TableCell>
//                           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                             <Typography>{patient.Scans?.length || 0}</Typography>
//                             {patient.Scans?.length > 0 && (
//                               <Box sx={{ 
//                                 width: '100%', 
//                                 maxWidth: 40,
//                                 height: 4,
//                                 backgroundColor: theme.palette.grey[300],
//                                 borderRadius: 2,
//                                 overflow: 'hidden'
//                               }}>
//                                 <Box sx={{ 
//                                   width: `${Math.min(100, (patient.Scans.length || 0) * 10)}%`, 
//                                   height: '100%',
//                                   backgroundColor: theme.palette.success.main
//                                 }} />
//                               </Box>
//                             )}
//                           </Box>
//                         </TableCell>
//                         <TableCell>
//                           <Typography variant="body2">
//                             {getLatestScanDate(patient.Scans)}
//                           </Typography>
//                         </TableCell>
//                         <TableCell>
//                       <IconButton
//                         onClick={(event) => handleDeleteClick(event,patient._id)}
//                         sx={{ color: '#f44336' }}
//                       >
//                         <Delete />
//                       </IconButton>
//                     </TableCell>
//                       </StyledTableRow>
//                     ))
//                   ) : (
//                     <TableRow>
//   <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
//     <Box sx={{ 
//       display: 'flex', 
//       flexDirection: 'column', 
//       alignItems: 'center',
//       gap: 1
//     }}>
//       {loading ? (
//         <>
//           <CircularProgress size={60} sx={{ mb: 2, color: "#009cad" }} />
//           <Typography>Loading patients...</Typography>
//         </>
//       ) : (
//         <>
//           <Search sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
//           <Typography variant="h6" color="text.secondary">
//             No patients available
//           </Typography>
//           <Typography variant="body2" color="text.secondary">
//             Add a new patient to get started
//           </Typography>
//           <Button 
//             variant="contained" 
//             color="primary"
//             startIcon={<Person />}
//             onClick={() => navigate('/add-patient')}
//             sx={{ mt: 2 }}
//           >
//             Add Patient
//           </Button>
//         </>
//       )}
//     </Box>
//   </TableCell>
// </TableRow>
//                   )}
//                 </TableBody>
//               </Table>
//             </TableContainer>

//             {filteredPatients.length > 0 && (
//               <Box sx={{ 
//                 display: 'flex', 
//                 justifyContent: 'space-between', 
//                 alignItems: 'center',
//                 mt: 3,
//                 p: 2,
//                 backgroundColor: theme.palette.grey[100],
//                 borderRadius: 2
//               }}>
//                 <Typography variant="body2" color="text.secondary">
//                   Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
//                   {Math.min(currentPage * itemsPerPage, filteredPatients.length)} of{' '}
//                   {filteredPatients.length} patients
//                 </Typography>
//                 <Pagination
//                   count={Math.ceil(filteredPatients.length / itemsPerPage)}
//                   page={currentPage}
//                   onChange={handleChangePage}
//                   shape="rounded"
//                   showFirstButton
//                   showLastButton
//                   sx={{
//                     '& .MuiPaginationItem-root': {
//                       borderRadius: 1,
//                       color: '#009cad', 
//       '&.Mui-selected': {
//         backgroundColor: '#009cad', 
//         color: 'white', 
//         '&:hover': {
//           backgroundColor: '#007a8a', 
//         }
//       }
//                     }
//                   }}
//                 />
//               </Box>
//             )}
//           </>
//         )}

//         {/* Delete Confirmation Dialog */}
//                 <Dialog
//                   open={openDeleteConfirm}
//                   onClose={() => setOpenDeleteConfirm(false)}
//                 >
//                   <DialogTitle>Confirm Delete</DialogTitle>
//                   <DialogContent>
//                     <Typography>
//                       Are you sure you want to delete "{productToDelete?.Name}"?
//                     </Typography>
//                   </DialogContent>
//                   <DialogActions>
//                     <Button onClick={() => setOpenDeleteConfirm(false)}>Cancel</Button>
//                     <Button
//                       onClick={handleDeleteConfirm}
//                       color="error"
//                       variant="contained"
//                     >
//                       Delete
//                     </Button>
//                   </DialogActions>
//                 </Dialog>
//       </Box>
//       <Footer />
//     </>
//   );
// };

// export default Patients;