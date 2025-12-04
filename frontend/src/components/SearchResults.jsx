import React from "react";
import "./SearchResults.css";

// Mock flight data generator
const generateMockFlights = () => [
  {
    id: 1,
    airline: "Emirates",
    airlineCode: "EK",
    route: "JFK → LHR",
    departure: "08:00",
    arrival: "20:30",
    duration: "7h 30m",
    stops: 0,
    price: 542,
  },
  {
    id: 2,
    airline: "British Airways",
    airlineCode: "BA",
    route: "JFK → LHR",
    departure: "10:15",
    arrival: "22:45",
    duration: "7h 30m",
    stops: 0,
    price: 498,
  },
  {
    id: 3,
    airline: "United Airlines",
    airlineCode: "UA",
    route: "JFK → LHR",
    departure: "14:30",
    arrival: "02:15",
    duration: "7h 45m",
    stops: 0,
    price: 515,
  },
  {
    id: 4,
    airline: "Air France",
    airlineCode: "AF",
    route: "JFK → LHR",
    departure: "16:00",
    arrival: "04:20",
    duration: "8h 20m",
    stops: 1,
    price: 445,
  },
  {
    id: 5,
    airline: "Lufthansa",
    airlineCode: "LH",
    route: "JFK → LHR",
    departure: "18:45",
    arrival: "07:30",
    duration: "8h 45m",
    stops: 1,
    price: 420,
  },
  {
    id: 6,
    airline: "Norwegian Air",
    airlineCode: "DY",
    route: "JFK → LHR",
    departure: "20:00",
    arrival: "09:00",
    duration: "9h 0m",
    stops: 1,
    price: 380,
  },
];

const SearchResults = ({ results, loading, searchParams, onSelectFlight }) => {
  if (loading) {
    return (
      <div className="search-results-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Searching for flights...</p>
        </div>
      </div>
    );
  }

  // Use mock data if no results
  const flightsToDisplay =
    results && results.length > 0 ? results : generateMockFlights();

  return (
    <div className="search-results-container">
      {searchParams && (
        <div className="results-header">
          <h2>Flight Results</h2>
          <p className="results-subtitle">
            {searchParams.origin} → {searchParams.destination} on{" "}
            {searchParams.departureDate}
            {searchParams.returnDate && ` (Return: ${searchParams.returnDate})`}
          </p>
        </div>
      )}

      {flightsToDisplay.length === 0 ? (
        <div className="empty-state">
          <p>No flights found. Try different search parameters.</p>
        </div>
      ) : (
        <div className="results-grid">
          {flightsToDisplay.map((flight, index) => (
            <div
              key={flight.id}
              className="flight-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flight-header">
                <div className="airline-info">
                  <div className="airline-badge">{flight.airlineCode}</div>
                  <div>
                    <h3 className="airline-name">{flight.airline}</h3>
                    <p className="flight-route">{flight.route}</p>
                  </div>
                </div>
                <div className="flight-price">
                  <span className="price-label">From</span>
                  <span className="price-amount">${flight.price}</span>
                </div>
              </div>

              <div className="flight-details">
                <div className="time-section">
                  <div className="time-item">
                    <span className="time">{flight.departure}</span>
                    <span className="label">Departure</span>
                  </div>
                  <div className="duration-section">
                    <span className="duration">{flight.duration}</span>
                    <div className="flight-line">
                      {flight.stops === 0 ? (
                        <span className="direct">Direct</span>
                      ) : (
                        <span className="stops">
                          {flight.stops} Stop{flight.stops > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="time-item">
                    <span className="time">{flight.arrival}</span>
                    <span className="label">Arrival</span>
                  </div>
                </div>
              </div>

              <button
                className="select-button"
                onClick={() => onSelectFlight(flight)}
              >
                Select
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
