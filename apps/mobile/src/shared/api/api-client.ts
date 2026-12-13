import { ApiRequestError, getApiErrorMessage } from './api-errors';
export { ApiRequestError } from './api-errors';
import { Platform } from 'react-native';
import { setConnectionUnavailable } from './connection-state';
import {
  clearAuthSession,
  getAuthSession,
} from './auth-session';
import { i18n } from '../i18n';

const developmentHost = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

declare const __MOBILE_API_BASE_URL__: string;

const configuredApiUrl = __MOBILE_API_BASE_URL__.trim().replace(/\/+$/, '');
if (!configuredApiUrl && !__DEV__) {
  throw new Error('API_BASE_URL must be configured in apps/mobile/.env for release builds');
}

export const API_BASE_URL = configuredApiUrl || `http://${developmentHost}:3000/api/v1`;

type ApiResponseMeta = {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ApiEnvelope<T, TMeta extends object = object> = {
  data: T;
  meta?: ApiResponseMeta & TMeta;
};

type ApiErrorEnvelope = {
  error?: {
    code?: string;
    message?: string;
  };
  message?: string | string[];
};

function responseError(body: ApiErrorEnvelope | null, status: number) {
  const error = new ApiRequestError('', status, body?.error?.code);
  error.message = getApiErrorMessage(error);
  return error;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  return readResponse<T>(await send(path, options));
}

export async function apiRequestWithMeta<T, TMeta extends object = object>(
  path: string,
  options: RequestInit = {},
): Promise<ApiEnvelope<T, TMeta>> {
  return readEnvelope<T, TMeta>(await send(path, options));
}

// Search providers can take longer than ordinary data requests.
const REQUEST_TIMEOUT_MS = 60_000;

async function connectionFetch(url: string, options: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (options.signal?.aborted) controller.abort();
  options.signal?.addEventListener('abort', abort);
  const timeout = setTimeout(abort, REQUEST_TIMEOUT_MS);
  try {
    if (__DEV__) {
      const parsedUrl = new URL(url);
      console.info(`[API] --> ${options.method ?? 'GET'} ${parsedUrl.origin}${parsedUrl.pathname}`, {
        headers: debugHeaders(options.headers),
        body: debugBody(options.body),
      });
    }
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (__DEV__) {
      const method = options.method ?? 'GET';
      const parsedUrl = new URL(response.url || url);
      const requestUrl = `${parsedUrl.origin}${parsedUrl.pathname}`;
      if (response.ok) {
        console.info(`[API] <-- ${method} ${response.status} ${requestUrl}`, {
          body: await response.clone().json().catch(() => null),
        });
      } else {
        const errorBody = await response.clone().json().catch(() => null) as {
          error?: { code?: string; message?: string | string[] };
          message?: string | string[];
        } | null;
        const errorCode = errorBody?.error?.code;
        const errorMessage = errorBody?.error?.message ?? errorBody?.message;
        console.error(`[API] <-- ${method} ${response.status} ${requestUrl}`, {
          code: errorCode ?? 'UNKNOWN_API_ERROR',
          message: Array.isArray(errorMessage)
            ? errorMessage.join('; ')
            : errorMessage ?? 'No error message in response',
          body: errorBody,
        });
      }
    }
    setConnectionUnavailable(response.status >= 500 && response.status < 600);
    return response;
  } catch (error) {
    if (options.signal?.aborted || error instanceof ApiRequestError) throw error;
    if (__DEV__) {
      console.error('[API] Network request failed', {
        method: options.method ?? 'GET',
        url: url.split('?')[0],
        error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
      });
    }
    setConnectionUnavailable(false);
    throw new ApiRequestError(i18n.t('common.connectionUnavailable'), 0, 'CONNECTION_UNAVAILABLE');
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener('abort', abort);
  }
}

function debugHeaders(headers?: RequestInit['headers']): Record<string, string> {
  const result: Record<string, string> = {};
  new Headers(headers).forEach((value, key) => {
    result[key] = key.toLowerCase() === 'authorization' ? 'Bearer [REDACTED]' : value;
  });
  return result;
}

function debugBody(body: RequestInit['body']): unknown {
  if (typeof body !== 'string') return body == null ? null : '[non-text body]';
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

async function send(path: string, options: RequestInit) {
  const accessToken = getAuthSession()?.accessToken;
  const response = await connectionFetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: options.credentials ?? 'include',
    headers: {
      Accept: 'application/json',
      'Accept-Language': i18n.resolvedLanguage ?? i18n.language ?? 'ru',
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers,
    },
  });
  return response;
}

async function readResponse<T>(response: Response): Promise<T> {
  return (await readEnvelope<T>(response)).data;
}

async function readEnvelope<T, TMeta extends object = object>(
  response: Response,
): Promise<ApiEnvelope<T, TMeta>> {
  if (response.status === 401 && getAuthSession()) {
    await clearAuthSession();
  }
  const body = await response.json().catch(() => null) as
    (ApiEnvelope<T, TMeta> & ApiErrorEnvelope) | null;
  if (!response.ok) throw responseError(body, response.status);
  if (!body || typeof body !== 'object' || !('data' in body)) {
    throw responseError(null, response.status);
  }
  return body;
}

