export type PassengerSelection = {
  adults: number;
  children: number;
  infants: number;
};

export type FlightPlaceSelection = {
  code: string;
  label: string;
  airportCodes: string[];
};

export type FlightSearchSelection = {
  departure: FlightPlaceSelection;
  destination: FlightPlaceSelection;
  departureDate: string;
  returnDate?: string;
  passengers: PassengerSelection;
  cabinClass: 'economy' | 'premium_economy' | 'business' | 'first';
};

export type AviaStackParamList = {
  AviaSearchForm: {passengers?: PassengerSelection} | undefined;
  AviaPassengers: {passengers: PassengerSelection};
  AviaSearchResults: FlightSearchSelection;
  AviaDetails: {offerId: string; passengers: PassengerSelection};
  AviaBooking: {offerId: string; passengers: PassengerSelection; expiresAt?: string};
};
