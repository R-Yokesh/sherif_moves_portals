import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../assets/css/otp.css";
import personIllustration from "../../assets/images/Forgot.svg";
import logoImage from "../../assets/images/JoopopLogo.svg";
import lockIcon from "../../assets/images/LockIcon.svg";
import eyeClosedIcon from "../../assets/images/CloseEyeIcon.svg";
import eyeOpenIcon from "../../assets/images/OpenEyeIcon.svg";
import { PostAPI } from "../../ApiServices/ApiServices";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = localStorage.getItem("reset_email");

    if (!email) {
      toast.error("Email not found. Please go back to start.");
      return;
    }

    if (!password || !confirmPassword) {
      toast.warning("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    PostAPI(
      {
        url: "/auth/reset-password",
        data: {
          email: email,
          new_password: password,
          confirm_password: confirmPassword,
        },
      },
      (res) => {
        if (res.success) {
          toast.success("Password reset successfully!");
          localStorage.removeItem("reset_email");
          localStorage.removeItem("reset_otp");
          setIsSubmitted(true);
        } else {
          toast.error(res.message || "Failed to reset password");
        }
      }
    );
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <img src={logoImage} alt="Joopop Logo" className="login-logo" />
        <img
          src={personIllustration}
          alt="Reset Illustration"
          className="main-illustration"
        />
      </div>

      <div className="otp-right">
        <div className="login-card">
          {!isSubmitted ? (
            <>
              <p style={{ marginBottom: "20px" }}>
                Create your new password and get back to your Joopop journey.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label>New Password</label>
                  <div className="input-wrapper">
                    <img src={lockIcon} alt="lock" className="input-icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter a Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Confirm New Password</label>
                  <div className="input-wrapper">
                    <img src={lockIcon} alt="lock" className="input-icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Reenter your new Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <img
                      src={showPassword ? eyeOpenIcon : eyeClosedIcon}
                      alt="toggle"
                      className="eye-icon"
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  </div>
                </div>

                <button className="login-btn" type="submit">
                  Submit
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 style={{ color: "green" }}>Password Created Successfully!</h2>
              <p>Your new password has been set and is ready to use.</p>
              <button className="login-btn" onClick={() => navigate("/")}>
                Log in
              </button>
            </>
          )}
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
};

export default ResetPassword;
