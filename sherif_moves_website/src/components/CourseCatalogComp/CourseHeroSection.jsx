import React from "react";
import "../../assets/css/CourseHeroSection.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";


import CourseHeroImg from "../../assets/images/CourseHeroSectionImg.png"; 
import { useNavigate } from "react-router-dom";

const CourseHeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="chs-wrapper">
      <div className="chs-container">
        {/* Left Content */}
        <div className="chs-left">
          <span className="chs-badge">Courses Catalog</span>

          <h2 className="chs-title">Choose Your Batch</h2>

          <p className="chs-subtitle">
            Choose from structured programs designed to match your skill level,
            schedule, and dance ambitions. Explore flexible online classes,
            immersive offline studio training, or advanced master classes—all in
            one place.
          </p>

              
          <button className="chs-btn" onClick={() => navigate("/batch-register")} >
            Enroll Now
            <img src={ArrowIcon} alt="arrow" className="chs-btn-icon-img" />
          </button>
        </div>

        {/* Right Image */}
        <div className="chs-right">
          <img
            src={CourseHeroImg}
            alt="Choose your batch"
            className="chs-image"
          />
        </div>
      </div>
    </section>
  );
};

export default CourseHeroSection;
