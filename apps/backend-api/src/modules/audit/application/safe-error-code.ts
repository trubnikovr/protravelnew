import { HttpException } from '@nestjs/common';

/** Never persist error messages or arbitrary provider payloads in business audit. */
export function safeErrorCode(error: unknown): string | null {
  const body = error instanceof HttpException ? error.getResponse() : null;
  const code = body && typeof body === 'object' && 'code' in body ? body.code : null;
  return typeof code === 'string' && /^[A-Z0-9_]{1,100}$/.test(code) ? code : null;
}
