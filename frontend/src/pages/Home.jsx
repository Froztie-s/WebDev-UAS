import React from "react";
import HeroSection from "../components/HeroSection";
import FlightSearchForm from "../components/FlightSearchForm";
import PopularDestinations from "../components/PopularDestinations";
import "./Home.css";

const Home = () => {
  return (
    <div className="home">
      <div className="hero-wrapper">
        <HeroSection />
        <FlightSearchForm />
      </div>

      <div className="content-section">
        <PopularDestinations />
      </div>
    </div>
  );
};

export default Home;
