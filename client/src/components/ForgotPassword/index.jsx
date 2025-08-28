import React, { useState } from "react";
import axios from "axios";
import styles from "./styles.module.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1); 
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post("http://localhost:8080/api/auth/forgot-password", { email });
      setMessage(data.message);
      setStep(2); 
    } catch (error) {
      if (error.response && error.response.data.message) {
        setError(error.response.data.message);
      }
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post("http://localhost:8080/api/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      setMessage(data.message);
      setStep(1); 
      setEmail("");
      setOtp("");
      setNewPassword("");
    } catch (error) {
      if (error.response && error.response.data.message) {
        setError(error.response.data.message);
      }
    }
  };

  return (
    <div className={styles.forgotPasswordContainer}>
      {step === 1 && (
        <form onSubmit={handleEmailSubmit} className={styles.formContainer}>
          <h1>Forgot Password</h1>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.input}
          />
          {error && <div className={styles.error_msg}>{error}</div>}
          {message && <div className={styles.success_msg}>{message}</div>}
          <button type="submit" className={styles.green_btn}>
            Send OTP
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleOtpSubmit} className={styles.formContainer}>
          <h1>Verify OTP</h1>
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            className={styles.input}
          />
          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className={styles.input}
          />
          {error && <div className={styles.error_msg}>{error}</div>}
          {message && <div className={styles.success_msg}>{message}</div>}
          <button type="submit" className={styles.green_btn}>
            Reset Password
          </button>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;