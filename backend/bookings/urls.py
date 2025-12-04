from django.urls import path
from . import views
from . import api_views

urlpatterns = [
    # Template-based views (original)
    path('', views.search_flight, name='search_flight'),
    path('results/', views.flight_results, name='flight_results'),
    path('booking/', views.flight_booking, name='flight_booking'),
    
    # REST API endpoints (for React frontend)
    path('api/flights/search/', api_views.search_flights, name='api_search_flights'),
    path('api/airports/search/', api_views.search_airports, name='api_search_airports'),
]
