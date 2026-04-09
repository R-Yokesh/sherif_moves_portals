import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/Header.css";
import profile from "../../assets/images/profile.jpg";

import NotificationsIcon from "../../assets/images/NotificationIcon.svg";
import MessageIcon from "../../assets/images/ChatIcon.svg";
import PersonIcon from "@mui/icons-material/Person";
import ChangePasswordModal from "../PopupModals/ChangePasswordModal";


const HeaderPart = ({ title = "" }) => {
  const [showDropdown, setShowDropdown] = useState(false);
    const [openChangePassword, setOpenChangePassword] = useState(false);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Capitalize first letter of full name
  const capitalizeName = (name) => {
    if (!name) return "";
    return name
      .trim()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Generate initials from full name
  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(" ");
    if (parts.length === 1) {
      return parts[0][0].toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Get userDetails from localStorage
  const userDetails = JSON.parse(localStorage.getItem("userDetails")) || {};
  const username = capitalizeName(userDetails.full_name || "Branch Admin");
  const initials = getInitials(username);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleProfileClick = () => {
    setShowDropdown((prev) => !prev);
  };

  const handleSignOut = () => {
    localStorage.clear();
    navigate("/login");
  };
  const handleNavigateProfile = () => {
    navigate("/profile");
    setShowDropdown(false);
  };

    const handleOpenChangePassword = () => {
    setOpenChangePassword(true);
  };

  const handleCloseChangePassword = () => {
    setOpenChangePassword(false);
  };

  return (
    <header className="header-custom">
      <div className="header-left">
        <h1 className="dashboard-title">{title}</h1>
      </div>
      <div className="header-right">
        {/* Messages Icon */}
        <div className="icon-circle">
          <img src={MessageIcon} alt="Messages" className="header-icon" />
        </div>

        {/* Notifications Icon */}
        <div className="icon-circle">
          <img src={NotificationsIcon} alt="Notifications" className="header-icon" />
        </div>

        {/* Profile Avatar */}
        <div className="profile-avatar" ref={dropdownRef} onClick={handleProfileClick}>
          {initials}
          {showDropdown && (
            <div className="profile-dropdown">
              <div className="dropdown-items">{username}</div>
              <hr className="dropdown-divider" />
              <button
                className="dropdown-profile"
                onClick={handleNavigateProfile}
              >
                Profile
              </button>

              {/* <button
                className="dropdown-profile"
                onClick={handleOpenChangePassword}
              >
                Change Password
              </button> */}

              <button className="dropdown-signout" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
            <ChangePasswordModal
  open={openChangePassword}
  handleClose={handleCloseChangePassword}
/>
    </header>
  );
};

export default HeaderPart;