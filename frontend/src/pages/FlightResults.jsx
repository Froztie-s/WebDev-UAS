import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { searchFlights, searchReturnFlights } from "../services/amadeusApi";
import "./FlightResults.css";

// Helper function to format IDR currency
const formatIDR = (amount) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const FlightResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { searchData, selectedDepartureFlight } = location.state || {};
  const isSelectingReturn = !!selectedDepartureFlight;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [flights, setFlights] = useState([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter states
  const [stopFilters, setStopFilters] = useState({
    direct: true,
    oneStop: true,
    twoPlus: true,
  });
  const [airlineFilters, setAirlineFilters] = useState({});
  const [sortBy, setSortBy] = useState("price");
  const [maxPrice, setMaxPrice] = useState(50000000);

  // Get unique airlines from flights
  const uniqueAirlines = [
    ...new Map(
      flights.map((f) => [
        f.airlineCode,
        { code: f.airlineCode, name: f.airline, logo: f.airlineLogo },
      ])
    ).values(),
  ];

  // Initialize airline filters when flights load
  useEffect(() => {
    if (flights.length > 0) {
      const initialAirlineFilters = {};
      flights.forEach((flight) => {
        initialAirlineFilters[flight.airlineCode] = true;
      });
      setAirlineFilters(initialAirlineFilters);

      // Set max price based on highest flight price
      const highestPrice = Math.max(...flights.map((f) => f.price));
      setMaxPrice(Math.ceil(highestPrice / 1000000) * 1000000 + 5000000);
    }
  }, [flights]);

  // Filter and sort flights
  const filteredFlights = flights
    .filter((flight) => {
      // Stop filter
      if (flight.stops === 0 && !stopFilters.direct) return false;
      if (flight.stops === 1 && !stopFilters.oneStop) return false;
      if (flight.stops >= 2 && !stopFilters.twoPlus) return false;

      // Airline filter
      if (airlineFilters[flight.airlineCode] === false) return false;

      // Price filter
      if (flight.price > maxPrice) return false;

      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.price - b.price;
        case "duration":
          // Parse duration like "2h 30m" to minutes
          const parseDuration = (dur) => {
            const match = dur.match(/(\d+)h\s*(\d*)m?/);
            return match
              ? parseInt(match[1]) * 60 + (parseInt(match[2]) || 0)
              : 0;
          };
          return parseDuration(a.duration) - parseDuration(b.duration);
        case "departure":
          return a.departureTime.localeCompare(b.departureTime);
        case "arrival":
          return a.arrivalTime.localeCompare(b.arrivalTime);
        default:
          return 0;
      }
    });

  useEffect(() => {
    const fetchFlights = async () => {
      if (!searchData) {
        setError("No search data provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        let flightResults;
        if (isSelectingReturn) {
          // Fetch return flights
          flightResults = await searchReturnFlights(searchData);
        } else {
          // Fetch departure flights
          flightResults = await searchFlights(searchData);
        }

        setFlights(flightResults);
      } catch (err) {
        console.error("Error fetching flights:", err);
        setError(err.message || "Failed to fetch flights. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchFlights();
  }, [searchData, isSelectingReturn]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleSelectFlight = (flight) => {
    // If round-trip and this is the departure flight selection
    if (searchData?.tripType === "round_trip" && !isSelectingReturn) {
      // Navigate to select return flight
      navigate("/results", {
        state: {
          searchData,
          selectedDepartureFlight: flight,
        },
      });
    } else {
      // Either one-way or return flight selected, go to details
      navigate("/flight-details", {
        state: {
          departureFlight: isSelectingReturn ? selectedDepartureFlight : flight,
          returnFlight: isSelectingReturn ? flight : null,
          searchData,
        },
      });
    }
  };

  const handleBack = () => {
    if (isSelectingReturn) {
      // Go back to departure flight selection
      navigate("/results", { state: { searchData } });
    } else {
      navigate("/");
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-card">
          <div className="loading-spinner"></div>
          <h2>
            {isSelectingReturn
              ? "Finding return flights..."
              : "Searching for the best flights..."}
          </h2>
          <p>
            Finding deals from{" "}
            {isSelectingReturn ? searchData?.destination : searchData?.origin}{" "}
            to{" "}
            {isSelectingReturn ? searchData?.origin : searchData?.destination}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flight-results-page">
        <div className="results-container">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h2>Unable to Find Flights</h2>
            <p>{error}</p>
            <button className="retry-button" onClick={() => navigate("/")}>
              Back to Search
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (flights.length === 0) {
    return (
      <div className="flight-results-page">
        <div className="results-container">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h2>No Flights Found</h2>
            <p>
              We couldn't find any flights for your search. Try different dates
              or destinations.
            </p>
            <button className="retry-button" onClick={() => navigate("/")}>
              Modify Search
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flight-results-page">
      {/* Selected Departure Flight Banner for Round Trip */}
      {isSelectingReturn && selectedDepartureFlight && (
        <div className="selected-flight-banner">
          <div className="banner-content">
            <span className="banner-label">✓ Departure Flight Selected</span>
            <div className="banner-flight-info">
              <span>{selectedDepartureFlight.airline}</span>
              <span>
                {selectedDepartureFlight.departureTime} -{" "}
                {selectedDepartureFlight.arrivalTime}
              </span>
              <span>{formatIDR(selectedDepartureFlight.price)}</span>
            </div>
            <span className="banner-instruction">
              Now select your return flight
            </span>
          </div>
        </div>
      )}

      <header className="results-header">
        <div className="header-content">
          <button className="back-button" onClick={handleBack}>
            ←{" "}
            {isSelectingReturn ? "Back to Departure Flights" : "Back to Search"}
          </button>
          <div className="search-summary">
            <h1>
              {isSelectingReturn
                ? `${searchData?.destination} → ${searchData?.origin}`
                : `${searchData?.origin} → ${searchData?.destination}`}
            </h1>
            <p>
              {isSelectingReturn
                ? formatDate(searchData?.returnDate)
                : formatDate(searchData?.departureDate)}
              {searchData?.tripType === "round_trip" &&
                !isSelectingReturn &&
                ` - ${formatDate(searchData?.returnDate)}`}
              {" • "}
              {searchData?.passengers || "1 Adult"} •{" "}
              {searchData?.cabinClass || "Economy"}
            </p>
          </div>
        </div>
      </header>

      {/* Mobile Filter Button */}
      <button
        className="mobile-filter-btn"
        onClick={() => setShowMobileFilters(true)}
      >
        <span>🔍</span> Filters
      </button>

      {/* Mobile Filter Overlay */}
      {showMobileFilters && (
        <div
          className="mobile-filter-overlay"
          onClick={() => setShowMobileFilters(false)}
        >
          <div
            className="mobile-filter-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-filter-header">
              <h3>Filters</h3>
              <button
                className="close-filter-btn"
                onClick={() => setShowMobileFilters(false)}
              >
                ✕
              </button>
            </div>

            <div className="mobile-filter-content">
              <div className="filter-group">
                <h4>Stops</h4>
                <label>
                  <input
                    type="checkbox"
                    checked={stopFilters.direct}
                    onChange={(e) =>
                      setStopFilters((prev) => ({
                        ...prev,
                        direct: e.target.checked,
                      }))
                    }
                  />{" "}
                  Direct
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={stopFilters.oneStop}
                    onChange={(e) =>
                      setStopFilters((prev) => ({
                        ...prev,
                        oneStop: e.target.checked,
                      }))
                    }
                  />{" "}
                  1 Stop
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={stopFilters.twoPlus}
                    onChange={(e) =>
                      setStopFilters((prev) => ({
                        ...prev,
                        twoPlus: e.target.checked,
                      }))
                    }
                  />{" "}
                  2+ Stops
                </label>
              </div>

              <div className="filter-group">
                <h4>Airlines</h4>
                {uniqueAirlines.map((airline) => (
                  <label key={airline.code} className="airline-filter-item">
                    <input
                      type="checkbox"
                      checked={airlineFilters[airline.code] !== false}
                      onChange={(e) =>
                        setAirlineFilters((prev) => ({
                          ...prev,
                          [airline.code]: e.target.checked,
                        }))
                      }
                    />
                    <img
                      src={airline.logo}
                      alt={airline.name}
                      className="filter-airline-logo"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${airline.code}&background=0066cc&color=fff&size=24`;
                      }}
                    />
                    <span>{airline.name}</span>
                  </label>
                ))}
              </div>

              <div className="filter-group">
                <h4>Max Price</h4>
                <input
                  type="range"
                  min="1000000"
                  max={Math.max(...flights.map((f) => f.price), 50000000)}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                  className="price-slider"
                />
                <div className="price-labels">
                  <span>Rp 1jt</span>
                  <span>{formatIDR(maxPrice)}</span>
                </div>
              </div>
            </div>

            <button
              className="apply-filters-btn"
              onClick={() => setShowMobileFilters(false)}
            >
              Apply Filters ({filteredFlights.length} flights)
            </button>
          </div>
        </div>
      )}

      <div className="results-container">
        <aside className="filters-sidebar">
          <h3>Filters</h3>

          <div className="filter-group">
            <h4>Stops</h4>
            <label>
              <input
                type="checkbox"
                checked={stopFilters.direct}
                onChange={(e) =>
                  setStopFilters((prev) => ({
                    ...prev,
                    direct: e.target.checked,
                  }))
                }
              />{" "}
              Direct
            </label>
            <label>
              <input
                type="checkbox"
                checked={stopFilters.oneStop}
                onChange={(e) =>
                  setStopFilters((prev) => ({
                    ...prev,
                    oneStop: e.target.checked,
                  }))
                }
              />{" "}
              1 Stop
            </label>
            <label>
              <input
                type="checkbox"
                checked={stopFilters.twoPlus}
                onChange={(e) =>
                  setStopFilters((prev) => ({
                    ...prev,
                    twoPlus: e.target.checked,
                  }))
                }
              />{" "}
              2+ Stops
            </label>
          </div>

          <div className="filter-group">
            <h4>Airlines</h4>
            {uniqueAirlines.map((airline) => (
              <label key={airline.code} className="airline-filter-item">
                <input
                  type="checkbox"
                  checked={airlineFilters[airline.code] !== false}
                  onChange={(e) =>
                    setAirlineFilters((prev) => ({
                      ...prev,
                      [airline.code]: e.target.checked,
                    }))
                  }
                />
                <img
                  src={airline.logo}
                  alt={airline.name}
                  className="filter-airline-logo"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://ui-avatars.com/api/?name=${airline.code}&background=0066cc&color=fff&size=24`;
                  }}
                />
                <span>{airline.name}</span>
              </label>
            ))}
            {uniqueAirlines.length === 0 && (
              <p className="no-airlines">No airlines available</p>
            )}
          </div>

          <div className="filter-group">
            <h4>Max Price</h4>
            <input
              type="range"
              min="1000000"
              max={Math.max(...flights.map((f) => f.price), 50000000)}
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="price-slider"
            />
            <div className="price-labels">
              <span>Rp 1jt</span>
              <span>{formatIDR(maxPrice)}</span>
            </div>
          </div>
        </aside>

        <main className="flights-list">
          <div className="results-info">
            <span>
              {filteredFlights.length} of {flights.length} flights
            </span>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="price">Sort by: Lowest Price</option>
              <option value="duration">Sort by: Shortest Duration</option>
              <option value="departure">Sort by: Departure Time</option>
              <option value="arrival">Sort by: Arrival Time</option>
            </select>
          </div>

          {filteredFlights.length === 0 ? (
            <div className="no-results-message">
              <p>No flights match your filters. Try adjusting your filters.</p>
            </div>
          ) : (
            filteredFlights.map((flight) => (
              <div key={flight.id} className="flight-card">
                <div className="flight-main">
                  <div className="airline-info">
                    <img
                      src={flight.airlineLogo}
                      alt={flight.airline}
                      className="airline-logo-img"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${flight.airlineCode}&background=0066cc&color=fff&size=60`;
                      }}
                    />
                    <div className="airline-details">
                      <span className="airline-name">{flight.airline}</span>
                      <span className="flight-number">
                        {flight.flightNumber}
                      </span>
                    </div>
                  </div>

                  <div className="flight-times">
                    <div className="time-block departure">
                      <span className="time">{flight.departureTime}</span>
                      <span className="city">
                        {flight.origin.split("(")[0].trim()}
                      </span>
                    </div>

                    <div className="flight-duration">
                      <span className="duration">{flight.duration}</span>
                      <div className="duration-line">
                        <div className="line"></div>
                        {flight.stops > 0 && <div className="stop-dot"></div>}
                        <span className="plane-icon">✈</span>
                      </div>
                      <span className="stops">
                        {flight.stops === 0
                          ? "Direct"
                          : `${flight.stops} Stop${
                              flight.stops > 1 ? "s" : ""
                            }`}
                      </span>
                    </div>

                    <div className="time-block arrival">
                      <span className="time">{flight.arrivalTime}</span>
                      <span className="city">
                        {flight.destination.split("(")[0].trim()}
                      </span>
                    </div>
                  </div>

                  <div className="flight-price">
                    <span className="price">{formatIDR(flight.price)}</span>
                    <span className="price-per">/person</span>
                    <span className="seats-left">
                      {flight.seatsAvailable} seats left
                    </span>
                  </div>

                  <button
                    className="select-button"
                    onClick={() => handleSelectFlight(flight)}
                  >
                    Select
                  </button>
                </div>

                <div className="flight-footer">
                  <div className="amenities">
                    {flight.amenities.map((amenity, idx) => (
                      <span key={idx} className="amenity-tag">
                        {amenity}
                      </span>
                    ))}
                  </div>
                  <span className="aircraft">{flight.aircraft}</span>
                </div>
              </div>
            ))
          )}
        </main>
      </div>
    </div>
  );
};

export default FlightResults;
