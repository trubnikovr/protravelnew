import { Module } from '@nestjs/common';
import { BusinessAuditWriter } from './application/business-audit.writer';
import { BusinessAuditPartitions } from './infrastructure/business-audit-partitions.service';
import { BusinessAuditReader } from './application/business-audit.reader';
import { ProviderAuditService } from './application/provider-audit.service';

@Module({ providers: [BusinessAuditWriter, BusinessAuditReader, BusinessAuditPartitions, ProviderAuditService], exports: [BusinessAuditWriter, BusinessAuditReader, ProviderAuditService] })
export class AuditModule {}
