/**
 * API Service - Calls Django Backend
 * 
 * This service communicates with our Django backend which handles
 * all Amadeus API calls securely (API keys stored on server).
 * 
 * Architecture:
 *   React Frontend  -->  Django Backend  -->  Amadeus API
 *   (This file)          (api_views.py)       (External)
 */

// Django backend URL (adjust for production)
const API_BASE_URL = 'http://localhost:8000';

/**
 * Search for flights via Django backend
 * @param {Object} searchData - Search parameters from the form
 * @returns {Promise<Array>} - Array of flight offers
 */
export const searchFlights = async (searchData) => {
  try {
    // Extract airport codes from display strings like "Jakarta (CGK)"
    const originCode = extractAirportCode(searchData.origin);
    const destinationCode = extractAirportCode(searchData.destination);

    // Build query parameters
    const params = new URLSearchParams({
      origin: originCode,
      destination: destinationCode,
      departureDate: searchData.departureDate,
      adults: '1',
    });

    // Add optional parameters
    if (searchData.tripType === 'round_trip' && searchData.returnDate) {
      params.append('returnDate', searchData.returnDate);
    }

    if (searchData.cabinClass) {
      const cabinMapping = {
        'Economy': 'ECONOMY',
        'Premium Economy': 'PREMIUM_ECONOMY',
        'Business': 'BUSINESS',
        'First': 'FIRST',
      };
      params.append('travelClass', cabinMapping[searchData.cabinClass] || 'ECONOMY');
    }

    if (searchData.directFlightsOnly) {
      params.append('nonStop', 'true');
    }

    console.log('Calling Django backend:', `${API_BASE_URL}/api/flights/search/?${params.toString()}`);

    // Call Django backend API
    const response = await fetch(
      `${API_BASE_URL}/api/flights/search/?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to search flights');
    }

    const data = await response.json();
    console.log('Django backend response:', data);
    
    // Add origin/destination display names to each flight
    return data.data.map(flight => ({
      ...flight,
      origin: searchData.origin,
      destination: searchData.destination,
      departureDate: searchData.departureDate,
      returnDate: searchData.returnDate,
    }));

  } catch (error) {
    console.error('Error searching flights:', error);
    throw error;
  }
};

/**
 * Search for return flights (for round-trip second leg)
 * @param {Object} searchData - Search parameters
 * @returns {Promise<Array>} - Array of return flight offers
 */
export const searchReturnFlights = async (searchData) => {
  try {
    // Swap origin and destination for return flight
    const originCode = extractAirportCode(searchData.destination);
    const destinationCode = extractAirportCode(searchData.origin);

    const params = new URLSearchParams({
      origin: originCode,
      destination: destinationCode,
      departureDate: searchData.returnDate,
      adults: '1',
    });

    if (searchData.cabinClass) {
      const cabinMapping = {
        'Economy': 'ECONOMY',
        'Premium Economy': 'PREMIUM_ECONOMY',
        'Business': 'BUSINESS',
        'First': 'FIRST',
      };
      params.append('travelClass', cabinMapping[searchData.cabinClass] || 'ECONOMY');
    }

    if (searchData.directFlightsOnly) {
      params.append('nonStop', 'true');
    }

    const response = await fetch(
      `${API_BASE_URL}/api/flights/search/?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to search return flights');
    }

    const data = await response.json();
    
    // Swap origin/destination for display
    return data.data.map(flight => ({
      ...flight,
      origin: searchData.destination,
      destination: searchData.origin,
      departureDate: searchData.returnDate,
    }));

  } catch (error) {
    console.error('Error searching return flights:', error);
    throw error;
  }
};

/**
 * Search for airports/cities for autocomplete
 * @param {string} keyword - Search term
 * @returns {Promise<Array>} - Array of airport/city suggestions
 */
export const searchAirports = async (keyword) => {
  if (!keyword || keyword.length < 2) {
    return [];
  }

  try {
    const params = new URLSearchParams({ keyword });

    const response = await fetch(
      `${API_BASE_URL}/api/airports/search/?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to search airports');
    }

    const data = await response.json();
    return data.data || [];

  } catch (error) {
    console.error('Error searching airports:', error);
    return [];
  }
};

/**
 * Extract airport code from location string
 * e.g., "Jakarta (CGK)" -> "CGK"
 */
const extractAirportCode = (locationString) => {
  if (!locationString) return '';
  
  const match = locationString.match(/\(([A-Z]{3,4})\)/);
  if (match) {
    const code = match[1];
    // Map 4-letter codes to 3-letter IATA codes if needed
    const codeMapping = {
      'JKTA': 'CGK',
      'TYO': 'NRT',
    };
    return codeMapping[code] || code;
  }
  
  // If no code in parentheses, return first 3 letters uppercase
  return locationString.substring(0, 3).toUpperCase();
};

export default {
  searchFlights,
  searchReturnFlights,
  searchAirports,
};
