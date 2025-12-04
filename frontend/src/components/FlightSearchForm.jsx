import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { searchAirports } from "../services/amadeusApi";
import "./FlightSearchForm.css";

const FlightSearchForm = () => {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState("one_way");
  const [passengers, setPassengers] = useState(
    "1 Adult, 0 Child, 0 Infant (on lap)"
  );
  const [cabinClass, setCabinClass] = useState("Economy");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [directFlightsOnly, setDirectFlightsOnly] = useState(false);
  const [loading, setLoading] = useState(false);

  // Autocomplete states - now the input value IS the search value
  const [originSuggestions, setOriginSuggestions] = useState([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] =
    useState(false);

  const departureDateRef = useRef(null);
  const returnDateRef = useRef(null);
  const originInputRef = useRef(null);
  const destinationInputRef = useRef(null);

  // Debounced airport search for origin
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      // Only search if input looks like user is searching (not a formatted result like "Jakarta (CGK)")
      if (origin.length >= 2 && !origin.includes("(")) {
        try {
          const results = await searchAirports(origin);
          console.log("Origin search results:", results);
          setOriginSuggestions(results);
          setShowOriginSuggestions(results.length > 0);
        } catch (error) {
          console.error("Error searching airports:", error);
          setOriginSuggestions([]);
          setShowOriginSuggestions(false);
        }
      } else {
        setOriginSuggestions([]);
        setShowOriginSuggestions(false);
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [origin]);

  // Debounced airport search for destination
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      // Only search if input looks like user is searching (not a formatted result)
      if (destination.length >= 2 && !destination.includes("(")) {
        try {
          const results = await searchAirports(destination);
          console.log("Destination search results:", results);
          setDestinationSuggestions(results);
          setShowDestinationSuggestions(results.length > 0);
        } catch (error) {
          console.error("Error searching airports:", error);
          setDestinationSuggestions([]);
          setShowDestinationSuggestions(false);
        }
      } else {
        setDestinationSuggestions([]);
        setShowDestinationSuggestions(false);
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [destination]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        originInputRef.current &&
        !originInputRef.current.contains(event.target)
      ) {
        setShowOriginSuggestions(false);
      }
      if (
        destinationInputRef.current &&
        !destinationInputRef.current.contains(event.target)
      ) {
        setShowDestinationSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOriginSelect = (airport) => {
    console.log("Selected origin:", airport);
    setOrigin(airport.display);
    setOriginSuggestions([]);
    setShowOriginSuggestions(false);
  };

  const handleDestinationSelect = (airport) => {
    console.log("Selected destination:", airport);
    setDestination(airport.display);
    setDestinationSuggestions([]);
    setShowDestinationSuggestions(false);
  };

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const options = { day: "numeric", month: "short", year: "numeric" };
    return date.toLocaleDateString("en-GB", options);
  };

  const handleDepartureDateClick = () => {
    departureDateRef.current?.showPicker();
  };

  const handleReturnDateClick = () => {
    returnDateRef.current?.showPicker();
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!origin || !destination || !departureDate) {
      alert("Please fill in all required fields");
      return;
    }

    if (tripType === "round_trip" && !returnDate) {
      alert("Please select a return date for round-trip");
      return;
    }

    setLoading(true);

    const searchData = {
      origin,
      destination,
      departureDate,
      returnDate: tripType === "round_trip" ? returnDate : null,
      tripType,
      passengers,
      cabinClass,
      directFlightsOnly,
    };

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      navigate("/results", { state: { searchData } });
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-form-container" id="search-form">
      <div className="search-card">
        {/* Top Row - Trip Type Tabs + Filters */}
        <div className="search-top-row">
          <div className="trip-type-tabs">
            <button
              type="button"
              className={`trip-tab ${tripType === "one_way" ? "active" : ""}`}
              onClick={() => setTripType("one_way")}
            >
              One-way
            </button>
            <button
              type="button"
              className={`trip-tab ${
                tripType === "round_trip" ? "active" : ""
              }`}
              onClick={() => setTripType("round_trip")}
            >
              Round-trip
            </button>
            <button
              type="button"
              className={`trip-tab ${
                tripType === "multi_city" ? "active" : ""
              }`}
              onClick={() => setTripType("multi_city")}
            >
              Multi-city
            </button>
          </div>

          <div className="search-filters">
            <label className="direct-flights-checkbox">
              <input
                type="checkbox"
                checked={directFlightsOnly}
                onChange={(e) => setDirectFlightsOnly(e.target.checked)}
              />
              <span>Direct Flights only</span>
            </label>

            <div className="filter-dropdown">
              <span className="filter-icon">👥</span>
              <select
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
              >
                <option>1 Adult, 0 Child, 0 Infant (on lap)</option>
                <option>2 Adults, 0 Child, 0 Infant (on lap)</option>
                <option>1 Adult, 1 Child, 0 Infant (on lap)</option>
                <option>2 Adults, 2 Children, 0 Infant (on lap)</option>
              </select>
            </div>

            <div className="filter-dropdown">
              <span className="filter-icon">✈️</span>
              <select
                value={cabinClass}
                onChange={(e) => setCabinClass(e.target.value)}
              >
                <option>Economy</option>
                <option>Premium Economy</option>
                <option>Business</option>
                <option>First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Search Row */}
        <form onSubmit={handleSearch} className="search-main-row">
          {/* From Field */}
          <div className="search-field from-field" ref={originInputRef}>
            <label className="field-label">From</label>
            <div className="field-input-wrapper">
              <span className="field-icon">✈️</span>
              <input
                type="text"
                value={origin}
                onChange={(e) => {
                  setOrigin(e.target.value);
                }}
                onFocus={(e) => {
                  e.target.select();
                }}
                placeholder="City or airport code"
                className="field-input"
              />
            </div>
            {showOriginSuggestions && originSuggestions.length > 0 && (
              <div className="suggestions-dropdown">
                <div className="suggestions-header">
                  Popular Cities or Airports
                </div>
                {originSuggestions.map((airport, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleOriginSelect(airport);
                    }}
                  >
                    <span className="suggestion-icon">
                      {airport.type === "AIRPORT" ? "✈️" : "🏙️"}
                    </span>
                    <div className="suggestion-details">
                      <div className="suggestion-main">
                        <span className="suggestion-name">
                          {airport.fullName || airport.name}
                        </span>
                        <span className="suggestion-code">{airport.code}</span>
                      </div>
                      <span className="suggestion-location">
                        {airport.city}, {airport.country}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <button
            type="button"
            className="swap-button"
            onClick={handleSwap}
            aria-label="Swap locations"
          >
            ⇄
          </button>

          {/* To Field */}
          <div className="search-field to-field" ref={destinationInputRef}>
            <label className="field-label">To</label>
            <div className="field-input-wrapper">
              <span className="field-icon">📍</span>
              <input
                type="text"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                }}
                onFocus={(e) => {
                  e.target.select();
                }}
                placeholder="City or airport code"
                className="field-input"
              />
            </div>
            {showDestinationSuggestions &&
              destinationSuggestions.length > 0 && (
                <div className="suggestions-dropdown">
                  <div className="suggestions-header">
                    Popular Cities or Airports
                  </div>
                  {destinationSuggestions.map((airport, index) => (
                    <div
                      key={index}
                      className="suggestion-item"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleDestinationSelect(airport);
                      }}
                    >
                      <span className="suggestion-icon">
                        {airport.type === "AIRPORT" ? "✈️" : "🏙️"}
                      </span>
                      <div className="suggestion-details">
                        <div className="suggestion-main">
                          <span className="suggestion-name">
                            {airport.fullName || airport.name}
                          </span>
                          <span className="suggestion-code">
                            {airport.code}
                          </span>
                        </div>
                        <span className="suggestion-location">
                          {airport.city}, {airport.country}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>

          {/* Departure Date */}
          <div
            className="search-field date-field"
            onClick={handleDepartureDateClick}
          >
            <label className="field-label">Departure date</label>
            <div className="field-input-wrapper date-wrapper">
              <span className="field-icon">📅</span>
              <span
                className={`date-display ${
                  !departureDate ? "placeholder" : ""
                }`}
              >
                {departureDate ? formatDate(departureDate) : "Select date"}
              </span>
              <input
                ref={departureDateRef}
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="date-input-hidden"
              />
            </div>
          </div>

          {/* Return Date */}
          <div
            className={`search-field date-field ${
              tripType === "one_way" ? "disabled" : ""
            }`}
            onClick={
              tripType === "round_trip" ? handleReturnDateClick : undefined
            }
          >
            <label className="field-label">Return Date</label>
            <div className="field-input-wrapper date-wrapper">
              <span className="field-icon">📅</span>
              <span
                className={`date-display ${
                  !returnDate && tripType !== "one_way" ? "placeholder" : ""
                }`}
              >
                {tripType === "one_way"
                  ? "Select return date"
                  : returnDate
                  ? formatDate(returnDate)
                  : "Select return date"}
              </span>
              <input
                ref={returnDateRef}
                type="date"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="date-input-hidden"
                disabled={tripType === "one_way"}
              />
            </div>
          </div>

          {/* Search Button */}
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? "Searching..." : "Search Flights"}
          </button>
        </form>

        {/* Bottom Helper Text */}
        <div className="search-helper">
          <span className="helper-icon">💡</span>
          <span className="helper-text">
            Feeling spontaneous? Search flights to anywhere!
          </span>
        </div>
      </div>
    </div>
  );
};

export default FlightSearchForm;
