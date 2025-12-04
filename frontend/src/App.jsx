import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import FlightResults from "./pages/FlightResults";
import FlightDetails from "./pages/FlightDetails";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/results" element={<FlightResults />} />
          <Route path="/flight-details" element={<FlightDetails />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
