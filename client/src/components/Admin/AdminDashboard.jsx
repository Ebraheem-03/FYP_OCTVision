// src/components/AdminPanel/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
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
  Grid,
  Card,
  CardContent,
  TablePagination,
  useMediaQuery,
  useTheme
} from "@mui/material";
import {
  Check as ApproveIcon,
  Close as RejectIcon,
  Delete as DeleteIcon,
  Description as DegreeIcon,
  Visibility as ViewIcon,
  Pending as PendingIcon
} from "@mui/icons-material";

const AdminDashboard = () => {
  const [pendingDoctors, setPendingDoctors] = useState([]);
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
  const [stats, setStats] = useState({
    totalDoctors: 0,
    approvedDoctors: 0,
    pendingDoctors: 0,
    rejectedDoctors: 0
  });
  const [updatingDoctorId, setUpdatingDoctorId] = useState(null);

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("adminToken");
      const response = await axios.get("http://localhost:8080/api/admin", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const pending = response.data.filter(doctor => doctor.approved === "Pending");
      setPendingDoctors(pending);
      
      calculateStats(response.data);
    } catch (error) {
      setError("Error fetching data.");
      console.error("Error:", error);
      showSnackbar("Error fetching data", "error");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (doctors) => {
    const total = doctors.length;
    const approved = doctors.filter(d => d.approved === "Approved").length;
    const pending = doctors.filter(d => d.approved === "Pending").length;
    const rejected = doctors.filter(d => d.approved === "Rejected").length;
    
    setStats({
      totalDoctors: total,
      approvedDoctors: approved,
      pendingDoctors: pending,
      rejectedDoctors: rejected
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateDoctorStatus = async (doctorId, status) => {
    setUpdatingDoctorId(doctorId);
    try {
      const token = localStorage.getItem("adminToken");
      await axios.put(
        `http://localhost:8080/api/admin/${doctorId}`,
        { approved: status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const doctor = pendingDoctors.find(d => d._id === doctorId);
      if (doctor) {
        await axios.post("http://localhost:8080/api/admin/send-status-email", {
          email: doctor.email,
          status: status,
          name: doctor.name
        });
      }

      showSnackbar(`Doctor ${status.toLowerCase()} successfully! Email sent.`, "success");
      await fetchData();
    } catch (error) {
      console.error("Error updating doctor:", error);
      showSnackbar(
        error.response?.data?.message || "Error updating doctor status",
        "error"
      );
    } finally {
      setUpdatingDoctorId(null);
    }
  };

  const handleDeleteClick = (doctor) => {
    setDoctorToDelete(doctor);
    setOpenDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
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
      fetchData();
    } catch (error) {
      console.error("Error deleting doctor:", error);
      showSnackbar("Error deleting doctor", "error");
    } finally {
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

  return (
    <Container maxWidth="xl" sx={{ py: isSmallScreen ? 2 : 4, px: isSmallScreen ? 1 : 3 }}>
      <Typography variant={isSmallScreen ? "h5" : "h4"} component="h1" sx={{ 
        fontWeight: 600, 
        color: '#00343a', 
        mb: isSmallScreen ? 2 : 4,
        fontSize: isSmallScreen ? '1.5rem' : '2.125rem'
      }}>
        Dashboard Overview
      </Typography>

      <Grid container spacing={isSmallScreen ? 1 : 3} sx={{ mb: isSmallScreen ? 2 : 4 }}>
        <Grid item xs={6} sm={6} md={3}>
          <Card sx={{
            borderLeft: '4px solid #009cad',
            boxShadow: '0 4px 20px rgba(0, 156, 173, 0.1)',
            height: isSmallScreen ? 100 : 140,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}>
            <CardContent sx={{ p: isSmallScreen ? 1 : 2 }}>
              <Typography variant={isSmallScreen ? "body2" : "h6"} color="text.secondary" gutterBottom>
                Total Doctors
              </Typography>
              <Typography variant={isSmallScreen ? "h5" : "h4"} component="div" sx={{ mt: 1 }}>
                {stats.totalDoctors}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={6} sm={6} md={3}>
          <Card sx={{
            borderLeft: '4px solid #4caf50',
            boxShadow: '0 4px 20px rgba(76, 175, 80, 0.1)',
            height: isSmallScreen ? 100 : 140,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}>
            <CardContent sx={{ p: isSmallScreen ? 1 : 2 }}>
              <Typography variant={isSmallScreen ? "body2" : "h6"} color="text.secondary" gutterBottom>
                Approved
              </Typography>
              <Typography variant={isSmallScreen ? "h5" : "h4"} component="div" sx={{ mt: 1 }}>
                {stats.approvedDoctors}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={6} sm={6} md={3}>
          <Card sx={{
            borderLeft: '4px solid #ff9800',
            boxShadow: '0 4px 20px rgba(255, 152, 0, 0.1)',
            height: isSmallScreen ? 100 : 140,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}>
            <CardContent sx={{ p: isSmallScreen ? 1 : 2 }}>
              <Typography variant={isSmallScreen ? "body2" : "h6"} color="text.secondary" gutterBottom>
                Pending
              </Typography>
              <Typography variant={isSmallScreen ? "h5" : "h4"} component="div">
                {stats.pendingDoctors}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={6} sm={6} md={3}>
          <Card sx={{
            borderLeft: '4px solid #f44336',
            boxShadow: '0 4px 20px rgba(244, 67, 54, 0.1)',
            height: isSmallScreen ? 100 : 140,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}>
            <CardContent sx={{ p: isSmallScreen ? 1 : 2 }}>
              <Typography variant={isSmallScreen ? "body2" : "h6"} color="text.secondary" gutterBottom>
                Rejected
              </Typography>
              <Typography variant={isSmallScreen ? "h5" : "h4"} component="div">
                {stats.rejectedDoctors}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant={isSmallScreen ? "h6" : "h5"} component="h2" sx={{ 
        fontWeight: 600, 
        color: '#00343a', 
        mb: isSmallScreen ? 1 : 2,
        fontSize: isSmallScreen ? '1.25rem' : '1.5rem'
      }}>
        Pending Doctor Approvals
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress size={isSmallScreen ? 40 : 60} sx={{ color: '#009cad' }} />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : pendingDoctors.length === 0 ? (
        <Paper elevation={3} sx={{ p: isSmallScreen ? 2 : 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography variant={isSmallScreen ? "body1" : "h6"} color="textSecondary">
            No pending doctors for approval
          </Typography>
        </Paper>
      ) : (
        <Paper elevation={3} sx={{ p: isSmallScreen ? 1 : 2, borderRadius: 2, overflowX: 'auto' }}>
          <TableContainer>
            <Table size={isSmallScreen ? "small" : "medium"}>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#009cad' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>#</TableCell>
                  {!isSmallScreen && (
                    <>
                      <TableCell sx={{ color: 'white', fontWeight: 600 }}>Name</TableCell>
                      <TableCell sx={{ color: 'white', fontWeight: 600 }}>Email</TableCell>
                    </>
                  )}
                  {!isMediumScreen && (
                    <TableCell sx={{ color: 'white', fontWeight: 600 }}>CNIC</TableCell>
                  )}
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Certificate</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Degree</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pendingDoctors.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((doctor, index) => (
                  <TableRow key={doctor._id} hover>
                    <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                    {!isSmallScreen && (
                      <>
                        <TableCell>{doctor.name}</TableCell>
                        <TableCell>{doctor.email}</TableCell>
                      </>
                    )}
                    {!isMediumScreen && (
                      <TableCell>{doctor.cnic}</TableCell>
                    )}
                    
<TableCell>
  <Box 
    sx={{ 
      display: 'flex',
      flexDirection: 'column',
      minWidth: isSmallScreen ? '120px' : '200px'
    }}
  >
    <Typography variant="body2" sx={{ fontWeight: 500 }}>
      {doctor.medicalCertificateType}
    </Typography>
    <Typography variant="caption" color="text.secondary">
      {doctor.medicalCertificateNumber}
    </Typography>
  </Box>
</TableCell>
                    <TableCell>
                      <Button
                        variant="outlined"
                        size={isSmallScreen ? "small" : "medium"}
                        startIcon={!isSmallScreen && <DegreeIcon />}
                        href={`http://localhost:8080/${doctor.degree}`}
                        target="_blank"
                        sx={{
                          color: '#009cad',
                          borderColor: '#009cad',
                          '&:hover': {
                            backgroundColor: '#e6f7f9',
                            borderColor: '#007a8a'
                          },
                          minWidth: isSmallScreen ? 'auto' : '100px'
                        }}
                      >
                        {isSmallScreen ? <DegreeIcon fontSize="small" /> : "View"}
                      </Button>
                    </TableCell>
                    <TableCell>
                      {updatingDoctorId === doctor._id ? (
                        <CircularProgress size={24} sx={{ color: '#009cad' }} />
                      ) : (
                        <Box display="flex">
                          <IconButton
                            color="success"
                            onClick={() => updateDoctorStatus(doctor._id, "Approved")}
                            aria-label="approve"
                            size={isSmallScreen ? "small" : "medium"}
                          >
                            <ApproveIcon fontSize={isSmallScreen ? "small" : "medium"} />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => updateDoctorStatus(doctor._id, "Rejected")}
                            aria-label="reject"
                            size={isSmallScreen ? "small" : "medium"}
                          >
                            <RejectIcon fontSize={isSmallScreen ? "small" : "medium"} />
                          </IconButton>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={pendingDoctors.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage={isSmallScreen ? "" : "Rows per page:"}
          />
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={openDeleteDialog} 
        onClose={() => setOpenDeleteDialog(false)}
        fullScreen={isSmallScreen}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete doctor: {doctorToDelete?.name} ({doctorToDelete?.email})?
            This will also notify the doctor via email.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            size={isSmallScreen ? "small" : "medium"}
          >
            Delete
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
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbar.severity}
          sx={{ width: isSmallScreen ? '90%' : '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AdminDashboard;