import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import "../../assets/css/Sidebar.css";
import Joopop from "../../assets/images/SDC_Logo.svg";

import SBDashboardIcon from "../../assets/images/SBDashboardIcon.svg";
import SBSessionIcon from "../../assets/images/SBSessionsIcon.svg";
import SBBatchesIcon from "../../assets/images/SBBatchesIcon.svg";
import SBStudentIcon from "../../assets/images/SBStudentIcon.svg";
import SBAttendanceIcon from "../../assets/images/SBAttendanceIcon.svg";
import SBAssessmentIcon from "../../assets/images/Assessments.svg";
import MenuIcon from "@mui/icons-material/Menu";
import { useSessionLock } from "../../context/SessionLockContext";

const SidebarComp = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [toggled, setToggled] = useState(false);

  const { sessionLocked } = useSessionLock();

  // ✅ Updated menu config with matchPaths
  const menuItems = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: (
        <img src={SBDashboardIcon} alt="Dashboard" width={24} height={24} />
      ),
    },
    {
      path: "/sessions",
      label: "Sessions",
      icon: <img src={SBSessionIcon} alt="Sessions" width={24} height={24} />,
    },
    {
      path: "/batches",
      label: "Batches",
      icon: <img src={SBBatchesIcon} alt="Batches" width={24} height={24} />,
    },
    {
      path: "/students",
      label: "Students",
      icon: <img src={SBStudentIcon} alt="Students" width={24} height={24} />,
    },
    {
      path: "/attendance",
      label: "Attendance",
      icon: (
        <img src={SBAttendanceIcon} alt="Attendance" width={24} height={24} />
      ),
    },
    {
      path: "/assessments",
      label: "Assessments",
      icon: (
        <img src={SBAssessmentIcon} alt="Assessments" width={24} height={24} />
      ),
      // ✅ This fixes your issue
      matchPaths: [
        "/assessments",
        "/add-assessment",
        "/view-assessment",
        "/resume-assessment",
      ],
    },
  ];

  return (
    <>
      {/* Mobile hamburger button */}
      {!toggled && (
        <button
          className="mobile-fixed-burger"
          onClick={() => setToggled(true)}
        >
          <MenuIcon fontSize="medium" />
        </button>
      )}

      <Sidebar
        collapsed={collapsed}
        toggled={toggled}
        breakPoint="md"
        onBackdropClick={() => setToggled(false)}
        className="custom-pro-sidebar"
        backgroundColor="var(--sidebar-bg)"
      >
        {/* Header */}
        <div
          className={`sidebar-header ${
            collapsed ? "header-collapsed" : "header-expanded"
          }`}
        >
          <div className="logo-wrapper">
            <Link to="/" className="logo-link">
              <img src={Joopop} alt="Logo" className="logo-img" />
            </Link>
          </div>

          {/* Toggle button */}
          <button
            className="collapse-toggle-btn"
            onClick={() => {
              if (window.innerWidth <= 768) {
                setToggled(!toggled);
              } else {
                setCollapsed(!collapsed);
              }
            }}
          >
            <MenuIcon fontSize="medium" />
          </button>
        </div>

        {/* Menu */}
        <Menu
          menuItemStyles={{
            button: ({ active }) => ({
              backgroundColor: active ? "#FFF7ED" : "transparent",
              color: active ? "#F97316" : "var(--text-secondary)",
              margin: "6px 10px",
              borderRadius: "8px",
              fontWeight: active ? 600 : 400,
            }),
            icon: ({ active }) => ({
              color: active ? "#F97316" : "inherit",
              minWidth: "24px",
            }),
          }}
        >
          {menuItems.map((item) => {
            const isActive = item.matchPaths
              ? item.matchPaths.some((path) =>
                  location.pathname.startsWith(path)
                )
              : location.pathname.startsWith(item.path);

            return (
              <MenuItem
                key={item.path}
                icon={item.icon}
                component={<Link to={item.path} />}
                active={isActive}
                onClick={(e) => {
                  if (sessionLocked) {
                    e.preventDefault();
                    alert("You cannot leave during a live session");
                    return;
                  }
                  setToggled(false);
                }}
              >
                {!collapsed && item.label}
              </MenuItem>
            );
          })}
        </Menu>
      </Sidebar>
    </>
  );
};

export default SidebarComp;