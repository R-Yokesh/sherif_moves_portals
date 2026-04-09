import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import "../../assets/css/Sidebar.css";
import Joopop from "../../assets/images/SDC_Logo.svg";

// Custom SVG Icons (import all from assets)
import SBDashboardIcon from "../../assets/images/SBDashboardIcon.svg";
import SBBatchesIcon from "../../assets/images/SBBatchesIcon.svg";
import SBSessionsIcon from "../../assets/images/SBSessionsIcon.svg";
import SBStudentIcon from "../../assets/images/SBStudentsIcon.svg";
import SBTutorIcon from "../../assets/images/SBTutorIcon.svg";
import SBBranchIcon from "../../assets/images/BranchAdminIcon.svg";
import SBVideoLibraryIcon from "../../assets/images/SBVideoIcon.svg";
import SBAssessmentIcon from "../../assets/images/SBAssessmentIcon.svg";
import SBPaymentIcon from "../../assets/images/SBPaymentIcon.svg";

// Hamburger / Menu icon (kept from MUI for toggle buttons)
import MenuIcon from "@mui/icons-material/Menu";

const SidebarComp = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [toggled, setToggled] = useState(false);

  const menuItems = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: <img src={SBDashboardIcon} alt="Dashboard" width={24} height={24} />,
    },
    {
      path: "/batches",
      label: "Batches",
      activePaths: ["/batches", "/create-batch", "/edit-batch"],
      icon: <img src={SBBatchesIcon} alt="Batches" width={24} height={24} />,
    },
    {
      path: "/sessions",
      label: "Sessions",
      icon: <img src={SBSessionsIcon} alt="Sessions" width={24} height={24} />,
    },
    {
      path: "/students",
      label: "Students",
      icon: <img src={SBStudentIcon} alt="Students" width={24} height={24} />,
    },
    {
      path: "/tutors",
      label: "Tutors",
      icon: <img src={SBTutorIcon} alt="Tutors" width={24} height={24} />,
    },
    {
      path: "/branch",
      label: "Branch Admin",
      icon: <img src={SBBranchIcon} alt="Branch Admin" width={24} height={24} />,
    },
    {
      path: "/video-library",
      label: "Video Library",
      icon: <img src={SBVideoLibraryIcon} alt="Video Library" width={24} height={24} />,
    },
    {
      path: "/assessments",
      label: "Assessment",
      icon: <img src={SBAssessmentIcon} alt="Assessment" width={24} height={24} />,
    },
    {
      path: "/payments",
      label: "Payments",
      icon: <img src={SBPaymentIcon} alt="Payments" width={24} height={24} />,
    },
  ];

  return (
    <>
      {/* Mobile hamburger button - shown when sidebar is closed */}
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
        {/* Header / Logo */}
        <div
          className={`sidebar-header ${collapsed ? "header-collapsed" : "header-expanded"
            }`}
        >
          <div className="logo-wrapper">
            <Link to="/" className="logo-link">
              <img src={Joopop} alt="Logo" className="logo-img" />
            </Link>
          </div>

          {/* Collapse / Toggle Button */}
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

        {/* Menu Items */}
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
          {menuItems.map((item) => (
            <MenuItem
              key={item.path}
              icon={item.icon}
              component={<Link to={item.path} />}
              active={
                item.activePaths
                  ? item.activePaths.some((p) => location.pathname.startsWith(p))
                  : location.pathname.startsWith(item.path)
              }
              onClick={() => setToggled(false)}
            >
              {!collapsed && item.label}
            </MenuItem>
          ))}
        </Menu>
      </Sidebar>
    </>
  );
};

export default SidebarComp;