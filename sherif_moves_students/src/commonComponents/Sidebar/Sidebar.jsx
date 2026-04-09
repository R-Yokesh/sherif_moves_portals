import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import "../../assets/css/Sidebar.css";
import Joopop from "../../assets/images/SDC_Logo.svg";

// Custom SVG Icons (import all from assets)
import SBDashboardIcon from "../../assets/images/SBDashboardIcon.svg";
import SBScheduleIcon from "../../assets/images/SBScheduleIcon.svg";
import SBAssessmentIcon from "../../assets/images/SBAssessmentIcon.svg";
import SBPaymentIcon from "../../assets/images/SBPaymentIcon.svg";

// Hamburger / Menu icon (kept from MUI for toggle buttons)
import MenuIcon from "@mui/icons-material/Menu";
import { useSessionLock } from "../../context/SessionLockContext";

const SidebarComp = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [toggled, setToggled] = useState(false);

  const { sessionLocked } = useSessionLock();

  const menuItems = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: <img src={SBDashboardIcon} alt="Dashboard" width={24} height={24} />,
    },
    {
      path: "/schedule",
      label: "Schedule",
      icon: <img src={SBScheduleIcon} alt="Schedule" width={24} height={24} />,
    },
    {
      path: "/payments",
      label: "Payments",
      icon: <img src={SBPaymentIcon} alt="Payments" width={24} height={24} />,
    },
    {
      path: "/assessment",
      label: "Assessment",
      matchPaths: ["/assessment", "/view-assessment"],
      icon: <img src={SBAssessmentIcon} alt="Assessment" width={24} height={24} />,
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
                item.matchPaths
                  ? item.matchPaths.some((path) => location.pathname.startsWith(path))
                  : location.pathname.startsWith(item.path)
              } onClick={(e) => {
                if (sessionLocked) {
                  e.preventDefault();
                  alert("You cannot leave during a live class");
                  return;
                }
                setToggled(false);
              }}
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
