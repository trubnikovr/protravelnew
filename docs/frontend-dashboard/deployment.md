# Admin dashboard deployment configuration

## Local development

The API base URL defaults to `http://localhost:3000`. It can be overridden at
Vite build/dev time:

```dotenv
VITE_API_URL=http://localhost:3000
VITE_SENTRY_DSN=
```

For temporary development through the server IP, bind the dashboard and API to
`0.0.0.0`, allow the dashboard origin in backend CORS, and set `VITE_API_URL`
to the API's public address, for example `http://157.22.140.87:3000`. The browser
cannot resolve a Kubernetes-only service name. Direct IP access uses plain HTTP
and is intended only for development; production should use HTTPS through a
public Ingress or a same-origin reverse proxy.

The `caravantur-dashboard` Sentry project receives browser errors. Local Vite
can use `VITE_SENTRY_DSN`; the single-server deployment uses the public
`sentryDsn` runtime config. Tracing samples 100% in development and 10% in
production. Error-triggered session replay masks text, inputs and media; it is
disabled for ordinary sessions. User information, HTTP bodies, headers,
cookies, query parameters and console/network breadcrumbs are excluded. Do
not put credentials or sensitive data into exception messages.

For readable production stacks, provide the Sentry organization CI token as
GitHub Actions secret `SENTRY_AUTH_TOKEN`. The dashboard image build uses a
BuildKit secret and uploads hidden source maps when the token is available;
the upload is skipped when it is absent. The image build uses the Git SHA as
the Sentry release. Never put that token in Vite variables or runtime config.

## Runtime configuration and Kubernetes

Vite normally embeds environment variables during build. To reuse one frontend
image in multiple environments, the dashboard first reads runtime configuration
from `/config.js`:

```js
window.__PROTRAVEL_CONFIG__ = {
  apiUrl: "https://api.protravel.uz",
};
```

Resolution order is:

1. `window.__PROTRAVEL_CONFIG__.apiUrl`;
2. `VITE_API_URL` embedded by Vite;
3. `http://localhost:3000`.

Kubernetes can provide the file through a `ConfigMap` and mount it over the
web-server's `/usr/share/nginx/html/config.js`. A Deployment may also inject
backend settings into the backend container through `envFrom` with a ConfigMap
and Secret.

`config.js` is downloaded by every browser and is public. Never put database
passwords, JWT secrets or provider credentials in it. Such values belong only
in backend Kubernetes Secrets. Kubernetes service discovery may give the
backend an internal URL such as `http://backend-api:3000`; browser-facing
frontend configuration must use a URL resolvable by the user's browser, usually
an Ingress address such as `https://api.protravel.uz` or the same-origin `/api`.
