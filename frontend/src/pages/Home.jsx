import React, { useState } from 'react';
import HeroSection from '../components/HeroSection';
import FlightSearchForm from '../components/FlightSearchForm';
import SearchResults from '../components/SearchResults';
import PopularDestinations from '../components/PopularDestinations';
import './Home.css';

const Home = () => {
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const handleSearch = (results, params) => {
    setSearchParams(params);
    setSearchResults(results);
    setShowResults(true);
    
    // Scroll to results
    setTimeout(() => {
      const resultsElement = document.getElementById('results-section');
      if (resultsElement) {
        resultsElement.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleSelectFlight = (flight) => {
    // Redirect to booking page with flight data
    console.log('Selected flight:', flight);
    // In a real app, you'd navigate to /booking with the flight data
    // For now, we'll show an alert
    alert(`Selected flight: ${flight.airline} - $${flight.price}`);
  };

  return (
    <div className="home">
      <div className="hero-wrapper">
        <HeroSection />
        <FlightSearchForm onSearch={handleSearch} />
      </div>
      
      {showResults && (
        <div id="results-section" className="results-section">
          <SearchResults 
            results={searchResults}
            loading={loading}
            searchParams={searchParams}
            onSelectFlight={handleSelectFlight}
          />
        </div>
      )}
      
      <PopularDestinations />
    </div>
  );
};

export default Home;
