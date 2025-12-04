import React, { useState } from "react";
import "./Navbar.css";

const Navbar = () => {
  const [language, setLanguage] = useState("En");

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <span className="logo-icon">✈️</span>
          <span className="logo-text">FlyHigh</span>
        </div>

        <ul className="navbar-menu">
          <li>
            <a href="#packages">Holiday Packages</a>
          </li>
          <li>
            <a href="#schedule">Flight Schedule</a>
          </li>
          <li>
            <a href="#account">Account Setting</a>
          </li>
          <li>
            <a href="#booking">Manage Booking</a>
          </li>
        </ul>

        <div className="navbar-actions">
          <a href="#register" className="nav-link">
            Register
          </a>
          <button className="sign-in-btn">Sign In</button>
          <div className="language-selector">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="language-dropdown"
            >
              <option value="En">En</option>
              <option value="Id">Id</option>
              <option value="Es">Es</option>
            </select>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
