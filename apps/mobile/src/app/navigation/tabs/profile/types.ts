export type ProfileStackParamList = {
  ProfileOverview: undefined;
  EditProfile: undefined;
  Settings: undefined;
  CompanyAbout: undefined;
  Travelers: undefined;
  Documents: undefined;
  AddTraveler: undefined;
  TravelerDetails: {travelerId: string; documentId?: string};
  Bookings: undefined;
  FlightBookings: undefined;
  FlightBookingDetails: {orderId: string; afterBooking?: boolean};
};
