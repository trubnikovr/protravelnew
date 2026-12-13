import { config } from 'dotenv';
import { createDecipheriv, randomUUID } from 'node:crypto';
import { userInfo } from 'node:os';
import { resolve } from 'node:path';
import { Pool } from 'pg';

config({path: resolve(__dirname, '../.env'), quiet: true});

async function main(): Promise<void> {
  const [operation = 'list', value] = process.argv.slice(2);
  const pool = new Pool({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT ?? 5432),
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    ssl: process.env.DATABASE_SSL === 'true' ? {rejectUnauthorized: false} : false,
  });
  try {
    if (operation === 'list') {
      if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Date must have format YYYY-MM-DD');
      const result = value
        ? await pool.query('SELECT id, created_at, request_id, command, state, http_status, duration_ms FROM ttbooking_exchange_log WHERE created_at >= ($1::date AT TIME ZONE \'UTC\') AND created_at < (($1::date + 1) AT TIME ZONE \'UTC\') ORDER BY created_at DESC LIMIT 100', [value])
        : await pool.query('SELECT id, created_at, request_id, command, state, http_status, duration_ms FROM ttbooking_exchange_log WHERE created_at >= now() - interval \'7 days\' ORDER BY created_at DESC LIMIT 100');
      console.log(JSON.stringify(result.rows, null, 2));
      return;
    }
    if (operation !== 'show' || !value || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
      throw new Error('Usage: ttbooking-exchanges list [YYYY-MM-DD] | show <exchange-uuid>');
    }
    const result = await pool.query<{id: string; created_at: Date; request_id: string | null; command: string; state: string; http_status: number | null; duration_ms: number | null; payload_ciphertext: string; payload_iv: string; payload_auth_tag: string}>('SELECT id, created_at, request_id, command, state, http_status, duration_ms, payload_ciphertext, payload_iv, payload_auth_tag FROM ttbooking_exchange_log WHERE id = $1 LIMIT 1', [value]);
    const row = result.rows[0];
    if (!row) throw new Error('Exchange not found');
    const key = process.env.TTBOOKING_LOG_ENCRYPTION_KEY || process.env.DOCUMENT_ENCRYPTION_KEY;
    if (!key || !/^[0-9a-f]{64}$/i.test(key)) throw new Error('TTBOOKING_LOG_ENCRYPTION_KEY or DOCUMENT_ENCRYPTION_KEY is required');
    const decipher = createDecipheriv('aes-256-gcm', Buffer.from(key, 'hex'), Buffer.from(row.payload_iv, 'base64'));
    decipher.setAuthTag(Buffer.from(row.payload_auth_tag, 'base64'));
    const plaintext = Buffer.concat([decipher.update(Buffer.from(row.payload_ciphertext, 'base64')), decipher.final()]).toString('utf8');
    await pool.query('INSERT INTO ttbooking_exchange_log_access (id, exchange_id, actor) VALUES ($1, $2, $3)', [randomUUID(), value, userInfo().username]);
    const {payload_ciphertext, payload_iv, payload_auth_tag, ...metadata} = row;
    void payload_ciphertext; void payload_iv; void payload_auth_tag;
    console.log(JSON.stringify({...metadata, payload: JSON.parse(plaintext) as unknown}, null, 2));
  } finally { await pool.end(); }
}

void main().catch(error => { console.error(error instanceof Error ? error.message : 'Failed to read TTBooking exchanges'); process.exitCode = 1; });
