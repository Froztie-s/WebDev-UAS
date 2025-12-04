"""
REST API views for flight search using Amadeus API.
These endpoints are called by the React frontend.
"""
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from amadeus import Client, ResponseError

# Initialize Amadeus client (credentials stored securely on server)
amadeus = Client(
    client_id='WltCbtcjf0Zkca6dlF874GyO3svD26yg',
    client_secret='9P2aoY6G5coG3Vg1'
)

# Currency conversion rates
EUR_TO_IDR = 17000
USD_TO_IDR = 15800


@api_view(['GET'])
def search_flights(request):
    """
    Search for flight offers from Amadeus API.
    
    Query Parameters:
        - origin: Origin airport code (e.g., 'CGK')
        - destination: Destination airport code (e.g., 'SIN')
        - departureDate: Departure date (YYYY-MM-DD)
        - returnDate: Return date for round trips (optional)
        - adults: Number of adult passengers (default: 1)
        - travelClass: Cabin class (ECONOMY, PREMIUM_ECONOMY, BUSINESS, FIRST)
        - nonStop: Filter for direct flights only (true/false)
    """
    try:
        # Get query parameters
        origin = request.GET.get('origin', '').upper()
        destination = request.GET.get('destination', '').upper()
        departure_date = request.GET.get('departureDate')
        return_date = request.GET.get('returnDate')
        adults = request.GET.get('adults', '1')
        travel_class = request.GET.get('travelClass', 'ECONOMY')
        non_stop = request.GET.get('nonStop', 'false') == 'true'

        # Validate required parameters
        if not origin or not destination or not departure_date:
            return Response(
                {'error': 'Missing required parameters: origin, destination, departureDate'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Build API request parameters
        kwargs = {
            'originLocationCode': origin,
            'destinationLocationCode': destination,
            'departureDate': departure_date,
            'adults': int(adults),
            'travelClass': travel_class,
            'currencyCode': 'EUR',  # Amadeus default, we'll convert to IDR
            'max': 20,
        }

        # Add optional parameters
        if return_date:
            kwargs['returnDate'] = return_date
        if non_stop:
            kwargs['nonStop'] = True

        # Call Amadeus API
        response = amadeus.shopping.flight_offers_search.get(**kwargs)
        
        # Transform the response to our format
        flights = transform_flight_offers(response.data, response.result.get('dictionaries', {}))
        
        return Response({
            'success': True,
            'count': len(flights),
            'data': flights
        })

    except ResponseError as error:
        print(f"Amadeus API Error: {error}")
        return Response(
            {'error': str(error), 'success': False},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    except Exception as e:
        print(f"Server Error: {e}")
        return Response(
            {'error': 'Internal server error', 'success': False},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def search_airports(request):
    """
    Search for airports/cities for autocomplete.
    
    Query Parameters:
        - keyword: Search term (minimum 2 characters)
    """
    try:
        keyword = request.GET.get('keyword', '')
        
        if len(keyword) < 2:
            return Response({'data': []})

        # Call Amadeus API for location search
        response = amadeus.reference_data.locations.get(
            keyword=keyword,
            subType='AIRPORT,CITY',
            page={'limit': 10}
        )

        # Transform results
        locations = []
        for location in response.data:
            locations.append({
                'code': location.get('iataCode', ''),
                'name': location.get('name', ''),
                'city': location.get('address', {}).get('cityName', location.get('name', '')),
                'country': location.get('address', {}).get('countryName', ''),
                'type': location.get('subType', ''),
                'display': f"{location.get('address', {}).get('cityName', location.get('name', ''))} ({location.get('iataCode', '')})",
                'fullName': location.get('name', ''),
            })

        return Response({'data': locations})

    except ResponseError as error:
        print(f"Amadeus API Error: {error}")
        return Response({'data': [], 'error': str(error)})
    except Exception as e:
        print(f"Server Error: {e}")
        return Response({'data': [], 'error': 'Internal server error'})


def transform_flight_offers(offers, dictionaries):
    """
    Transform Amadeus flight offers to a simplified format for the frontend.
    """
    if not offers:
        return []

    carriers = dictionaries.get('carriers', {})
    aircraft_dict = dictionaries.get('aircraft', {})
    
    flights = []
    
    for index, offer in enumerate(offers):
        try:
            itinerary = offer['itineraries'][0]
            segments = itinerary['segments']
            first_segment = segments[0]
            last_segment = segments[-1]
            
            # Airline info
            airline_code = first_segment['carrierCode']
            airline_name = carriers.get(airline_code, airline_code)
            
            # Calculate stops
            stops = len(segments) - 1
            stop_locations = ', '.join([seg['arrival']['iataCode'] for seg in segments[:-1]]) if stops > 0 else None
            
            # Parse duration (format: PT8H30M)
            duration = itinerary.get('duration', 'PT0H0M')
            duration_match = duration.replace('PT', '').replace('H', 'h ').replace('M', 'm')
            if 'h' not in duration_match:
                duration_match = '0h ' + duration_match
            
            # Price conversion to IDR
            raw_price = float(offer['price']['total'])
            currency = offer['price']['currency']
            
            if currency == 'IDR':
                price_idr = raw_price
            elif currency == 'EUR':
                price_idr = raw_price * EUR_TO_IDR
            elif currency == 'USD':
                price_idr = raw_price * USD_TO_IDR
            else:
                price_idr = raw_price * EUR_TO_IDR  # Default to EUR conversion
            
            # Get cabin class
            cabin_class = first_segment.get('cabin', 'ECONOMY')
            
            # Build flight object
            flight = {
                'id': offer.get('id', f'FL{1000 + index}'),
                'airline': airline_name,
                'airlineCode': airline_code,
                'airlineLogo': f'https://pics.avs.io/60/60/{airline_code}.png',
                'flightNumber': f"{airline_code}{first_segment['number']}",
                'originCode': first_segment['departure']['iataCode'],
                'destinationCode': last_segment['arrival']['iataCode'],
                'departureTime': first_segment['departure']['at'][11:16],  # Extract HH:MM
                'arrivalTime': last_segment['arrival']['at'][11:16],
                'departureDateTime': first_segment['departure']['at'],
                'arrivalDateTime': last_segment['arrival']['at'],
                'duration': duration_match.strip(),
                'stops': stops,
                'stopLocation': stop_locations,
                'price': round(price_idr),
                'originalPrice': raw_price,
                'originalCurrency': currency,
                'currency': 'IDR',
                'cabinClass': cabin_class,
                'seatsAvailable': offer.get('numberOfBookableSeats', 9),
                'aircraft': aircraft_dict.get(first_segment.get('aircraft', {}).get('code', ''), 'Aircraft'),
                'amenities': get_amenities_for_class(cabin_class),
            }
            
            flights.append(flight)
            
        except (KeyError, IndexError) as e:
            print(f"Error parsing flight offer: {e}")
            continue
    
    return flights


def get_amenities_for_class(cabin_class):
    """Return amenities based on cabin class."""
    amenities = {
        'ECONOMY': ['Meals Included', 'USB Charging'],
        'PREMIUM_ECONOMY': ['Meals Included', 'USB Charging', 'Extra Legroom', 'Priority Boarding'],
        'BUSINESS': ['Wi-Fi', 'Lie-flat Seat', 'Premium Meals', 'Lounge Access', 'Priority Boarding'],
        'FIRST': ['Wi-Fi', 'Private Suite', 'Fine Dining', 'Lounge Access', 'Chauffeur Service'],
    }
    return amenities.get(cabin_class, amenities['ECONOMY'])
