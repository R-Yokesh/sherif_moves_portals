import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/css/otp.css";
import personIllustration from "../../assets/images/Forgot.svg";
import logoImage from "../../assets/images/JoopopLogo.svg";
import { PostAPI } from "../../ApiServices/ApiServices";

const OtpVerification = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const inputRefs = useRef([]);
  const [resendDisabled, setResendDisabled] = useState(true);
  const [timer, setTimer] = useState(120); 

  useEffect(() => {
    let interval = null;
    if (resendDisabled && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setResendDisabled(false);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [resendDisabled, timer]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return;
    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);
    if (element.value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (otp[index] === "") {
        if (index > 0) {
          inputRefs.current[index - 1].focus();
          const newOtp = [...otp];
          newOtp[index - 1] = "";
          setOtp(newOtp);
        }
      } else {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleVerify = () => {
    const enteredOtp = otp.join("");
    const email = localStorage.getItem("reset_email");

    if (enteredOtp.length < 6) {
      toast.error("Please enter all 6 digits");
      return;
    }

    if (!email) {
      toast.error("Email not found. Please go back.");
      return;
    }

    PostAPI(
      {
        url: "/auth/verify-otp",
        data: {
          email: email,
          otp: enteredOtp,
        },
      },
      (res) => {
        if (res.success) {
          toast.success("OTP Verified Successfully!");
          setTimeout(() => {
            navigate("/reset");
          }, 2000);
        } else {
          toast.error(res.message || "Invalid OTP");
        }
      }
    );
  };

  const handleResend = () => {
    const email = localStorage.getItem("reset_email");
    if (!email) {
      toast.error("Email not found. Please go back.");
      return;
    }

    setResendDisabled(true);
    setTimer(120); // Reset timer for another 2 minutes

    PostAPI(
      {
        url: "/auth/forgot-password",
        data: { email },
      },
      (res) => {
        if (res.success) {
          toast.success("OTP resent to your email.");
        } else {
          toast.error(res.message || "Failed to resend OTP.");
        }
      }
    );
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <img src={logoImage} alt="Joopop Logo" className="login-logo" />
        <img src={personIllustration} alt="OTP Illustration" className="main-illustration" />
      </div>

      <div className="otp-right">
        <div className="login-card">
          <h2>OTP Verification</h2>
          <p>
            We’ve sent a One-Time Password (OTP) to your email.
            <br />
            Enter it below to continue securely.
          </p>

          <div className="otp-inputs">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(e.target, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                ref={(el) => (inputRefs.current[idx] = el)}
              />
            ))}
          </div>

          <p className="resend-text">
            Didn’t get OTP?{" "}
            <span
              className={`resend-link ${resendDisabled ? "disabled" : ""}`}
              onClick={!resendDisabled ? handleResend : null}
              style={{ cursor: resendDisabled ? "not-allowed" : "pointer", color: resendDisabled ? "#aaa" : "#502C91" }}
            >
              {resendDisabled ? `Resend in ${timer}s` : "Resend"}
            </span>
          </p>

          <button className="login-btn" onClick={handleVerify}>
            Verify
          </button>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
};

export default OtpVerification;
