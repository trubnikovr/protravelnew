# Flight orders

The dashboard exposes paginated flight orders at `GET /api/v1/dashboard/orders/flights`
for administrators with `orders.read`. It returns booking and customer contact
snapshots, ticket issuance state and provider-management availability without
provider tokens or passport data. `onlyNew=true` filters orders not yet viewed
by any administrator. `POST /api/v1/dashboard/orders/flights/:id/viewed`
marks an order viewed for the whole team, independently of payment status.
`GET /api/v1/dashboard/orders/today` returns today's flight and tour order
counts and successful payment amounts, using `APP_TIME_ZONE` for day boundaries.
`GET /api/v1/dashboard/orders/health` returns the current backend health score.

TTBooking receives a date five years after booking when a domestic passport or
birth certificate has no expiry. This provider-only fallback does not alter the
saved document.

`order-flight` owns the airline-order lifecycle. It is deliberately separate
from the future `order-tour` module: supplier statuses, traveler requirements,
expiry and cancellation rules differ by product. A generic `orders` domain is
not used.

```text
Flight offer → provider booking → booked → payment_pending → paid → issuing → ticket issued
                                      └──────────────────→ cancelled
```

## Mobile API

All endpoints require customer JWT authentication:

```text
GET  /api/v1/flight-orders?page=1&limit=20
POST /api/v1/flight-orders/create-flight-order
GET  /api/v1/flight-orders/{id}
POST /api/v1/flight-orders/{id}/book
POST /api/v1/flight-orders/{id}/refresh
POST /api/v1/flight-orders/{id}/cancel
POST /api/v1/me/payments/options
```

The list endpoint returns only orders owned by the authenticated customer,
ordered newest first, with standard pagination metadata.

The former `POST /api/v1/flight-orders` creation route remains available for
older clients and is deprecated.

Booking logs record the idempotency check, offer and traveler validation,
attempt reservation, provider booking and order persistence as separate steps
with durations and safe error codes. TTBooking `SELECTFR` and `CREATEBR` are
logged individually. Request context links these entries; passenger details,
contact details, booking tokens and raw provider payloads are excluded.
The provider-neutral business audit separately records booking requests,
provider book/refresh/cancel/issue responses and persisted order/ticket status
changes. An unknown provider outcome requires reconciliation before retrying.

Creation requires `Idempotency-Key`. Creation loads the unexpired persisted
offer, validates passenger composition and ownership, and reserves a technical
attempt keyed by customer and idempotency key before contacting the provider.
When `FLIGHT_PROVIDER=ttbooking`, the configured provider contact is checked
before idempotency lookup or any booking validation; missing admin settings stop
the booking request immediately. The mock provider does not require this contact.
The order is stored only after provider booking succeeds. A repeat returns an
existing order or reports an earlier attempt that needs verification; it does
not repeat an uncertain provider operation. Before booking, `SELECTFR` rechecks
the chosen flight. `CREATEBR`
uses the tokens returned by that selection. An unavailable flight stops the
booking. If the selected price changed, booking continues and the normalized
selected amount is stored in the order and used for payment.
Offer expiry is independently checked on the server using Temporal instants;
client-side countdowns do not replace this check.
The mismatch log records both normalized integer amounts, the configured
currency and multiplier, without passenger data or provider tokens. Currency
is currently configured, not validated against TTBooking `fareCurrency`.
TTBooking group, itinerary, flight and segment tokens may be strings or
numbers. Numeric zero is a valid token and is forwarded without conversion.
When `CREATEBR` returns `NEW` for both response and booking and a nonempty PNR
but omits `bookingFile.token`, the order is stored as booked with the PNR and no
provider management token. The top-level response token is a request token and
is never substituted. Refresh, cancellation, payment-option listing and payment remain unavailable until
the missing booking token is resolved with TTBooking. The mobile response exposes
`providerManagementAvailable` without exposing the token.
An explicit `BOOKING_NOT_CONFIRMED` response reporting identical buyer and
passenger phones maps to `FLIGHT_BOOKING_PHONE_MUST_DIFFER`; the customer is
directed to support. Raw provider messages are not sent to the client.
For a confirmed rejection containing the generic provider data-validation
message, the API returns `FLIGHT_BOOKING_PASSPORT_DATA_INVALID` and asks the
customer to check passport data. A specific phone rejection takes precedence.
The mobile client resets its key after any error; if a response is missing or
ambiguous, a new key can create a duplicate and the previous outcome must be
checked with the provider before retrying.

Flight order responses keep `totalAmount` as an integer minor-unit string and
`currency` as a separate code for calculations. `formatted` is generated from
`MoneyValueObject`, localized by the backend, rounded to a whole currency unit
and is presentation-only;
clients should display it instead of concatenating the raw amount and currency.

Contact details are loaded from the authenticated customer's profile. A valid
email and international phone number are required before contacting TTBooking.
The legacy `contact` request field is optional and ignored. The backend stores
a contact snapshot on the order. TTBooking `customer.email` uses the buyer's
profile email. The customer name and phone come from dashboard settings; name
and all three phone parts must be set before booking, and phone parts contain
digits only. The legacy email setting is retained in the API but is not used.
Each passenger's saved phone is sent when present. Any passenger falls back to
the customer profile phone when their own phone is missing. Supplied passenger numbers must be valid
international numbers. For Uzbekistan, `+998 90 998 58 50` becomes country
code `998`, area code `90` and phone number `9985850`. The configured provider
contact remains separate from passenger and order contact details.
The adapter also sends each passenger's saved email, falling back to the
customer profile email when absent. The repository's TTBooking document does
not describe the passenger email field, so its provider-side format must be
confirmed against the current TTBooking API.

`book` loads selected traveler documents through the public
`CustomerTravelersService` application API. Decrypted document numbers exist only in
the transient provider call; response DTOs and domain events never contain
them. Provider booking tokens are stored internally and are also excluded from
the mobile response. The customer may receive the PNR/record locator.

Flight-order events contain identifiers and stable non-sensitive facts only.
Notification consumers obtain the immutable contact snapshot through the
restricted `GetFlightOrderNotificationContextUseCase`; email, name and phone
are not copied into the event stream.

Customers manage themselves and family members through
`/api/v1/me/travelers`. Every traveler has an independent relationship,
citizenship and document collection. An order selects a concrete `travelerId`
and `documentId`; ownership is checked against the authenticated customer.
The passenger citizenship sent to the flight provider is copied from the
selected document's issuing country, not from the traveler's profile field.

## Provider boundary

`FlightBookingProviderPort` exposes `book`, `refresh`, `cancel` and
`issueTickets`. Before payment options or a payment URL are returned, the
payments bridge refreshes a booked order through `LOADBOOKING`; a canceled or
expired reservation is not payable. The local
mock adapter supports the complete state flow. The TTBooking adapter maps:

- `CREATEBR` — create the booking;
- `SELECTFR` — recheck the selected flight and obtain booking tokens;
- `LOADBOOKING` — refresh remote status;
- `CANCELBOOKING` — cancel an unissued booking.
- `SELECTFOP` and `ISSUETICKETS` — issue tickets after the verified payment event.

TTBooking enums and domain mappings shared by search and booking live in
`src/integrations/ttbooking`. Raiffeisen payment success publishes
`flight_paid.v1`; the handler issues tickets using the persisted booking token.
The order stores `ticketIssueStatus` and issued ticket numbers separately from
payment status. A paid order without a booking token cannot be issued and needs
TTBooking support to resolve the token.

Payment-success outbox retries may resume a paid order whose ticket issuance
has not started. An issuance in `issuing` or `failed` state is left for manual
provider reconciliation rather than automatically issuing a second time.

`order-flight` does not import the `flights` domain or its use cases. Its
application layer depends on `FlightOfferReaderPort` and
`FlightOfferForOrderContract` from `src/shared/contracts`. The
`src/integrations/flights-order` bridge calls the current `FlightsModule` and
maps its private `FlightOffer` entity to the shared contract. A future HTTP or
message-based adapter can replace that bridge without changing order use
cases.

## Persistence

`flight_orders` stores customer ownership, idempotency key, status, ticket issue
status and numbers, sanitized traveler selection, offer snapshot, amount/currency,
PNR, provider state and booking expiry. Migration
`0041_curvy_white_queen.sql` adds the issuance status and ticket numbers.
Passenger details are copied at booking time into
`order_flight_passangers`; this table has no references to profile travelers or
their documents, so later profile edits or deletion do not alter the order
snapshot. Document numbers use the same AES-256-GCM encryption as profile
documents. The snapshot also stores names, birth date, citizenship, gender and
document metadata. Migration `0036_flight_order_passengers.sql` creates this
table. Passenger details are excluded from ordinary logs. Migration
`0011_flaky_corsair.sql` creates `flight_orders`; migration
`0023_nebulous_patch.sql` adds `payment_pending` and `paid` statuses.
