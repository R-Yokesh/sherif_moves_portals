import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import "../../assets/css/Header.css";
import logo from "../../assets/images/SDC_logo.svg";

// MUI
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { Drawer, IconButton, Box } from "@mui/material";

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const navLinks = [
    { to: "/", label: "Home" },
    // { to: "/about", label: "About Us" },
    { to: "/courses", label: "Courses Catalog" },
    // { to: "/tutors", label: "Tutors" },
    // { to: "/careers", label: "Careers" },
    // { to: "/franchise", label: "Franchise" },
    { to: "/contact", label: "Contact Us" },
  ];

  const handleLoginClick = () => {
    window.open("https://www.sherifmoves.com/demo/student/", "_blank");
  };

  const drawer = (
    <Box sx={{ width: 280, pt: 2, pb: 4 }}>
      {/* Close */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", px: 2 }}>
        <IconButton onClick={handleDrawerToggle}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Links */}
      <Box sx={{ px: 2, mt: 1 }}>
        {navLinks.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              isActive ? "mobile-nav-link active" : "mobile-nav-link"
            }
            onClick={handleDrawerToggle}
          >
            {item.label}
          </NavLink>
        ))}
      </Box>

      {/* Login (ONLY in drawer) */}
      <Box sx={{ px: 3, mt: 3 }}>
        <button
          className="hdr-login-btn w-100"
          onClick={handleLoginClick}
        >
          Login
        </button>
      </Box>
    </Box>
  );

  return (
    <header className="hdr-wrapper">
      <div className="hdr-container">
        {/* Logo */}
        <div className="hdr-logo">
          <img src={logo} alt="SDC Logo" />
        </div>

        {/* Desktop Navigation */}
        <nav className="hdr-nav desktop-nav">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? "hdr-nav-link active" : "hdr-nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Section */}
        <div className="hdr-right">
          {/* Desktop Login ONLY */}
          <button
            className="hdr-login-btn desktop-only"
            onClick={handleLoginClick}
          >
            Login
          </button>

          {/* Hamburger (Mobile / Tablet) */}
          <IconButton
            onClick={handleDrawerToggle}
            sx={{
              display: { xs: "inline-flex", md: "none" },
            }}
          >
            <MenuIcon sx={{ fontSize: 32, color: "#0F0F0F" }} />
          </IconButton>
        </div>
      </div>

      {/* Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
      >
        {drawer}
      </Drawer>
    </header>
  );
};

export default Header;