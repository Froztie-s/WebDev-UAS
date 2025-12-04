from django import forms

class FlightSearchForm(forms.Form):
    origin = forms.CharField(label='Origin City (IATA Code)', max_length=3)
    destination = forms.CharField(label='Destination City (IATA Code)', max_length=3)
    departure_date = forms.DateField(widget=forms.DateInput(attrs={'type': 'date'}))
    return_date = forms.DateField(required=False, widget=forms.DateInput(attrs={'type': 'date'}))
    
    # You can add a ChoiceField for 'One Way' vs 'Round Trip' if needed,
    # or handle it purely via frontend logic hiding the return_date field.
