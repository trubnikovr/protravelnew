/**
 * @format
 */
/* global __MOBILE_SENTRY_DSN__ */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import * as Sentry from '@sentry/react-native';

const sentryDsn = typeof __MOBILE_SENTRY_DSN__ === 'string' ? __MOBILE_SENTRY_DSN__ : '';
Sentry.init({
  dsn: sentryDsn || undefined,
  enabled: Boolean(sentryDsn),
  environment: __DEV__ ? 'development' : 'production',
  tracesSampleRate: __DEV__ ? 1 : 0.1,
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1,
  integrations: [Sentry.mobileReplayIntegration({ maskAllText: true, maskAllImages: true, maskAllVectors: true })],
  dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
  beforeBreadcrumb(breadcrumb) {
    return ['console', 'fetch', 'xhr'].includes(breadcrumb.category ?? '') ? null : breadcrumb;
  },
  beforeSend(event) {
    if (event.request) delete event.request;
    delete event.user;
    return event;
  },
});

AppRegistry.registerComponent(appName, () => Sentry.wrap(App));
