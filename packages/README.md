# Shared packages

Здесь хранятся общие артефакты, но не runtime-код приложений:

- OpenAPI schema;
- сгенерированный TypeScript API client;
- общие DTO, если backend использует TypeScript;
- общие lint/TypeScript конфигурации.

Версионированные API-контракты находятся в
[`api-contract`](api-contract/README.md). Каждая версия (`v1`, `v2`) хранится
отдельно, чтобы сгенерированные клиенты могли использовать их одновременно во
время постепенной миграции.

The mobile v1 contract includes the polymorphic hosted-payment request and
response used by both tour bookings and flight orders. Provider webhook
payloads remain backend-private and are not shared customer contracts.

Admin and mobile tour contracts include optional minimum and maximum traveler
counts per booking; the backend validates these bounds.
Mobile tour booking creation accepts a traveler count with optional saved
traveler IDs; existing requests containing IDs alone remain supported.
The mobile contract exposes company information configured by the dashboard.
The tour contracts expose the independently managed hot-tour flag and mobile
featured/hot catalog filters.
The admin contract supports adding and editing booking-specific traveler details.
The dashboard v1 contract also exposes flight order listings and team-wide
review markers and counters for flight and tour orders.
It also exposes today's order/payment totals and the current health score.
The dashboard v1 contract exposes paginated payment transactions and their
order-processing state.

Flight sharing adds `POST /api/v1/flights/offers/{offerId}/share` to the mobile
v1 contract. It returns a public URL and expiry; the URL serves backend-rendered
HTML and is intentionally not part of the JSON client contract.

The mobile traveler contract includes atomic traveler-and-document creation,
addition and editing operations shared by flight and tour checkout.

The admin v1 contract exposes a super-administrator-only TTBooking exchange
journal with paginated metadata and separately audited payload access.

The mobile and dashboard v1 news list contracts accept `page` and `limit`
and return pagination metadata, with a default page size of 10.

Flight order creation reads contact details from the authenticated profile.
The mobile flight-order response includes `providerManagementAvailable`, so
clients can display created bookings that still require provider follow-up.
The old `contact` request field is optional and ignored for compatibility.
The preferred v1 endpoints are `POST /api/v1/flights/search` and
`POST /api/v1/flight-orders/create-flight-order`; their former paths remain
available and are marked deprecated.

Tour detail contracts expose hotel and restaurant name lists for both tour types.

The mobile news unread-status response also contains active system messages;
their types include info, warning and alert, with legacy error retained.

The dashboard booking-audit contract exposes provider-neutral booking, ticket
and payment events with bounded filters and pagination. Raw supplier payloads
are not part of this contract.
