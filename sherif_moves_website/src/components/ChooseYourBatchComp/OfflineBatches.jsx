import React, { useState, useEffect } from "react";
import "../../assets/css/BatchListing.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import { GetAPI } from "../../apiServices/ApiServices";

const OfflineBatches = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOfflineBatches = () => {
      const url = `/website/batches?mode=offline`;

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
        (err) => {
          setError("Failed to load offline batches");
          setLoading(false);
        }
      );
    };

    fetchOfflineBatches();
  }, []);

  if (loading) {
    return (
      <div className="blg-wrapper">
        <h2 className="blg-page-title">Offline Batches</h2>
        <p>Loading offline batches...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="blg-wrapper">
        <h2 className="blg-page-title">Offline Batches</h2>
        <p className="blg-error">{error}</p>
      </div>
    );
  }

  if (batches.length === 0) {
    return (
      <div className="blg-wrapper">
        <h2 className="blg-page-title">Offline Batches</h2>
        <p>No offline batches available.</p>
      </div>
    );
  }

  return (
    <div className="blg-wrapper">
      <h2 className="blg-page-title">Offline Batches</h2>

      {batches.map((batch) => (
        <div className="blg-card" key={batch.id}>
          <OfflineBatchCard batch={batch} />
        </div>
      ))}
    </div>
  );
};

export default OfflineBatches;  

const OfflineBatchCard = ({ batch }) => {
  const start = new Date(batch.start_date);
  const end = new Date(batch.end_date);
  const scheduleText = `${start.toLocaleDateString()} — ${end.toLocaleDateString()}`;

  const details = [
    { label: "Schedule", value: scheduleText || "--" },
    { label: "Time", value: batch.duration !== "00:00:00" ? batch.duration : "--" },
    { label: "Sessions", value: batch.total_sessions || "--" },
    { label: "Class Type", value: batch.level || "--" },
    { label: "Batch Size", value: batch.class_limit || "--" },
    { label: "Mode", value: batch.mode ? batch.mode.charAt(0).toUpperCase() + batch.mode.slice(1) : "--" },
    { label: "Monthly Fee", value: batch.fees ? `₹${Number(batch.fees).toFixed(2)}` : "--" },
  ];

  return (
    <>
      <div className="offline-header">
        <div>
          <h3 className="offline-title">{batch.batch_name}</h3>
          <p className="offline-course">{batch.batch_name}</p>
          <p className="offline-desc">
            {batch.description || "No description available."}
          </p>
        </div>

        <div className="offline-price-section">
          <div className="offline-price">
            ₹{Number(batch.fees || 0).toFixed(2)}
          </div>

          <div className="offline-branch">
            <span>Branch</span>
            <p>{batch.branch_name || "--"}</p>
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
        <div>
          <label className="offline-label">
            Batch<span className="required">*</span>
          </label>
          <select className="offline-select">
            <option>Select Batch</option>
            <option>{batch.batch_name}</option>
          </select>
        </div>

        <button className="blg-enroll-btn">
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

