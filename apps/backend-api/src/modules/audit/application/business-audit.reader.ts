import { Inject, Injectable } from '@nestjs/common';
import { and, count, desc, eq, gte, inArray, or } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { businessAudit } from '../infrastructure/business-audit.schema';

@Injectable()
export class BusinessAuditReader {
  constructor(@Inject(DRIZZLE_DB) private readonly database: Database) {}

  async list(filter: { entityType?: string; entityId?: string; actorId?: string; requestId?: string; days: number; page: number; limit: number }) {
    const since = new Date(Date.now() - filter.days * 24 * 60 * 60 * 1000);
    const bookingTypes = ['flight_order', 'tour_booking'];
    const where = and(gte(businessAudit.occurredAt, since),
      or(inArray(businessAudit.entityType, bookingTypes), and(eq(businessAudit.entityType, 'payment'), inArray(businessAudit.relatedEntityType, bookingTypes))),
      filter.entityType ? or(eq(businessAudit.entityType, filter.entityType), eq(businessAudit.relatedEntityType, filter.entityType)) : undefined,
      filter.entityId ? or(eq(businessAudit.entityId, filter.entityId), eq(businessAudit.relatedEntityId, filter.entityId)) : undefined,
      filter.actorId ? eq(businessAudit.actorId, filter.actorId) : undefined,
      filter.requestId ? eq(businessAudit.requestId, filter.requestId) : undefined);
    const [items, totals] = await Promise.all([
      this.database.select().from(businessAudit).where(where).orderBy(desc(businessAudit.occurredAt), desc(businessAudit.id)).limit(filter.limit).offset((filter.page - 1) * filter.limit),
      this.database.select({ value: count() }).from(businessAudit).where(where),
    ]);
    return { items, total: totals[0].value };
  }
}
