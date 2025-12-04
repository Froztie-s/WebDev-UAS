from django.shortcuts import render, redirect
from amadeus import Client, ResponseError
from .forms import FlightSearchForm

# Initialize Amadeus (Make sure you did this in Phase 2!)
amadeus = Client(
    client_id='WltCbtcjf0Zkca6dlF874GyO3svD26yg',
    client_secret='9P2aoY6G5coG3Vg1'
)

def search_flight(request):
    form = FlightSearchForm()
    return render(request, 'bookings/search.html', {'form': form})

def flight_results(request):
    if request.method == 'GET':
        origin = request.GET.get('origin')
        destination = request.GET.get('destination')
        dep_date = request.GET.get('departure_date')
        ret_date = request.GET.get('return_date')
        
        try:
            # Prepare API arguments
            kwargs = {
                'originLocationCode': origin.upper(),
                'destinationLocationCode': destination.upper(),
                'departureDate': dep_date,
            }
            
            # If return date exists, add it (Round Trip)
            if ret_date:
                kwargs['returnDate'] = ret_date
            
            # Call Amadeus API
            response = amadeus.shopping.flight_offers_search.get(**kwargs)
            flights = response.data
            
        except ResponseError as error:
            print(error)
            flights = []
        
        return render(request, 'bookings/results.html', {'flights': flights})
    
    return redirect('search_flight')

def flight_booking(request):
    if request.method == 'POST':
        # In a real scenario, you re-validate the price here using flight_offers_price
        # For the exam, we capture the data sent from the results page.
        
        # Extract data passed from the hidden inputs in results page
        flight_id = request.POST.get('flight_id')
        price = request.POST.get('price')
        airline = request.POST.get('airline')
        
        context = {
            'flight_id': flight_id,
            'price': price,
            'airline': airline
        }
        
        return render(request, 'bookings/booking.html', context)
    
    # Handle the actual booking submission (Step 2 of Booking)
    # Creating the PNR order logic would go here if required.
    return render(request, 'bookings/booking_success.html')