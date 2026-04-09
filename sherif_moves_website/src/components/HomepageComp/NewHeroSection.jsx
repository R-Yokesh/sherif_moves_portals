import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/css/NewHeroSection.css";

import SliderImage1 from "../../assets/images/SliderImg1.png";
import SliderImage2 from "../../assets/images/SliderImg2.png";
import SliderImage3 from "../../assets/images/SliderImg3.png";
import SliderImage4 from "../../assets/images/SliderImg4.png";

import ArrowIcon from "../../assets/images/TopRightIcon.svg";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const NewHeroSection = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);

  const slides = [
    {
      image: SliderImage1,
      title: "Unleash the Dance in You",
      description:
        "Explore diverse dance styles with expert-led, interactive online classes.",
      buttonText: "Join Batch",
      route: "/batch-register",
      titleColor: "#ffffff",
      descColor: "#ffffff",
      btnMode: "light",
    },
    {
      image: SliderImage2,
      title: "Master Skills with Top Instructors",
      description:
        "Train with certified tutors, follow structured modules, and grow up in your own pace.",
      buttonText: "Start Learning",
      route: "/courses",
      titleColor: "#ffffff",
      descColor: "#ffffff",
      btnMode: "light",
    },
    {
      image: SliderImage3,
      title: "Flexible Learning. Real Progress.",
      description:
        "Access classes 24/7, earn achievements, badges, and track your dance.",
      buttonText: "Start Now",
      route: "/courses",
      titleColor: "#ffffff",
      descColor: "#ffffff",
      btnMode: "light",
    },
    {
      image: SliderImage4,
      title: "Pick Your Batch & Begin Your Journey",
      description:
        "Browse all ongoing and upcoming events across multiple categories.",
      buttonText: "Join Batch",
      route: "/batch-register",
      titleColor: "#ffffff",
      descColor: "#ffffff",
      btnMode: "light",
    },
  ];

  const extendedSlides = [...slides, slides[0]]; // Clone first slide at end

  useEffect(() => {
    const interval = setInterval(() => nextSlide(), 5000);
    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => prev + 1);
  };

  useEffect(() => {
    if (currentSlide === extendedSlides.length - 1) {
      setTimeout(() => {
        sliderRef.current.style.transition = "none"; // No animation reset
        setCurrentSlide(0);
      }, 800);

      setTimeout(() => {
        sliderRef.current.style.transition = "transform 0.8s ease-in-out";
      }, 900);
    }
  }, [currentSlide]);

  const handleButtonClick = (route) => navigate(route);

  return (
    <div className="hero-wrapper">
      <div
        ref={sliderRef}
        className="hero-slider"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {extendedSlides.map((slide, index) => (
          <div className="hero-slide" key={index}>
            <img src={slide.image} alt="" className="hero-image" />
            <div className="hero-content">
              <h1 className="hero-title" style={{ color: slide.titleColor }}>
                {slide.title}
              </h1>
              <p
                className="hero-description"
                style={{ color: slide.descColor }}
              >
                {slide.description}
              </p>
              <button
                className={`hero-btn ${slide.btnMode === "dark" ? "btn-dark" : "btn-light"}`}
                onClick={() => handleButtonClick(slide.route)}
              >
                {slide.buttonText}
                <img src={ArrowIcon} alt="arrow" className="ose-btn-icon-img" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Arrows always move forward only */}
      <button className="hero-arrow next" onClick={nextSlide}>
        <ChevronRightIcon  sx={{ color: "#F97316", fontSize: 36 }} className="hero-arrow-icon" />
      </button>

      {/* Pagination dots (just visual now) */}
      <div className="hero-indicators">
        {slides.map((_, i) => (
          <div
            key={i}
            className={`hero-dot ${i === currentSlide % slides.length ? "active" : ""}`}
            onClick={() => setCurrentSlide(i)}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default NewHeroSection;
