import React from "react";
import "../../assets/css/LearnWithSM.css";

// Import your icons
import WhyLearnIcon1 from "../../assets/images/WhyLearnIcon1.svg";
import WhyLearnIcon2 from "../../assets/images/WhyLearnIcon2.svg";
import WhyLearnIcon3 from "../../assets/images/WhyLearnIcon3.svg";
import WhyLearnIcon4 from "../../assets/images/WhyLearnIcon4.svg";
import WhyLearnIcon5 from "../../assets/images/WhyLearnIcon5.svg";
import WhyLearnIcon6 from "../../assets/images/WhyLearnIcon6.svg";

const cards = [
  {
    title: "Structured Level-Based Training",
    desc: "Structured training designed across clear skill levels, helping you build strong fundamentals while progressing smoothly toward advanced mastery.",
    icon: WhyLearnIcon1,
  },
  {
    title: "Master & Choreographer Certifications",
    desc: "Get certified by experienced masters and choreographers, showcasing your skills, credibility, and creative leadership.",
    icon: WhyLearnIcon2,
  },
  {
    title: "Live + Recorded Sessions",
    desc: "Learn through a balanced mix of live interactive classes and recorded sessions, giving you flexibility without missing depth.",
    icon: WhyLearnIcon3,
  },
  {
    title: "Global Community Challenges",
    desc: "Participate in global challenges that connect you with a diverse community while pushing your skills beyond limits.",
    icon: WhyLearnIcon4,
  },
  {
    title: "Carrier Opportunities",
    desc: "For dance teachers, masters, and studio owners looking to grow their classes, expand their reach, and inspire the next generation of dancers.",
    icon: WhyLearnIcon5,
  },
  {
    title: "SDC students",
    desc: "SDC students are featured in music videos, film projects, ad films, events, audio launches, and live concerts, gaining real industry exposure and stage experience.",
    icon: WhyLearnIcon6,
  },
];

const LearnWithSM = () => {
  return (
    <section className="lwsm-section">
      <div className="lwsm-container">
        <h2 className="lwsm-title">Why Learn with Sherif Moves?</h2>
        <p className="lwsm-subtitle">
          Sherif Moves makes dancing feel easy. With step-by-step lessons and an
          encouraging approach, Sherif helps you move better and feel great
          doing it.
        </p>

        <div className="lwsm-grid">
          {cards.map((item, index) => (
            <div className="lwsm-card" key={index}>
              <div className="lwsm-card-content">
                <h3 className="lwsm-card-title">{item.title}</h3>
                <p className="lwsm-card-desc">{item.desc}</p>
              </div>

              {/* Ellipse + Icon */}
              <div className="lwsm-ellipse-outer">
                <div className="lwsm-ellipse-inner">
                  <img
                    src={item.icon}
                    alt={item.title}
                    className="lwsm-card-icon"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LearnWithSM;
