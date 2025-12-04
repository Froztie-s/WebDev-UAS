import React from 'react';
import './HeroSection.css';

const HeroSection = () => {
  const navLinks = [
    'Holiday Packages',
    'Flight Schedule',
    'Account Settings',
    'Manage Booking'
  ];

  return (
    <div className="hero-section">
      <div className="hero-background">
        <img
          src="https://images.unsplash.com/photo-1505761671935-60b3a7427bad?w=1600&h=900&fit=crop"
          alt="City skyline"
          className="hero-image"
        />
        <div className="hero-overlay" />
      </div>

      <div className="hero-inner">
        <header className="hero-nav">
          <div className="brand">FlyInn</div>

          <nav className="nav-links">
            {navLinks.map((link) => (
              <a key={link} href="#" className="nav-link">
                {link}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <a className="nav-link subtle" href="#">
              Registration
            </a>
            <button className="nav-button primary">Sign In</button>
            <button className="nav-button ghost">EN ▾</button>
          </div>
        </header>

        <div className="hero-body">
          <p className="hero-eyebrow">Explore Now →</p>
          <h1 className="hero-title">
            Hey guy! Where are you <span>Flying to?</span>
          </h1>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
