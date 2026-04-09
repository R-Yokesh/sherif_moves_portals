import React, { useState } from 'react';
import '../../assets/css/ApplicationsApproved.css'; // Reuse this for shared styles
import warning from '../../assets/images/WarningGif.gif';

const ApplicationsRejected = ({ isOpen, onClose, onSubmit,
    studentName,
        averageScore
 }) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (reason.trim() === '') {
      setError('Please enter a rejection reason.');
      return;
    }

    setError('');
    onSubmit(reason); // Pass reason to parent
    onClose();
  };

  const handleChange = (e) => {
    setReason(e.target.value);
    if (error && e.target.value.trim() !== '') {
      setError('');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>×</button>

        <h2 className="modal-title">Assessment Rejected Successfully!</h2>

        <div className="modal-check-icon">
          <img src={warning} alt="Rejected" />
        </div>

        <p className="modal-text">
          The assessment for <span className="highlight">{studentName}</span> has been Rejected.<br />
          The average score is <span className="highlight-rejected">{ averageScore}</span>.
        </p>

        <div className="modal-input-group">
          <label className="modal-label">Enter rejection reason</label>
          <input
            type="text"
            className="modal-input"
            placeholder="Enter Here"
            value={reason}
            onChange={handleChange}
          />
          {error && <div className="modal-error">{error}</div>}
        </div>

        <div className="modal-footer-buttons">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button className="modal-submit" onClick={handleSubmit}>Submit</button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationsRejected;
