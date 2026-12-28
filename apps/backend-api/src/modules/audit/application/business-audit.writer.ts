import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE_DB } from '@core/database/database.constants';
import { LogContext } from '@core/logging/log-context';
import { AppLogger } from '@core/logging/app-logger';
import type { Database } from '@core/database/database.types';
import { businessAudit } from '../infrastructure/business-audit.schema';

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export interface BusinessAuditEntry {
  eventType: string;
  entityType: string;
  entityId: string;
  relatedEntityType?: string | null;
  relatedEntityId?: string | null;
  actorType?: 'admin' | 'customer' | 'system';
  actorId?: string | null;
  provider?: string | null;
  resultCode?: string | null;
  durationMs?: number | null;
  previousStatus?: string | null;
  newStatus?: string | null;
  requestId?: string | null;
}

@Injectable()
export class BusinessAuditWriter {
  constructor(@Inject(DRIZZLE_DB) private readonly database: Database, private readonly logContext: LogContext, private readonly logger: AppLogger) {
    this.logger.setContext(BusinessAuditWriter.name);
  }

  private values(entry: BusinessAuditEntry) {
    const context = this.logContext.current();
    return { ...entry, actorType: entry.actorType ?? context.actorType ?? 'system',
      actorId: entry.actorId ?? context.userId ?? null, requestId: (entry.requestId ?? context.requestId)?.slice(0, 128) ?? null };
  }

  /** Write in the same transaction as the business change. */
  async write(transaction: Transaction, entry: BusinessAuditEntry): Promise<void> {
    await transaction.insert(businessAudit).values(this.values(entry));
  }

  /** Use for provider attempts that happen outside a database transaction. */
  async record(entry: BusinessAuditEntry): Promise<void> {
    await this.database.insert(businessAudit).values(this.values(entry));
  }

  async recordBestEffort(entry: BusinessAuditEntry): Promise<void> {
    try { await this.record(entry); }
    catch { this.logger.error({ entityId: entry.entityId, eventType: entry.eventType }, 'Could not record business audit event'); }
  }
}
