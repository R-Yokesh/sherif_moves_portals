import React from "react";
import "../../assets/css/EnrollBatchModal.css";
import { useNavigate } from "react-router-dom";

const EnrollBatchModal = ({ batchDetails, loading, onClose }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="ebm-overlay" onClick={onClose}>
        <div
          className="ebm-modal ebm-modal-loading"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="ebm-loading-spinner">Loading batch details...</div>
        </div>
      </div>
    );
  }

  if (!batchDetails) {
    return (
      <div className="ebm-overlay" onClick={onClose}>
        <div className="ebm-modal" onClick={(e) => e.stopPropagation()}>
          <button className="ebm-close" onClick={onClose}>
            ✕
          </button>
          <div className="ebm-error">Failed to load batch details</div>
        </div>
      </div>
    );
  }

  const handleNewStudent = () => {
    navigate("/student-register", {
      state: {
        batchId: batchDetails.id,
        batchName: batchDetails.batch_name,
        batchFees: batchDetails.fees,
        batchLevel: batchDetails.level,
        branchId: batchDetails.branch_id, // Make sure this is included
        branchName: batchDetails.branch_name,
        mode: batchDetails.mode,
      },
    });
    onClose(); // Close the modal
  };

const handleExistingStudent = () => {
  const data = {
    batchId: batchDetails.id,
    batchName: batchDetails.batch_name,
    branchId: batchDetails.branch_id,
    branchName: batchDetails.branch_name,
  };

  console.log("Existing Student Navigation Data:", data);

  navigate("/student-login", {
    state: data,
  });

  onClose();
};

  return (
    <div className="ebm-overlay" onClick={onClose}>
      <div className="ebm-modal" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="ebm-close" onClick={onClose}>
          ✕
        </button>

        {/* Header */}
        <div className="ebm-header">
          <h2 className="ebm-title">Enrolling in a batch</h2>
          <p className="ebm-subtitle">
            Enrolling in a batch is quick and easy.
            <br />
            Choose your preferred schedule and start learning with expert
            instructors.
          </p>
        </div>

        {/* Card */}
        <div className="ebm-card">
          <div className="ebm-card-top">
            <div>
              <h3 className="ebm-studio">
                {batchDetails.batch_name || "Studio 1"}
              </h3>
              <p className="ebm-level">
                <span className="ebm-beginner">
                  {batchDetails.level || "Beginner"}
                </span>{" "}
                – {batchDetails.frequency || "Weekly"}
              </p>
            </div>

            <div className="ebm-badges">
              <div className="ebm-price">
                ₹{Number(batchDetails.fees || 0).toFixed(2)}
              </div>
              {/* <div className="ebm-seats">
                <span className="ebm-dot"></span>
                {batchDetails.class_limit || 10} Seats Left
              </div> */}
            </div>
          </div>

          <p className="ebm-description">
            {batchDetails.description ||
              "This online class is designed to help learners build practical knowledge through interactive and engaging sessions, making learning simple, effective, and enjoyable while focusing on real-world application of skills."}
          </p>

          {/* Buttons */}
          <div className="ebm-actions">
            <button
              className="ebm-btn ebm-btn-outline"
              onClick={handleNewStudent}
            >
              I am a New Student
            </button>
            <button
              className="ebm-btn ebm-btn-primary"
              onClick={handleExistingStudent}
            >
              I am an Existing Student
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollBatchModal;
