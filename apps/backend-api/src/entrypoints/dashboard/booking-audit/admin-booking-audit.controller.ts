import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import { ApiPaginatedEnvelope } from '@core/http/swagger/api-envelope.decorator';
import { PaginatedResult } from '@core/http/contracts/api-response.contract';
import { AdminPermission } from '@modules/admin';
import { BusinessAuditReader } from '@modules/audit/application/business-audit.reader';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { RequirePermissions } from '../common/decorators/require-permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';

class BookingAuditQueryDto {
  @ApiPropertyOptional({ enum: ['flight_order', 'flight_offer', 'tour_booking', 'tour'] }) @IsOptional() @IsIn(['flight_order', 'flight_offer', 'tour_booking', 'tour']) entityType?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() entityId?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() actorId?: string;
  @ApiPropertyOptional({ maxLength: 128 }) @IsOptional() @IsString() @MaxLength(128) requestId?: string;
  @ApiPropertyOptional({ type: Number, default: 30, minimum: 1, maximum: 3650 }) @Type(() => Number) @IsInt() @Min(1) @Max(3650) days = 30;
  @ApiPropertyOptional({ type: Number, default: 1, minimum: 1 }) @Type(() => Number) @IsInt() @Min(1) page = 1;
  @ApiPropertyOptional({ type: Number, default: 50, minimum: 1, maximum: 100 }) @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 50;
}

class BookingAuditItemDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() eventType!: string;
  @ApiProperty() entityType!: string;
  @ApiProperty({ format: 'uuid' }) entityId!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) relatedEntityType!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true }) relatedEntityId!: string | null;
  @ApiProperty() actorType!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) actorId!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true }) provider!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true }) resultCode!: string | null;
  @ApiPropertyOptional({ type: Number, nullable: true }) durationMs!: number | null;
  @ApiPropertyOptional({ type: String, nullable: true }) previousStatus!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true }) newStatus!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true }) requestId!: string | null;
  @ApiProperty({ format: 'date-time' }) occurredAt!: string;
}

@ApiTags('admin/booking-audit')
@ApiBearerAuth()
@UseGuards(AdminJwtAuthGuard, PermissionsGuard)
@Controller('dashboard/booking-audit')
export class AdminBookingAuditController {
  constructor(private readonly audit: BusinessAuditReader) {}

  @Get()
  @RequirePermissions(AdminPermission.ORDERS_READ)
  @ApiOperation({ summary: 'List booking audit events' })
  @ApiPaginatedEnvelope(BookingAuditItemDto)
  async list(@Query() query: BookingAuditQueryDto): Promise<PaginatedResult<BookingAuditItemDto>> {
    const { items, total } = await this.audit.list(query);
    return new PaginatedResult(items.map(item => ({ ...item, occurredAt: item.occurredAt.toISOString() })), {
      page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit),
    });
  }
}
