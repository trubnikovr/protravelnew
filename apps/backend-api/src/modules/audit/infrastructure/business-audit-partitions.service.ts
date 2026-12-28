import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import type { Pool } from 'pg';
import { POSTGRES_POOL } from '@core/database/database.constants';
import { AppLogger } from '@core/logging/app-logger';

@Injectable()
export class BusinessAuditPartitions implements OnModuleInit {
  constructor(@Inject(POSTGRES_POOL) private readonly pool: Pool, private readonly logger: AppLogger) {
    this.logger.setContext(BusinessAuditPartitions.name);
  }

  onModuleInit(): void { void this.maintain(); }

  @Cron('0 4 * * *', { timeZone: 'UTC' })
  async maintain(): Promise<void> {
    try { await this.pool.query('SELECT maintain_business_audit_partitions()'); }
    catch { this.logger.error({}, 'Business audit partition maintenance failed'); }
  }
}
