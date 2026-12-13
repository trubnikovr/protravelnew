import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createDecipheriv, randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { POSTGRES_POOL } from '@core/database/database.constants';

type ExchangeRow = {
  id: string; created_at: Date; request_id: string | null; command: string;
  state: string; http_status: number | null; duration_ms: number | null;
};
type EncryptedRow = ExchangeRow & {payload_ciphertext: string; payload_iv: string; payload_auth_tag: string};

@Injectable()
export class TtbookingExchangeReader {
  constructor(@Inject(POSTGRES_POOL) private readonly pool: Pool, private readonly config: ConfigService) {}

  async list(date: string | undefined, page: number) {
    const params: Array<string | number> = [];
    let where = '';
    if (date) {
      params.push(date);
      where = "WHERE created_at >= ($1::date AT TIME ZONE 'UTC') AND created_at < (($1::date + 1) AT TIME ZONE 'UTC')";
    }
    params.push((page - 1) * 50);
    const result = await this.pool.query<ExchangeRow>(
      `SELECT id, created_at, request_id, command, state, http_status, duration_ms FROM ttbooking_exchange_log ${where} ORDER BY created_at DESC, id DESC LIMIT 51 OFFSET $${params.length}`,
      params,
    );
    return {items: result.rows.slice(0, 50).map(row => this.metadata(row)), page, hasMore: result.rows.length > 50};
  }

  async get(id: string, adminId: string) {
    const result = await this.pool.query<EncryptedRow>(
      'SELECT id, created_at, request_id, command, state, http_status, duration_ms, payload_ciphertext, payload_iv, payload_auth_tag FROM ttbooking_exchange_log WHERE id = $1 LIMIT 1', [id],
    );
    const row = result.rows[0];
    if (!row) throw new NotFoundException({code: 'TTBOOKING_EXCHANGE_NOT_FOUND'});
    const payload = this.decrypt(row);
    await this.pool.query('INSERT INTO ttbooking_exchange_log_access (id, exchange_id, actor) VALUES ($1, $2, $3)', [randomUUID(), id, `admin:${adminId}`]);
    return {...this.metadata(row), payload};
  }

  private metadata(row: ExchangeRow) {
    return {id: row.id, createdAt: row.created_at.toISOString(), requestId: row.request_id,
      command: row.command, state: row.state, httpStatus: row.http_status, durationMs: row.duration_ms};
  }

  private decrypt(row: EncryptedRow): string {
    const key = this.config.get<string>('TTBOOKING_LOG_ENCRYPTION_KEY') || this.config.getOrThrow<string>('DOCUMENT_ENCRYPTION_KEY');
    const decipher = createDecipheriv('aes-256-gcm', Buffer.from(key, 'hex'), Buffer.from(row.payload_iv, 'base64'));
    decipher.setAuthTag(Buffer.from(row.payload_auth_tag, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(row.payload_ciphertext, 'base64')), decipher.final()]).toString('utf8');
  }
}
