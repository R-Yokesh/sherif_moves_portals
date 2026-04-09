import React from "react";
import "../../assets/css/ReachOut.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import { useNavigate } from "react-router-dom";

const ReachOut = () => {
  const navigate = useNavigate();

  return (
    <section className="rto-wrapper">
      <div className="rto-container">
        {/* Left content */}
        <div className="rto-content">
          <h2 className="rto-title">Have Questions? Reach Out!</h2>
          <p className="rto-subtitle">
            Have questions, feedback, or need more details? Write to us—we’re here to help.
          </p>
        </div>

        {/* Button */}
        <button className="rto-btn" onClick={()=>{navigate("/contact")}}>
          Contact Us
          <img
            src={ArrowIcon}
            alt="arrow"
            className="rto-btn-icon-img"
          />
        </button>
      </div>
    </section>
  );
};

export default ReachOut;
