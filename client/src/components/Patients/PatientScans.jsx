import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import styles from './styles.module.css';

const PatientScans = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const scansPerPage = 3;
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // First get the current user's ID
        const userResponse = await axios.get('http://localhost:8080/api/auth/current-user', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCurrentUserId(userResponse.data._id);
        
        // Then fetch patient data with user verification
        const response = await axios.get(
          `http://localhost:8080/api/patients/viewpatients/${patientId}?userId=${userResponse.data._id}`, 
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        
        // Verify the patient belongs to the current user
        if (response.data.UserID.toString() !== userResponse.data._id.toString()) {
          throw new Error('Unauthorized access to patient records');
        }
        
        setPatient(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch patient data');
        setLoading(false);
        console.error(err);
      }
    };

    fetchData();
  }, [patientId]);

  const generateSOAPPdf = (soapNote, scanId) => {
    const doc = new jsPDF();
    
    // Add logo or header
    doc.setFontSize(20);
    doc.setTextColor(40, 103, 178);
    doc.text('OCTVision - SOAP Notes', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Patient: ${patient.PatientName} | Scan ID: ${scanId}`, 105, 30, { align: 'center' });
    
    // Add line separator
    doc.setDrawColor(200);
    doc.line(20, 35, 190, 35);
    
    // Set styles for the content
    doc.setFontSize(14);
    doc.setTextColor(0);
    
    // Subjective section
    doc.text('Subjective:', 20, 45);
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text(soapNote.subjective || 'No subjective notes provided', 20, 55, { maxWidth: 170 });
    
    // Objective section
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Objective:', 20, 85);
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text(soapNote.objective || 'No objective notes provided', 20, 95, { maxWidth: 170 });
    
    // Assessment section
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Assessment:', 20, 125);
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text(soapNote.assessment || 'No assessment notes provided', 20, 135, { maxWidth: 170 });
    
    // Plan section
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Plan:', 20, 165);
    doc.setFontSize(12);
    doc.setTextColor(50);
    doc.text(soapNote.plan || 'No plan notes provided', 20, 175, { maxWidth: 170 });
    
    // Footer
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 280);
    doc.text(`Disease Category: ${soapNote.diseaseCategory || 'Not specified'}`, 140, 280);
    
    // Save the PDF
    doc.save(`SOAP_Notes_${patient.PatientName}_Scan_${scanId}.pdf`);
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Get current scans
  const indexOfLastScan = currentPage * scansPerPage;
  const indexOfFirstScan = indexOfLastScan - scansPerPage;
  const currentScans = patient?.Scans?.slice(indexOfFirstScan, indexOfLastScan) || [];
  const totalPages = Math.ceil((patient?.Scans?.length || 0) / scansPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading patient data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <p className={styles.errorText}>{error}</p>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          Go Back
        </button>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className={styles.errorContainer}>
        <p className={styles.errorText}>Patient not found</p>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>{patient.PatientName}'s Scans</h1>
        <div className={styles.patientInfo}>
          <p><strong>Patient ID:</strong> {patient.PatientID}</p>
          <p><strong>Age:</strong> {patient.Age}</p>
          <p><strong>Gender:</strong> {patient.Gender}</p>
          <p><strong>Contact:</strong> {patient.Contact}</p>
        </div>
      </div>

      <div className={styles.scansContainer}>
        {currentScans.length === 0 ? (
          <div className={styles.noScans}>
            <p>No scans available for this patient.</p>
          </div>
        ) : (
          currentScans.map((scan) => (
            <div key={scan.ScanID} className={styles.scanCard}>
              <div className={styles.scanHeader}>
                <h3>Scan ID: {scan.ScanID}</h3>
                <span className={styles.scanDate}>{formatDate(scan.Date)}</span>
              </div>
              
              <div className={styles.scanDetails}>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Disease:</span>
                  <span className={styles.detailValue}>{scan.Disease || 'Not specified'}</span>
                </div>
                
                {scan.heatmap_base64 && (
                  <div className={styles.imagePreview}>
                    <h4>Heatmap:</h4>
                    <img 
                      src={`data:image/png;base64,${scan.heatmap_base64}`} 
                      alt="Heatmap" 
                      className={styles.heatmapImage}
                    />
                  </div>
                )}
                
                {scan.heatmap_animation_base64 && (
                  <div className={styles.imagePreview}>
                    <h4>Animation:</h4>
                    <img 
                      src={`data:image/gif;base64,${scan.heatmap_animation_base64}`} 
                      alt="Heatmap Animation" 
                      className={styles.animationImage}
                    />
                  </div>
                )}
                
                {scan.Report && (
                  <div className={styles.reportSection}>
                    <h4>Report:</h4>
                    <p>{scan.Report}</p>
                  </div>
                )}
                
                {scan.soapNote && (
                  <div className={styles.soapNotesSection}>
                    <div className={styles.soapHeader}>
                      <h4>SOAP Notes</h4>
                      <button 
                        onClick={() => generateSOAPPdf(scan.soapNote, scan.ScanID)}
                        className={styles.downloadButton}
                      >
                        Download PDF
                      </button>
                    </div>
                    
                    <div className={styles.soapGrid}>
                      <div className={styles.soapCategory}>
                        <h5>Subjective</h5>
                        <p>{scan.soapNote.subjective || 'No notes provided'}</p>
                      </div>
                      
                      <div className={styles.soapCategory}>
                        <h5>Objective</h5>
                        <p>{scan.soapNote.objective || 'No notes provided'}</p>
                      </div>
                      
                      <div className={styles.soapCategory}>
                        <h5>Assessment</h5>
                        <p>{scan.soapNote.assessment || 'No notes provided'}</p>
                      </div>
                      
                      <div className={styles.soapCategory}>
                        <h5>Plan</h5>
                        <p>{scan.soapNote.plan || 'No notes provided'}</p>
                      </div>
                    </div>
                    
                    <div className={styles.soapFooter}>
                      <p><strong>Disease Category:</strong> {scan.soapNote.diseaseCategory || 'Not specified'}</p>
                      <p><strong>Date:</strong> {formatDate(scan.soapNote.date)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {patient.Scans?.length > scansPerPage && (
        <div className={styles.pagination}>
          <button 
            onClick={() => paginate(currentPage - 1)} 
            disabled={currentPage === 1}
            className={styles.paginationButton}
          >
            Previous
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => paginate(i + 1)}
              className={`${styles.paginationButton} ${currentPage === i + 1 ? styles.active : ''}`}
            >
              {i + 1}
            </button>
          ))}
          
          <button 
            onClick={() => paginate(currentPage + 1)} 
            disabled={currentPage === totalPages}
            className={styles.paginationButton}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
  // ... rest of the component code remains the same ...
};

export default PatientScans;





// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useParams, useNavigate } from 'react-router-dom';
// import { jsPDF } from 'jspdf';
// import 'jspdf-autotable';
// import styles from './styles.module.css';

// const PatientScans = () => {
//   const { patientId } = useParams();
//   const navigate = useNavigate();
//   const [patient, setPatient] = useState(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const scansPerPage = 3;

//   useEffect(() => {
//     const fetchPatientData = async () => {
//       try {
//         const token = localStorage.getItem('token');
//         const response = await axios.get(`http://localhost:8080/api/patients/viewpatients/${patientId}`, {
//           headers: { Authorization: `Bearer ${token}` }
//         });
//         setPatient(response.data);
//         setLoading(false);
//       } catch (err) {
//         setError('Failed to fetch patient data');
//         setLoading(false);
//         console.error(err);
//       }
//     };

//     fetchPatientData();
//   }, [patientId]);

  
// };

// export default PatientScans;