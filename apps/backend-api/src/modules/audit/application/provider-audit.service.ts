import { Injectable } from '@nestjs/common';
import { AppLogger } from '@core/logging/app-logger';
import { BusinessAuditWriter, type BusinessAuditEntry } from './business-audit.writer';
import { safeErrorCode } from './safe-error-code';

@Injectable()
export class ProviderAuditService {
  constructor(private readonly writer: BusinessAuditWriter, private readonly logger: AppLogger) {
    this.logger.setContext(ProviderAuditService.name);
  }

  async execute<T extends { providerStatus: string }>(operation: 'book' | 'refresh' | 'cancel' | 'issue', context: Omit<BusinessAuditEntry, 'eventType'>, action: () => Promise<T>): Promise<T> {
    await this.record({ ...context, eventType: `booking.provider.${operation}.requested` });
    const startedAt = performance.now();
    let result: T;
    try { result = await action(); }
    catch (error) {
      await this.recordFailure(operation, context, error, startedAt);
      throw error;
    }
    const code = /^[A-Za-z0-9_.-]{1,100}$/.test(result.providerStatus) ? result.providerStatus : null;
    await this.record({ ...context, eventType: `booking.provider.${operation}.response`, newStatus: 'received', resultCode: code, durationMs: Math.round(performance.now() - startedAt) });
    return result;
  }

  private async recordFailure(operation: string, context: Omit<BusinessAuditEntry, 'eventType'>, error: unknown, startedAt: number): Promise<void> {
    const code = safeErrorCode(error);
    const rejected = code !== null && ['BOOKING_NOT_CONFIRMED', 'FLIGHT_BOOKING_PHONE_MUST_DIFFER', 'FLIGHT_BOOKING_PASSPORT_DATA_INVALID'].includes(code);
    await this.record({ ...context, eventType: `booking.provider.${operation}.response`, newStatus: rejected ? 'rejected' : 'unknown', resultCode: code, durationMs: Math.round(performance.now() - startedAt) });
  }

  private async record(entry: BusinessAuditEntry): Promise<void> {
    try { await this.writer.record(entry); }
    catch { this.logger.error({ entityId: entry.entityId, eventType: entry.eventType }, 'Could not record provider audit event'); }
  }
}
