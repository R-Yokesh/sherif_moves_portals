import React from "react";
import "../../assets/css/Community.css";

// Import your community image
import CommunityImg from "../../assets/images/CommunityImg.png"; 

const Community = () => {
  return (
    <section className="comm-wrapper">
      <div className="comm-container">
        {/* Heading */}
        <div className="comm-header">
          <h3 className="comm-small-title">Community</h3>

          <p className="comm-text">
            Thousands of dancers across India, UK, Europe, UAE, and Sri Lanka
            train with Sherif Moves. Join our movement, participate in
            challenges, earn recognition, and perform on global stages.
          </p>

          <p className="comm-text comm-text-bold">
            You don’t join a class. You join a family.
          </p>
        </div>

        {/* Image */}
        <div className="comm-image-wrap">
          <img
            src={CommunityImg}
            alt="Sherif Moves Community"
            className="comm-image"
          />
        </div>
      </div>
    </section>
  );
};

export default Community;
