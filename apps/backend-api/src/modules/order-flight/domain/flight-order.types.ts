import type {
  FlightPassengerTypeContract,
  FlightProviderReferenceContract,
} from '@shared/contracts';
import type { CurrencyCode } from '@shared/domain/enums';

export enum FlightOrderStatus {
  DRAFT = 'draft',
  BOOKING = 'booking',
  BOOKED = 'booked',
  PAYMENT_PENDING = 'payment_pending',
  PAID = 'paid',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

export interface FlightOrderContact {
  name: string;
  email?: string;
  countryCode: string;
  areaCode: string;
  phone: string;
}

export interface FlightOrderTravelerSelection {
  travelerId: string;
  documentId: string;
  passengerType: FlightPassengerTypeContract;
}

export interface FlightOrderPassengerSnapshot {
  passengerType: FlightPassengerTypeContract;
  firstName: string;
  lastName: string;
  middleName: string | null;
  gender: string;
  birthDate: string;
  citizenshipCountryCode: string;
  documentType: string;
  documentNumberEncrypted: string;
  documentNumberIv: string;
  documentNumberAuthTag: string;
  documentNumberLast4: string;
  issuingCountryCode: string;
  issuedAt: string | null;
  expiresAt: string | null;
  firstNameLatin: string;
  lastNameLatin: string;
}

export interface FlightOrderOfferSnapshot {
  carrierCode: string;
  carrierName: string;
  itineraries: unknown[];
  totalAmount: string;
  currency: CurrencyCode;
  offerExpiresAt: string;
  providerReference: FlightProviderReferenceContract;
  passengers: Array<{ type: FlightPassengerTypeContract; count: number }>;
}

export interface FlightBookingResult {
  totalAmount?: string;
  providerBookingToken: string | null;
  recordLocator: string | null;
  expiresAt: string | null;
  providerStatus: string;
}

export type FlightTicketIssueStatus = 'not_issued' | 'issuing' | 'issued' | 'failed';

export interface FlightTicketIssueResult {
  issued: boolean;
  ticketNumbers: string[];
  providerStatus: string;
}
