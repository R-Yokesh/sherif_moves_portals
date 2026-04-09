import React from "react";
import "../../assets/css/SherifMovesExperience.css";

import ExperienceImg from "../../assets/images/SMECardImg1.png"; 
import ArrowIcon from "../../assets/images/TopRightIcon.svg";

const SherifMovesExperience = () => {
  return (
    <section className="sme-wrapper">
      <div className="sme-container">
        {/* Top Content */}
        <div className="sme-header">
          <h3 className="sme-tagline">
            We don’t create dancers. We create artists.
          </h3>

          <p className="sme-description">
            Welcome to Sherif Moves, your online dance studio in your pocket —
            and now, an offline training hub too. Here, Movement becomes
            expression, and practice becomes art. Whether you train online or
            walk into our studio, Sherif Moves helps you grow into a complete
            artist with identity.
          </p>
        </div>

        {/* Card Section */}
        <div className="sme-card">
          {/* Left Orange Panel */}
          <div className="sme-card-left">
            <span className="sme-vertical-text">Passion for Dance</span>
            <p className="sme-card-text">
              We inspire students to explore their creativity through movement.
              Our courses are designed to spark joy, build confidence, and
              nurture a lifelong love for dance.
            </p>
          </div>

          {/* Right Image */}
          <div className="sme-card-right">
            <img src={ExperienceImg} alt="Dance Experience" />
          </div>
        </div>

        {/* Button */}
        {/* <div className="sme-btn-wrapper">
          <button className="sme-btn">
            Know More
            <img
              src={ArrowIcon}
              alt="arrow"
              className="sme-btn-icon-img"
            />
          </button>
        </div> */}
      </div>
    </section>
  );
};

export default SherifMovesExperience;
