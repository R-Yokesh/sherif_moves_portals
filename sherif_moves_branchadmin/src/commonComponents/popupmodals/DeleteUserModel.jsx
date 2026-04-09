import React from 'react';
import '../../assets/css/ApplicationsApproved.css';
import warning from '../../assets/images/WarningGif.gif';

const DeleteUserModel = ({ open, onClose, onConfirm, userName }) => {
  if (!open) return null;

  const handleSubmit = () => {
    onConfirm();  
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>×</button>

        <h2 className="modal-title">Delete {userName}</h2>

        <div className="modal-check-icon">
          <img src={warning} alt="Warning" />
        </div>

        <p className="modal-text">
          Are you sure you want to Delete {userName}?
        </p>

        <p className="modal-text">
          This action will remove the data from the database
        </p>

        <div className="modal-footer-buttons">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button className="modal-submit" onClick={handleSubmit}>Confirm</button>
        </div>
      </div>
    </div>
  );
};

export default DeleteUserModel;
