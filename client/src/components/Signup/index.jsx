import { useState, useRef } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import styles from "./styles.module.css";
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import CircularProgress from '@mui/material/CircularProgress';

const Signup = () => {
  // Create refs for all input fields
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const cnicRef = useRef(null);
  const medicalCertificateTypeRef = useRef(null);
  const medicalCertificateNumberRef = useRef(null);
  const degreeRef = useRef(null);

  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    cnic: "",
    medicalCertificateType: "",
    medicalCertificateNumber: "",
    degree: null,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const medicalCertificateTypes = [
    { value: "pmdc-old", label: "PMDC (Old-Before 2020)" },
    { value: "pmc-new", label: "PMC (New-After 2020)" },
    { value: "pmc-temporary", label: "PMC Temp. Registration" },
    { value: "fcps", label: "FCPS (Ophthalmology)" },
    { value: "ms", label: "MS (Master of Surgery)" },
    { value: "doms", label: "DOMS (Diploma)" },
    { value: "mcps", label: "MCPS (Ophthalmology)" },
  ];

  const validateMedicalCertificate = (type, number) => {
    const patterns = {
      "pmdc-old": /^PMDC-\d{5}(-L)?$/,
      "pmc-new": /^PMC-\d{5}-[A-Z]$/,
      "pmc-temporary": /^TMP-\d{5}$/,
      "fcps": /^FCPS-\d{5}$/,
      "ms": /^MS-\d{5}$/,
      "doms": /^DOMS-\d{5}$/,
      "mcps": /^MCPS-\d{5}$/,
    };

    if (!type) {
      return "Medical certificate type is required";
    }

    if (!number) {
      return "Medical certificate number is required";
    }

    if (!patterns[type].test(number)) {
      switch (type) {
        case "pmdc-old":
          return "PMDC number should be in format PMDC-XXXXX or PMDC-XXXXX-L";
        case "pmc-new":
          return "PMC number should be in format PMC-XXXXX-A";
        case "pmc-temporary":
          return "Temporary number should be in format TMP-XXXXX";
        case "fcps":
          return "FCPS number should be in format FCPS-XXXXX";
        case "ms":
          return "MS number should be in format MS-XXXXX";
        case "doms":
          return "DOMS number should be in format DOMS-XXXXX";
        case "mcps":
          return "MCPS number should be in format MCPS-XXXXX";
        default:
          return "Invalid medical certificate number";
      }
    }

    return "";
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === "name") {
      const lettersOnly = value.replace(/[^A-Za-z\s]/g, '');
      setData({ ...data, [name]: lettersOnly });
      return;
    }
    
    if (name === "degree") {
      setData({ ...data, degree: files[0] });
    } else {
      setData({ ...data, [name]: value });
    }

    if (name === "email" && errors.email) {
      setErrors({ ...errors, email: "" });
    }

    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleCnicChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 5) value = value.slice(0, 5) + '-' + value.slice(5);
    if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13);
    if (value.length > 15) value = value.slice(0, 15);
    setData({ ...data, cnic: value });
    
    if (errors.cnic) {
      setErrors({ ...errors, cnic: "" });
    }
  };

  const handleMedicalCertChange = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
    
    if (errors.medicalCertificateNumber) {
      setErrors({ ...errors, medicalCertificateNumber: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    let firstErrorField = null;

    if (!data.name.trim()) {
      newErrors.name = "Full name is required";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'name';
    } else if (!/^[A-Za-z\s]+$/.test(data.name)) {
      newErrors.name = "Name should contain only letters";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'name';
    }

    if (!data.email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'email';
    }

    if (!data.password) {
      newErrors.password = "Password is required";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'password';
    } else if (data.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'password';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])/.test(data.password)) {
      newErrors.password = "Password must contain uppercase, lowercase, number, and special character";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'password';
    }

    if (!data.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'confirmPassword';
    } else if (data.password !== data.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'confirmPassword';
    }

    if (!data.cnic) {
      newErrors.cnic = "CNIC is required";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'cnic';
    } else if (!/^\d{5}-\d{7}-\d{1}$/.test(data.cnic)) {
      newErrors.cnic = "CNIC must be in format 00000-0000000-0";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'cnic';
    }

    const medicalCertError = validateMedicalCertificate(
      data.medicalCertificateType,
      data.medicalCertificateNumber
    );
    if (medicalCertError) {
      newErrors.medicalCertificateNumber = medicalCertError;
      if (!data.medicalCertificateType) {
        newErrors.medicalCertificateType = "Please select certificate type";
        if (!firstErrorField) firstErrorField = 'medicalCertificateType';
      } else {
        if (!firstErrorField) firstErrorField = 'medicalCertificateNumber';
      }
      isValid = false;
    }

    if (!data.degree) {
      newErrors.degree = "Degree certificate is required";
      isValid = false;
      if (!firstErrorField) firstErrorField = 'degree';
    }

    setErrors(newErrors);
    return { isValid, firstErrorField };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    const { isValid, firstErrorField } = validateForm();
    
    if (!isValid) {
      // Focus on the first field with error
      switch (firstErrorField) {
        case 'name':
          nameRef.current.focus();
          break;
        case 'email':
          emailRef.current.focus();
          break;
        case 'password':
          passwordRef.current.focus();
          break;
        case 'confirmPassword':
          confirmPasswordRef.current.focus();
          break;
        case 'cnic':
          cnicRef.current.focus();
          break;
        case 'medicalCertificateType':
          medicalCertificateTypeRef.current.focus();
          break;
        case 'medicalCertificateNumber':
          medicalCertificateNumberRef.current.focus();
          break;
        case 'degree':
          degreeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
          break;
        default:
          break;
      }
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("password", data.password);
    formData.append("confirmPassword", data.confirmPassword);
    formData.append("cnic", data.cnic);
    formData.append("medicalCertificateType", data.medicalCertificateType);
    formData.append("medicalCertificateNumber", data.medicalCertificateNumber);
    if (data.degree) {
      formData.append("degree", data.degree);
    }

    try {
      const url = "http://localhost:8080/api/users";
      await axios.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess(true);
      
      await axios.post("http://localhost:8080/api/users/send-admin-notification", {
        email: data.email,
        name: data.name,
      });

      setData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        cnic: "",
        medicalCertificateType: "",
        medicalCertificateNumber: "",
        degree: null,
      });
    } catch (error) {
      console.error("Registration error:", error);
      if (error.response && error.response.status >= 400 && error.response.status <= 500) {
        if (error.response.data.message.includes("email")) {
          setErrors({ ...errors, email: error.response.data.message });
          emailRef.current.focus();
        } else if (error.response.data.message.includes("CNIC")) {
          setErrors({ ...errors, cnic: error.response.data.message });
          cnicRef.current.focus();
        } else if (error.response.data.message.includes("Medical Certificate")) {
          setErrors({ ...errors, medicalCertificateNumber: error.response.data.message });
          medicalCertificateNumberRef.current.focus();
        } else {
          setError(error.response.data.message);
        }
      } else {
        setError("An error occurred during registration. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const decoded = jwtDecode(credentialResponse.credential);
      const response = await axios.post("http://localhost:8080/api/auth/google", {
        token: credentialResponse.credential,
        name: decoded.name,
        email: decoded.email,
      });
      navigate("/login");
    } catch (error) {
      console.error("Google Sign In Error:", error);
      setError("Failed to authenticate with Google");
    }
  };
  
  const handleGoogleFailure = () => {
    setError("Google Sign In Failed");
  };

  return (
    <div className={styles.signup_container}>
      {success && (
        <div className={styles.success_popup}>
          <div className={styles.success_content}>
            <div className={styles.success_icon}>
              <svg viewBox="0 0 24 24">
                <path fill="currentColor" d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M11,16.5L18,9.5L16.59,8.09L11,13.67L7.91,10.59L6.5,12L11,16.5Z" />
              </svg>
            </div>
            <h3>Your request is pending</h3>
            <p>Wait until the admin approves it. Thanks</p>
            <button onClick={() => setSuccess(false)}>OK</button>
          </div>
        </div>
      )}

      <div className={styles.signup_form_container}>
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
              <h1 className={styles.welcome_title}>Join Our OCTVision Community</h1>
              <p className={styles.welcome_text}>
                Register today to access premium features and connect with patients.
              </p>
              <div className={styles.divider}></div>
              <p className={styles.login_prompt}>
                Already have an account?
              </p>
              <Link to="/login">
                <button type="button" className={styles.secondary_btn}>
                  Sign In
                </button>
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.right}>
          <form className={styles.form_container} onSubmit={handleSubmit}>
            <div className={styles.form_header}>
              <h1 className={styles.form_title}>Create Account</h1>
              <p className={styles.form_subtitle}>
                Fill in your details to get started
              </p>
            </div>

            <div className={styles.form_grid}>
              {/* Personal Information */}
              <div className={styles.form_section}>
                <h3 className={styles.section_title}>Personal Information</h3>
                <div className={styles.input_group}>
                  <label htmlFor="name" className={styles.input_label}>
                    Full Name <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.input_container}>
                    <input
                      type="text"
                      id="name"
                      ref={nameRef}
                      placeholder="John Doe"
                      name="name"
                      onChange={handleChange}
                      value={data.name}
                      required
                      className={`${styles.input_field} ${errors.name ? styles.error_input : ''}`}
                    />
                    <span className={styles.input_icon}>
                      <svg viewBox="0 0 24 24">
                        <path fill="#009cad" d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z" />
                      </svg>
                    </span>
                  </div>
                  {errors.name && <span className={styles.error_message}>{errors.name}</span>}
                </div>

                <div className={styles.input_group}>
                  <label htmlFor="email" className={styles.input_label}>
                    Email Address <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.input_container}>
                    <input
                      type="email"
                      id="email"
                      ref={emailRef}
                      placeholder="john@example.com"
                      name="email"
                      onChange={handleChange}
                      value={data.email}
                      required
                      className={`${styles.input_field} ${errors.email ? styles.error_input : ''}`}
                    />
                    <span className={styles.input_icon}>
                      <svg viewBox="0 0 24 24">
                        <path fill="#009cad" d="M22 6C22 4.9 21.1 4 20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6M20 6L12 11L4 6H20M20 18H4V8L12 13L20 8V18Z" />
                      </svg>
                    </span>
                  </div>
                  {errors.email && <span className={styles.error_message}>{errors.email}</span>}
                </div>

                <div className={styles.input_group}>
                  <label htmlFor="cnic" className={styles.input_label}>
                    CNIC Number <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.input_container}>
                    <input
                      type="text"
                      id="cnic"
                      ref={cnicRef}
                      placeholder="00000-0000000-0"
                      name="cnic"
                      onChange={handleCnicChange}
                      value={data.cnic}
                      required
                      className={`${styles.input_field} ${errors.cnic ? styles.error_input : ''}`}
                      pattern="\d{5}-\d{7}-\d{1}"
                      maxLength="15"
                    />
                    <span className={styles.input_icon}>
                      <svg viewBox="0 0 24 24">
                        <path fill="#009cad" d="M12,3A9,9 0 0,0 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12A9,9 0 0,0 12,3M12,19A7,7 0 0,1 5,12A7,7 0 0,1 12,5A7,7 0 0,1 19,12A7,7 0 0,1 12,19M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10Z" />
                      </svg>
                    </span>
                  </div>
                  {errors.cnic && <span className={styles.error_message}>{errors.cnic}</span>}
                </div>
              </div>

              {/* Account Security */}
              <div className={styles.form_section}>
                <h3 className={styles.section_title}>Account Security</h3>
                <div className={styles.input_group}>
                  <label htmlFor="password" className={styles.input_label}>
                    Password <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.password_container}>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      ref={passwordRef}
                      placeholder="Create a password"
                      name="password"
                      onChange={handleChange}
                      value={data.password}
                      required
                      className={`${styles.input_field} ${errors.password ? styles.error_input : ''}`}
                    />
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
                  <p className={styles.password_hint}>
                    Use 8+ characters with uppercase, lowercase, number & symbol
                  </p>
                  {errors.password && <span className={styles.error_message}>{errors.password}</span>}
                </div>

                <div className={styles.input_group}>
                  <label htmlFor="confirmPassword" className={styles.input_label}>
                    Confirm Password <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.password_container}>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      ref={confirmPasswordRef}
                      placeholder="Confirm your password"
                      name="confirmPassword"
                      onChange={handleChange}
                      value={data.confirmPassword}
                      required
                      className={`${styles.input_field} ${errors.confirmPassword ? styles.error_input : ''}`}
                    />
                    <button
                      type="button"
                      className={styles.password_toggle}
                      onClick={toggleConfirmPasswordVisibility}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? (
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
                  {errors.confirmPassword && <span className={styles.error_message}>{errors.confirmPassword}</span>}
                </div>
              </div>

              {/* Professional Information */}
              <div className={styles.form_section}>
                <h3 className={styles.section_title}>Professional Information</h3>
                <div className={styles.input_group}>
                  <label htmlFor="medicalCertificateType" className={styles.input_label}>
                    Medical Certificate Type <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.select_container}>
                    <select
                      id="medicalCertificateType"
                      ref={medicalCertificateTypeRef}
                      name="medicalCertificateType"
                      onChange={handleChange}
                      value={data.medicalCertificateType}
                      required
                      className={`${styles.input_field} ${errors.medicalCertificateType ? styles.error_input : ''}`}
                    >
                      <option value="">Select certificate type</option>
                      {medicalCertificateTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    <span className={styles.select_arrow}>
                      {/* <svg viewBox="0 0 24 24">
                        <path fill="#009cad" d="M7,10L12,15L17,10H7Z" />
                      </svg> */}
                    </span>
                  </div>
                  {errors.medicalCertificateType && <span className={styles.error_message}>{errors.medicalCertificateType}</span>}
                </div>

                <div className={styles.input_group}>
                  <label htmlFor="medicalCertificateNumber" className={styles.input_label}>
                    Certificate Number <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.input_container}>
                    <input
                      type="text"
                      id="medicalCertificateNumber"
                      ref={medicalCertificateNumberRef}
                      placeholder={
                        data.medicalCertificateType === "pmdc-old" ? "PMDC-12345/PMDC-12345-L" :
                        data.medicalCertificateType === "pmc-new" ? "PMC-12345-A" :
                        data.medicalCertificateType === "pmc-temporary" ? "TMP-12345" :
                        data.medicalCertificateType === "fcps" ? "FCPS-12345" :
                        data.medicalCertificateType === "ms" ? "MS-12345" :
                        data.medicalCertificateType === "doms" ? "DOMS-12345" :
                        data.medicalCertificateType === "mcps" ? "MCPS-12345" :
                        "Enter your certificate number"
                      }
                      name="medicalCertificateNumber"
                      onChange={handleMedicalCertChange}
                      value={data.medicalCertificateNumber}
                      required
                      className={`${styles.input_field} ${errors.medicalCertificateNumber ? styles.error_input : ''}`}
                    />
                    <span className={styles.input_icon}>
                      <svg viewBox="0 0 24 24">
                        <path fill="#009cad" d="M18,22A2,2 0 0,0 20,20V4A2,2 0 0,0 18,2H12V9L9.5,7.5L7,9V2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18Z" />
                      </svg>
                    </span>
                  </div>
                  {errors.medicalCertificateNumber && (
                    <span className={styles.error_message}>{errors.medicalCertificateNumber}</span>
                  )}
                </div>

                <div className={styles.input_group}>
                  <label htmlFor="degree" className={styles.input_label}>
                    Upload Degree Certificate <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.file_upload_container}>
                    <label htmlFor="degree" className={styles.file_upload_label} ref={degreeRef}>
                      <svg viewBox="0 0 24 24" className={styles.upload_icon}>
                        <path fill="#009cad" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                      </svg>
                      <div className={styles.file_upload_text}>
                        <p className={styles.file_upload_title}>
                          {data.degree ? data.degree.name : "Choose file"}
                        </p>
                        <p className={styles.file_upload_subtitle}>
                          {data.degree ? "Click to change" : "PDF, PNG, JPG up to 5MB"}
                        </p>
                      </div>
                    </label>
                    <input
                      type="file"
                      id="degree"
                      name="degree"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={handleChange}
                      className={styles.file_input}
                    />
                  </div>
                  {errors.degree && <span className={styles.error_message}>{errors.degree}</span>}
                </div>
              </div>
            </div>

            {error && (
              <div className={styles.error_message}>
                <svg viewBox="0 0 24 24" className={styles.error_icon}>
                  <path fill="currentColor" d="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z" />
                </svg>
                {error}
              </div>
            )}

            <button type="submit" className={styles.primary_btn} disabled={loading}>
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                <>
                  <span>Create Account</span>
                  <svg viewBox="0 0 24 24" className={styles.btn_icon}>
                    <path fill="currentColor" d="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z" />
                  </svg>
                </>
              )}
            </button>

            {/* <div className={styles.login_link}>
              Already have an account? <Link to="/login">Sign in</Link>
            </div> */}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;




// import { useState } from "react";
// import axios from "axios";
// import { Link, useNavigate } from "react-router-dom";
// import styles from "./styles.module.css";
// import { GoogleLogin } from '@react-oauth/google';
// import { jwtDecode } from "jwt-decode";
// import CircularProgress from '@mui/material/CircularProgress';

// const Signup = () => {
//   const [data, setData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     cnic: "",
//     medicalCertificateType: "",
//     medicalCertificateNumber: "",
//     degree: null,
//   });
//   const [errors, setErrors] = useState({});
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const medicalCertificateTypes = [
//     { value: "pmdc-old", label: "PMDC (Old Format - Before 2020)" },
//     { value: "pmc-new", label: "PMC (New Format - After 2020)" },
//     { value: "pmc-temporary", label: "PMC Temporary Registration" },
//     { value: "fcps", label: "FCPS (Ophthalmology)" },
//     { value: "ms", label: "MS (Master of Surgery)" },
//     { value: "doms", label: "DOMS (Diploma)" },
//     { value: "mcps", label: "MCPS (Ophthalmology)" },
//   ];

//   const validateMedicalCertificate = (type, number) => {
//     const patterns = {
//       "pmdc-old": /^PMDC-\d{5}(-L)?$/,
//       "pmc-new": /^PMC-\d{5}-[A-Z]$/,
//       "pmc-temporary": /^TMP-\d{5}$/,
//       "fcps": /^FCPS-\d{5}$/,
//       "ms": /^MS-\d{5}$/,
//       "doms": /^DOMS-\d{5}$/,
//       "mcps": /^MCPS-\d{5}$/,
//     };

//     if (!type) {
//       return "Medical certificate type is required";
//     }

//     if (!number) {
//       return "Medical certificate number is required";
//     }

//     if (!patterns[type].test(number)) {
//       switch (type) {
//         case "pmdc-old":
//           return "PMDC number should be in format PMDC-XXXXX or PMDC-XXXXX-L";
//         case "pmc-new":
//           return "PMC number should be in format PMC-XXXXX-A";
//         case "pmc-temporary":
//           return "Temporary number should be in format TMP-XXXXX";
//         case "fcps":
//           return "FCPS number should be in format FCPS-XXXXX";
//         case "ms":
//           return "MS number should be in format MS-XXXXX";
//         case "doms":
//           return "DOMS number should be in format DOMS-XXXXX";
//         case "mcps":
//           return "MCPS number should be in format MCPS-XXXXX";
//         default:
//           return "Invalid medical certificate number";
//       }
//     }

//     return "";
//   };

//   const handleChange = (e) => {
//     const { name, value, files } = e.target;
    
//     if (name === "name") {
//       // Allow only letters and spaces
//       const lettersOnly = value.replace(/[^A-Za-z\s]/g, '');
//       setData({ ...data, [name]: lettersOnly });
//       return;
//     }
    
//     if (name === "degree") {
//       setData({ ...data, degree: files[0] });
//     } else {
//       setData({ ...data, [name]: value });
//     }

//     if (name === "email" && errors.email) {
//       setErrors({ ...errors, email: "" });
//     }

//     // Clear error when user types
//     if (errors[name]) {
//       setErrors({ ...errors, [name]: "" });
//     }
//   };

//   const handleCnicChange = (e) => {
//     let value = e.target.value.replace(/\D/g, '');
//     if (value.length > 5) value = value.slice(0, 5) + '-' + value.slice(5);
//     if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13);
//     if (value.length > 15) value = value.slice(0, 15);
//     setData({ ...data, cnic: value });
    
//     if (errors.cnic) {
//       setErrors({ ...errors, cnic: "" });
//     }
//   };

//   const handleMedicalCertChange = (e) => {
//     const { name, value } = e.target;
//     setData({ ...data, [name]: value });
    
//     if (errors.medicalCertificateNumber) {
//       setErrors({ ...errors, medicalCertificateNumber: "" });
//     }
//   };

//   const validateForm = () => {
//     const newErrors = {};
//     let isValid = true;

//     // Validate name
//     if (!data.name.trim()) {
//       newErrors.name = "Full name is required";
//       isValid = false;
//     } else if (!/^[A-Za-z\s]+$/.test(data.name)) {
//       newErrors.name = "Name should contain only letters";
//       isValid = false;
//     }

//     // Validate email
//     if (!data.email.trim()) {
//       newErrors.email = "Email is required";
//       isValid = false;
//     } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
//       newErrors.email = "Please enter a valid email address";
//       isValid = false;
//     }

//     // Validate password
//     if (!data.password) {
//       newErrors.password = "Password is required";
//       isValid = false;
//     } else if (data.password.length < 8) {
//       newErrors.password = "Password must be at least 8 characters";
//       isValid = false;
//     } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])/.test(data.password)) {
//       newErrors.password = "Password must contain uppercase, lowercase, number, and special character";
//       isValid = false;
//     }

//     // Validate confirm password
//     if (!data.confirmPassword) {
//       newErrors.confirmPassword = "Please confirm your password";
//       isValid = false;
//     } else if (data.password !== data.confirmPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//       isValid = false;
//     }

//     // Validate CNIC
//     if (!data.cnic) {
//       newErrors.cnic = "CNIC is required";
//       isValid = false;
//     } else if (!/^\d{5}-\d{7}-\d{1}$/.test(data.cnic)) {
//       newErrors.cnic = "CNIC must be in format 00000-0000000-0";
//       isValid = false;
//     }

//     // Validate medical certificate
//     const medicalCertError = validateMedicalCertificate(
//       data.medicalCertificateType,
//       data.medicalCertificateNumber
//     );
//     if (medicalCertError) {
//       newErrors.medicalCertificateNumber = medicalCertError;
//       if (!data.medicalCertificateType) {
//         newErrors.medicalCertificateType = "Please select certificate type";
//       }
//       isValid = false;
//     }

//     // Validate degree
//     if (!data.degree) {
//       newErrors.degree = "Degree certificate is required";
//       isValid = false;
//     }

//     setErrors(newErrors);
//     return isValid;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
    
//     if (!validateForm()) {
//       return;
//     }

//     setLoading(true);

//     const formData = new FormData();
//     formData.append("name", data.name);
//     formData.append("email", data.email);
//     formData.append("password", data.password);
//     formData.append("confirmPassword", data.confirmPassword);
//     formData.append("cnic", data.cnic);
//     formData.append("medicalCertificateType", data.medicalCertificateType);
//     formData.append("medicalCertificateNumber", data.medicalCertificateNumber);
//     if (data.degree) {
//       formData.append("degree", data.degree);
//     }

//     try {
//       const url = "http://localhost:8080/api/users";
//       await axios.post(url, formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       setSuccess(true);
      
//       // Send email to admin (you would implement this in the backend)
//       await axios.post("http://localhost:8080/api/users/send-admin-notification", {
//         email: data.email,
//         name: data.name,
//       });
      
//     } catch (error) {
//       console.error("Registration error:", error);
//       if (error.response && error.response.status >= 400 && error.response.status <= 500) {
//         if (error.response.data.message.includes("email")) {
//           setErrors({ ...errors, email: error.response.data.message });
//         } else if (error.response.data.message.includes("CNIC")) {
//           setErrors({ ...errors, cnic: error.response.data.message });
//         } else if (error.response.data.message.includes("Medical Certificate")) {
//           setErrors({ ...errors, medicalCertificateNumber: error.response.data.message });
//         } else {
//           setError(error.response.data.message);
//         }
//       } else {
//         setError("An error occurred during registration. Please try again.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const togglePasswordVisibility = () => {
//     setShowPassword(!showPassword);
//   };

//   const toggleConfirmPasswordVisibility = () => {
//     setShowConfirmPassword(!showConfirmPassword);
//   };

//   const handleGoogleSuccess = async (credentialResponse) => {
//     try {
//       const decoded = jwtDecode(credentialResponse.credential);
//       const response = await axios.post("http://localhost:8080/api/auth/google", {
//         token: credentialResponse.credential,
//         name: decoded.name,
//         email: decoded.email,
//       });
//       navigate("/login");
//     } catch (error) {
//       console.error("Google Sign In Error:", error);
//       setError("Failed to authenticate with Google");
//     }
//   };
  
//   const handleGoogleFailure = () => {
//     setError("Google Sign In Failed");
//   };

//   return (
//     <div className={styles.signup_container}>
//       {success && (
//         <div className={styles.success_popup}>
//           <div className={styles.success_content}>
//             <h3>Your request is pending</h3>
//             <p>Wait until the admin approves it. Thanks</p>
//             <button onClick={() => setSuccess(false)}>OK</button>
//           </div>
//         </div>
//       )}

//       <div className={styles.signup_form_container}>
//         <div className={styles.left}>
//           <div className={styles.logo_container}>
//             <img
//               src="./OCTVision.png"
//               alt="Company Logo"
//               className={styles.logo}
//             />
//           </div>
//           <div className={styles.welcome_content}>
//             <h1 className={styles.welcome_title}>Welcome to Our Platform</h1>
//             <p className={styles.welcome_text}>
//               Already have an account? Sign in to access your dashboard.
//             </p>
//             <Link to="/login">
//               <button type="button" className={styles.secondary_btn}>
//                 Sign In
//               </button>
//             </Link>
//           </div>
//         </div>

//         <div className={styles.right}>
//           <form className={styles.form_container} onSubmit={handleSubmit}>
//             <div className={styles.form_header}>
//               <h1 className={styles.form_title}>Create Account</h1>
//               <p className={styles.form_subtitle}>
//                 Join us today to get started with your journey
//               </p>
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="name" className={styles.input_label}>
//                 Full Name <span className={styles.required}>*</span>
//               </label>
//               <input
//                 type="text"
//                 id="name"
//                 placeholder="Enter your full name"
//                 name="name"
//                 onChange={handleChange}
//                 value={data.name}
//                 required
//                 className={`${styles.input_field} ${errors.name ? styles.error_input : ''}`}
//               />
//               {errors.name && <span className={styles.error_message}>{errors.name}</span>}
//             </div>

//             <div className={styles.input_group}>
//   <label htmlFor="email" className={styles.input_label}>
//     Email Address <span className={styles.required}>*</span>
//   </label>
//   <input
//     type="email"
//     id="email"
//     placeholder="Enter your email"
//     name="email"
//     onChange={handleChange}
//     value={data.email}
//     required
//     className={`${styles.input_field} ${errors.email ? styles.error_input : ''}`}
//   />
//   {errors.email && <span className={styles.error_message}>{errors.email}</span>}
// </div>

//             <div className={styles.input_group}>
//               <label htmlFor="password" className={styles.input_label}>
//                 Password <span className={styles.required}>*</span>
//               </label>
//               <div className={styles.password_container}>
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   id="password"
//                   placeholder="Create a password"
//                   name="password"
//                   onChange={handleChange}
//                   value={data.password}
//                   required
//                   className={`${styles.input_field} ${errors.password ? styles.error_input : ''}`}
//                 />
//                 <button
//                   type="button"
//                   className={styles.password_toggle}
//                   onClick={togglePasswordVisibility}
//                   aria-label={showPassword ? "Hide password" : "Show password"}
//                 >
//                   {showPassword ? (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
//                       <circle cx="12" cy="12" r="3"></circle>
//                     </svg>
//                   ) : (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
//                       <line x1="1" y1="1" x2="23" y2="23"></line>
//                     </svg>
//                   )}
//                 </button>
//               </div>
//               <p className={styles.password_hint}>
//                 Use 8 or more characters with a mix of letters, numbers & symbols
//               </p>
//               {errors.password && <span className={styles.error_message}>{errors.password}</span>}
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="confirmPassword" className={styles.input_label}>
//                 Confirm Password <span className={styles.required}>*</span>
//               </label>
//               <div className={styles.password_container}>
//                 <input
//                   type={showConfirmPassword ? "text" : "password"}
//                   id="confirmPassword"
//                   placeholder="Confirm your password"
//                   name="confirmPassword"
//                   onChange={handleChange}
//                   value={data.confirmPassword}
//                   required
//                   className={`${styles.input_field} ${errors.confirmPassword ? styles.error_input : ''}`}
//                 />
//                 <button
//                   type="button"
//                   className={styles.password_toggle}
//                   onClick={toggleConfirmPasswordVisibility}
//                   aria-label={showConfirmPassword ? "Hide password" : "Show password"}
//                 >
//                   {showConfirmPassword ? (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
//                       <circle cx="12" cy="12" r="3"></circle>
//                     </svg>
//                   ) : (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
//                       <line x1="1" y1="1" x2="23" y2="23"></line>
//                     </svg>
//                   )}
//                 </button>
//               </div>
//               {errors.confirmPassword && <span className={styles.error_message}>{errors.confirmPassword}</span>}
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="cnic" className={styles.input_label}>
//                 CNIC Number <span className={styles.required}>*</span>
//               </label>
//               <input
//                 type="text"
//                 id="cnic"
//                 placeholder="00000-0000000-0"
//                 name="cnic"
//                 onChange={handleCnicChange}
//                 value={data.cnic}
//                 required
//                 className={`${styles.input_field} ${errors.cnic ? styles.error_input : ''}`}
//                 pattern="\d{5}-\d{7}-\d{1}"
//                 maxLength="15"
//               />
//               {errors.cnic && <span className={styles.error_message}>{errors.cnic}</span>}
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="medicalCertificateType" className={styles.input_label}>
//                 Medical Certificate Type <span className={styles.required}>*</span>
//               </label>
//               <select
//                 id="medicalCertificateType"
//                 name="medicalCertificateType"
//                 onChange={handleChange}
//                 value={data.medicalCertificateType}
//                 required
//                 className={`${styles.input_field} ${errors.medicalCertificateType ? styles.error_input : ''}`}
//               >
//                 <option value="">Select certificate type</option>
//                 {medicalCertificateTypes.map((type) => (
//                   <option key={type.value} value={type.value}>
//                     {type.label}
//                   </option>
//                 ))}
//               </select>
//               {errors.medicalCertificateType && <span className={styles.error_message}>{errors.medicalCertificateType}</span>}
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="medicalCertificateNumber" className={styles.input_label}>
//                 Medical Certificate Number <span className={styles.required}>*</span>
//               </label>
//               <input
//                 type="text"
//                 id="medicalCertificateNumber"
//                 placeholder={
//                   data.medicalCertificateType === "pmdc-old" ? "PMDC-12345 or PMDC-12345-L" :
//                   data.medicalCertificateType === "pmc-new" ? "PMC-12345-A" :
//                   data.medicalCertificateType === "pmc-temporary" ? "TMP-12345" :
//                   data.medicalCertificateType === "fcps" ? "FCPS-12345" :
//                   data.medicalCertificateType === "ms" ? "MS-12345" :
//                   data.medicalCertificateType === "doms" ? "DOMS-12345" :
//                   data.medicalCertificateType === "mcps" ? "MCPS-12345" :
//                   "Enter your medical certificate number"
//                 }
//                 name="medicalCertificateNumber"
//                 onChange={handleMedicalCertChange}
//                 value={data.medicalCertificateNumber}
//                 required
//                 className={`${styles.input_field} ${errors.medicalCertificateNumber ? styles.error_input : ''}`}
//               />
//               {errors.medicalCertificateNumber && (
//                 <span className={styles.error_message}>{errors.medicalCertificateNumber}</span>
//               )}
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="degree" className={styles.input_label}>
//                 Upload Degree Certificate <span className={styles.required}>*</span>
//               </label>
//               <div className={styles.file_upload_container}>
//                 <label htmlFor="degree" className={styles.file_upload_label}>
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     width="24"
//                     height="24"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     className={styles.upload_icon}
//                   >
//                     <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
//                     <polyline points="17 8 12 3 7 8"></polyline>
//                     <line x1="12" y1="3" x2="12" y2="15"></line>
//                   </svg>
//                   <span>
//                     {data.degree
//                       ? data.degree.name
//                       : "Choose file (PDF, PNG, JPG)"}
//                   </span>
//                 </label>
//                 <input
//                   type="file"
//                   id="degree"
//                   name="degree"
//                   accept=".pdf,.png,.jpg,.jpeg"
//                   onChange={handleChange}
//                   className={styles.file_input}
//                 />
//               </div>
//               {errors.degree && <span className={styles.error_message}>{errors.degree}</span>}
//             </div>

//             {error && (
//               <div className={styles.error_message}>
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   width="16"
//                   height="16"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className={styles.error_icon}
//                 >
//                   <circle cx="12" cy="12" r="10"></circle>
//                   <line x1="12" y1="8" x2="12" y2="12"></line>
//                   <line x1="12" y1="16" x2="12.01" y2="16"></line>
//                 </svg>
//                 {error}
//               </div>
//             )}

//             <button type="submit" className={styles.primary_btn} disabled={loading}>
//               {loading ? (
//                 <CircularProgress size={24} color="inherit" />
//               ) : (
//                 "Create Account"
//               )}
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Signup;




// import { useState } from "react";
// import axios from "axios";
// import { Link, useNavigate } from "react-router-dom";
// import styles from "./styles.module.css";
// import { GoogleLogin } from '@react-oauth/google';
// import { jwtDecode } from "jwt-decode";  // Add this import
// const Signup = () => {
//   const [data, setData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     cnic: "",
//     medicalCertificateNumber: "",
//     degree: null,
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     const { name, value, files } = e.target;
//     if (name === "degree") {
//       setData({ ...data, degree: files[0] });
//     } else {
//       setData({ ...data, [name]: value });
//     }
//   };

//   const handleCnicChange = (e) => {
//     let value = e.target.value.replace(/\D/g, '');
//     if (value.length > 5) value = value.slice(0, 5) + '-' + value.slice(5);
//     if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13);
//     if (value.length > 15) value = value.slice(0, 15);
//     setData({ ...data, cnic: value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (data.password !== data.confirmPassword) {
//       setError("Passwords do not match");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("name", data.name);
//     formData.append("email", data.email);
//     formData.append("password", data.password);
//     formData.append("confirmPassword", data.confirmPassword);
//     formData.append("cnic", data.cnic);
//     formData.append("medicalCertificateNumber", data.medicalCertificateNumber);
//     if (data.degree) {
//       formData.append("degree", data.degree);
//     }

//     try {
//       const url = "http://localhost:8080/api/users";
//       await axios.post(url, formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       setSuccess(true);
//     } catch (error) {
//       if (error.response && error.response.status >= 400 && error.response.status <= 500) {
//         setError(error.response.data.message);
//       }
//     }
//   };

//   const togglePasswordVisibility = () => {
//     setShowPassword(!showPassword);
//   };

//   const toggleConfirmPasswordVisibility = () => {
//     setShowConfirmPassword(!showConfirmPassword);
//   };

//   const handleGoogleSuccess = async (credentialResponse) => {
//     try {
//       // Decode the JWT token to get user info
//       const decoded = jwtDecode(credentialResponse.credential);
      
//       // Send the token to your backend
//       const response = await axios.post("http://localhost:8080/api/auth/google", {
//         token: credentialResponse.credential,
//         name: decoded.name,
//         email: decoded.email,
//         // Add any other required fields
//       });
      
//       // Handle successful login
//       navigate("/login");
//     } catch (error) {
//       console.error("Google Sign In Error:", error);
//       setError("Failed to authenticate with Google");
//     }
//   };
  
//   const handleGoogleFailure = () => {
//     setError("Google Sign In Failed");
//   };
//   return (
//     <div className={styles.signup_container}>
//       {success && (
//         <div className={styles.success_popup}>
//           <div className={styles.success_content}>
//             <h3>Your request is pending</h3>
//             <p>Wait until the admin approves it. Thanks</p>
//             <button onClick={() => setSuccess(false)}>OK</button>
//           </div>
//         </div>
//       )}

//       <div className={styles.signup_form_container}>
//         {/* Left Side - Welcome Section */}
//         <div className={styles.left}>
//           <div className={styles.logo_container}>
//             <img
//               src="./OCTVision.png"
//               alt="Company Logo"
//               className={styles.logo}
//             />
//           </div>
//           <div className={styles.welcome_content}>
//             <h1 className={styles.welcome_title}>Welcome to Our Platform</h1>
//             <p className={styles.welcome_text}>
//               Already have an account? Sign in to access your dashboard.
//             </p>
//             <Link to="/login">
//               <button type="button" className={styles.secondary_btn}>
//                 Sign In
//               </button>
//             </Link>
//           </div>
//         </div>

//         {/* Right Side - Form Section */}
//         <div className={styles.right}>
//           <form className={styles.form_container} onSubmit={handleSubmit}>
//             <div className={styles.form_header}>
//               <h1 className={styles.form_title}>Create Account</h1>
//               <p className={styles.form_subtitle}>
//                 Join us today to get started with your journey
//               </p>
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="name" className={styles.input_label}>
//                 Full Name
//               </label>
//               <input
//                 type="text"
//                 id="name"
//                 placeholder="Enter your full name"
//                 name="name"
//                 onChange={handleChange}
//                 value={data.name}
//                 required
//                 className={styles.input_field}
//               />
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="email" className={styles.input_label}>
//                 Email Address
//               </label>
//               <input
//                 type="email"
//                 id="email"
//                 placeholder="Enter your email"
//                 name="email"
//                 onChange={handleChange}
//                 value={data.email}
//                 required
//                 className={styles.input_field}
//               />
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="password" className={styles.input_label}>
//                 Password
//               </label>
//               <div className={styles.password_container}>
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   id="password"
//                   placeholder="Create a password"
//                   name="password"
//                   onChange={handleChange}
//                   value={data.password}
//                   required
//                   className={styles.input_field}
//                 />
//                 <button
//                   type="button"
//                   className={styles.password_toggle}
//                   onClick={togglePasswordVisibility}
//                   aria-label={showPassword ? "Hide password" : "Show password"}
//                 >
//                   {showPassword ? (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
//                       <circle cx="12" cy="12" r="3"></circle>
//                     </svg>
//                   ) : (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
//                       <line x1="1" y1="1" x2="23" y2="23"></line>
//                     </svg>
//                   )}
//                 </button>
//               </div>
//               <p className={styles.password_hint}>
//                 Use 8 or more characters with a mix of letters, numbers & symbols
//               </p>
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="confirmPassword" className={styles.input_label}>
//                 Confirm Password
//               </label>
//               <div className={styles.password_container}>
//                 <input
//                   type={showConfirmPassword ? "text" : "password"}
//                   id="confirmPassword"
//                   placeholder="Confirm your password"
//                   name="confirmPassword"
//                   onChange={handleChange}
//                   value={data.confirmPassword}
//                   required
//                   className={styles.input_field}
//                 />
//                 <button
//                   type="button"
//                   className={styles.password_toggle}
//                   onClick={toggleConfirmPasswordVisibility}
//                   aria-label={showConfirmPassword ? "Hide password" : "Show password"}
//                 >
//                   {showConfirmPassword ? (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
//                       <circle cx="12" cy="12" r="3"></circle>
//                     </svg>
//                   ) : (
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       width="20"
//                       height="20"
//                       viewBox="0 0 24 24"
//                       fill="none"
//                       stroke="currentColor"
//                       strokeWidth="2"
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                     >
//                       <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
//                       <line x1="1" y1="1" x2="23" y2="23"></line>
//                     </svg>
//                   )}
//                 </button>
//               </div>
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="cnic" className={styles.input_label}>
//                 CNIC Number
//               </label>
//               <input
//                 type="text"
//                 id="cnic"
//                 placeholder="00000-0000000-0"
//                 name="cnic"
//                 onChange={handleCnicChange}
//                 value={data.cnic}
//                 required
//                 className={styles.input_field}
//                 pattern="\d{5}-\d{7}-\d{1}"
//                 maxLength="15"
//               />
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="medicalCertificateNumber" className={styles.input_label}>
//                 Medical Certificate Number
//               </label>
//               <input
//                 type="text"
//                 id="medicalCertificateNumber"
//                 placeholder="Enter your medical certificate number"
//                 name="medicalCertificateNumber"
//                 onChange={handleChange}
//                 value={data.medicalCertificateNumber}
//                 required
//                 className={styles.input_field}
//               />
//             </div>

//             <div className={styles.input_group}>
//               <label htmlFor="degree" className={styles.input_label}>
//                 Upload Degree Certificate
//               </label>
//               <div className={styles.file_upload_container}>
//                 <label htmlFor="degree" className={styles.file_upload_label}>
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     width="24"
//                     height="24"
//                     viewBox="0 0 24 24"
//                     fill="none"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     className={styles.upload_icon}
//                   >
//                     <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
//                     <polyline points="17 8 12 3 7 8"></polyline>
//                     <line x1="12" y1="3" x2="12" y2="15"></line>
//                   </svg>
//                   <span>
//                     {data.degree
//                       ? data.degree.name
//                       : "Choose file (PDF, PNG, JPG)"}
//                   </span>
//                 </label>
//                 <input
//                   type="file"
//                   id="degree"
//                   name="degree"
//                   accept=".pdf,.png,.jpg,.jpeg"
//                   onChange={handleChange}
//                   className={styles.file_input}
//                 />
//               </div>
//             </div>

//             {error && (
//               <div className={styles.error_message}>
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   width="16"
//                   height="16"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className={styles.error_icon}
//                 >
//                   <circle cx="12" cy="12" r="10"></circle>
//                   <line x1="12" y1="8" x2="12" y2="12"></line>
//                   <line x1="12" y1="16" x2="12.01" y2="16"></line>
//                 </svg>
//                 {error}
//               </div>
//             )}

//             <button type="submit" className={styles.primary_btn}>
//               Create Account
//             </button>
// {/* 
//             <div className={styles.divider}>
//               <span>OR</span>
//             </div> */}

//             {/* <div className={styles.google_button_container}>
//   <GoogleLogin
//     onSuccess={handleGoogleSuccess}
//     onError={handleGoogleFailure}
//     useOneTap
//     text="signup_with"
//     shape="rectangular"
//     size="large"
//   />
// </div> */}
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Signup;