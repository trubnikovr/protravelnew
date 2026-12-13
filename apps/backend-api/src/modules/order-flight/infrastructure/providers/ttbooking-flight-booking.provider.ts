import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isEmail } from 'class-validator';
import { AppHttpException } from '@core/http/errors/app-http.exception';
import { AppSettingsService } from '@modules/app-settings';
import { parseFlightPassengerPhone } from '../../application/flight-passenger-phone';
import { AppLogger } from '@core/logging/app-logger';
import { sanitizeTtbookingDiagnostic } from '@app/integrations/ttbooking/ttbooking-log-sanitizer';
import { TtbookingExchangeJournal, type TtbookingExchange } from '@app/integrations/ttbooking/ttbooking-exchange-journal.service';
import {
  TTBOOKING_PASSENGER_TYPE_BY_DOMAIN,
  TtbookingCommand,
  TtbookingGender,
  TtbookingPassportType,
} from '@app/integrations/ttbooking/ttbooking.constants';
import { createTtbookingSignature } from '@app/integrations/ttbooking/ttbooking-signature';
import {
  formatTtbookingTime,
  parseTtbookingId,
} from '@app/integrations/ttbooking/ttbooking-context';
import {
  TtbookingErrorMapper,
  TtbookingHttpError,
} from '@app/integrations/ttbooking/ttbooking-error.mapper';
import {
  TravelerDocumentType,
  TravelerGender,
} from '@modules/customers/submodules/customer-travelers';
import type {
  FlightBookingPassenger,
  FlightBookingProviderPort,
} from '../../application/flight-booking-provider.port';
import type {
  FlightBookingResult,
  FlightOrderContact,
  FlightOrderOfferSnapshot,
  FlightTicketIssueResult,
} from '../../domain/flight-order.types';

interface TtbookingBookingResponse {
  respond?: {
    status?: string;
    messages?: { message?: Array<{ message?: string }> };
    bookingFile?: {
      token?: string | number;
      status?: string;
      reservations?: {
        reservation?: Array<{
          recordLocator?: string;
          timeLimit?: string;
          products?: { airTicket?: Array<{ number?: string; status?: string }> };
        }>;
      };
    };
  };
}

interface TtbookingSelectionResponse {
  respond?: {
    token?: string;
    flightsGroup?: {
      flightGroup?: Array<{
        token?: string | number;
        fares?: { fareTotal?: { total?: number | string } };
        itineraries?: {
          itinerary?: Array<{
            token?: string | number;
            flights?: { flight?: Array<{ token?: string | number }> };
          }>;
        };
      }>;
    };
  };
}

interface TtbookingCredentials {
  agency: number;
  user: number;
  password: string;
}

@Injectable()
export class TtbookingFlightBookingProvider
  implements FlightBookingProviderPort
{
  constructor(
    private readonly config: ConfigService,
    private readonly errors: TtbookingErrorMapper,
    private readonly logger: AppLogger,
    private readonly settings: AppSettingsService,
    private readonly journal: TtbookingExchangeJournal,
  ) {
    this.logger.setContext(TtbookingFlightBookingProvider.name);
  }

  async book(
    offer: FlightOrderOfferSnapshot,
    passengers: FlightBookingPassenger[],
    contact: FlightOrderContact,
  ): Promise<FlightBookingResult> {
    const customer = await this.providerCustomer(contact);
    const selected = await this.providerStep('SELECTFR', () =>
      this.selectFlight(offer),
    );
    return this.providerStep('CREATEBR', () =>
      this.request(TtbookingCommand.CREATE_BOOKING_RELEASE, this.bookingParameters(selected, passengers, contact, customer)).then(
        (result) => ({ ...this.map(result, true), totalAmount: selected.totalAmount }),
      ),
    );

  }

  private async providerStep<T>(
    command: string,
    action: () => Promise<T>,
  ): Promise<T> {
    const startedAt = performance.now();
    this.logger.info({ command }, 'TTBooking request started');
    try {
      const result = await action();
      this.logProviderCompletion(command, startedAt);
      return result;
    } catch (error) {
      this.logProviderFailure(command, startedAt, error);
      throw error;
    }
  }

  private logProviderCompletion(command: string, startedAt: number): void {
    this.logger.info({ command, durationMs: Math.round(performance.now() - startedAt) }, 'TTBooking request completed');
  }

  private logProviderFailure(command: string, startedAt: number, error: unknown): void {
    this.logger.error({
      command, durationMs: Math.round(performance.now() - startedAt),
      ...(error instanceof AppHttpException ? { statusCode: error.getStatus(), error: error.getResponse() } : {}),
    }, 'TTBooking request failed');
  }

  private async selectFlight(
    offer: FlightOrderOfferSnapshot,
  ): Promise<FlightOrderOfferSnapshot> {
    const selected = await this.request<TtbookingSelectionResponse>(
      TtbookingCommand.SELECT_FLIGHT_RELEASE,
      {
        token: offer.providerReference.searchToken,
        flightsGroup: this.flightGroup(offer),
      },
    );
    return this.selectedOffer(offer, selected);
  }

  private selectedOffer(
    offer: FlightOrderOfferSnapshot,
    selected: TtbookingSelectionResponse,
  ): FlightOrderOfferSnapshot {
    const group = selected.respond?.flightsGroup?.flightGroup?.[0];
    if (this.invalidSelection(offer, selected)) {
      this.logger.error({
        command: TtbookingCommand.SELECT_FLIGHT_RELEASE,
        providerResponse: sanitizeTtbookingDiagnostic(selected, null),
      }, 'TTBooking selection response is incomplete');
      throw new AppHttpException(409, 'FLIGHT_OFFER_UNAVAILABLE');
    }
    const totalAmount = this.selectedPrice(offer, group?.fares?.fareTotal?.total);
    return { ...offer, totalAmount, providerReference: this.selectedReference(selected) };
  }

  private selectedReference(
    selected: TtbookingSelectionResponse,
  ): FlightOrderOfferSnapshot['providerReference'] {
    const group = selected.respond!.flightsGroup!.flightGroup![0];
    return {
      searchToken: selected.respond!.token!,
      groupToken: group.token!,
      itineraries: group.itineraries!.itinerary!.map((item) => ({
        itineraryToken: item.token!,
        flightToken: item.flights!.flight![0].token!,
        segmentTokens: [],
      })),
    };
  }

  private invalidSelection(
    offer: FlightOrderOfferSnapshot,
    selected: TtbookingSelectionResponse,
  ): boolean {
    const group = selected.respond?.flightsGroup?.flightGroup?.[0];
    const itineraries = group?.itineraries?.itinerary;
    return (
      !selected.respond?.token ||
      !this.validToken(group?.token) ||
      !itineraries ||
      itineraries.length !== offer.providerReference.itineraries.length ||
      itineraries.some((item) => !this.validToken(item.token) || item.flights?.flight?.length !== 1 || !this.validToken(item.flights.flight[0].token))
    );
  }

  private validToken(value: string | number | undefined): boolean {
    return typeof value === 'string' ? value.length > 0 : typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
  }

  private selectedPrice(
    offer: FlightOrderOfferSnapshot,
    total?: number | string,
  ): string {
    const amount = total === undefined || total === '' ? NaN : Number(total);
    const multiplier =
      this.config.get<number>('TTBOOKING_AMOUNT_MULTIPLIER') ?? 1;
    if (!Number.isFinite(amount) || amount < 0 || !Number.isSafeInteger(Math.round(amount * multiplier)))
      throw this.errors.unavailable('FLIGHT_BOOKING_FAILED');
    const selectedAmount = String(Math.round(amount * multiplier));
    if (selectedAmount !== offer.totalAmount) {
      this.logPriceChange(offer, selectedAmount, multiplier);
    }
    return selectedAmount;
  }

  private logPriceChange(offer: FlightOrderOfferSnapshot, selectedAmount: string, multiplier: number): void {
    this.logger.warn('TTBooking selected flight price differs from search', {
      searchedAmount: offer.totalAmount, selectedAmount, currency: offer.currency, multiplier,
    });
  }

  async refresh(providerBookingToken: string): Promise<FlightBookingResult> {
    const response = await this.request(TtbookingCommand.LOAD_BOOKING, {
      token: providerBookingToken,
    });
    return this.map(response);
  }

  async cancel(providerBookingToken: string): Promise<FlightBookingResult> {
    const response = await this.request(TtbookingCommand.CANCEL_BOOKING, {
      token: providerBookingToken,
    });
    return this.map(response);
  }

  async issueTickets(providerBookingToken: string): Promise<FlightTicketIssueResult> {
    const parameters = { token: providerBookingToken };
    await this.request(TtbookingCommand.SELECT_FOP, parameters);
    const response = await this.request(TtbookingCommand.ISSUE_TICKETS, parameters);
    const booking = response.respond?.bookingFile;
    const tickets = booking?.reservations?.reservation?.flatMap(reservation => reservation.products?.airTicket ?? []) ?? [];
    const ticketNumbers = tickets.map(ticket => ticket.number?.trim() ?? '').filter(Boolean);
    const issued = tickets.length > 0 && tickets.every(ticket => ticket.status === 'SELL' && Boolean(ticket.number?.trim()));
    return { issued, ticketNumbers, providerStatus: booking?.status ?? response.respond?.status ?? 'UNKNOWN' };
  }

  private bookingParameters(
    offer: FlightOrderOfferSnapshot,
    passengers: FlightBookingPassenger[],
    contact: FlightOrderContact,
    customer: Awaited<ReturnType<TtbookingFlightBookingProvider['providerCustomer']>>,
  ) {
    return {
      token: offer.providerReference.searchToken,
      flightsGroup: this.flightGroup(offer),
      customer,
      passengers: this.passengers(passengers, contact),
    };
  }

  private async providerCustomer(contact: FlightOrderContact) {
    const email = contact.email?.trim();
    if (!email || !isEmail(email)) throw new AppHttpException(409, 'FLIGHT_CONTACT_EMAIL_REQUIRED');
    const settings = await this.settings.ttbookingCustomer();
    return {
      name: settings.ttbookingCustomerName,
      email,
      countryCode: settings.ttbookingCustomerCountryCode,
      areaCode: settings.ttbookingCustomerAreaCode,
      phoneNumber: settings.ttbookingCustomerPhoneNumber,
    };
  }

  private flightGroup(offer: FlightOrderOfferSnapshot) {
    const reference = offer.providerReference;
    return {
      flightGroup: [
        {
          token: reference.groupToken,
          itineraries: {
            itinerary: reference.itineraries.map((item) =>
              this.itinerary(item),
            ),
          },
        },
      ],
    };
  }

  private itinerary(
    item: FlightOrderOfferSnapshot['providerReference']['itineraries'][number],
  ) {
    return {
      token: item.itineraryToken,
      flights: { flight: [{ token: item.flightToken }] },
    };
  }

  private passengers(
    passengers: FlightBookingPassenger[],
    contact: FlightOrderContact,
  ) {
    return {
      passenger: passengers.map((item) => this.passenger(item, contact)),
    };
  }

  private passenger(
    passenger: FlightBookingPassenger,
    contact: FlightOrderContact | null,
  ) {
    const phone = passenger.phone?.trim() ? parseFlightPassengerPhone(passenger.phone) : contact;
    return {
      passport: this.passport(passenger),
      type: this.passengerType(passenger),
      email: passenger.email?.trim() || contact?.email?.trim() || '',
      phoneType: 'HOME_PHONE',
      phoneNumber: phone?.phone ?? '',
      countryCode: phone?.countryCode ?? '',
      areaCode: phone?.areaCode ?? '',
    };
  }

  private passport(passenger: FlightBookingPassenger) {
    return {
      firstName: passenger.firstName,
      lastName: passenger.lastName,
      middleName: passenger.middleName ?? '',
      citizenship: { code: passenger.citizenshipCountryCode, name: '' },
      issued: this.toTtbookingDate(passenger.document.issuedAt),
      expired: this.toTtbookingDate(passenger.document.expiresAt ?? this.indefiniteDocumentExpiry(passenger.document.type)),
      number: passenger.document.number,
      type: this.passportType(passenger.document.type),
      birthday: this.toTtbookingDate(passenger.birthDate),
      gender: this.gender(passenger.gender),
    };
  }

  private passengerType(passenger: FlightBookingPassenger) {
    return TTBOOKING_PASSENGER_TYPE_BY_DOMAIN[passenger.passengerType];
  }

  private async request<T = TtbookingBookingResponse>(
    command: TtbookingCommand,
    parameters: unknown,
  ): Promise<T> {
    const body = { context: this.context(command), parameters };
    return this.post<T>(body, command);
  }

  private context(command: TtbookingCommand) {
    const credentials = this.credentials();
    const time = formatTtbookingTime();
    return {
      agency: credentials.agency,
      user: credentials.user,
      time,
      hash: this.hash(credentials, time),
      locale: this.config.get<string>('TTBOOKING_LOCALE') ?? 'ru',
      command,
    };
  }

  private credentials(): TtbookingCredentials {
    return {
      agency: parseTtbookingId(
        this.config.getOrThrow<string>('TTBOOKING_AGENCY_ID'),
        'agency',
      ),
      user: parseTtbookingId(
        this.config.getOrThrow<string>('TTBOOKING_USER_ID'),
        'user',
      ),
      password: this.config.getOrThrow<string>('TTBOOKING_PASSWORD'),
    };
  }

  private hash(credentials: TtbookingCredentials, time: string): string {
    return createTtbookingSignature({
      agency: credentials.agency,
      password: credentials.password,
      time,
      user: credentials.user,
    });
  }

  private async post<T>(body: unknown, command: TtbookingCommand): Promise<T> {
    const url = this.config.getOrThrow<string>('TTBOOKING_BASE_URL');
    const exchange = this.journal.begin(command, url, body, true);
    try {
      const response = await fetch(url, {method: 'POST', headers: this.headers(), body: JSON.stringify(body), signal: AbortSignal.timeout(this.timeout())});
      exchange.httpStatus = response.status;
      return await this.readProviderResponse<T>(response, body, command, exchange);
    } catch (error) {
      this.journal.setError(exchange, error);
      this.logTransportError(command, error);
      throw this.errors.map(error);
    } finally { this.journal.finish(exchange); }
  }

  private async readProviderResponse<T>(response: Response, body: unknown, command: TtbookingCommand, exchange: TtbookingExchange): Promise<T> {
    const raw = await response.text();
    this.journal.setResponse(exchange, response.status, raw);
    const result = this.parseProviderResponse(raw, response, body, command);
    if (!response.ok) {
      this.logProviderResponseFailure(command, response.status, result, body);
      throw new TtbookingHttpError(response.status);
    }
    const booking = (result as TtbookingBookingResponse)?.respond;
    if (command === TtbookingCommand.CREATE_BOOKING_RELEASE && (booking?.status === 'BOOKING_NOT_CONFIRMED' || booking?.bookingFile?.status === 'BOOKING_NOT_CONFIRMED' || (!this.hasBookingToken(booking?.bookingFile?.token) && !this.hasConfirmedReservation(result as TtbookingBookingResponse | null)))) {
      this.logProviderResponseFailure(command, response.status, result, body);
      this.journal.setError(exchange, new Error('TTBooking did not confirm the booking'));
    }
    return result as T;
  }

  private parseProviderResponse(raw: string, response: Response, body: unknown, command: TtbookingCommand): unknown {
    try { return JSON.parse(raw) as unknown; }
    catch (error) {
      this.logger.error({
        command, providerHttpStatus: response.status, providerResponse: sanitizeTtbookingDiagnostic(raw, body),
      }, 'TTBooking response is not valid JSON');
      if (!response.ok) throw new TtbookingHttpError(response.status);
      throw error;
    }
  }

  private logTransportError(command: TtbookingCommand, error: unknown): void {
    if (error instanceof TtbookingHttpError || error instanceof SyntaxError) return;
    const cause = error instanceof Error && error.cause && typeof error.cause === 'object' ? error.cause : error;
    this.logger.error({
      command, errorName: error instanceof Error ? error.name : 'UnknownError',
      errorCode: cause && typeof cause === 'object' && 'code' in cause && typeof cause.code === 'string' ? cause.code : undefined,
    }, 'TTBooking transport error');
  }

  private logProviderResponseFailure(command: TtbookingCommand, status: number, response: unknown, request: unknown): void {
    this.logger.error({
      command, providerHttpStatus: status,
      requestSummary: this.bookingRequestSummary(request),
      providerResponse: sanitizeTtbookingDiagnostic(response, request),
    }, 'TTBooking returned an error response');
  }

  private bookingRequestSummary(request: unknown): unknown {
    const body = request as { parameters?: { passengers?: { passenger?: Array<{
      type?: string; phoneNumber?: string; passport?: { type?: string; number?: string; birthday?: string; issued?: string; expired?: string };
    }> } } };
    const passengers = body.parameters?.passengers?.passenger;
    if (!passengers) return undefined;
    return { passengers: passengers.map(({ type, phoneNumber, passport }) => ({
      passengerType: type, documentType: passport?.type,
      documentNumberLength: passport?.number?.length,
      documentNumberDigitsOnly: passport?.number ? /^\d+$/.test(passport.number) : false,
      hasBirthDate: Boolean(passport?.birthday), hasIssueDate: Boolean(passport?.issued),
      hasExpiryDate: Boolean(passport?.expired), hasPhone: Boolean(phoneNumber),
    })) };
  }

  private headers(): Record<string, string> {
    return { accept: 'application/json', 'content-type': 'application/json' };
  }

  private timeout(): number {
    return this.config.get<number>('TTBOOKING_TIMEOUT_MS') ?? 60_000;
  }

  private map(response: TtbookingBookingResponse, allowMissingToken = false): FlightBookingResult {
    const booking = response.respond?.bookingFile;
    if (response.respond?.status === 'BOOKING_NOT_CONFIRMED' || booking?.status === 'BOOKING_NOT_CONFIRMED') this.bookingFailed(response);
    if (!booking || (!this.hasBookingToken(booking.token) && !(allowMissingToken && this.hasConfirmedReservation(response)))) this.bookingFailed(response);
    const reservation = booking.reservations?.reservation?.[0];
    const providerBookingToken = this.hasBookingToken(booking.token) ? String(booking.token) : null;
    if (!providerBookingToken) this.logger.warn('TTBooking created a booking without a management token', {recordLocator: reservation?.recordLocator});
    return {
      providerBookingToken,
      recordLocator: reservation?.recordLocator || null,
      expiresAt: this.expiry(reservation?.timeLimit),
      providerStatus: booking.status ?? 'UNKNOWN',
    };
  }

  private hasBookingToken(token?: string | number): boolean {
    return typeof token === 'string' ? token.trim().length > 0 : typeof token === 'number' && Number.isSafeInteger(token) && token >= 0;
  }

  private hasConfirmedReservation(response: TtbookingBookingResponse | null): boolean {
    const booking = response?.respond?.bookingFile;
    const locator = booking?.reservations?.reservation?.[0]?.recordLocator;
    return response?.respond?.status === 'NEW' && booking?.status === 'NEW' && typeof locator === 'string' && locator.trim().length > 0 && locator.length <= 64;
  }

  private expiry(value?: string): string | null {
    if (!value) return null;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }

  private bookingFailed(response: TtbookingBookingResponse): never {
    const messages = response.respond?.messages?.message ?? [];
    const duplicatePhone = messages.some((item) =>
      /телефон\s+агента\s*\/\s*покупателя\s+не\s+должен\s+совпадать\s+с\s+телефоном\s+пассажира/iu.test(item.message ?? ''),
    );
    if (response.respond?.status === 'BOOKING_NOT_CONFIRMED' && duplicatePhone) {
      throw new AppHttpException(422, 'FLIGHT_BOOKING_PHONE_MUST_DIFFER');
    }
    const invalidData = messages.some((item) => /сб\s+не\s+принимает\s+введ[её]нные\s+данные/iu.test(item.message ?? ''));
    if (response.respond?.status === 'BOOKING_NOT_CONFIRMED' && invalidData) {
      throw new AppHttpException(422, 'FLIGHT_BOOKING_PASSPORT_DATA_INVALID');
    }
    throw this.errors.unavailable('FLIGHT_BOOKING_FAILED');
  }

  private toTtbookingDate(value: string | null): string {
    return value ? `${value}T12:00:00+00:00` : '';
  }

  private indefiniteDocumentExpiry(type: TravelerDocumentType): string | null {
    if (type !== TravelerDocumentType.NATIONAL_PASSPORT && type !== TravelerDocumentType.BIRTH_CERTIFICATE) return null;
    const expiry = new Date();
    expiry.setUTCFullYear(expiry.getUTCFullYear() + 5);
    return expiry.toISOString().slice(0, 10);
  }

  private gender(value: TravelerGender): TtbookingGender {
    return value === TravelerGender.FEMALE
      ? TtbookingGender.FEMALE
      : TtbookingGender.MALE;
  }

  private passportType(value: TravelerDocumentType): TtbookingPassportType {
    if (value === TravelerDocumentType.NATIONAL_PASSPORT) {
      return TtbookingPassportType.INTERNAL;
    }
    if (value === TravelerDocumentType.INTERNATIONAL_PASSPORT) {
      return TtbookingPassportType.FOREIGN;
    }
    if (value === TravelerDocumentType.BIRTH_CERTIFICATE) {
      return TtbookingPassportType.BIRTH_CERTIFICATE;
    }
    if (value === TravelerDocumentType.PASSPORT) {
      return TtbookingPassportType.PASSPORT;
    }
    return TtbookingPassportType.PASSPORT;
  }
}
