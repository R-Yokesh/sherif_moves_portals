import React from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/OnlineOfflineCourses.css";
import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import OnlineImg from "../../assets/images/OOCImg1.png";
import OfflineImg from "../../assets/images/OOCImg2.png";

const OnlineOfflineCourses = () => {
  const navigate = useNavigate();

  return (
    <section className="ooc-wrapper">
      <div className="ooc-container">
        {/* Header */}
        <div className="ooc-header">
          <h2 className="ooc-main-title">Online + Offline Courses</h2>
          <p className="ooc-main-subtitle">
            Sherif Moves offers complete dance education in both digital and
            physical formats.
          </p>
        </div>

        {/* ONLINE COURSES */}
        <div className="ooc-block ooc-block-online">
          <div className="ooc-left">
            <h3 className="ooc-section-title">ONLINE COURSES</h3>
            <p className="ooc-section-subtitle">
              Flexible dance training you can access from anywhere.
            </p>

            <div className="ooc-grid">
              <div className="ooc-card">
                <h4>Kids, Teens & Adults</h4>
                <p>From beginners to advanced, across all ages.</p>
              </div>
              <div className="ooc-card">
                <h4>Ladies Special</h4>
                <p>A comfortable space designed just for women.</p>
              </div>
              <div className="ooc-card">
                <h4>Beginner to Creator Levels</h4>
                <p>A clear learning path from foundation to creator level.</p>
              </div>
              <div className="ooc-card">
                <h4>Live & Recorded Sessions</h4>
                <p>Learn live with mentors and replay anytime.</p>
              </div>
              <div className="ooc-card">
                <h4>Sherif Signature Choreography</h4>
                <p>Exclusive choreographies crafted by Sherif himself.</p>
              </div>
              <div className="ooc-card">
                <h4>Weekend Online Workshops</h4>
                <p>Upgrade your skills with expert-led weekend classes.</p>
              </div>
            </div>

            <button
              className="ooc-btn"
              onClick={() => navigate("/batch-register")}
            >
              Enroll Now
              <img src={ArrowIcon} alt="arrow" className="ooc-btn-icon" />
            </button>
          </div>

          <div className="ooc-right ooc-right-image">
            <img src={OnlineImg} alt="Online Courses" className="ooc-image" />
          </div>
        </div>

        {/* OFFLINE COURSES */}
        <div className="ooc-block ooc-block-offline">
          <div className="ooc-left ooc-left-image">
            <img src={OfflineImg} alt="Offline Courses" className="ooc-image" />
          </div>

          <div className="ooc-right">
            <h3 className="ooc-section-title">
              OFFLINE COURSES (In-Studio Training)
            </h3>
            <p className="ooc-section-subtitle">
              Flexible dance training you can access from anywhere.
            </p>

            <div className="ooc-grid">
              <div className="ooc-card">
                <h4>Kids Foundation Program</h4>
                <p>Building strong dance basics in a fun and safe way.</p>
              </div>
              <div className="ooc-card">
                <h4>Ladies Dance & Fitness</h4>
                <p>Fun dance workouts designed exclusively for women.</p>
              </div>
              <div className="ooc-card">
                <h4>Teen Advance Batch</h4>
                <p>Push skills further with structured advanced training.</p>
              </div>
              <div className="ooc-card">
                <h4>Annual Stage Training</h4>
                <p>Structured training focused on live stage exposure.</p>
              </div>
              <div className="ooc-card">
                <h4>Freestyle & Choreo Lab</h4>
                <p>
                  Develop originality through freestyle and choreo practice.
                </p>
              </div>
              <div className="ooc-card">
                <h4>Intensive Performance Program</h4>
                <p>
                  High-impact sessions built for real performance excellence.
                </p>
              </div>
            </div>
{/* 
            <button className="ooc-btn" onClick={() => navigate("/offline-batches")}>
              Know More
              <img src={ArrowIcon} alt="arrow" className="ooc-btn-icon" />
            </button> */}

             <button className="ooc-btn" onClick={() => navigate("/batch-register")}>
              Know More
              <img src={ArrowIcon} alt="arrow" className="ooc-btn-icon" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OnlineOfflineCourses;
