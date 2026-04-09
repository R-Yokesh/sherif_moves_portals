import React from "react";
import "../../assets/css/RegisterNowHero.css";

const RegisterNowHero = () => {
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
        <h1 className="rnh-title">Register Now</h1>
        <p className="rnh-subtitle">
          Create your account in minutes and take the
          <br />
          first step toward your learning journey.
        </p>
      </div>

    </section>
  );
};

export default RegisterNowHero;