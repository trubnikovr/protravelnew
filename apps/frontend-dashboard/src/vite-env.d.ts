/// <reference types="vite/client" />

interface Window {
  __PROTRAVEL_CONFIG__?: {
    apiUrl?: string;
    sentryDsn?: string;
  };
}

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_SENTRY_RELEASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
