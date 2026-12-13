# ProTravel API response conventions

All JSON endpoints use a single response contract produced by the global
`ResponseEnvelopeInterceptor`. Controllers return only their response DTO and
must not construct the envelope manually.

## Success

```json
{
  "data": {
    "id": "c4bd9c70-6d41-4db1-9525-d7e7d8fa7512"
  },
  "meta": {
    "timestamp": "2026-08-03T10:00:00.000Z",
    "path": "/api/v1/dashboard/me",
    "statusCode": 200,
    "requestId": "local-request-id",
    "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"
  }
}
```

`traceId` is optional when OpenTelemetry is disabled. `requestId` always
identifies the local HTTP request; `traceId` correlates distributed work.

## Pagination

```json
{
  "data": [],
  "meta": {
    "timestamp": "2026-08-03T10:00:00.000Z",
    "path": "/api/v1/dashboard/users?page=1&limit=20",
    "statusCode": 200,
    "requestId": "local-request-id",
    "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 0,
      "totalPages": 0
    }
  }
}
```

Pagination values belong to `meta.pagination`; list items remain in `data`.
Controllers return `new PaginatedResult(items, pagination)` and the global
interceptor places both parts into the contract shown above.

Paginated list endpoints must use `BaseListRequestDto` from the owning API
entrypoint's common directory (`mobile/common` or `dashboard/common`), which
provides `page`, `limit`, `sortBy` and `sortDirection` with validation and
defaults.
Use it directly if no extra filters are needed. Otherwise extend it and declare
only endpoint-specific filters or required overrides; do not recreate the
shared pagination fields in a separate DTO. When sorting is supported, restrict
`sortBy` to the endpoint's allowed values and map them through a repository
whitelist; never interpolate a client-supplied column name into SQL. Use
`ApiPaginatedEnvelope` for the OpenAPI response.

Dates, money, images and time zones follow the shared contracts documented in
[`domain-modeling.md`](domain-modeling.md).

## Error

Errors are produced by the global `AllExceptionsFilter`:

```json
{
  "error": {
    "code": "ADMIN_NOT_FOUND",
    "message": "Administrator not found",
    "details": null
  },
  "meta": {
    "timestamp": "2026-08-03T10:00:00.000Z",
    "path": "/api/v1/dashboard/me",
    "statusCode": 404,
    "requestId": "local-request-id",
    "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"
  }
}
```

Rules:

- `error.code` is stable and machine-readable;
- `error.message` is safe for the API consumer;
- validation failures use `details.validationErrors`;
- raw exception messages, credentials and provider payloads are never exposed;
- unknown errors use `HTTP_500` and are logged with request/trace context.

Known application errors are localized by the backend from
`Accept-Language`. Supported values are `ru`, `uz` and `en`, including regional
forms such as `ru-RU`. `error.code` and `details` do not depend on language;
clients must branch on the stable code and display the backend-provided
`message`. Unsupported or missing languages fall back to Russian.

`Accept-Language` is declared once as a global OpenAPI header parameter in
`core/swagger/swagger.ts`; controllers must not repeat `@ApiHeader` for it.
At runtime `core/http/request/request-locale.ts` is the single parser used by
`@CurrentLocale()` and the global exception filter. A locale middleware is not
required because parsing does not mutate request state.

## Exceptions

- HTTP `204` responses have no body;
- downloads, streams and provider webhooks that require an exact raw response
  use `@RawResponse()`;
- Swagger UI and generated contracts describe the same envelope through
  `@ApiOkEnvelope(ResponseDto)`, `@ApiEnvelope(ResponseDto, status)` and
  `@ApiErrorEnvelope(status)`;
- request DTO, response DTO and API mapper remain mandatory for entrypoints.
