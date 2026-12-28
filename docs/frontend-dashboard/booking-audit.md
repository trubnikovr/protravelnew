# Booking history

`/booking-audit` is available to administrators with `orders.read`. It lists
booking requests, supplier calls and responses, booking and payment status
transitions, and ticket issuance. Search by order ID includes associated payment
events; actor ID and request ID help connect earlier events before an order
exists. The default view covers 30 days and can include older partitions.
Order details in the flight-order list and the tour-booking screen link to a
pre-filtered history for that order.

An unknown provider outcome is not a rejection; check the supplier before
retrying. Events before the business-audit deployment are not reconstructed.
The API returns identifiers and status codes, not provider payloads or personal
documents. See `docs/backend-api/observability.md` for guarantees and limits.
