# Customer authentication

Customer authentication is isolated from admin authentication under
`src/modules/customer-auth`. Customers have no password and no separate
registration endpoint.

The module does not import `CustomersService`, `CustomerRecord`, `Customer` or
`UserStatus`. It owns `CustomerAuthenticationAccountPort` and receives the
purpose-specific `CustomerAuthenticationContract` from
`src/shared/contracts/customer` through the `customer-auth-customers` bridge.
It contains identity, current first and last name, phone and status; these
fields are never copied into customer domain events.

## Flow

1. `POST /api/v1/auth/login` accepts an E.164 phone number.
2. `RequestCustomerLoginCodeUseCase` creates a five-minute challenge and calls
   `CustomerSmsSenderPort`.
3. With `SMS_PROVIDER=smspilot`, the backend generates a random four-digit code
   and sends it through SMSPilot over HTTPS. The code is not returned to the
   client. With `SMS_PROVIDER=mock`, no SMS is sent and the login response
   contains `developmentCode: "4322"` for local development.
4. `POST /api/v1/auth/verify` accepts `verificationId` and `code`.
5. `VerifyCustomerLoginCodeUseCase` consumes the challenge, finds the customer
   by phone or creates one, then returns a non-expiring access token.

For local and operator-assisted access, `4322` is also accepted as a fallback
verification code for any active challenge, including when `SMS_PROVIDER=smspilot`.
Set `CUSTOMER_AUTH_FALLBACK_CODE` to override it. This fallback still requires a
valid, unexpired `verificationId` and is subject to the challenge attempt limit.
Because a shared fallback weakens SMS verification, configure a private value
and restrict this behavior before exposing the API to untrusted users.
If SMS delivery fails outside production, the login endpoint still returns the
challenge with `developmentCode` set to the fallback so local login can continue.
Production continues to return the SMS delivery error.

Customer access tokens contain `scope: customer` and have no `exp` claim. They
are validated by the named `customer-jwt` strategy using
`CUSTOMER_JWT_ACCESS_SECRET`. The strategy loads the current authentication
contract on every protected request, rejects missing or blocked customers and
exposes current names through `AuthenticatedCustomer` without embedding
mutable profile data in the JWT. Blocking a customer revokes access immediately;
rotating the access secret invalidates every customer session. Admin tokens use
a different strategy, scope, secret and expiration policy.

The mobile app does not use refresh tokens. `POST /api/v1/auth/refresh` remains
temporarily available for sessions issued by older backend versions; new
sessions do not contain refresh tokens.

Configure `SMSPILOT_API_KEY` as a secret, optionally set `SMSPILOT_FROM` to an
approved sender name, and use `SMSPILOT_TIMEOUT_MS` to control the request
timeout. See https://smspilot.ru/apikey.php?tab=api1. An accepted request does
not guarantee delivery; delivery tracking is not implemented.

Each challenge permits five incorrect verification attempts. The in-memory
challenge repository is temporary and is not suitable for multiple replicas or
process restarts. Replace it with shared storage and add per-phone sending
limits and delivery tracking before production.

`developmentCode` belongs only to the mock adapter. A production SMS adapter
returns no generated code to the client; the configured fallback remains a
separate verification path.
