# Payments

`payments` owns hosted customer payments independently from tour and flight
orders. A payment references a payable through `payableType` and `payableId`;
the integration bridge resolves ownership, current status, immutable amount
and expiry without importing order persistence into the payment module.

## Customer API

All endpoints require a customer JWT. Creation also requires an
`Idempotency-Key` header (maximum 128 characters):

```text
POST /api/v1/me/payments/options
POST /api/v1/me/payments
GET  /api/v1/me/payments/{id}
```

Creation accepts `tour_booking` or `flight_order`. Only a confirmed tour
booking or a booked flight order owned by the authenticated customer can be
paid. Amounts are resolved from the stored server snapshot; the Raiffeisen
adapter currently accepts RUB only. For flight orders, resolving a payable
subject first calls TTBooking `LOADBOOKING` and checks its current status and
ticketing deadline. An order without `bookingFile.token` cannot be checked or
paid.

`POST /options` returns an extensible array of payment methods with an
`imageKey` for mobile presentation. The app creates a hosted order only after
the customer chooses one method, so it does not create parallel invoices for
the same flight. The create response contains the selected hosted `paymentUrl`.
Mobile opens it with
`SFSafariViewController`/Chrome Custom Tabs and returns through
`protravel://payments/result`; card data never enters the application. Flight
payment forms are restricted to the selected method. A browser return is
only a UI signal: only a verified provider webhook can mark a real payment as
successful.

## Raiffeisen integration

```text
PAYMENT_PROVIDER=raiffeisen
PAYMENT_RETURN_URL=protravel://payments/result
RAIFFEISEN_BASE_URL=https://pay.raif.ru
RAIFFEISEN_PUBLIC_ID=...
RAIFFEISEN_SECRET_KEY=...
RAIFFEISEN_TIMEOUT_MS=15000
```

Use `https://pay-test.raif.ru` outside production. The provider creates one
hosted order with the selected `paymentMethods` value. The webhook endpoint
is deliberately excluded from customer OpenAPI:

```text
POST /api/v1/webhooks/payments/raiffeisen
X-Api-Signature-SHA256: <HMAC-SHA256>
```

The signature is verified before processing. Provider `publicId`, order ID
and exact minor-unit amount must match the stored payment. A successful payment,
its webhook record and an outbox record are persisted in one database transaction.
Repeated notifications do not create additional success events. A background
worker retries pending order updates and coordinates competing workers in
PostgreSQL; failures remain visible as pending outbox records.

Successful processing publishes and awaits `payment.succeeded.v1`. The bridge
moves `tour_booking` from `awaiting_payment` to `paid`, or `flight_order` from
`payment_pending` to `paid`. Flight payment publishes `flight_paid.v1`; the
order-flight handler issues tickets through TTBooking `SELECTFOP` and
`ISSUETICKETS`, then stores the ticket status and numbers. Issuance never trusts
a mobile browser return.

## Local mode and persistence

`PAYMENT_PROVIDER=mock` completes payment and publishes the same event without
an external bank. Migration `0023_nebulous_patch.sql` adds `payments`,
`payment_webhooks`, payment enums and order statuses. Refund statuses are
reserved; refund commands and dashboard controls are not implemented yet.

Successful payment processing uses a durable outbox. For flights, the order
is marked paid before ticket issuance. An issuance that is `issuing` or
`failed` is not automatically repeated after an uncertain provider result:
staff must reconcile it with TTBooking. Existing successful payments created
before the outbox migration are not replayed automatically; their processing
state needs manual review. Provider reconciliation and operational alerting
are still needed before accepting live payments.

Dashboard `GET /api/v1/dashboard/orders/transactions` requires `orders.read` and
returns paginated payments and order-processing state without payment URLs or
raw webhook payloads. It is a payment history, not a bank reconciliation ledger.
