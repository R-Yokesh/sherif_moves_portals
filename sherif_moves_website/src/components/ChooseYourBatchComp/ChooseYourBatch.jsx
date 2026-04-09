import React, { useState } from "react";
import "../../assets/css/ChooseYourBatch.css";
import BatchImage from "../../assets/images/ChooseYourBatchImg.png";
import { useNavigate } from "react-router-dom";

const ChooseYourBatch = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!mode) {
      setError("Please select mode");
      return;
    }

    setError("");
    navigate("/choose-your-batch", { state: { mode } });
  };

  const handleModeChange = (e) => {
    setMode(e.target.value);
    if (error) setError("");
  };

  return (
    <section className="cyb-wrapper">
      <div className="cyb-container">
        <h2 className="cyb-title">Registration</h2>
        <p className="cyb-subtitle">
          Select your preferred mode to find the best class for you.
        </p>

        <div className="cyb-card">
          {/* Image */}
          <div className="cyb-image-wrapper">
            <img src={BatchImage} alt="Dance Batch" className="cyb-image" />
          </div>

          {/* Form */}
          <div className="cyb-form">
            <div className="cyb-group">
              <label className="cyb-label">
                Mode<span>*</span>
              </label>

              <div className="cyb-options">
                <label className={`cyb-option ${mode === "Online" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="mode"
                    value="Online"
                    checked={mode === "Online"}
                    onChange={handleModeChange}
                  />
                  <span>Online</span>
                </label>

                <label className={`cyb-option ${mode === "Offline" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="mode"
                    value="Offline"
                    checked={mode === "Offline"}
                    onChange={handleModeChange}
                  />
                  <span>Offline</span>
                </label>
              </div>

              {error && <p className="cyb-error">{error}</p>}
            </div>

            <div className="cyb-buttons">
              <button
                className="cyb-btn-cancel"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>

              <button
                className="cyb-btn-submit"
                onClick={handleSubmit}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChooseYourBatch;