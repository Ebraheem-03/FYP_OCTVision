import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import styles from "./styles.module.css";
import CircularProgress from '@mui/material/CircularProgress';

const Login = () => {
  const [loginType, setLoginType] = useState(""); 
  const [data, setData] = useState({ 
    email: "", 
    password: "",
    Contact: "",
    accessKey: ""
  });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetData, setResetData] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [resetStep, setResetStep] = useState(1); // 1: email, 2: OTP, 3: new password
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = ({ currentTarget: input }) => {
    setData({ ...data, [input.name]: input.value });
  };

  const handleLoginTypeChange = (e) => {
    setLoginType(e.target.value);
    setError("");
  };
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");
  try {
    let url = "http://localhost:8080/api/auth";
    let payload = {};
    
    if (loginType === "Doctor") {
      payload = { email: data.email, password: data.password };
      url = "http://localhost:8080/api/auth";
    } else if (loginType === "Patient") {
      payload = { 
        Contact: data.Contact,
        accessKey: data.accessKey
      };
      url = "http://localhost:8080/api/auth/patient-report"; // Changed endpoint
    }

    const { data: res } = await axios.post(url, payload);
    
    if (loginType === "Patient") {
      localStorage.setItem("patientId", res.patient.id);
      localStorage.setItem("contact", res.patient.Contact);
      localStorage.setItem("patientName", res.patient.name); // Store patient name
      localStorage.setItem("doctorName", res.doctorName); // Store doctor name
      localStorage.setItem("accessKey", res.accessKey); // Store doctor name
      localStorage.setItem('patientToken', res.token);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('token');
      console.log(`first: ${res.accessKey}`)
      navigate("/patient-dashboard");
    } else {
      localStorage.setItem("token", res.data);
      localStorage.removeItem("patientId");
      localStorage.removeItem("contact");
      localStorage.removeItem("patientName"); 
      localStorage.removeItem("doctorName");
      localStorage.removeItem("accessKey"); 
      localStorage.removeItem('patientToken');
      localStorage.removeItem('adminToken');
      window.location = "/";
    }
  } catch (error) {
    console.error("Login error:", error.response?.data);
    setError(error.response?.data?.message || "Login failed. Please check your credentials.");
  } finally {
    setLoading(false);
  }
};

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setError("");
  //   try {
  //     let url = "http://localhost:8080/api/auth";
  //     let payload = {};
      
  //     if (loginType === "Doctor") {
  //       payload = { email: data.email, password: data.password };
  //       url = "http://localhost:8080/api/auth";
  //     } else if (loginType === "Patient") {
  //       payload = { 
  //         Contact: data.Contact,
  //         accessKey: data.accessKey
  //       };
  //       url = "http://localhost:8080/api/auth/patient";
  //     }

  //     const { data: res } = await axios.post(url, payload);
  //     // localStorage.setItem("token", res.data);
      
  //     if (loginType === "Patient") {
  //       localStorage.setItem("patientId", res.patient.id);
  //       localStorage.setItem('patientToken', res.token);
  //       localStorage.removeItem('adminToken');
  //       localStorage.removeItem('token');
  //       navigate("/patient-dashboard");
  //     } else {
  //       localStorage.setItem("token", res.data);
  //       localStorage.removeItem('patientToken');
  //     localStorage.removeItem('patientId');
  //     localStorage.removeItem('adminToken');
  //       window.location = "/";
  //     }
  //   } catch (error) {
  //     console.error("Login error:", error.response?.data);
  //     setError(error.response?.data?.message || "Login failed. Please check your credentials.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setResetError("");
    try {
      await axios.post("http://localhost:8080/api/auth/forgot-password", { email: forgotEmail });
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
      const response = await axios.post("http://localhost:8080/api/auth/verify-otp", {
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
      await axios.post("http://localhost:8080/api/auth/reset-password", {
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
    <div className={styles.login_container}>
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
            
            <h2>Reset Password</h2>
            
            {resetStep === 1 && (
  <form onSubmit={handleForgotPassword}>
    <div className={styles.input_group}>
      <label htmlFor="forgotEmail">Email Address</label>
      <input
        type="email"
        id="forgotEmail"
        placeholder="Enter your email"
        value={forgotEmail}
        onChange={(e) => setForgotEmail(e.target.value)}
        required
        disabled={isLoading} // Disable input during loading
      />
    </div>
    {resetError && <div className={styles.error_message}>{resetError}</div>}
    <button 
      type="submit" 
      className={styles.primary_btn}
      disabled={isLoading} // Disable button during loading
    >
      {isLoading ? (
        <>
          <CircularProgress 
            size={20} 
            thickness={5}
            style={{ color: 'white' }} 
          />
          <span>Sending...</span>
        </>
      ) : (
        'Send OTP'
      )}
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
        <div className={styles.login_form_container}>
          <div className={styles.left}>
            <div className={styles.background_pattern}></div>
            <div className={styles.content_wrapper}>
              <div className={styles.logo_container}>
                <img
                  src="./OCTVision.png"
                  alt="Company Logo"
                  className={styles.logo}
                />
              </div>
              <div className={styles.welcome_content}>
                <h1 className={styles.welcome_title}>Welcome Back at OCTVision</h1>
                <p className={styles.welcome_text}>
                  Sign in to access your personalized dashboard
                </p>
                <div className={styles.divider}></div>
                <p className={styles.signup_prompt}>
                  Don't have an account?
                </p>
                <Link to="/signup">
                  <button type="button" className={styles.secondary_btn}>
                    Sign Up
                  </button>
                </Link>
              </div>
            </div>
          </div>

          <div className={`${styles.right} ${loginType ? styles.selected : ''}`}>
          <form className={styles.form_container} onSubmit={handleSubmit}>
            <div className={styles.form_header}>
              <h1 className={styles.form_title}>Sign In</h1>
              <p className={styles.form_subtitle}>
                Enter your credentials to access your account
              </p>
            </div>
            <div className={styles.input_group}>
                <label htmlFor="loginType" className={styles.input_label}>
                  Login As <span className={styles.required}>*</span>
                </label>
                <div className={styles.select_container}>
                  <select
                    id="loginType"
                    value={loginType}
                    onChange={handleLoginTypeChange}
                    required
                    className={styles.input_field}
                  >
                    <option value="">Select login type</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Patient">Patient</option>
                  </select>
                  <span className={styles.select_arrow}>
                    {/* <svg viewBox="0 0 24 24">
                      <path fill="#009cad" d="M7,10L12,15L17,10H7Z" />
                    </svg> */}
                  </span>
                </div>
              </div>

              {loginType === "Doctor" && (
                <>
                  <div className={styles.input_group}>
                    <label htmlFor="email" className={styles.input_label}>
                      Email Address <span className={styles.required}>*</span>
                    </label>
                    <div className={styles.input_container}>
                      <input
                        type="email"
                        id="email"
                        placeholder="john@example.com"
                        name="email"
                        onChange={handleChange}
                        value={data.email}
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
                        value={data.password}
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
                        {showPassword ? (
                          <svg viewBox="0 0 24 24">
                            <path fill="#009cad" d="M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9M12,4.5C17,4.5 21.27,7.61 23,12C21.27,16.39 17,19.5 12,19.5C7,19.5 2.73,16.39 1,12C2.73,7.61 7,4.5 12,4.5M3.18,12C4.83,15.36 8.24,17.5 12,17.5C15.76,17.5 19.17,15.36 20.82,12C19.17,8.64 15.76,6.5 12,6.5C8.24,6.5 4.83,8.64 3.18,12Z" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24">
                            <path fill="#009cad" d="M11.83,9L15,12.16C15,12.11 15,12.05 15,12A3,3 0 0,0 12,9C11.94,9 11.89,9 11.83,9M7.53,9.8L9.08,11.35C9.03,11.56 9,11.77 9,12A3,3 0 0,0 12,15C12.22,15 12.44,14.97 12.65,14.92L14.2,16.47C13.53,16.8 12.79,17 12,17A5,5 0 0,1 7,12C7,11.21 7.2,10.47 7.53,9.8M2,4.27L4.28,6.55L4.73,7C3.08,8.3 1.78,10 1,12C2.73,16.39 7,19.5 12,19.5C13.55,19.5 15.03,19.2 16.38,18.66L16.81,19.08L19.73,22L21,20.73L3.27,3M12,7A5,5 0 0,1 17,12C17,12.64 16.87,13.26 16.64,13.82L19.57,16.75C21.07,15.5 22.27,13.86 23,12C21.27,7.61 17,4.5 12,4.5C10.6,4.5 9.26,4.75 8,5.2L10.17,7.35C10.74,7.13 11.35,7 12,7Z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className={styles.forgot_password_link}>
                    <button 
                      type="button" 
                      onClick={() => setShowForgotPassword(true)}
                      className={styles.link_button}
                    >
                      Forgot Password?
                    </button>
                  </div>
                </>
              )}

              {loginType === "Patient" && (
                <>
                  <div className={styles.input_group}>
                    <label htmlFor="Contact" className={styles.input_label}>
                      Contact Number <span className={styles.required}>*</span>
                    </label>
                    <div className={styles.input_container}>
                      <input
                        type="tel"
                        id="Contact"
                        placeholder="Enter contact number in format: +923XXXXXXXXX"
                        name="Contact"
                        onChange={handleChange}
                        value={data.Contact}
                        required
                        className={styles.input_field}
                      />
                      <span className={styles.input_icon}>
                        <svg viewBox="0 0 24 24">
                          <path fill="#009cad" d="M6.62,10.79C8.06,13.62 10.38,15.94 13.21,17.38L15.41,15.18C15.69,14.9 16.08,14.82 16.43,14.93C17.55,15.3 18.75,15.5 20,15.5A1,1 0 0,1 21,16.5V20A1,1 0 0,1 20,21A17,17 0 0,1 3,4A1,1 0 0,1 4,3H7.5A1,1 0 0,1 8.5,4C8.5,5.25 8.7,6.45 9.07,7.57C9.18,7.92 9.1,8.31 8.82,8.59L6.62,10.79Z" />
                        </svg>
                      </span>
                    </div>
                  </div>

                  <div className={styles.input_group}>
                    <label htmlFor="accessKey" className={styles.input_label}>
                      Access Key <span className={styles.required}>*</span>
                    </label>
                    <div className={styles.input_container}>
                      <input
                        type="text"
                        id="accessKey"
                        placeholder="Enter your Access Key"
                        name="accessKey"
                        onChange={handleChange}
                        value={data.accessKey}
                        required
                        className={styles.input_field}
                      />
                      <span className={styles.input_icon}>
                        <svg viewBox="0 0 24 24">
                          <path fill="#009cad" d="M12,3A9,9 0 0,0 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12A9,9 0 0,0 12,3M12,19A7,7 0 0,1 5,12A7,7 0 0,1 12,5A7,7 0 0,1 19,12A7,7 0 0,1 12,19M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </>
              )}

              {error && (
                <div className={styles.error_message}>
                  <svg viewBox="0 0 24 24" className={styles.error_icon}>
                    <path fill="currentColor" d="M12,2C17.53,2 22,6.47 22,12C22,17.53 17.53,22 12,22C6.47,22 2,17.53 2,12C2,6.47 6.47,2 12,2M15.59,7L12,10.59L8.41,7L7,8.41L10.59,12L7,15.59L8.41,17L12,13.41L15.59,17L17,15.59L13.41,12L17,8.41L15.59,7Z" />
                  </svg>
                  {error}
                </div>
              )}

              {loginType && (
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
              )}
            {/* ... (keep the rest of the form the same) */}
          </form>
        </div>
        </div>
      )}
    </div>
  );
};

export default Login;




// import { useState } from "react";
// import axios from "axios";
// import { Link, useNavigate } from "react-router-dom";
// import styles from "./styles.module.css";

// const Login = () => {
//   const [loginType, setLoginType] = useState(""); //doctor or patient
//   const [data, setData] = useState({ 
//     email: "", 
//     password: "",
//     Contact: "",
//     accessKey: ""
//   });
//   const [error, setError] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const navigate = useNavigate();

//   const handleChange = ({ currentTarget: input }) => {
//     setData({ ...data, [input.name]: input.value });
//   };

//   const handleLoginTypeChange = (e) => {
//     setLoginType(e.target.value);
//     setError(""); // Clear any previous errors
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       let url = "http://localhost:8080/api/auth";
//       let payload = {};
      
//       if (loginType === "Doctor") {
//         payload = { email: data.email, password: data.password };
//         url = "http://localhost:8080/api/auth";
//       } else if (loginType === "Patient") {
//         payload = { 
//           Contact: data.Contact,
//           accessKey: data.accessKey
//         };
//         url = "http://localhost:8080/api/auth/patient";
//       }

//       const { data: res } = await axios.post(url, payload);
//       localStorage.setItem("token", res.data);
      
//       if (loginType === "Patient") {
//         localStorage.setItem("patientId", res.patient.id);
//         navigate("/patient-dashboard");
//       } else {
//         window.location = "/";
//       }
//     } catch (error) {
//       console.error("Login error:", error.response?.data);
//       setError(error.response?.data?.message || "Login failed");
//     }
//   };

//   const togglePasswordVisibility = () => {
//     setShowPassword(!showPassword);
//   };

//   return (
//     <div className={styles.login_container}>
//       <div className={styles.login_form_container}>
//         <div className={styles.left}>
//           <form className={styles.form_container} onSubmit={handleSubmit}>
//             <h1>Login To Your Account</h1>
            
//             <div className={styles.input_group}>
//               <label htmlFor="loginType" className={styles.input_label}>
//                 Login As
//               </label>
//               <select
//                 id="loginType"
//                 value={loginType}
//                 onChange={handleLoginTypeChange}
//                 required
//                 className={styles.input}
//               >
//                 <option value="">Select login type</option>
//                 <option value="Doctor">Doctor</option>
//                 <option value="Patient">Patient</option>
//               </select>
//             </div>

//             {loginType === "Doctor" && (
//               <>
//                 <div className={styles.input_group}>
//                   <label htmlFor="email" className={styles.input_label}>
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     id="email"
//                     placeholder="Enter your email"
//                     name="email"
//                     onChange={handleChange}
//                     value={data.email}
//                     required
//                     className={styles.input}
//                   />
//                 </div>

//                 <div className={styles.input_group}>
//                   <label htmlFor="password" className={styles.input_label}>
//                     Password
//                   </label>
//                   <div className={styles.password_input_container}>
//                     <input
//                       type={showPassword ? "text" : "password"}
//                       id="password"
//                       placeholder="Enter your password"
//                       name="password"
//                       onChange={handleChange}
//                       value={data.password}
//                       required
//                       className={styles.input_with_icon}
//                     />
//                     <span
//                       className={styles.eye_icon}
//                       onClick={togglePasswordVisibility}
//                     >
//                       {showPassword ? "👁️" : "👁️‍🗨️"}
//                     </span>
//                   </div>
//                 </div>
//               </>
//             )}

//             {loginType === "Patient" && (
//               <>
//                 <div className={styles.input_group}>
//                   <label htmlFor="Contact" className={styles.input_label}>
//                     Contact Number
//                   </label>
//                   <input
//                     type="tel"
//                     id="Contact"
//                     placeholder="Enter your contact number"
//                     name="Contact"
//                     onChange={handleChange}
//                     value={data.Contact}
//                     required
//                     className={styles.input}
//                   />
//                 </div>

//                 <div className={styles.input_group}>
//                   <label htmlFor="accessKey" className={styles.input_label}>
//                     Access Key
//                   </label>
//                   <input
//                     type="text"
//                     id="accessKey"
//                     placeholder="Enter your Access Key"
//                     name="accessKey"
//                     onChange={handleChange}
//                     value={data.accessKey}
//                     required
//                     className={styles.input}
//                   />
//                 </div>
//               </>
//             )}

//             {error && <div className={styles.error_msg}>{error}</div>}
            
//             {loginType && (
//               <button type="submit" className={styles.green_btn}>
//                 Login
//               </button>
//             )}
//           </form>
//         </div>
//         <div className={styles.right}>
//           <img 
//             src="./OCTVision.png" 
//             alt="Login Illustration" 
//             className={styles.image} 
//           />
//           <h1>Don't Have An Account?</h1>
//           <Link to="/signup">
//             <button type="button" className={styles.white_btn}>
//               Sign Up
//             </button>
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;