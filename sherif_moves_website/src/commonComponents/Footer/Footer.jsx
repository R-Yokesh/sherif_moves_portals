import React from "react";
import "../../assets/css/Footer.css";
import { Link } from "react-router-dom";

// MUI Icons
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import InstagramIcon from "@mui/icons-material/Instagram";

// logo
import logo from "../../assets/images/SDC_logo.svg";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  // ✅ Reusable Scroll To Top Function
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="ftr-wrapper">
      <div className="ftr-container">
        {/* LEFT – 40% */}
        <div className="ftr-left">
          <img src={logo} alt="Logo" className="ftr-logo" />

          <p className="ftr-tagline">
            We don’t create dancers.
            <br />
            We create artists
          </p>

          <p className="ftr-location">
            <strong>Location:</strong> Chennai
          </p>
        </div>

        {/* RIGHT – 60% */}
        <div className="ftr-right">
          {/* Column 1 */}
          <div className="ftr-column">
            <h4 className="ftr-title">Quick Links</h4>
            <ul className="ftr-list">
              <li>
                <Link to="/" onClick={handleScrollTop}>
                  Home
                </Link>
              </li>

              <li>
                <Link to="/upcoming" onClick={handleScrollTop}>
                  About Us
                </Link>
              </li>

              <li>
                <Link to="/courses" onClick={handleScrollTop}>
                  Courses Catalog
                </Link>
              </li>

              <li>
                <Link to="/upcoming" onClick={handleScrollTop}>
                  Tutor
                </Link>
              </li>

              <li>
                <Link to="/upcoming" onClick={handleScrollTop}>
                  Franchise
                </Link>
              </li>

              <li>
                <Link to="/contact" onClick={handleScrollTop}>
                  Write to Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2 */}
          <div className="ftr-column">
            <h4 className="ftr-title">Contact</h4>
            <p className="ftr-text">support@sherifmoves.com</p>

            <p className="ftr-contact">
              <WhatsAppIcon className="ftr-icon" />
              +91 93427 10200
            </p>

            <h4 className="ftr-follow">Follow Us on</h4>
            <p className="ftr-contact">
              <InstagramIcon className="ftr-icon" />
              @sherifmoves
            </p>
          </div>

          {/* Column 3 */}
          <div className="ftr-column">
            <h4 className="ftr-title">Legal</h4>
            <ul className="ftr-list">
              <li>
                <Link to="/upcoming" onClick={handleScrollTop}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/upcoming" onClick={handleScrollTop}>
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="ftr-bottom">
        © {currentYear} Sherif Moves. All Rights Reserved
      </div>
    </footer>
  );
};

export default Footer;