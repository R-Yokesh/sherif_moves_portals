import React from "react";
import "../../assets/css/BatchHeroSection.css";
import sideImg from "../../assets/images/BatchHeroSideImg.png";

const BatchHeroSection = () => {
  return (
    <section className="bhs-wrapper">
      {/* Left background half circle */}
      <div className="bhs-left-circle"></div>

      <div className="bhs-container">
        {/* Left Content */}
        <div className="bhs-left">
          <h2 className="bhs-title">Choose Your Batch</h2>
          <p className="bhs-subtitle">
            Pick the perfect time and level that fits your rhythm. Select your
            batch and start your journey today.
          </p>
        </div>

        {/* Right Side Image */}
        <div className="bhs-right">
          <img src={sideImg} alt="Batch Hero" className="bhs-side-image" />
        </div>
      </div>
    </section>
  );
};

export default BatchHeroSection;
