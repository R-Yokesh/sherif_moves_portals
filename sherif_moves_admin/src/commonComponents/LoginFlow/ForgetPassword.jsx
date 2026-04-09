import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/Login.css"; // Reuse Login styles
import personIllustration from "../../assets/images/Forgot.svg";
import logoImage from "../../assets/images/JoopopLogo.svg";
import userIcon from "../../assets/images/userIcon.svg";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PostAPI } from "../../ApiServices/ApiServices";


const ForgetPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
  e.preventDefault();

  if (!email) {
    toast.warning("Please enter your email.");
    return;
  }

  setIsSubmitting(true);

  PostAPI(
    {
      url: "/auth/forgot-password",
      data: { email },
    },
    (res) => {
      if (res.success) {
        localStorage.setItem("reset_email", email);
        toast.success("Password reset email sent!");
        setTimeout(() => {
          navigate("/otp");
        }, 1500);
      } else {
        toast.error(res.message || "Failed to send reset email.");
      }
      setIsSubmitting(false);
    }
  );
};


  return (
    <div className="login-container">
      {/* Left Side (same layout as login) */}
      <div className="login-left">
        <img src={logoImage} alt="Joopop Logo" className="login-logo" />
        <img src={personIllustration} alt="Illustration" className="main-illustration" />
      </div>

      {/* Right Side - reuse login-right and login-card */}
      <div className="login-right">
        <div className="login-card">
          <h2>Forget Password</h2>
          <p>Enter your registered email to recover your Joopop account password.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Email</label>
              <div className="input-wrapper">
                <img src={userIcon} alt="User Icon" className="input-icon" />
                <input
                  type="email"
                  placeholder="Enter your email id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
              <button
                type="button"
                className="login-btn"
                style={{ backgroundColor: "#fff", color: "#473589", border: "1px solid #ccc" }}
                onClick={() => navigate(-1)}
              >
                Back
              </button>

              <button
                type="submit"
                className="login-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : "Confirm"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <ToastContainer position="top-right" />
    </div>
  );
};

export default ForgetPassword;
