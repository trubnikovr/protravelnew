import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import "@/app/styles/globals.css";
import "@/shared/i18n/i18n";
import * as Sentry from "@sentry/react";

const sentryDsn = window.__PROTRAVEL_CONFIG__?.sentryDsn ?? import.meta.env.VITE_SENTRY_DSN;
Sentry.init({
  dsn: sentryDsn || undefined,
  enabled: Boolean(sentryDsn),
  environment: import.meta.env.DEV ? "development" : "production",
  release: import.meta.env.VITE_SENTRY_RELEASE || undefined,
  tracesSampleRate: import.meta.env.DEV ? 1 : 0.1,
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1,
  integrations: [Sentry.browserTracingIntegration(), Sentry.replayIntegration({ maskAllText: true, maskAllInputs: true, blockAllMedia: true })],
  tracePropagationTargets: [],
  dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
  beforeBreadcrumb(breadcrumb) {
    return ["console", "fetch", "xhr"].includes(breadcrumb.category ?? "") ? null : breadcrumb;
  },
  beforeSend(event) {
    delete event.request;
    delete event.user;
    return event;
  },
});

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element was not found");
}

createRoot(root, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <StrictMode>
    <App />
  </StrictMode>
);
