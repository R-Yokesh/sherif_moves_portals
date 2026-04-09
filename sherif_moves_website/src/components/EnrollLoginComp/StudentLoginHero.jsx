import React from "react";
import "../../assets/css/RegisterNowHero.css";

const StudentLoginHero = () => {
  return (
    <section className="rnh-hero">

      {/* LEFT SIDE DECORATION */}
      <span className="rnh-circle rnh-left-circle-1"></span>
      <span className="rnh-circle rnh-left-circle-2"></span>

      <span className="rnh-dot rnh-left-dot-1"></span>
      <span className="rnh-dot rnh-left-dot-2"></span>

      {/* RIGHT SIDE DECORATION */}
      <span className="rnh-circle rnh-right-circle-1"></span>
      <span className="rnh-circle rnh-right-circle-2"></span>

      <span className="rnh-dot rnh-right-dot-1"></span>
      <span className="rnh-dot rnh-right-dot-2"></span>

      {/* INNER CIRCLE CONTENT */}
      <div className="rnh-inner">
        <h1 className="rnh-title">Existing Student <span style={{color: "#F97316"}}>Login</span></h1>
        <p className="rnh-subtitle">
          Log in to continue your learning journey.
        </p>
      </div>

    </section>
  );
};

export default StudentLoginHero;