# ProTravel backend observability

The observability stack is optional and must never become a runtime dependency
of an API request.

## Signals

- OpenTelemetry auto-instruments inbound/outbound HTTP, PostgreSQL, Redis and
  supported Node.js libraries;
- OTLP traces are stored by Tempo;
- Pino/OpenTelemetry logs are stored by Loki;
- OTLP metrics are exposed to Prometheus by the Collector;
- Grafana provisions Prometheus, Loki and Tempo as data sources.
- Sentry captures unhandled backend exceptions when `SENTRY_DSN` is configured.
- The CaravanTour Sentry backend project is `caravantur-backend`. Configure its
  DSN using `SENTRY_DSN` in the server's private Kubernetes Secret; the DSN is
  not an authentication token. Development samples traces at 100% unless an
  explicit rate is configured; the production overlay retains its 0% default.
  Request bodies, headers, cookies, URL query data, user data and console/HTTP
  breadcrumbs are excluded from collection. Error messages can still contain
  sensitive content, so review and sanitize errors before reporting them.
  Personal data is not sent by default, and Sentry performance tracing is
  disabled because OpenTelemetry owns distributed tracing.

The backend sends all telemetry only to the OpenTelemetry Collector using
batch exporters. Export failures are handled in the background and do not
change controller responses.

In development, `pino-pretty` renders HTTP access logs as concise single-line
messages (`METHOD URL STATUS DURATION`) and hides the expanded request/response
objects from the terminal. This formatting is transport-only: OpenTelemetry
still receives the original structured Pino record and exports it through the
Collector to Loki. The repository does not currently use Grafana Alloy.
Set `LOG_FORMAT=json` to emit structured Pino JSON even when the application is
running in development mode; `auto` retains the default per-environment format.
The optional `OTEL_LOGS_ENDPOINT` overrides the OTLP log URL independently of
the traces and metrics endpoint. A private single-server VictoriaLogs deployment
is described in `infra/kubernetes/one-server/victorialogs.md`; it is not enabled
automatically.

Application code logs only through the transient `AppLogger` facade. The
facade publishes an `application.log.v1` event and performs no logging I/O.
The asynchronous `WriteAppLogToPinoEventHandler` in `core/logging/handlers`
is the single writer to Pino, keeping
the side effect outside application and domain services. HTTP access logging
uses the same facade; `pino-http` retains request context and correlation but
has its direct auto-logging disabled.
Public flight-share tokens are redacted from access-log paths; query strings
are omitted because they can contain personal data or credentials.

TTBooking flight search and booking failures log the provider command, HTTP status and a
bounded, sanitized provider response, including its status and error messages.
Incomplete selection responses are logged as well. Transport errors record
their error type and code. Request context supplies correlation identifiers;
credentials, passenger details, contact data and booking tokens are redacted
before diagnostic response data reaches the logger. Raw request and response
bodies are not printed to stdout, including in development. Exchange metadata
uses the structured application logger; authorized operators can inspect
encrypted journal entries using the access-controlled tools below.

## Booking business audit

`business_audit` records booking requests, provider operations and results,
booking, ticket issuance and payment status changes. It is independent of any
particular provider. Records contain IDs, actor, provider, bounded result code,
status, duration and request ID; raw responses, tokens, traveler documents and
contact data are excluded. A booking ID is allocated before validation so early
events and later order events can be read together; payment records additionally
reference their booking/order. A reused idempotent request links its temporary
attempt ID to the existing order and can also be followed by request ID.

The dashboard endpoint `GET /api/v1/dashboard/booking-audit` requires
`orders.read` and supports filtering by entity ID, actor ID and request ID. Its
default window is 30 days; increasing `days` includes older partitions. Existing
actions from before deployment are not backfilled.

The table is range-partitioned by UTC month, with a composite primary key that
includes `occurred_at`. Migration `0048` creates monthly partitions for the
current month and 14 months ahead, plus a default partition. The app creates
future partitions at startup and daily; failures are logged via Pino. Default
partition rows prevent data loss if maintenance falls behind, but must be moved
by an operator before a matching monthly partition can be created. No partitions
are automatically deleted; decide a retention period and backup policy first.
The database role needs permission to create partitions. The SQL migration owns
the partitioning and maintenance function because Drizzle cannot model them.

Booking and payment state changes are written in the same transaction as their
business rows. Provider request/response audit records and early request failures
are best effort: a database failure is logged but does not hide a provider result
or interrupt a booking after a provider may have accepted it. A provider timeout
or unclassified error is `unknown`, not a confirmed rejection. If a provider
response is recorded but no order follows, reconcile it before retrying. Existing
tour bookings are local pending requests and do not yet call an external tour
provider. Other booking operations not listed here are not audited yet.

## TTBooking exchange journal

The TTBooking integration owns `ttbooking_exchange_log`, an encrypted PostgreSQL
journal separate from Pino. All booking-provider exchanges (including selection,
creation, refresh and cancellation) are saved; search and fare-rule exchanges are
saved on HTTP, parsing or transport failures. Recording a booking request as
`pending` begins before sending, then the record is updated with the raw response or error. A pending
record after interruption does not indicate whether TTBooking processed it.
Request credentials and signing hashes are excluded; provider tokens and personal
data remain inside the encrypted payload. Writes run in the background, so database
failures do not delay or change the provider result; process interruption or storage
failure may lose a record or leave it pending. The journal is best effort.

Migration `0039_ttbooking_exchange_journal` creates the range-partitioned table
and its maintenance function. Partitions are monthly in UTC, created ahead of
time at migration, startup and daily at 03:00 UTC. The application database role
needs permission to create and drop partitions. A completed month is dropped only
when its end is at least one year old, so retention is approximately 12–13 months.
This custom PostgreSQL partitioned schema is managed by its SQL migration rather
than the Drizzle schema generator. Backups have their own retention lifecycle.

Set `TTBOOKING_LOG_ENCRYPTION_KEY` to a dedicated 64-character hex key. If it is
empty, the existing `DOCUMENT_ENCRYPTION_KEY` is used. Keep the key available for
as long as the records and backups are needed; changing it makes existing records
unreadable unless they are re-encrypted. Apply the database migration before
using the journal. A storage or partition maintenance failure appears in Pino.

Operators with database and encryption-key access can list the latest 100 records
for the last seven days, list one UTC day, or decrypt one record:

```sh
npm run ttbooking:exchanges --workspace @protravel/backend-api -- list
npm run ttbooking:exchanges --workspace @protravel/backend-api -- list 2026-12-11
npm run ttbooking:exchanges --workspace @protravel/backend-api -- show <exchange-uuid>
```

The `show` command records the operating-system username in
`ttbooking_exchange_log_access` before printing decrypted content. It is an
operator tool, not an application authorization boundary: direct database/key
access must be restricted separately and output may contain sensitive data.

The admin API also exposes `GET /api/v1/dashboard/ttbooking-exchanges` and
`GET /api/v1/dashboard/ttbooking-exchanges/:id`. Both require a super-administrator.
The list contains only metadata and supports UTC-day filtering and pagination.
Opening a record decrypts its payload and inserts the administrator ID into
`ttbooking_exchange_log_access`; the response uses `Cache-Control: no-store`.

## Correlation

Pino records produced inside an HTTP request contain the optional correlation
fields `trace_id`, `span_id` and `requestId`. Authenticated requests also carry
the verified JWT identity as `userId` and `actorType` (`customer` or `admin`);
PII such as phone, email and names is not added. Public requests and background
work may legitimately omit identity or trace fields.

`HttpAccessLogInterceptor` captures this context once and stores it in
`LogContext` backed by `AsyncLocalStorage`. `AppLogger` merges the current
context into every application log event, so use cases must not add tracing
fields to domain input or pass them through method signatures. HTTP response
metadata contains `traceId`, and Grafana's Loki data source defines a derived
field linking the log trace ID to Tempo.

## Health behavior

`/api/v1/health` checks Grafana, Collector, Tempo, Loki and Prometheus with a
short timeout. These components have `required: false` and `weight: 0`:

- an outage is visible in health output;
- an outage does not reduce the core score;
- checks execute only for the health request;
- normal API requests never call Grafana or another observability service.

Configuration-as-code lives in `infra/observability`. Docker Compose is not
part of the current architecture phase.
