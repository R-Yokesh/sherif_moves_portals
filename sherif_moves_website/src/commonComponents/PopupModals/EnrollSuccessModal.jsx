import React from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/EnrollSuccessModal.css";
import SuccessGif from "../../assets/images/TickGif.gif"; 

const EnrollSuccessModal = ({ isOpen, onClose, courseName = "Batch" }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleGoToDashboard = () => {
    navigate("/courses");
    if (onClose) onClose();
  };

  return (
    <div className="esml-overlay">
      <div className="esml-container">
        <button className="esml-close-btn" onClick={onClose}>
          ×
        </button>

        <div className="esml-content">
          <div className="esml-icon-wrapper">
            <img 
              src={SuccessGif} 
              alt="Success animation" 
              className="esml-success-icon"
            />
          </div>

          <h2 className="esml-title">
            You're officially enrolled!
          </h2>

          <p className="esml-message">
            Your payment was successful and your seat in{" "}
            <span className="esml-course-name">{courseName}</span> is confirmed.
          </p>


          <button 
            className="esml-dashboard-btn"
            onClick={handleGoToDashboard}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnrollSuccessModal;