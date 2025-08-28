// src/components/AdminPanel/index.jsx
import React, { useState } from 'react';
import { 
  Box, 
  Drawer, 
  CssBaseline, 
  Toolbar, 
  List, 
  Typography, 
  Divider, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Container,
  IconButton,
  useMediaQuery,
  useTheme
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import StoreIcon from '@mui/icons-material/Store';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import DoctorManagement from './DoctorManagement';
import MarketplaceManagement from './MarketplaceManagement';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerWidth, setDrawerWidth] = useState(240);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = "/adminlogin";
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'doctors':
        return <DoctorManagement />;
      case 'marketplace':
        return <MarketplaceManagement />;
      default:
        return <AdminDashboard />;
    }
  };

  const drawerContent = (
    <>
      <Toolbar sx={{ 
        backgroundColor: '#009cad', 
        justifyContent: isMobile ? 'flex-start' : 'center',
        px: isMobile ? 2 : 0,
        minHeight: '64px !important'
      }}>
        {isMobile && (
          <IconButton 
            color="inherit"
            onClick={handleDrawerToggle}
            edge="start"
            sx={{ mr: 2 }}
          >
            <ChevronLeftIcon />
          </IconButton>
        )}
        <Typography variant="h6" noWrap component="div">
          Admin Panel
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton 
            onClick={() => {
              setActiveTab('dashboard');
              if (isMobile) setMobileOpen(false);
            }}
            sx={{
              backgroundColor: activeTab === 'dashboard' ? '#009cad' : 'transparent',
              '&:hover': { backgroundColor: '#007a8a' },
              py: isMobile ? 1 : 2
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: '40px' }}>
              <DashboardIcon fontSize={isMobile ? "small" : "medium"} />
            </ListItemIcon>
            <ListItemText 
              primary="Dashboard" 
              primaryTypographyProps={{ fontSize: isMobile ? '0.875rem' : '1rem' }}
            />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton 
            onClick={() => {
              setActiveTab('doctors');
              if (isMobile) setMobileOpen(false);
            }}
            sx={{
              backgroundColor: activeTab === 'doctors' ? '#009cad' : 'transparent',
              '&:hover': { backgroundColor: '#007a8a' },
              py: isMobile ? 1 : 2
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: '40px' }}>
              <PeopleIcon fontSize={isMobile ? "small" : "medium"} />
            </ListItemIcon>
            <ListItemText 
              primary={isMobile ? "Doctors" : "Doctors Management"} 
              primaryTypographyProps={{ fontSize: isMobile ? '0.875rem' : '1rem' }}
            />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton 
            onClick={() => {
              setActiveTab('marketplace');
              if (isMobile) setMobileOpen(false);
            }}
            sx={{
              backgroundColor: activeTab === 'marketplace' ? '#009cad' : 'transparent',
              '&:hover': { backgroundColor: '#007a8a' },
              py: isMobile ? 1 : 2
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: '40px' }}>
              <StoreIcon fontSize={isMobile ? "small" : "medium"} />
            </ListItemIcon>
            <ListItemText 
              primary={isMobile ? "Marketplace" : "Marketplace Management"} 
              primaryTypographyProps={{ fontSize: isMobile ? '0.875rem' : '1rem' }}
            />
          </ListItemButton>
        </ListItem>
      </List>
      <Divider />
      <List sx={{ mt: 'auto' }}>
        <ListItem disablePadding>
          <ListItemButton 
            onClick={handleLogout}
            sx={{
              '&:hover': { backgroundColor: '#007a8a' },
              py: isMobile ? 1 : 2
            }}
          >
            <ListItemIcon sx={{ color: 'white', minWidth: '40px' }}>
              <ExitToAppIcon fontSize={isMobile ? "small" : "medium"} />
            </ListItemIcon>
            <ListItemText 
              primary="Logout" 
              primaryTypographyProps={{ fontSize: isMobile ? '0.875rem' : '1rem' }}
            />
          </ListItemButton>
        </ListItem>
      </List>
    </>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box',
            width: drawerWidth,
            backgroundColor: 'black',
            color: 'white',
          },
        }}
      >
        {drawerContent}
      </Drawer>
      
      {/* Desktop Drawer */}
      <Drawer
        sx={{
          display: { xs: 'none', md: 'block' },
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            backgroundColor: 'black',
            color: 'white',
          },
        }}
        variant="permanent"
        anchor="left"
      >
        {drawerContent}
      </Drawer>
      
      <Box
        component="main"
        sx={{ 
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        {/* Mobile App Bar */}
        {isMobile && (
          <Toolbar sx={{ 
            display: { md: 'none' },
            justifyContent: 'flex-start',
            px: 0,
            mb: 2
          }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ 
                mr: 2,
                color: 'black'
              }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div" sx={{ color: 'black' }}>
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'doctors' && 'Doctors Management'}
              {activeTab === 'marketplace' && 'Marketplace Management'}
            </Typography>
          </Toolbar>
        )}
        
        {/* Main Content */}
        <Box sx={{ 
          pt: isMobile ? 0 : 3,
          maxWidth: '100%',
          overflowX: 'hidden'
        }}>
          {renderContent()}
        </Box>
      </Box>
    </Box>
  );
};

export default AdminPanel;




// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import {
//   Container,
//   Typography,
//   Paper,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Button,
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
//   Grid,
//   Card,
//   CardContent,
//   TablePagination
// } from "@mui/material";
// import {
//   Check as ApproveIcon,
//   Close as RejectIcon,
//   Delete as DeleteIcon,
//   Description as DegreeIcon,
//   Visibility as ViewIcon,
//   ExitToApp as LogoutIcon,
//   Store as MarketplaceIcon,
//   People as UsersIcon,
//   CheckCircle as ApprovedIcon,
//   Pending as PendingIcon,
//   Cancel as RejectedIcon
// } from "@mui/icons-material";
// import styles from "./styles.module.css";

// const AdminDashboard = () => {
//   const navigate = useNavigate();
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [snackbar, setSnackbar] = useState({
//     open: false,
//     message: "",
//     severity: "success"
//   });
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [stats, setStats] = useState({
//     totalDoctors: 0,
//     approvedDoctors: 0,
//     pendingDoctors: 0,
//     rejectedDoctors: 0
//   });

//   const fetchUsers = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem("adminToken");
//       const response = await axios.get("http://localhost:8080/api/admin", {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       setUsers(response.data);
//       calculateStats(response.data);
//     } catch (error) {
//       setError("Error fetching users.");
//       console.error("Error fetching users:", error);
//       showSnackbar("Error fetching users", "error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const calculateStats = (users) => {
//     const total = users.length;
//     const approved = users.filter(u => u.approved === "Approved").length;
//     const pending = users.filter(u => u.approved === "Pending").length;
//     const rejected = users.filter(u => u.approved === "Rejected").length;
    
//     setStats({
//       totalDoctors: total,
//       approvedDoctors: approved,
//       pendingDoctors: pending,
//       rejectedDoctors: rejected
//     });
//   };

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   const updateUserStatus = async (userId, status) => {
//     try {
//       const token = localStorage.getItem("adminToken");
//       await axios.put(
//         `http://localhost:8080/api/admin/${userId}`,
//         { approved: status },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
      
//       // Send email notification
//       const user = users.find(u => u._id === userId);
//       if (user) {
//         await axios.post("http://localhost:8080/api/admin/send-status-email", {
//           email: user.email,
//           status: status,
//           name: user.name
//         });
//       }
      
//       showSnackbar(`User ${status.toLowerCase()} successfully! Email sent.`, "success");
//       fetchUsers();
//     } catch (error) {
//       console.error("Error updating user:", error);
//       showSnackbar(
//         error.response?.data?.message || "Error updating user status",
//         "error"
//       );
//     }
//   };

//   const handleDeleteClick = (user) => {
//     setUserToDelete(user);
//     setOpenDeleteDialog(true);
//   };

//   const handleDeleteConfirm = async () => {
//     try {
//       const token = localStorage.getItem("adminToken");
//       await axios.delete(`http://localhost:8080/api/admin/${userToDelete._id}`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       showSnackbar("User deleted successfully!", "success");
//       fetchUsers();
//     } catch (error) {
//       console.error("Error deleting user:", error);
//       showSnackbar(
//         error.response?.data?.message || "Error deleting user",
//         "error"
//       );
//     } finally {
//       setOpenDeleteDialog(false);
//       setUserToDelete(null);
//     }
//   };

//   const handleDeleteCancel = () => {
//     setOpenDeleteDialog(false);
//     setUserToDelete(null);
//   };

//   const showSnackbar = (message, severity) => {
//     setSnackbar({ open: true, message, severity });
//   };

//   const handleSnackbarClose = () => {
//     setSnackbar({ ...snackbar, open: false });
//   };

//   const getStatusChip = (status) => {
//     switch (status) {
//       case "Approved":
//         return <Chip label="Approved" color="success" size="small" icon={<ApprovedIcon />} />;
//       case "Rejected":
//         return <Chip label="Rejected" color="error" size="small" icon={<RejectedIcon />} />;
//       default:
//         return <Chip label="Pending" color="warning" size="small" icon={<PendingIcon />} />;
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("adminToken");
//     window.location.href = "/adminlogin";
//   };

//   const handleChangePage = (event, newPage) => {
//     setPage(newPage);
//   };

//   const handleChangeRowsPerPage = (event) => {
//     setRowsPerPage(parseInt(event.target.value, 10));
//     setPage(0);
//   };

//   const handleNavigateToMarketplace = () => {
//     navigate("/manage-marketplace");
//   };

//   return (
//     <Container maxWidth="xl" sx={{ py: 4 }}>
//       <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
//         <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: '#00343a' }}>
//           Admin Dashboard
//         </Typography>
//         <Box sx={{ display: 'flex', gap: 2 }}>
//           <Button
//             variant="contained"
//             startIcon={<MarketplaceIcon />}
//             onClick={handleNavigateToMarketplace}
//             sx={{
//               backgroundColor: '#009cad',
//               '&:hover': { backgroundColor: '#007a8a' }
//             }}
//           >
//             Manage Marketplace
//           </Button>
//           <Button
//             variant="outlined"
//             startIcon={<LogoutIcon />}
//             onClick={handleLogout}
//             sx={{
//               color: '#009cad',
//               borderColor: '#009cad',
//               '&:hover': { 
//                 backgroundColor: '#e6f7f9',
//                 borderColor: '#007a8a'
//               }
//             }}
//           >
//             Logout
//           </Button>
//         </Box>
//       </Box>

//       {/* Stats Cards */}
//       <Grid container spacing={3} sx={{ mb: 4 }}>
//         <Grid item xs={12} sm={6} md={3}>
//           <Card sx={{ 
//             borderLeft: '4px solid #009cad',
//             boxShadow: '0 4px 20px rgba(0, 156, 173, 0.1)'
//           }}>
//             <CardContent>
//               <Typography variant="h6" color="text.secondary" gutterBottom>
//                 Total Doctors
//               </Typography>
//               <Typography variant="h4" component="div">
//                 {stats.totalDoctors}
//               </Typography>
//               <UsersIcon sx={{ color: '#009cad', fontSize: 40, float: 'right', mt: -3 }} />
//             </CardContent>
//           </Card>
//         </Grid>
//         <Grid item xs={12} sm={6} md={3}>
//           <Card sx={{ 
//             borderLeft: '4px solid #4caf50',
//             boxShadow: '0 4px 20px rgba(76, 175, 80, 0.1)'
//           }}>
//             <CardContent>
//               <Typography variant="h6" color="text.secondary" gutterBottom>
//                 Approved Doctors
//               </Typography>
//               <Typography variant="h4" component="div">
//                 {stats.approvedDoctors}
//               </Typography>
//               <ApprovedIcon sx={{ color: '#4caf50', fontSize: 40, float: 'right', mt: -3 }} />
//             </CardContent>
//           </Card>
//         </Grid>
//         <Grid item xs={12} sm={6} md={3}>
//           <Card sx={{ 
//             borderLeft: '4px solid #ff9800',
//             boxShadow: '0 4px 20px rgba(255, 152, 0, 0.1)'
//           }}>
//             <CardContent>
//               <Typography variant="h6" color="text.secondary" gutterBottom>
//                 Pending Doctors
//               </Typography>
//               <Typography variant="h4" component="div">
//                 {stats.pendingDoctors}
//               </Typography>
//               <PendingIcon sx={{ color: '#ff9800', fontSize: 40, float: 'right', mt: -3 }} />
//             </CardContent>
//           </Card>
//         </Grid>
//         <Grid item xs={12} sm={6} md={3}>
//           <Card sx={{ 
//             borderLeft: '4px solid #f44336',
//             boxShadow: '0 4px 20px rgba(244, 67, 54, 0.1)'
//           }}>
//             <CardContent>
//               <Typography variant="h6" color="text.secondary" gutterBottom>
//                 Rejected Doctors
//               </Typography>
//               <Typography variant="h4" component="div">
//                 {stats.rejectedDoctors}
//               </Typography>
//               <RejectedIcon sx={{ color: '#f44336', fontSize: 40, float: 'right', mt: -3 }} />
//             </CardContent>
//           </Card>
//         </Grid>
//       </Grid>

//       {loading ? (
//         <Box display="flex" justifyContent="center" mt={4}>
//           <CircularProgress size={60} sx={{ color: '#009cad' }} />
//         </Box>
//       ) : error ? (
//         <Alert severity="error" sx={{ mb: 3 }}>
//           {error}
//         </Alert>
//       ) : (
//         <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
//           <TableContainer>
//             <Table>
//               <TableHead>
//                 <TableRow sx={{ backgroundColor: '#009cad' }}>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Sr. #</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Name</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Email</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>CNIC</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Certificate Type</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Certificate Number</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Degree</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
//                   <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
//                 </TableRow>
//               </TableHead>
//               <TableBody>
//                 {users.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((user, index) => (
//                   <TableRow key={user._id} hover>
//                     <TableCell>{page * rowsPerPage + index + 1}</TableCell>
//                     <TableCell>{user.name}</TableCell>
//                     <TableCell>{user.email}</TableCell>
//                     <TableCell>{user.cnic}</TableCell>
//                     <TableCell>{user.medicalCertificateType}</TableCell>
//                     <TableCell>{user.medicalCertificateNumber}</TableCell>
//                     <TableCell>
//                       <Button
//                         variant="outlined"
//                         size="small"
//                         startIcon={<DegreeIcon />}
//                         endIcon={<ViewIcon />}
//                         href={`http://localhost:8080/${user.degree}`}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         sx={{
//                           color: '#009cad',
//                           borderColor: '#009cad',
//                           '&:hover': {
//                             backgroundColor: '#e6f7f9',
//                             borderColor: '#007a8a'
//                           }
//                         }}
//                       >
//                         View
//                       </Button>
//                     </TableCell>
//                     <TableCell>
//                       {getStatusChip(user.approved)}
//                     </TableCell>
//                     <TableCell>
//                       {user.approved === "Pending" && (
//                         <>
//                           <IconButton
//                             color="success"
//                             onClick={() => updateUserStatus(user._id, "Approved")}
//                             aria-label="approve user"
//                             sx={{ mr: 1 }}
//                           >
//                             <ApproveIcon />
//                           </IconButton>
//                           <IconButton
//                             color="error"
//                             onClick={() => updateUserStatus(user._id, "Rejected")}
//                             aria-label="reject user"
//                             sx={{ mr: 1 }}
//                           >
//                             <RejectIcon />
//                           </IconButton>
//                         </>
//                       )}
//                       <IconButton
//                         color="error"
//                         onClick={() => handleDeleteClick(user)}
//                         aria-label="delete user"
//                       >
//                         <DeleteIcon />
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
//             count={users.length}
//             rowsPerPage={rowsPerPage}
//             page={page}
//             onPageChange={handleChangePage}
//             onRowsPerPageChange={handleChangeRowsPerPage}
//             sx={{
//               '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
//                 color: '#009cad'
//               },
//               '& .MuiSvgIcon-root': {
//                 color: '#009cad'
//               }
//             }}
//           />
//         </Paper>
//       )}

//       {/* Delete Confirmation Dialog */}
//       <Dialog open={openDeleteDialog} onClose={handleDeleteCancel}>
//         <DialogTitle>Confirm Delete</DialogTitle>
//         <DialogContent>
//           <DialogContentText>
//             Are you sure you want to permanently delete user: {userToDelete?.name} ({userToDelete?.email})?
//           </DialogContentText>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={handleDeleteCancel}>Cancel</Button>
//           <Button 
//             onClick={handleDeleteConfirm} 
//             color="error" 
//             variant="contained"
//             sx={{ backgroundColor: '#f44336' }}
//           >
//             Delete
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Snackbar for notifications */}
//       <Snackbar
//         open={snackbar.open}
//         autoHideDuration={6000}
//         onClose={handleSnackbarClose}
//         anchorOrigin={{ vertical: "top", horizontal: "right" }}
//       >
//         <Alert 
//           onClose={handleSnackbarClose} 
//           severity={snackbar.severity} 
//           sx={{ width: "100%" }}
//           iconMapping={{
//             success: <ApprovedIcon fontSize="inherit" />,
//             error: <RejectedIcon fontSize="inherit" />,
//             warning: <PendingIcon fontSize="inherit" />
//           }}
//         >
//           {snackbar.message}
//         </Alert>
//       </Snackbar>
//     </Container>
//   );
// };

// export default AdminDashboard;




// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { NavLink, useNavigate } from "react-router-dom";
// import {
//   Container,
//   Typography,
//   Paper,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Button,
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
//   Box
// } from "@mui/material";
// import {
//   Check as ApproveIcon,
//   Close as RejectIcon,
//   Delete as DeleteIcon,
//   Description as DegreeIcon,
//   Visibility as ViewIcon
// } from "@mui/icons-material";

// const AdminDashboard = () => {
//     const navigate = useNavigate();
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [snackbar, setSnackbar] = useState({
//     open: false,
//     message: "",
//     severity: "success"
//   });

//   const fetchUsers = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem("adminToken");
//       const response = await axios.get("http://localhost:8080/api/admin", {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       setUsers(response.data);
//     } catch (error) {
//       setError("Error fetching users.");
//       console.error("Error fetching users:", error);
//       showSnackbar("Error fetching users", "error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   const updateUserStatus = async (userId, status) => {
//     try {
//       const token = localStorage.getItem("token");
//       await axios.put(
//         `http://localhost:8080/api/admin/${userId}`,
//         { approved: status },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       showSnackbar(`User ${status.toLowerCase()} successfully!`, "success");
//       fetchUsers();
//     } catch (error) {
//       console.error("Error updating user:", error);
//       showSnackbar(
//         error.response?.data?.message || "Error updating user status",
//         "error"
//       );
//     }
//   };

//   const handleDeleteClick = (user) => {
//     setUserToDelete(user);
//     setOpenDeleteDialog(true);
//   };

//   const handleDeleteConfirm = async () => {
//     try {
//       const token = localStorage.getItem("adminToken");
//       await axios.delete(`http://localhost:8080/api/admin/${userToDelete._id}`, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       showSnackbar("User deleted successfully!", "success");
//       fetchUsers();
//     } catch (error) {
//       console.error("Error deleting user:", error);
//       showSnackbar(
//         error.response?.data?.message || "Error deleting user",
//         "error"
//       );
//     } finally {
//       setOpenDeleteDialog(false);
//       setUserToDelete(null);
//     }
//   };

//   const handleDeleteCancel = () => {
//     setOpenDeleteDialog(false);
//     setUserToDelete(null);
//   };

//   const showSnackbar = (message, severity) => {
//     setSnackbar({ open: true, message, severity });
//   };

//   const handleSnackbarClose = () => {
//     setSnackbar({ ...snackbar, open: false });
//   };

//   const getStatusChip = (status) => {
//     switch (status) {
//       case "Approved":
//         return <Chip label="Approved" color="success" size="small" />;
//       case "Rejected":
//         return <Chip label="Rejected" color="error" size="small" />;
//       default:
//         return <Chip label="Pending" color="warning" size="small" />;
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("adminToken");
//     window.location.href = "/adminlogin";
//     // navigate("/adminlogin");
//   };

//   return (
//     <Container maxWidth="lg" sx={{ py: 4 }}>
//       <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
//         Admin Dashboard
//       </Typography>
//       <Button
//                   sx={{
//                     color: "black",
//                     textTransform: "none",
//                     fontSize: "16px",
//                     padding: "3px 10px",
//                     borderRadius: "25px",
//                     backgroundColor: "#00e5ff",
//                     fontWeight: 500,
//                     transition: "all 0.6s ease",
//                     "&:hover": {
//                       color: "white",
//                       backgroundColor: "#009cad",
//                       transform: "scale(1.1)",
//                     },
//                   }}
//                   onClick={handleLogout}
//                 >
//                   Logout
//                 </Button>

//       {loading ? (
//         <Box display="flex" justifyContent="center" mt={4}>
//           <CircularProgress size={60} />
//         </Box>
//       ) : error ? (
//         <Alert severity="error" sx={{ mb: 3 }}>
//           {error}
//         </Alert>
//       ) : (
//         <Paper elevation={3} sx={{ p: 2 }}>
//           <TableContainer>
//             <Table>
//               <TableHead>
//                 <TableRow sx={{ backgroundColor: "#009cad" }}>
//                   <TableCell sx={{ color: "common.white", fontWeight: 600 }}>Name</TableCell>
//                   <TableCell sx={{ color: "common.white", fontWeight: 600 }}>Email</TableCell>
//                   <TableCell sx={{ color: "common.white", fontWeight: 600 }}>Degree</TableCell>
//                   <TableCell sx={{ color: "common.white", fontWeight: 600 }}>Status</TableCell>
//                   <TableCell sx={{ color: "common.white", fontWeight: 600 }}>Actions</TableCell>
//                 </TableRow>
//               </TableHead>
//               <TableBody>
//                 {users.map((user) => (
//                   <TableRow key={user._id} hover>
//                     <TableCell>{user.name}</TableCell>
//                     <TableCell>{user.email}</TableCell>
//                     <TableCell>
//                       <Button
//                         variant="outlined"
//                         size="small"
//                         startIcon={<DegreeIcon />}
//                         endIcon={<ViewIcon />}
//                         href={`http://localhost:8080/${user.degree}`}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                       >
//                         View
//                       </Button>
//                     </TableCell>
//                     <TableCell>
//                       {getStatusChip(user.approved)}
//                     </TableCell>
//                     <TableCell>
//                       {user.approved !== "Approved" && user.approved !== "Rejected" && (
//                         <>
//                           <Button
//                             variant="contained"
//                             color="success"
//                             size="small"
//                             startIcon={<ApproveIcon />}
//                             onClick={() => updateUserStatus(user._id, "Approved")}
//                             sx={{ mr: 1 }}
//                           >
//                             Approve
//                           </Button>
//                           <Button
//                             variant="contained"
//                             color="error"
//                             size="small"
//                             startIcon={<RejectIcon />}
//                             onClick={() => updateUserStatus(user._id, "Rejected")}
//                             sx={{ mr: 1 }}
//                           >
//                             Reject
//                           </Button>
//                         </>
//                       )}
//                       <IconButton
//                         color="error"
//                         onClick={() => handleDeleteClick(user)}
//                         aria-label="delete user"
//                       >
//                         <DeleteIcon />
//                       </IconButton>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </TableContainer>
//         </Paper>
//       )}
    
//       {/* Delete Confirmation Dialog */}
//       <Dialog open={openDeleteDialog} onClose={handleDeleteCancel}>
//         <DialogTitle>Confirm Delete</DialogTitle>
//         <DialogContent>
//           <DialogContentText>
//             Are you sure you want to permanently delete user: {userToDelete?.name} ({userToDelete?.email})?
//           </DialogContentText>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={handleDeleteCancel}>Cancel</Button>
//           <Button onClick={handleDeleteConfirm} color="error" variant="contained">
//             Delete
//           </Button>
//         </DialogActions>
//       </Dialog>

//       {/* Snackbar for notifications */}
//       <Snackbar
//         open={snackbar.open}
//         autoHideDuration={6000}
//         onClose={handleSnackbarClose}
//         anchorOrigin={{ vertical: "top", horizontal: "right" }}
//       >
//         <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: "100%" }}>
//           {snackbar.message}
//         </Alert>
//       </Snackbar>
//     </Container>
//   );
// };

// export default AdminDashboard;