import React from "react";
import "../../assets/css/MasterCourse.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";

// Import your images
import MasterImg1 from "../../assets/images/MCImg1.png"; 
import MasterImg2 from "../../assets/images/MCImg2.png"; 

const MasterCourse = () => {
  return (
    <section className="masc-wrapper">
      <div className="masc-container">
        {/* Left Images */}
        <div className="masc-images">
          <div className="masc-img masc-img-1">
            <img src={MasterImg1} alt="Master course 1" />
          </div>
          <div className="masc-img masc-img-2">
            <img src={MasterImg2} alt="Master course 2" />
          </div>
        </div>

        {/* Right Content */}
        <div className="masc-content">
          <h4 className="masc-small-title">MASTER & CHOREOGRAPHER TRAINING</h4>

          <h2 className="masc-title">
            Advanced training designed for professional dancers and choreographers
          </h2>

          <p className="masc-desc">
            A powerful deep-dive into technique, performance quality, musicality,
            creativity, and stage presence.
          </p>

          {/* <button className="masc-btn">
            Explore Master Course
            <img src={ArrowIcon} alt="arrow" className="masc-btn-icon" />
          </button> */}
        </div>
      </div>
    </section>
  );
};

export default MasterCourse;
