import React from "react";
import Navbar from "./Navbar";
import "./HeroSection.css";

const HeroSection = () => {
  return (
    <div className="hero-section">
      <div className="hero-background">
        <img
          src="https://images.unsplash.com/photo-1514214246283-d427a95c5d2f?w=1600&h=900&fit=crop"
          alt="City skyline at sunset"
          className="hero-image"
        />
        <div className="hero-overlay" />
      </div>
      <Navbar />
      <div className="hero-content">
        <h1 className="hero-title">
          Hey Buddy! where are you
          <br />
          <span className="hero-title-accent">Flying</span> to?
        </h1>
        <a href="#search-form" className="hero-cta">
          Explore Now <span className="cta-arrow">→</span>
        </a>
      </div>
    </div>
  );
};

export default HeroSection;
