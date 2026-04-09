import React, { useState, useRef, useEffect } from "react";
import "../../assets/css/VerifyOtpModal.css";
import { PostAPI } from "../../apiServices/ApiServices"; // adjust path as needed

const VerifyOtpModal = ({ isOpen, onClose, onVerify, type, email }) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const inputsRef = useRef([]);

  useEffect(() => {
    if (isOpen) {
      setOtp(["", "", "", "", "", ""]);
      setErrorMsg("");
      setTimeout(() => inputsRef.current[0]?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handleVerifyClick = async () => {
    const finalOtp = otp.join("");
    if (finalOtp.length !== 6) return;

    setIsVerifying(true);
    setErrorMsg("");

    PostAPI(
      {
        url: "/auth/verify-otp",
        data: {
          email: email,
          email_otp: finalOtp,
        },
      },
      (response) => {
        setIsVerifying(false);

        if (response?.success) {
          console.log("OTP verified:", response.message);
          onVerify(finalOtp); // triggers navigate("/confirm-enrollment")
        } else {
          // show error inside modal instead of closing it
          setErrorMsg(response?.message || "Invalid OTP. Please try again.");
        }
      }
    );
  };

  return (
    <div className="votp-overlay">
      <div className="votp-modal">
        <button className="votp-close" onClick={onClose}>✕</button>

        <h2 className="votp-title">Verify OTP</h2>

        <p className="votp-desc">
          Enter the 6-digit code sent to your registered {type}.
        </p>

        <div className="votp-inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              maxLength="1"
              value={digit}
              ref={(el) => (inputsRef.current[index] = el)}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="votp-input"
            />
          ))}
        </div>

        {/* Error message */}
        {errorMsg && (
          <p className="votp-error">{errorMsg}</p>
        )}

        <div className="votp-resend">
          Didn't get OTP? <span className="votp-resend-link">Resend</span>
        </div>

        <div className="votp-actions">
          <button className="votp-cancel" onClick={onClose}>
            Cancel
          </button>

          <button
            className="votp-verify"
            onClick={handleVerifyClick}
            disabled={otp.join("").length !== 6 || isVerifying}
          >
            {isVerifying ? "Verifying..." : "Verify"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtpModal;