import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/Header.css";

import NotificationsIcon from "../../assets/images/NotificationIcon.svg";
import MessageIcon from "../../assets/images/ChatIcon.svg";
import { useSessionLock } from "../../context/SessionLockContext";
import ChangePasswordModal from "../PopupModals/ChangePasswordModal";

const HeaderPart = ({ title = "" }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [openChangePassword, setOpenChangePassword] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const { sessionLocked } = useSessionLock();

  const capitalizeName = (name) => {
    if (!name) return "";
    return name
      .trim()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const userDetails = JSON.parse(localStorage.getItem("userDetails")) || {};
  const username = capitalizeName(userDetails.full_name || "Tutor");
  const initials = getInitials(username);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleProfileClick = () => {
    setShowDropdown((prev) => !prev);
  };

  // ── Block ALL navigation during a live session ────────────────────────────────
  const handleNavigateProfile = () => {
    if (sessionLocked) {
      alert("You cannot leave during a live session");
      return;
    }
    navigate("/profile");
  };

  const handleSignOut = () => {
    if (sessionLocked) {
      alert("You cannot logout during a live session");
      return;
    }
    localStorage.clear();
    navigate("/login");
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
        <div className="icon-circle">
          <img src={MessageIcon} alt="Messages" className="header-icon" />
        </div>
        <div className="icon-circle">
          <img
            src={NotificationsIcon}
            alt="Notifications"
            className="header-icon"
          />
        </div>

        <div
          className="profile-avatar"
          ref={dropdownRef}
          onClick={handleProfileClick}
        >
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

              <button
                className="dropdown-profile"
                onClick={handleOpenChangePassword}
              >
                Change Password
              </button>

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
