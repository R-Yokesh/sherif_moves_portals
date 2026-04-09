import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "../../assets/css/BatchListing.css";
import placeholderImg from "../../assets/images/VideoPlayerImg.png";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import { GetAPI } from "../../apiServices/ApiServices";
import EnrollBatchModal from "../../commonComponents/PopupModals/EnrollBatchModal";

const BatchListing = () => {
  const location = useLocation();
  const modeFromState = location.state?.mode || "Offline";

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const [batchDetails, setBatchDetails] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const fetchBatches = () => {
      const apiMode = modeFromState.toLowerCase();
      const url = `/website/batches?mode=${apiMode}`;

      GetAPI(
        url,
        (response) => {
          if (response.success && Array.isArray(response.data)) {
            setBatches(response.data);
          } else {
            setBatches([]);
          }
          setLoading(false);
        },
        {},
      );
    };

    fetchBatches();
  }, [modeFromState]);

  const handleEnrollClick = (batchId) => {
    setSelectedBatchId(batchId);
    setModalLoading(true);
    setShowEnrollModal(true);

    GetAPI(
      `/website/batches/${batchId}`,
      (response) => {
        if (response.success && response.data) {
          setBatchDetails(response.data);
        } else {
          setBatchDetails(null);
        }
        setModalLoading(false);
      },
      {},
    );
  };

  const handleCloseModal = () => {
    setShowEnrollModal(false);
    setSelectedBatchId(null);
    setBatchDetails(null);
  };

  if (loading) {
    return (
      <div className="blg-wrapper">
        <h2 className="blg-page-title">Choose Your Batch</h2>
        <p>Loading batches...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="blg-wrapper">
        <h2 className="blg-page-title">Choose Your Batch</h2>
        <p className="blg-error">Error: {error}</p>
      </div>
    );
  }

  if (batches.length === 0) {
    return (
      <div className="blg-wrapper">
        <h2 className="blg-page-title">Choose Your Batch</h2>
        <p>No batches available for {modeFromState} mode.</p>
      </div>
    );
  }

  return (
    <div className="blg-wrapper">
      <h2 className="blg-page-title">Choose Your Batch</h2>

      {batches.map((batch) => (
        <div className="blg-card" key={batch.id}>
          {modeFromState.toLowerCase() === "online" ? (
            <OnlineBatchCard
              batch={batch}
              onEnroll={() => handleEnrollClick(batch.id)}
            />
          ) : (
            <OfflineBatchCard
              batch={batch}
              onEnroll={() => handleEnrollClick(batch.id)}
            />
          )}
        </div>
      ))}

      {showEnrollModal && (
        <EnrollBatchModal
          batchDetails={batchDetails}
          loading={modalLoading}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default BatchListing;

/* ================= HELPER FUNCTIONS ================= */

const formatDays = (days) => {
  if (!days || !Array.isArray(days)) return "--";
  return days.join(", ");
};

const formatTime12Hour = (time) => {
  if (!time) return "--";

  let [hour, minute] = time.split(":");
  hour = parseInt(hour, 10);

  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  hour = hour === 0 ? 12 : hour;

  return `${hour}:${minute} ${ampm}`;
};

const formatTimeRange = (start, end) => {
  if (!start || !end) return "--";
  return `${formatTime12Hour(start)} – ${formatTime12Hour(end)}`;
};

/* ================= ONLINE BATCH CARD ================= */

const OnlineBatchCard = ({ batch, onEnroll }) => {
  const details = [
    {
  label: "Schedule",
  value: `${formatDays(batch.selected_days)} (${batch.frequency || "--"})`,
},

    {
      label: "Time",
      value: formatTimeRange(batch.start_time, batch.end_time),
    },

    { label: "Sessions per month", value: batch.total_sessions || "--" },

    { label: "Instructor", value: batch.tutor_name || "--" },

    {
      label: "Mode",
      value: batch.mode
        ? batch.mode.charAt(0).toUpperCase() + batch.mode.slice(1)
        : "--",
    },

{
  label: "Online plans",
  value: batch.fees ? `Monthly - ₹${Number(batch.fees).toFixed(2)}` : "--",
},
  ];

  return (
    <>
      <div className="blg-card-header">
        <div className="blg-title-group">
          <h3 className="blg-batch-title">
            {batch.batch_name} {batch.level ? `- ${batch.level}` : ""}
          </h3>
          <span className="blg-price">
            ₹{Number(batch.fees || 0).toFixed(2)}
          </span>
        </div>
      </div>

      {/* <p className="blg-course-name">{batch.batch_name}</p> */}

      <p className="blg-description">
        {batch.description || "No description available."}
      </p>

      <hr className="blg-divider" />

      <h4 className="blg-section-title">Online Class Details</h4>

      <div className="blg-details-grid">
        {details.map((item, index) => (
          <div className="blg-detail-item" key={index}>
            <span className="blg-detail-label">{item.label}</span>
            <span className="blg-detail-value">{item.value}</span>
          </div>
        ))}
      </div>

      <div className="blg-footer">
        <button className="blg-enroll-btn" onClick={onEnroll}>
          Enroll Now
          <img src={ArrowIcon} alt="arrow" className="blg-enroll-icon" />
        </button>
      </div>
    </>
  );
};

/* ================= OFFLINE BATCH CARD ================= */

const OfflineBatchCard = ({ batch, onEnroll }) => {
  const details = [
    {
  label: "Schedule",
  value: `${formatDays(batch.selected_days)} (${batch.frequency || "--"})`,
},

    {
      label: "Time",
      value: formatTimeRange(batch.start_time, batch.end_time),
    },

    { label: "Sessions per month", value: batch.total_sessions || "--" },

    { label: "Class Type", value: batch.level || "--" },

    { label: "Branch", value: batch.branch_name || "--" },

    { label: "Batch Size", value: 40 },

    {
      label: "Mode",
      value: batch.mode
        ? batch.mode.charAt(0).toUpperCase() + batch.mode.slice(1)
        : "--",
    },

    {
      label: "Offline plans",
      value: batch.fees ? `₹${Number(batch.fees).toFixed(2)}` : "--",
    },
  ];

  return (
    <>
      <div className="offline-header">
        <div>
          <h3 className="offline-title">{batch.batch_name}</h3>

          <p className="offline-desc">
            {batch.description || "No description available."}
          </p>
        </div>

        <div className="offline-price-section">
          <div className="offline-price">
            ₹{Number(batch.fees || 0).toFixed(2)}
          </div>
        </div>
      </div>

      <hr className="blg-divider" />

      <h4 className="blg-section-title">Offline Class Details</h4>

      <div className="offline-grid">
        {details.map((item, index) => (
          <Detail key={index} label={item.label} value={item.value} />
        ))}
      </div>

      <hr className="blg-divider" />

      <div className="offline-footer">
        <button className="blg-enroll-btn" onClick={onEnroll}>
          View Details
          <img src={ArrowIcon} alt="arrow" className="blg-enroll-icon" />
        </button>
      </div>
    </>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <span className="offline-label">{label}</span>
    <span className="offline-value">{value}</span>
  </div>
);
