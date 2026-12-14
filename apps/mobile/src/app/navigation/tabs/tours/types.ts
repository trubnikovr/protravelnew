export type ToursStackParamList = {
  TourCatalog: { collection?: 'featured' | 'hot'; destination?: { label: string; value: string }; openFilters?: boolean; requestId?: number } | undefined;
  TourDetails: {tourId: string};
  TourBooking: {tourId: string};
  AddBookingTraveler: {isCustomerDefault?: boolean} | undefined;
};
