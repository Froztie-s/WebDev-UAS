import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./FlightDetails.css";

// Helper function to format IDR currency
const formatIDR = (amount) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const FlightDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { departureFlight, returnFlight, searchData } = location.state || {};
  const isRoundTrip = searchData?.tripType === "round_trip" && returnFlight;

  const [passengerDetails, setPassengerDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    passportNumber: "",
    nationality: "",
  });
  const [isBooking, setIsBooking] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingReference, setBookingReference] = useState("");

  // Calculate total price
  const departurePrice = departureFlight?.price || 0;
  const returnPrice = returnFlight?.price || 0;
  const totalBasePrice = departurePrice + returnPrice;
  const taxesAndFees = Math.round(totalBasePrice * 0.12);
  const totalPrice = totalBasePrice + taxesAndFees;

  if (!departureFlight) {
    return (
      <div className="flight-details-page">
        <div className="error-state">
          <h2>No flight selected</h2>
          <p>Please go back and select a flight.</p>
          <button onClick={() => navigate("/")}>Back to Search</button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPassengerDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setIsBooking(true);

    // Simulate booking API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Generate booking reference
    const reference = `FH${Date.now().toString().slice(-8)}`;
    setBookingReference(reference);
    setBookingComplete(true);
    setIsBooking(false);
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleNewSearch = () => {
    navigate("/");
  };

  if (bookingComplete) {
    return (
      <div className="flight-details-page">
        <div className="booking-success">
          <div className="success-icon">✓</div>
          <h1>Booking Confirmed!</h1>
          <p className="booking-ref">
            Booking Reference: <strong>{bookingReference}</strong>
          </p>

          <div className="confirmation-details">
            <div className="confirmation-card">
              <h3>Departure Flight</h3>
              <div className="detail-row">
                <span>Flight</span>
                <span>
                  {departureFlight.airline} ({departureFlight.flightNumber})
                </span>
              </div>
              <div className="detail-row">
                <span>Route</span>
                <span>
                  {departureFlight.origin} → {departureFlight.destination}
                </span>
              </div>
              <div className="detail-row">
                <span>Date</span>
                <span>{formatDate(departureFlight.departureDate)}</span>
              </div>
              <div className="detail-row">
                <span>Time</span>
                <span>
                  {departureFlight.departureTime} -{" "}
                  {departureFlight.arrivalTime}
                </span>
              </div>
              <div className="detail-row">
                <span>Class</span>
                <span>{departureFlight.cabinClass}</span>
              </div>
            </div>

            {isRoundTrip && returnFlight && (
              <div className="confirmation-card">
                <h3>Return Flight</h3>
                <div className="detail-row">
                  <span>Flight</span>
                  <span>
                    {returnFlight.airline} ({returnFlight.flightNumber})
                  </span>
                </div>
                <div className="detail-row">
                  <span>Route</span>
                  <span>
                    {returnFlight.origin} → {returnFlight.destination}
                  </span>
                </div>
                <div className="detail-row">
                  <span>Date</span>
                  <span>{formatDate(returnFlight.departureDate)}</span>
                </div>
                <div className="detail-row">
                  <span>Time</span>
                  <span>
                    {returnFlight.departureTime} - {returnFlight.arrivalTime}
                  </span>
                </div>
                <div className="detail-row">
                  <span>Class</span>
                  <span>{returnFlight.cabinClass}</span>
                </div>
              </div>
            )}

            <div className="confirmation-card">
              <h3>Passenger Details</h3>
              <div className="detail-row">
                <span>Name</span>
                <span>
                  {passengerDetails.firstName} {passengerDetails.lastName}
                </span>
              </div>
              <div className="detail-row">
                <span>Email</span>
                <span>{passengerDetails.email}</span>
              </div>
              <div className="detail-row">
                <span>Phone</span>
                <span>{passengerDetails.phone}</span>
              </div>
              <div className="detail-row">
                <span>Passport</span>
                <span>{passengerDetails.passportNumber}</span>
              </div>
            </div>

            <div className="confirmation-card total-card">
              <h3>Payment Summary</h3>
              <div className="detail-row">
                <span>Departure Flight</span>
                <span>{formatIDR(departurePrice)}</span>
              </div>
              {isRoundTrip && (
                <div className="detail-row">
                  <span>Return Flight</span>
                  <span>{formatIDR(returnPrice)}</span>
                </div>
              )}
              <div className="detail-row">
                <span>Taxes & Fees</span>
                <span>{formatIDR(taxesAndFees)}</span>
              </div>
              <div className="detail-row total">
                <span>Total Paid</span>
                <span>{formatIDR(totalPrice)}</span>
              </div>
            </div>
          </div>

          <p className="email-notice">
            A confirmation email has been sent to{" "}
            <strong>{passengerDetails.email}</strong>
          </p>

          <button className="new-search-btn" onClick={handleNewSearch}>
            Search New Flights
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flight-details-page">
      <header className="details-header">
        <div className="header-content">
          <button className="back-button" onClick={handleBack}>
            ← Back to Results
          </button>
          <h1>Complete Your Booking</h1>
        </div>
      </header>

      <div className="details-container">
        <div className="details-main">
          {/* Departure Flight Summary */}
          <section className="flight-summary-card">
            <h2>🛫 Departure Flight</h2>

            <div className="flight-route">
              <div className="route-point">
                <span className="time">{departureFlight.departureTime}</span>
                <span className="city">{departureFlight.origin}</span>
                <span className="date">
                  {formatDate(departureFlight.departureDate)}
                </span>
              </div>

              <div className="route-line">
                <div className="duration-info">
                  <span className="duration">{departureFlight.duration}</span>
                  <div className="line-visual">
                    <div className="line"></div>
                    <span className="plane">✈️</span>
                  </div>
                  <span className="stops-info">
                    {departureFlight.stops === 0
                      ? "Direct Flight"
                      : `${departureFlight.stops} Stop`}
                  </span>
                </div>
              </div>

              <div className="route-point">
                <span className="time">{departureFlight.arrivalTime}</span>
                <span className="city">{departureFlight.destination}</span>
                <span className="date">
                  {formatDate(departureFlight.departureDate)}
                </span>
              </div>
            </div>

            <div className="flight-info-grid">
              <div className="info-item">
                <span className="label">Airline</span>
                <span className="value airline-value">
                  <img
                    src={departureFlight.airlineLogo}
                    alt={departureFlight.airline}
                    className="airline-logo-small"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://ui-avatars.com/api/?name=${departureFlight.airlineCode}&background=0066cc&color=fff&size=32`;
                    }}
                  />
                  {departureFlight.airline}
                </span>
              </div>
              <div className="info-item">
                <span className="label">Flight Number</span>
                <span className="value">{departureFlight.flightNumber}</span>
              </div>
              <div className="info-item">
                <span className="label">Aircraft</span>
                <span className="value">{departureFlight.aircraft}</span>
              </div>
              <div className="info-item">
                <span className="label">Class</span>
                <span className="value">{departureFlight.cabinClass}</span>
              </div>
            </div>

            <div className="amenities-section">
              <h4>Included Amenities</h4>
              <div className="amenities-list">
                {departureFlight.amenities.map((amenity, idx) => (
                  <span key={idx} className="amenity-badge">
                    ✓ {amenity}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Return Flight Summary - Only for Round Trip */}
          {isRoundTrip && returnFlight && (
            <section className="flight-summary-card return-flight">
              <h2>🛬 Return Flight</h2>

              <div className="flight-route">
                <div className="route-point">
                  <span className="time">{returnFlight.departureTime}</span>
                  <span className="city">{returnFlight.origin}</span>
                  <span className="date">
                    {formatDate(returnFlight.departureDate)}
                  </span>
                </div>

                <div className="route-line">
                  <div className="duration-info">
                    <span className="duration">{returnFlight.duration}</span>
                    <div className="line-visual">
                      <div className="line"></div>
                      <span className="plane">✈️</span>
                    </div>
                    <span className="stops-info">
                      {returnFlight.stops === 0
                        ? "Direct Flight"
                        : `${returnFlight.stops} Stop`}
                    </span>
                  </div>
                </div>

                <div className="route-point">
                  <span className="time">{returnFlight.arrivalTime}</span>
                  <span className="city">{returnFlight.destination}</span>
                  <span className="date">
                    {formatDate(returnFlight.departureDate)}
                  </span>
                </div>
              </div>

              <div className="flight-info-grid">
                <div className="info-item">
                  <span className="label">Airline</span>
                  <span className="value airline-value">
                    <img
                      src={returnFlight.airlineLogo}
                      alt={returnFlight.airline}
                      className="airline-logo-small"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${returnFlight.airlineCode}&background=0066cc&color=fff&size=32`;
                      }}
                    />
                    {returnFlight.airline}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Flight Number</span>
                  <span className="value">{returnFlight.flightNumber}</span>
                </div>
                <div className="info-item">
                  <span className="label">Aircraft</span>
                  <span className="value">{returnFlight.aircraft}</span>
                </div>
                <div className="info-item">
                  <span className="label">Class</span>
                  <span className="value">{returnFlight.cabinClass}</span>
                </div>
              </div>

              <div className="amenities-section">
                <h4>Included Amenities</h4>
                <div className="amenities-list">
                  {returnFlight.amenities.map((amenity, idx) => (
                    <span key={idx} className="amenity-badge">
                      ✓ {amenity}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Passenger Form */}
          <section className="passenger-form-card">
            <h2>Passenger Details</h2>
            <form onSubmit={handleBooking}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name *</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={passengerDetails.firstName}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter first name"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name *</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={passengerDetails.lastName}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter last name"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={passengerDetails.email}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter email address"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number *</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={passengerDetails.phone}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="dateOfBirth">Date of Birth *</label>
                  <input
                    type="date"
                    id="dateOfBirth"
                    name="dateOfBirth"
                    value={passengerDetails.dateOfBirth}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="nationality">Nationality *</label>
                  <select
                    id="nationality"
                    name="nationality"
                    value={passengerDetails.nationality}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select nationality</option>
                    <option value="ID">Indonesia</option>
                    <option value="SG">Singapore</option>
                    <option value="MY">Malaysia</option>
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                    <option value="AU">Australia</option>
                    <option value="JP">Japan</option>
                    <option value="KR">South Korea</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label htmlFor="passportNumber">Passport Number *</label>
                  <input
                    type="text"
                    id="passportNumber"
                    name="passportNumber"
                    value={passengerDetails.passportNumber}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter passport number"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="book-button"
                disabled={isBooking}
              >
                {isBooking ? (
                  <>
                    <span className="spinner"></span>
                    Processing...
                  </>
                ) : (
                  `Confirm & Pay ${formatIDR(totalPrice)}`
                )}
              </button>
            </form>
          </section>
        </div>

        {/* Price Sidebar */}
        <aside className="price-sidebar">
          <div className="price-card">
            <h3>Price Summary</h3>

            <div className="price-row">
              <span>Departure Flight (1 Adult)</span>
              <span>{formatIDR(departurePrice)}</span>
            </div>
            {isRoundTrip && (
              <div className="price-row">
                <span>Return Flight (1 Adult)</span>
                <span>{formatIDR(returnPrice)}</span>
              </div>
            )}
            <div className="price-row">
              <span>Taxes & Fees</span>
              <span>{formatIDR(taxesAndFees)}</span>
            </div>

            <div className="price-total">
              <span>Total</span>
              <span>{formatIDR(totalPrice)}</span>
            </div>

            <div className="price-note">
              <p>✓ Free cancellation within 24 hours</p>
              <p>✓ Price includes all taxes and fees</p>
            </div>
          </div>

          <div className="support-card">
            <h4>Need Help?</h4>
            <p>Our support team is available 24/7</p>
            <a href="tel:+622112345678">📞 +62 21 1234 5678</a>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default FlightDetails;
