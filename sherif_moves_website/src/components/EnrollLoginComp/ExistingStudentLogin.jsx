import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../../assets/css/ExistingStudentLogin.css";
import VerifyOtpModal from "../../commonComponents/PopupModals/VerifyOtpModal";
import { PostAPI } from "../../apiServices/ApiServices";

const ExistingStudentLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Batch data passed from EnrollBatchModal via navigate("/student-login", { state: data })
  const incomingBatch = location.state || null;

  const [formData, setFormData] = useState({ mobile: "", email: "" });
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpType, setOtpType] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "mobile") {
      setFormData((prev) => ({ ...prev, mobile: value.replace(/\D/g, "") }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendOtp = (type) => {
    if (type === "email") {
      setIsSendingOtp(true);
      PostAPI(
        { url: "/auth/send-otp", data: { email: formData.email } },
        (response) => {
          setIsSendingOtp(false);
          if (response?.success) {
            setOtpType(type);
            setShowOtpModal(true);
          } else {
            console.error("Failed to send OTP:", response?.message || response?.error);
          }
        }
      );
    }
  };

  const handleVerifyOtp = (otp) => {
    console.log("Verified OTP:", otp);
    setShowOtpModal(false);

    navigate("/confirm-enrollment", {
      state: {
        email: formData.email,
        // Forward the batch data from EnrollBatchModal (if any)
        selectedBatch: incomingBatch
          ? {
              batchId:    incomingBatch.batchId,
              batchName:  incomingBatch.batchName,
              branchId:   incomingBatch.branchId,
              branchName: incomingBatch.branchName,
            }
          : null,
      },
    });
  };

  return (
    <>
      <section className="esl-wrapper">
        <div className="esl-container">
          <h2 className="esl-title">Existing Student Login</h2>
          <p className="esl-subtitle">
            Welcome back! Log in with your registered details to access your
            classes, schedule, and learning progress.
          </p>

          <div className="esl-form-card">
            <div className="esl-field">
              <label>
                Registered Email ID <span>*</span>
              </label>
              <div className="esl-input-group">
                <input
                  type="email"
                  name="email"
                  placeholder="Enter Your Email"
                  value={formData.email}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="esl-otp-btn"
                  onClick={() => handleSendOtp("email")}
                  disabled={!isValidEmail(formData.email) || isSendingOtp}
                >
                  {isSendingOtp ? "Sending..." : "Send OTP"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VerifyOtpModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        onVerify={handleVerifyOtp}
        type={otpType}
        email={formData.email}
      />
    </>
  );
};

export default ExistingStudentLogin;