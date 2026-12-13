export type ToursStackParamList = {
  TourCatalog: undefined;
  TourDetails: {tourId: string};
  TourBooking: {tourId: string};
  AddBookingTraveler: {isCustomerDefault?: boolean} | undefined;
};
