import React, { useState } from "react";
import "../../assets/css/Login.css";
import Logo from "../../assets/images/SDC_logo.svg";
import LeftDesignImg from "../../assets/images/LoginLeftImg.png";

import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";

import { PostAPI } from "../../apiServices/ApiServices";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const isFormValid = email.trim() !== "" && password.trim() !== "";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid || loading) return;

    setLoading(true);

    const payload = {
      email: email,
      password: password,
      role_id: 2, // tutor role id
    };

    PostAPI(
      {
        url: "/auth/login",
        data: payload,
      },
      (res) => {
        setLoading(false);

        if (res?.success) {
          localStorage.setItem("token", res.token);
          localStorage.setItem("user", JSON.stringify(res.user));
          localStorage.setItem("isTutorLogin", "true");

          toast.success(res.message || "Login successful");
          setTimeout(() => {
            navigate("/dashboard");
          }, 1500);
        } else {
          toast.error(res?.message || "Login failed");
        }
      },
    );
  };

  return (
    <div className="lgn-wrapper">
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      {/* LEFT DESIGN SECTION */}
      <div className="lgn-left">
        <img src={LeftDesignImg} alt="Login Visual" className="lgn-left-img" />
      </div>

      {/* RIGHT FORM SECTION */}
      <div className="lgn-right">
        <img src={Logo} alt="Logo" className="lgn-logo" />

        <div className="lgn-card">
          <h2 className="lgn-title">Tutor Login</h2>
          <p className="lgn-subtitle">
            Continue shaping your students' learning journey.
          </p>

          <form onSubmit={handleSubmit} className="lgn-form">
            {/* Email */}
            <div className="lgn-field">
              <label>Email</label>
              <input
                type="email"
                placeholder="Enter your tutor email ID"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="lgn-input"
              />
            </div>

            {/* Password */}
            <div className="lgn-field">
              <label>Password</label>
              <div className="lgn-password-wrap">
                <input
                  type={showPwd ? "text" : "password"}
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="lgn-input"
                />
                <span className="lgn-eye" onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </span>
              </div>
            </div>

            {/* Forgot */}
            {/* <div className="lgn-forgot">
              Forgot Password?
            </div> */}

            {/* Button */}
            <button
              type="submit"
              disabled={!isFormValid || loading}
              className={`lgn-btn ${
                isFormValid && !loading ? "lgn-btn-active" : ""
              }`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
