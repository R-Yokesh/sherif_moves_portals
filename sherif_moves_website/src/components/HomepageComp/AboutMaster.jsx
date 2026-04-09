import React from "react";
import "../../assets/css/AboutMaster.css";
import aboutImg from "../../assets/images/AboutMasterImg.png";     

const AboutMaster = () => {
  return (
    <section className="abm-section">
      <h2 className="abm-title">About Sherif Master</h2>

      <div className="abm-content">
        <div className="abm-image-wrapper">
          <img
            src={aboutImg}
            alt="Sherif Master"
            className="abm-image"
          />
        </div>

        <div className="abm-text">
          <p>
            Sherif Master is a renowned choreographer from Tamil Nadu,
            best known for his dynamic and high-energy dance styles in
            Tamil cinema. Rising from a strong dance background, he has
            made a mark with his innovative choreography, blending
            classical Indian movements with contemporary and commercial
            styles. Sherif is widely appreciated for his versatility, precision,
            and ability to elevate songs with powerful visual
            storytelling, making him a respected name in the South
            Indian film industry.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutMaster;
