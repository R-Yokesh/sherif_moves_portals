import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/Login.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PostAPI } from "../../ApiServices/ApiServices";

import joopop from "../../assets/images/global.png";
import personIllustration from "../../assets/images/illustrator.svg";
import userIcon from "../../assets/images/userIcon.svg";
import lockIcon from "../../assets/images/LockIcon.svg";
import eyeOpenIcon from "../../assets/images/OpenEyeIcon.svg";
import eyeClosedIcon from "../../assets/images/CloseEyeIcon.svg";

const Login = () => {
  const navigate = useNavigate();

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

  const handleLoginClick = async (e) => {
    e.preventDefault();

    const trimmedEmail = emailOrPhone.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      toast.warning("Please fill in both fields.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      email: trimmedEmail,
      password: trimmedPassword,
      role_id: 1,
    };

    try {
      const res = await PostAPI({
        url: "/auth/login",
        data: payload,
      });

      console.log("LOGIN RESPONSE:", res);

      if (res?.success) {
        localStorage.setItem("token", res.token);
        localStorage.setItem("userRole", "admin");
        localStorage.setItem("userDetails", JSON.stringify(res.user));
        localStorage.setItem("isAdminLogin", "true");

        toast.success("Login successful!");

        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      } else {
        toast.error(res?.message || "Login failed.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <img src={joopop} alt="Logo" className="login-logo" />
        <img
          src={personIllustration}
          alt="Illustration"
          className="main-illustration"
        />
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2>Admin Login</h2>
          <p className="basetext">
            Access the Dance Course Management Dashboard
          </p>

          <form className="login-form" onSubmit={handleLoginClick}>
            {/* Email */}
            <div className="input-group">
              <label>Email</label>
              <div className="input-wrapper">
                <img src={userIcon} alt="User" className="input-icon" />
                <input
                  type="text"
                  placeholder="Enter Email or Phone"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                />
              </div>
            </div>

            {/* Password */}
            <div className="input-group">
              <label>Password</label>
              <div className="input-wrapper">
                <img src={lockIcon} alt="Lock" className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <img
                  src={showPassword ? eyeOpenIcon : eyeClosedIcon}
                  alt="Toggle Password"
                  className="eye-icon"
                  onClick={togglePasswordVisibility}
                />
              </div>
            </div>

            <button
              type="submit"
              className="login-btn"
              disabled={
                isSubmitting || !emailOrPhone.trim() || !password.trim()
              }
            >
              {isSubmitting ? "Logging in..." : "Log In"}
            </button>
          </form>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </div>
  );
};

export default Login;
