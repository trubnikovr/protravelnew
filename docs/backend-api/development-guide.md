# ProTravel Backend API — Development Guide

Before backend work, read:

1. `docs/backend-api/README.md` and this guide;
2. `docs/backend-api/modules/README.md` to identify the owning module;
3. the documentation and source code of every affected module;
4. the relevant sections of `docs/backend-api/architecture.md` and
   `docs/backend-api/summery-tz.md` when architecture or product requirements
   are involved;
5. `docs/architecture.md` and `packages/README.md` when contracts or multiple
   applications are affected.

Module documentation belongs under `docs/backend-api/modules/<module>/`, named
after the owner in `src/modules`. Put component-specific infrastructure docs
under `docs/backend-api/core/`. Update the module index and every affected
owner's documentation when behavior crosses module boundaries.

Backend owns API behavior, domain models, persistence, authentication,
authorization, provider integrations, payments, background jobs and OpenAPI.

Customer checkout can save a traveler and document atomically via
`POST /api/v1/me/travelers/with-document`, add a document with traveler updates
via `POST /api/v1/me/travelers/:travelerId/with-document`, or update both via
`PATCH /api/v1/me/travelers/:travelerId/documents/:documentId`. Each operation
checks customer ownership and commits the related records together.

Не создавайте и не запускайте тесты без отдельного указания пользователя.
Проверки типов, линтер и сборка остаются допустимыми.

When API behavior changes:

- update backend docs and OpenAPI in the same change;
- preserve stable machine-readable error codes;
- notify mobile/admin consumers through shared contracts in `packages`;
- never make mobile or dashboard code the source of truth for authorization.

### List endpoints and pagination

For paginated list endpoints in both mobile and dashboard APIs, use the
owning entrypoint's `BaseListRequestDto`: mobile uses
`src/entrypoints/mobile/common/dto/request/base-list.request.dto.ts`, dashboard
uses `src/entrypoints/dashboard/common/dto/request/base-list.request.dto.ts`.
Both define and validate `page`, `limit`, `sortBy` and `sortDirection`. Use the
local copy directly when the endpoint needs no additional filters; do not
create a new DTO that repeats these fields.

When an endpoint needs its own filters or a restricted sort field, extend
`BaseListRequestDto` and add only the endpoint-specific fields or overrides.
Override defaults or validation only when the endpoint contract requires it,
and keep the corresponding OpenAPI metadata accurate. Repositories must map
sort fields through a whitelist. Return `PaginatedResult` and document the
response with `ApiPaginatedEnvelope` as described in
[API response conventions](api-conventions.md).

Controllers, HTTP guards, locale/auth decorators, request/response DTOs and
API mappers belong to `src/entrypoints/mobile` or `src/entrypoints/dashboard`.
Business logic, database schemas and persistence belong to `src/modules`.
Imports from `src/modules` to `src/entrypoints` are forbidden.

### Dashboard entrypoint structure

Each administrative endpoint area lives in its own directory under
`src/entrypoints/dashboard`. Keep its controller in that directory and separate
request and response DTOs inside `dto/request` and `dto/response`:

```text
src/entrypoints/dashboard/<area>/
├── <area>.controller.ts
└── dto/
    ├── request/
    │   └── <action>.request.dto.ts
    └── response/
        └── <entity>.response.dto.ts
```

Put each DTO in a descriptively named file in the appropriate directory; do not
combine request and response DTOs in one file or define them in a controller.
Create only the DTOs needed by the endpoint. Reuse DTOs from
`src/entrypoints/dashboard/common` only inside dashboard endpoints. Mobile and
dashboard own separate HTTP DTOs and mappers, even when their current shapes
match; do not import contracts from the other entrypoint. Apply this structure
when adding or changing dashboard endpoints. Dashboard
routes use `/api/v1/dashboard`; existing `/api/v1/admin` routes remain
compatibility aliases with the same authentication and permissions.

Every controller action must have a searchable full-route JSDoc immediately
before its HTTP decorator, for example
`/** @see GET /api/v1/dashboard/travel-facts */`. Keep the HTTP method, global
prefix, API version, controller path and action path in that string so IDE
full-text search can locate an endpoint directly.

Implemented business modules must contain a `domain` directory. Domain
entities and Value Objects are the module's outward-facing model; controllers
must not receive Drizzle records. Read `docs/backend-api/domain-modeling.md`
before adding money, images, calendar dates, timestamps or time zones.

Global technical configuration belongs to `src/core`. Add configuration,
logging, database, queue and similar infrastructure through a dedicated core
module and aggregate it in `CoreModule`; do not configure these concerns
directly in `AppModule`.

Use the global `CacheManager` from `core/cache` for shared Redis cache entries
that need coordinated loading. Callers own key names and TTLs. Its distributed
lock is a cache stampede control, not a transaction or a lock for irreversible
operations; Redis outages fall back to loading without cross-replica exclusion.

Notification queue payloads are encrypted with `NOTIFICATION_ENCRYPTION_KEY`
(64 hexadecimal characters). A separate key is mandatory in production. Local
development may fall back to `DOCUMENT_ENCRYPTION_KEY` while the notification
provider is simulated.

## Local commands

The API binds to `0.0.0.0` by default so container deployments can receive
traffic. Set `HOST=127.0.0.1` for a server-side dev process that should only be
reachable locally, such as one accessed through an SSH tunnel.

PostgreSQL and Redis are expected to run as local services during the current
architecture phase. Do not start Docker Compose unless it is requested
explicitly.

- `npm run infra:local:up` — start the local PostgreSQL and Redis Compose
  services from `infra/local/compose.yaml`;
- `npm run infra:local:down` — stop local infrastructure without deleting its
  persistent volumes;
- `npm run backend:dev` — start NestJS in watch mode;
- `npm run backend:typecheck` — strict TypeScript check;
- `npm run backend:lint` — ESLint;
- `npm run backend:db:generate` — generate a Drizzle
  SQL migration from schema changes;
- `npm run backend:db:check` — validate Drizzle
  migration history;
- `npm run backend:db:studio` — start Drizzle Studio;
- `npm run backend:build` — production compilation;
- `npm run backend:db:migrate` — apply database migrations; prints start and
  completion status because Drizzle Kit itself is quiet while migrating.
- `npm run backend:seed:admin` — idempotently create the initial super-admin
  from `ADMIN_SEED_*` variables in `apps/backend-api/.env`.
- `npm run backend:seed:reference` — idempotently import countries, cities and
  airports from `apps/backend-api/seeds/reference`. Run database migrations
  first. The importer preserves legacy IDs, joins airport countries by ISO
  code and creates missing global cities from the airport source.
- `npm run backend:seed:demo` — idempotently create or refresh ten published
  demo tours in different countries and ten demo customer accounts. The seed
  also publishes bundled destination-specific covers for Antalya, Dubai,
  Tbilisi and Baku into local image storage. Run migrations and the reference
  seed first.
- `npm run backend:customer:delete-travelers -- --customer-id=<uuid>` or
  `--phone=<number>` — preview the passenger and document rows belonging to a
  customer. The command is dry-run by default. To delete, repeat with
  `--confirm=<customer-uuid>` using the UUID printed by the preview. It removes
  traveler document rows and travelers in one transaction; the customer and
  order history remain.

Only one record may have the `super_admin` role. PostgreSQL enforces this with
a partial unique index. The domain exposes it as `isSuperAdmin`; this role
always receives every `AdminPermission` and bypasses permission guards.

Admin access tokens contain the administrator `tokenVersion`. The JWT strategy
compares it with `admins.token_version` during its existing administrator
lookup. Incrementing the database value revokes every previously issued token
without an additional query per request. `POST /api/v1/dashboard/auth/revoke-all`
performs this operation for the current administrator.

Do not use `drizzle-kit push` for shared or production databases. Every schema
change must be represented by a generated, reviewed and committed SQL
migration.

Every controller or DTO contract change must regenerate
`packages/api-contract/v1/mobile.openapi.json` or
`packages/api-contract/v1/dashboard.openapi.json`. A new API version gets its own
directory and never overwrites an older contract. The generated JSON must be
committed in the same change as the backend endpoint so mobile and dashboard
can consume a versioned contract.

OpenAPI contracts are generated during NestJS startup from `@nestjs/swagger`
decorators declared directly in controllers and DTOs. Do not maintain a
separate OpenAPI generation script.

The stable Swagger UI URLs are `/api/mobile/docs` and `/api/dashboard/docs`; their
version selector reads separate documents such as
`/api/v1/mobile/openapi.json`. Generated consumers import explicit
`generated/v1` or `generated/v2` modules so both versions can coexist.

## Media uploads

`POST /api/v1/dashboard/files/images` accepts one JPEG, PNG or WebP image up to
10 MB and returns the public image URL. During local development files are
stored under `UPLOAD_DIRECTORY` and served by
`GET /api/v1/files/images/:filename`. Public files are exposed by NestJS
`ServeStaticModule` inside `FilesModule`; they do not belong to the mobile
entrypoint and do not use a controller. `PUBLIC_API_URL` defines the public
origin written into stored tour image URLs.

Relative `UPLOAD_DIRECTORY` values are resolved from `apps/backend-api`; the
local default is `uploads`.

Public image responses explicitly use
`Cross-Origin-Resource-Policy: cross-origin` and
`Access-Control-Allow-Origin: *`. This allows the dashboard, mobile web views
and a future CDN to render public media while Helmet keeps its stricter
same-origin policy for ordinary API responses.

The local adapter is suitable for one development instance. A multi-replica
Kubernetes deployment must replace it with the S3/MinIO adapter or mount a
shared persistent volume; pod-local files are not shared between replicas.

### Mobile image transformation

`GET /api/v1/files/image-transform` accepts `src` and a required named
`preset`. Arbitrary dimensions are intentionally forbidden so clients cannot
create an unbounded number of cached variants. The current `home-card` preset
generates a `600x420` WebP with `cover` through Sharp. New sizes must be added
as backend-owned named presets. Its controller belongs to
`src/entrypoints/mobile/files`, since the mobile client requests this preset
for home-screen tour cards. Dashboard uploads images through its own
`dashboard/files` endpoint and currently uses the original image.

`src` must point to an image previously uploaded under
`/api/v1/files/images/:filename`. Arbitrary external origins are rejected to
prevent SSRF. Generated variants are immutable files under
`UPLOAD_DIRECTORY/image-transforms`; Node streams them from disk and does not
keep a process-level image cache.

The current backend cache key is the hexadecimal SHA-256 digest of:

```text
<source filename>:<preset>:<width>:<height>:<fit>:<WebP quality>
```

For example, the resulting file is stored as
`UPLOAD_DIRECTORY/image-transforms/<sha256>.webp`. This is a transformation
key, not a hash of the source file contents. MD5 is not used. Uploaded image
filenames are immutable UUID-based identifiers, so replacing the contents of
an existing filename is forbidden. A changed source must receive a new
filename. If that invariant is removed later, the cache key must additionally
contain a source content hash or explicit source version.

Nginx must not read or hash the source image on each request. Named presets
also keep the set of possible cached objects bounded. The first
deployment phase should use `proxy_cache` keyed by the normalized complete
transform request URI; a cache miss is proxied to the backend generator. A
future `try_files` setup requires a canonical public variant URL containing
the backend-derived SHA-256 key, for example
`/image-transforms/<sha256>.webp`. Nginx then checks that path and serves the
existing file directly, falling back to the generator only when it is absent.

Production operations must define disk-cache retention limits when the
supported variant set becomes dynamic.

## Flight providers

Flight controllers call application use cases exported by `FlightsModule`.
Provider-specific commands and tokens remain behind `FlightProviderPort`; TTBooking
payloads must not enter entrypoint DTOs. See `docs/backend-api/modules/flights/README.md` for
the synchronous request lifecycle, configuration and current local persistence
constraint.

## Размер методов

- Метод содержит не более 15 непустых строк кода.
- Use case оставляет в `execute()` только последовательность шагов сценария.
- Валидация, построение domain input, вызов провайдера и публикация событий
  выносятся в небольшие private-методы с названиями, описывающими намерение.
- Для `order-flight` ограничение проверяется ESLint-правилом
  `max-lines-per-function`; DTO, Drizzle schema и тесты не считаются методами
  прикладной логики.

Traveler request/response DTOs and `TravelerApiMapper` belong to their owning
mobile or dashboard entrypoint. Keep separate HTTP DTOs and mappers even when
their shapes currently match. Business logic remains in
`CustomerTravelersService`; mobile/dashboard controllers must not duplicate
document encryption or ownership checks.
