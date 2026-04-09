import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../../assets/css/ApplicationsApproved.css';
import TickGif from '../../assets/images/TickGif.gif';

const ApplicationsApproved = ({ isOpen, onClose, studentName, averageScore,  studentEmail }) => {
  const navigate = useNavigate(); 

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>×</button>

        <h2 className="modal-title">Assessment Approved Successfully!</h2>

        <div className="modal-check-icon">
          <img src={TickGif} alt="Success" />
        </div>

        <p className="modal-text">
          The assessment for <span className="highlight">{studentName}</span> has been Approved.
          The average score is <span className="highlight">{averageScore} stars</span>.
        </p>

        <p className="modal-subtext">
          Certificate has been generated and sent to
          <a href="#" className="highlight-link"> {studentEmail}</a>.
        </p>

        <button className="modal-button" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default ApplicationsApproved;
