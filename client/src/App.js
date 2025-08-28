import "bootstrap/dist/css/bootstrap.min.css";
import { Route, Routes, Navigate } from "react-router-dom";
import Admin from "./components/Admin";
import Main from "./components/Main";
import Signup from "./components/Signup";
import Login from "./components/Login";
import ResultPage from "./components/Main/ResultPage";
import ForgotPassword from "./components/ForgotPassword";
import MarketPlace from './components/MarketPlace/index';
import Product from './components/MarketPlace/Product'; 
import Patients from './components/Patients';
import PatientHistory from './components/Patients/PatientHistory'; 
import BreadcrumbNavigation from "./components/BreadcrumbNavigation"; 
import PatientDetails from './components/Patients/PatientDetails';
import AddMarketplace from './components/MarketPlace/AddMarketplace';
import jwtDecode from "jwt-decode";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import "@fontsource/montserrat";
import LandingPage from "./components/LandingPage";
import MarketplaceList from "./components/MarketPlace/MarketplaceList";
import AdminLogin from "./components/Admin/adminlogin";
import PatientScans from "./components/Patients/PatientScans";
import PatientDashboard from "./components/Patients/PatientDashboard";

const theme = createTheme({
  typography: {
    fontFamily: "'Montserrat', sans-serif", 
    button: {
      textTransform: "capitalize", 
    },
  },
  palette: {
    primary: {
      main: "#1976d2", 
    },
    secondary: {
      main: "#4CAF50", 
    },
  },
});

function App() {
  const user = localStorage.getItem("token");
  const patient = localStorage.getItem("patientToken");
  const admin = localStorage.getItem("adminToken");

  return (
    <ThemeProvider theme={theme}>
      <BreadcrumbNavigation />

      <Routes>
      {/* admin */}
     
      <Route 
    path="/adminlogin" 
    element={admin ? <Navigate to="/dashboard" replace /> : <AdminLogin />} 
  />

  {/* Protected routes - only accessible when admin is logged in */}
  <Route
    path="/dashboard"
    element={admin ? <Admin /> : <Navigate to="/adminlogin" replace />}
  />
  <Route
    path="/manage-marketplace"
    element={admin ? <MarketplaceList /> : <Navigate to="/adminlogin" replace />}
  />

  {/* Redirects */}
  {/* <Route
    path="/"
    element={
      admin ? <Navigate to="/dashboard" replace /> : <Navigate to="/adminlogin" replace />
    }
  /> */}
     
      {/* <Route path="/add-marketplace" element={<AddMarketplace />} /> */}
      {/* <Route path="/manage-marketplace" element={<MarketplaceList />} /> */}
      
      {/* {admin && <Route path="/dashboard" element={<Admin />} />}
      {admin && <Route path="/adminlogin" element={<Navigate replace to="/dashboard" />} />}
      <Route path="/dashboard" element={<Navigate replace to="/adminlogin" />} />
      
      {admin && <Route path="/manage-marketplace" element={<MarketplaceList />} />}
      <Route path="/manage-marketplace" element={<Navigate replace to="/adminlogin" />} />

      <Route path="/adminlogin" element={<AdminLogin />} /> */}
      
      {/* patient */}
      <Route path="/patient-dashboard" element={<PatientDashboard />} />
      {/* <Route path="/patient-dashboard" element={<Navigate replace to="/login" />} /> */}

      {/* doctor */}
        {/* <Route path="/dashboard" element={<Admin />} /> */}
        <Route path="/signup" exact element={<Signup />} />
        <Route path="/login" exact element={<Login />} />
        <Route path="/forgot-password" exact element={<ForgotPassword />} />
        <Route path="/welcome" exact element={<LandingPage />} />
        {user && <Route path="/" exact element={<Main />} />}
        {user && <Route path="/result" exact element={<ResultPage />} />}
        {user && <Route path="/marketplace" exact element={<MarketPlace />} />}
        {user && <Route path="/marketplace/product" exact element={<Product />} />}
        {user && <Route path="/viewpatients/:id" element={<PatientDetails />} />}
        {user && <Route path="/patients" exact element={<Patients />} />}
        {user && <Route path="/patients/patienthistory" exact element={<PatientHistory />} />}
        {user && <Route path="/marketplace/product" exact element={<Product />} />}
        <Route path="/" element={<Navigate replace to="/welcome" />} />
        <Route path="/result" element={<Navigate replace to="/welcome" />} />
        <Route path="/marketplace" element={<Navigate replace to="/welcome" />} />
        <Route path="/marketplace/product" element={<Navigate replace to="/welcome" />} />
        <Route path="/viewpatients/:id" element={<Navigate replace to="/welcome" />} />
        <Route path="/patients" element={<Navigate replace to="/welcome" />} />
        <Route path="/patients/patienthistory" element={<Navigate replace to="/welcome" />} />
        <Route path="/marketplace/product" element={<Navigate replace to="/welcome" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;