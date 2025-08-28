import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import styles from "./styles.module.css";
import CircularProgress from '@mui/material/CircularProgress';
import { Visibility, VisibilityOff } from "@mui/icons-material";

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetData, setResetData] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [resetStep, setResetStep] = useState(1);
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate fields
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.post("http://localhost:8080/api/admin/login", formData);
      localStorage.setItem("adminToken", response.data.token);
      localStorage.removeItem("patientId");
      localStorage.removeItem("contact");
      localStorage.removeItem("patientName"); 
      localStorage.removeItem("doctorName");
      localStorage.removeItem("accessKey"); 
      localStorage.removeItem('patientToken');
      localStorage.removeItem('token');
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Forgot Password Functions
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetError("");
    try {
      await axios.post("http://localhost:8080/api/admin/forgot-password", { email: forgotEmail });
      setResetData({ ...resetData, email: forgotEmail });
      setResetStep(2);
      setResetSuccess("OTP has been sent to your email. Please check your inbox.");
    } catch (error) {
      setResetError(error.response?.data?.message || "Failed to send OTP. Please try again.");
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setResetError("");
    try {
      const response = await axios.post("http://localhost:8080/api/admin/verify-otp", {
        email: resetData.email,
        otp: resetData.otp
      });
      if (response.data.valid) {
        setResetStep(3);
        setResetSuccess("OTP verified. Please set your new password.");
      }
    } catch (error) {
      setResetError(error.response?.data?.message || "Invalid OTP. Please try again.");
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setResetError("");
    if (resetData.newPassword !== resetData.confirmPassword) {
      setResetError("Passwords do not match");
      return;
    }
    try {
      await axios.post("http://localhost:8080/api/admin/reset-password", {
        email: resetData.email,
        otp: resetData.otp,
        newPassword: resetData.newPassword
      });
      setResetSuccess("Password reset successfully. You can now login with your new password.");
      setTimeout(() => {
        setShowForgotPassword(false);
        setResetStep(1);
        setResetData({
          email: "",
          otp: "",
          newPassword: "",
          confirmPassword: ""
        });
      }, 2000);
    } catch (error) {
      setResetError(error.response?.data?.message || "Failed to reset password. Please try again.");
    }
  };

  return (
    <div className={styles.admin_login_container}>
      {showForgotPassword ? (
        <div className={styles.forgot_password_modal}>
          <div className={styles.forgot_password_content}>
            <button 
              className={styles.close_button}
              onClick={() => {
                setShowForgotPassword(false);
                setResetStep(1);
                setResetData({
                  email: "",
                  otp: "",
                  newPassword: "",
                  confirmPassword: ""
                });
                setResetError("");
                setResetSuccess("");
              }}
            >
              &times;
            </button>
            
            <h2>Admin Password Reset</h2>
            
            {resetStep === 1 && (
              <form onSubmit={handleForgotPassword}>
                <div className={styles.input_group}>
                  <label htmlFor="forgotEmail">Admin Email Address</label>
                  <input
                    type="email"
                    id="forgotEmail"
                    placeholder="Enter your admin email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                  />
                </div>
                {resetError && <div className={styles.error_message}>{resetError}</div>}
                <button type="submit" className={styles.primary_btn}>
                  Send OTP
                </button>
              </form>
            )}
            
            {resetStep === 2 && (
              <form onSubmit={verifyOtp}>
                <div className={styles.input_group}>
                  <label>Enter OTP sent to {resetData.email}</label>
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={resetData.otp}
                    onChange={(e) => setResetData({...resetData, otp: e.target.value})}
                    required
                  />
                </div>
                {resetError && <div className={styles.error_message}>{resetError}</div>}
                {resetSuccess && <div className={styles.success_message}>{resetSuccess}</div>}
                <button type="submit" className={styles.primary_btn}>
                  Verify OTP
                </button>
              </form>
            )}
            
            {resetStep === 3 && (
              <form onSubmit={handlePasswordReset}>
                <div className={styles.input_group}>
                  <label>New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={resetData.newPassword}
                    onChange={(e) => setResetData({...resetData, newPassword: e.target.value})}
                    required
                  />
                </div>
                <div className={styles.input_group}>
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={resetData.confirmPassword}
                    onChange={(e) => setResetData({...resetData, confirmPassword: e.target.value})}
                    required
                  />
                </div>
                {resetError && <div className={styles.error_message}>{resetError}</div>}
                {resetSuccess && <div className={styles.success_message}>{resetSuccess}</div>}
                <button type="submit" className={styles.primary_btn}>
                  Reset Password
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.admin_login_wrapper}>
          <div className={styles.admin_login_left}>
            <div className={styles.admin_login_pattern}></div>
            <div className={styles.admin_login_content}>
              <div className={styles.admin_logo_container}>
                <img
                  src="./OCTVision.png"
                  alt="Admin Portal Logo"
                  className={styles.admin_logo}
                />
              </div>
              <div className={styles.admin_welcome_content}>
                <h1>OCTVision</h1>
                <p>Admin Portal</p>
                <div className={styles.admin_divider}></div>
                <p className={styles.admin_contact}>
                Secure access to system administration
                </p>
              </div>
            </div>
          </div>

          <div className={styles.admin_login_right}>
            <form className={styles.admin_form_container} onSubmit={handleSubmit}>
              <div className={styles.admin_form_header}>
                <h1>Admin Sign In</h1>
                <p>Restricted access to authorized personnel only</p>
              </div>

              <div className={styles.input_group}>
                <label htmlFor="email" className={styles.input_label}>
                  Admin Email <span className={styles.required}>*</span>
                </label>
                <div className={styles.input_container}>
                  <input
                    type="email"
                    id="email"
                    placeholder="admin@example.com"
                    name="email"
                    onChange={handleChange}
                    value={formData.email}
                    required
                    className={styles.input_field}
                  />
                  <span className={styles.input_icon}>
                    <svg viewBox="0 0 24 24">
                      <path fill="#009cad" d="M22 6C22 4.9 21.1 4 20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6M20 6L12 11L4 6H20M20 18H4V8L12 13L20 8V18Z" />
                    </svg>
                  </span>
                </div>
              </div>

              <div className={styles.input_group}>
                <label htmlFor="password" className={styles.input_label}>
                  Password <span className={styles.required}>*</span>
                </label>
                <div className={styles.password_container}>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="Enter your password"
                    name="password"
                    onChange={handleChange}
                    value={formData.password}
                    required
                    className={styles.input_field}
                  />
                  <span className={styles.input_icon}>
                    <svg viewBox="0 0 24 24">
                      <path fill="#009cad" d="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z" />
                    </svg>
                  </span>
                  <button
                    type="button"
                    className={styles.password_toggle}
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <VisibilityOff style={{ color: '#009cad' }} /> : <Visibility style={{ color: '#009cad' }} />}
                  </button>
                </div>
              </div>

              {/* <div className={styles.forgot_password_link}>
                <button 
                  type="button" 
                  onClick={() => setShowForgotPassword(true)}
                  className={styles.link_button}
                >
                  Forgot Password?
                </button>
              </div> */}

              {error && (
                <div className={styles.error_message}>
                  <svg viewBox="0 0 24 24" className={styles.error_icon}>
                    <path fill="currentColor" d="M12,2C17.53,2 22,6.47 22,12C22,17.53 17.53,22 12,22C6.47,22 2,17.53 2,12C2,6.47 6.47,2 12,2M15.59,7L12,10.59L8.41,7L7,8.41L10.59,12L7,15.59L8.41,17L12,13.41L15.59,17L17,15.59L13.41,12L17,8.41L15.59,7Z" />
                  </svg>
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                className={styles.primary_btn} 
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <svg viewBox="0 0 24 24" className={styles.btn_icon}>
                      <path fill="currentColor" d="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLogin;




// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import {
//   Container,
//   Typography,
//   Paper,
//   TextField,
//   Button,
//   Box,
//   Avatar,
//   CssBaseline,
//   FormControlLabel,
//   Checkbox,
//   Link,
//   Grid,
//   CircularProgress,
//   Alert,
//   Snackbar
// } from "@mui/material";
// import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
// import { createTheme, ThemeProvider } from "@mui/material/styles";

// const defaultTheme = createTheme();

// const AdminLogin = () => {
//   const [formData, setFormData] = useState({
//     email: "",
//     password: ""
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [snackbar, setSnackbar] = useState({
//     open: false,
//     message: "",
//     severity: "success"
//   });
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     try {
//       const response = await axios.post("http://localhost:8080/api/admin/login", formData);
//       localStorage.setItem("adminToken", response.data.token);
//       localStorage.removeItem('patientToken');
//       localStorage.removeItem('patientId');
//       localStorage.removeItem('token');
//       window.location.href = "/dashboard";
//       // showSnackbar("Login successful!", "success");
//       // setTimeout(() => {
//       //   navigate("/dashboard");
//       // }, 2000);
//     } catch (err) {
//       console.error("Login error:", err);
//       setError(err.response?.data?.message || "Invalid email or password");
//       showSnackbar(err.response?.data?.message || "Login failed", "error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const showSnackbar = (message, severity) => {
//     setSnackbar({ open: true, message, severity });
//   };

//   const handleSnackbarClose = () => {
//     setSnackbar({ ...snackbar, open: false });
//   };

//   return (
//     <ThemeProvider theme={defaultTheme}>
//       <Container component="main" maxWidth="xs">
//         <CssBaseline />
//         <Box
//           sx={{
//             marginTop: 8,
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//           }}
//         >
//           <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
//             <LockOutlinedIcon />
//           </Avatar>
//           <Typography component="h1" variant="h5" sx={{ fontWeight: 600 }}>
//             Admin Sign In
//           </Typography>
//           <Paper elevation={3} sx={{ mt: 3, p: 4, width: "100%", borderRadius: 2 }}>
//             <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
//               <TextField
//                 margin="normal"
//                 required
//                 fullWidth
//                 id="email"
//                 label="Email Address"
//                 name="email"
//                 autoComplete="email"
//                 autoFocus
//                 value={formData.email}
//                 onChange={handleChange}
//                 variant="outlined"
//                 sx={{
//                   "& .MuiOutlinedInput-root": {
//                     "& fieldset": {
//                       borderColor: "#009cad",
//                     },
//                     "&:hover fieldset": {
//                       borderColor: "#009cad",
//                     },
//                   },
//                 }}
//               />
//               <TextField
//                 margin="normal"
//                 required
//                 fullWidth
//                 name="password"
//                 label="Password"
//                 type="password"
//                 id="password"
//                 autoComplete="current-password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 variant="outlined"
//                 sx={{
//                   "& .MuiOutlinedInput-root": {
//                     "& fieldset": {
//                       borderColor: "#009cad",
//                     },
//                     "&:hover fieldset": {
//                       borderColor: "#009cad",
//                     },
//                   },
//                 }}
//               />
//               <FormControlLabel
//                 control={<Checkbox value="remember" color="primary" />}
//                 label="Remember me"
//               />
//               {error && (
//                 <Alert severity="error" sx={{ mt: 2 }}>
//                   {error}
//                 </Alert>
//               )}
//               <Button
//                 type="submit"
//                 fullWidth
//                 variant="contained"
//                 disabled={loading}
//                 sx={{
//                   mt: 3,
//                   mb: 2,
//                   py: 1.5,
//                   backgroundColor: "#009cad",
//                   "&:hover": {
//                     backgroundColor: "#007d8b",
//                   },
//                 }}
//               >
//                 {loading ? (
//                   <CircularProgress size={24} color="inherit" />
//                 ) : (
//                   "Sign In"
//                 )}
//               </Button>
//               <Grid container>
//                 <Grid item xs>
//                   <Link href="#" variant="body2" color="#009cad">
//                     Forgot password?
//                   </Link>
//                 </Grid>
//                 <Grid item>
//                   <Link href="#" variant="body2" color="#009cad">
//                     {"Don't have an account? Contact Super Admin"}
//                   </Link>
//                 </Grid>
//               </Grid>
//             </Box>
//           </Paper>
//         </Box>

//         {/* Snackbar for notifications */}
//         <Snackbar
//           open={snackbar.open}
//           autoHideDuration={6000}
//           onClose={handleSnackbarClose}
//           anchorOrigin={{ vertical: "top", horizontal: "right" }}
//         >
//           <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: "100%" }}>
//             {snackbar.message}
//           </Alert>
//         </Snackbar>
//       </Container>
//     </ThemeProvider>
//   );
// };

// export default AdminLogin;