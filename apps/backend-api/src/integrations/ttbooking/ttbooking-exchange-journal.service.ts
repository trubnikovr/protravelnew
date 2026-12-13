import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { createCipheriv, randomBytes, randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { POSTGRES_POOL } from '@core/database/database.constants';
import { AppLogger } from '@core/logging/app-logger';
import { LogContext } from '@core/logging/log-context';

type StoredError = { name: string; message: string; code?: string };
export type TtbookingExchange = {
  id: string;
  createdAt: Date;
  requestId?: string;
  command: string;
  startedAt: number;
  request: unknown;
  endpoint: string;
  responseBody?: string;
  httpStatus?: number;
  error?: StoredError;
  persisted: boolean;
  pending?: Promise<boolean>;
  captureSuccess: boolean;
};

@Injectable()
export class TtbookingExchangeJournal implements OnModuleInit {
  constructor(
    @Inject(POSTGRES_POOL) private readonly pool: Pool,
    private readonly config: ConfigService,
    private readonly logger: AppLogger,
    private readonly logContext: LogContext,
  ) { this.logger.setContext(TtbookingExchangeJournal.name); }

  onModuleInit(): void { void this.maintainPartitions(); }

  @Cron('0 3 * * *', { timeZone: 'UTC' })
  async maintainPartitions(): Promise<void> {
    try { await this.pool.query('SELECT maintain_ttbooking_exchange_partitions()'); }
    catch { this.logger.error({}, 'TTBooking exchange journal partition maintenance failed'); }
  }

  begin(command: string, endpoint: string, body: unknown, captureSuccess: boolean): TtbookingExchange {
    const exchange: TtbookingExchange = {
      id: randomUUID(), createdAt: new Date(), requestId: this.logContext.current().requestId,
      command, endpoint: this.safeEndpoint(endpoint), startedAt: performance.now(), request: this.withoutCredentials(body), persisted: false, captureSuccess,
    };
    if (this.config.get<string>('NODE_ENV') === 'development') {
      console.log('[TTBooking] request', {exchangeId: exchange.id, requestId: exchange.requestId, command, endpoint: exchange.endpoint, request: exchange.request});
    }
    if (captureSuccess) exchange.pending = this.insert(exchange, 'pending');
    return exchange;
  }

  setResponse(exchange: TtbookingExchange, status: number, raw: string): void {
    exchange.httpStatus = status;
    exchange.responseBody = raw;
  }

  setError(exchange: TtbookingExchange, error: unknown): void {
    const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
    exchange.error = {
      name: error instanceof Error ? error.name : 'UnknownError',
      message: cause instanceof Error ? cause.message : 'Unknown error',
      ...(cause && typeof cause === 'object' && 'code' in cause && typeof cause.code === 'string' ? {code: cause.code} : {}),
    };
  }

  finish(exchange: TtbookingExchange): void {
    if (this.config.get<string>('NODE_ENV') === 'development') {
      console.log('[TTBooking] response', {exchangeId: exchange.id, command: exchange.command, status: exchange.httpStatus, response: this.consoleResponse(exchange.responseBody), error: exchange.error});
    }
    if (!exchange.captureSuccess && !exchange.error) return;
    void this.persistFinished(exchange);
  }

  private async persistFinished(exchange: TtbookingExchange): Promise<void> {
    exchange.persisted = await (exchange.pending ?? Promise.resolve(false));
    const state = exchange.error ? 'failed' : 'completed';
    if (!exchange.persisted) { await this.insert(exchange, state); return; }
    try {
      const encrypted = this.encrypt(exchange);
      await this.pool.query(
        'UPDATE ttbooking_exchange_log SET state=$1, http_status=$2, duration_ms=$3, payload_ciphertext=$4, payload_iv=$5, payload_auth_tag=$6 WHERE created_at=$7 AND id=$8',
        [state, exchange.httpStatus ?? null, Math.round(performance.now() - exchange.startedAt), encrypted.ciphertext, encrypted.iv, encrypted.tag, exchange.createdAt, exchange.id],
      );
    } catch (error) { this.logFailure(exchange, error); }
  }

  private async insert(exchange: TtbookingExchange, state: string): Promise<boolean> {
    try {
      const encrypted = this.encrypt(exchange);
      await this.pool.query(
        'INSERT INTO ttbooking_exchange_log (id, created_at, request_id, command, state, http_status, duration_ms, payload_ciphertext, payload_iv, payload_auth_tag) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
        [exchange.id, exchange.createdAt, exchange.requestId ?? null, exchange.command, state, exchange.httpStatus ?? null, state === 'pending' ? null : Math.round(performance.now() - exchange.startedAt), encrypted.ciphertext, encrypted.iv, encrypted.tag],
      );
      return true;
    } catch (error) { this.logFailure(exchange, error); return false; }
  }

  private encrypt(exchange: TtbookingExchange): {ciphertext: string; iv: string; tag: string} {
    const key = this.config.get<string>('TTBOOKING_LOG_ENCRYPTION_KEY') || this.config.getOrThrow<string>('DOCUMENT_ENCRYPTION_KEY');
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', Buffer.from(key, 'hex'), iv);
    const payload = JSON.stringify({endpoint: exchange.endpoint, request: exchange.request, responseBody: exchange.responseBody ?? null, error: exchange.error ?? null});
    const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
    return {ciphertext: ciphertext.toString('base64'), iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64')};
  }

  private withoutCredentials(body: unknown): unknown {
    const parsed = JSON.parse(JSON.stringify(body)) as Record<string, unknown>;
    const context = parsed.context;
    if (context && typeof context === 'object') {
      for (const key of ['hash', 'password', 'secret', 'signature']) {
        if (key in context) (context as Record<string, unknown>)[key] = '[REDACTED]';
      }
    }
    return parsed;
  }

  private safeEndpoint(value: string): string {
    try {
      const url = new URL(value);
      url.username = '';
      url.password = '';
      for (const key of [...url.searchParams.keys()]) {
        if (/password|token|secret|signature|hash|key/i.test(key)) url.searchParams.set(key, '[REDACTED]');
      }
      return url.toString();
    } catch {
      return '[invalid URL]';
    }
  }

  private consoleResponse(raw?: string): unknown {
    if (raw === undefined) return undefined;
    try { return JSON.parse(raw) as unknown; }
    catch { return raw; }
  }

  private logFailure(exchange: TtbookingExchange, error: unknown): void {
    const code = error && typeof error === 'object' && 'code' in error && typeof error.code === 'string' ? error.code : undefined;
    this.logger.error({exchangeId: exchange.id, command: exchange.command, databaseErrorCode: code}, 'Could not save TTBooking exchange');
  }
}
