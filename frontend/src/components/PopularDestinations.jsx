import React from "react";
import "./PopularDestinations.css";

const PopularDestinations = () => {
  const destinations = [
    {
      id: 1,
      city: "Paris",
      country: "France",
      price: 299,
      image:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=300&fit=crop",
    },
    {
      id: 2,
      city: "Tokyo",
      country: "Japan",
      price: 599,
      image:
        "https://images.unsplash.com/photo-1540959375944-7049f642e9c1?w=400&h=300&fit=crop",
    },
    {
      id: 3,
      city: "Barcelona",
      country: "Spain",
      price: 249,
      image:
        "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=400&h=300&fit=crop",
    },
    {
      id: 4,
      city: "Sydney",
      country: "Australia",
      price: 749,
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
    },
  ];

  return (
    <div className="popular-destinations">
      <div className="destinations-header">
        <h2>Popular Destination</h2>
        <a href="#" className="explore-all">
          Explore All
        </a>
      </div>

      <div className="destinations-grid">
        {destinations.map((destination) => (
          <div key={destination.id} className="destination-card">
            <div className="destination-image-wrapper">
              <img
                src={destination.image}
                alt={destination.city}
                className="destination-image"
              />
            </div>
            <div className="destination-info">
              <h3 className="destination-city">{destination.city}</h3>
              <p className="destination-country">{destination.country}</p>
              <p className="destination-price">From ${destination.price}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PopularDestinations;
