import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';
import { PaginatedResult } from '@core/http/contracts/api-response.contract';
import { ApiOkEnvelope, ApiPaginatedEnvelope } from '@core/http/swagger/api-envelope.decorator';
import { AdminPermission } from '@modules/admin';
import { OrderReviewService } from '@modules/order-review/order-review.service';
import { HealthScoreService } from '@core/health/health-score.service';
import { PaymentStatus } from '@modules/payments/domain/payment.types';
import { BaseListRequestDto } from '../common/dto/request/base-list.request.dto';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/require-permissions.decorator';
import { AdminFlightOrderResponseDto, AdminTransactionResponseDto, DashboardHealthResponseDto, OrderCountsResponseDto, OrderNewIdsResponseDto, OrderViewedResponseDto, TodayOrdersResponseDto } from './dto/response/order-review.response.dto';

class ListAdminFlightsDto extends BaseListRequestDto {
  @ApiPropertyOptional({ type: Boolean }) @IsOptional() @Transform(({ value }) => value === true || value === 'true') @IsBoolean() onlyNew?: boolean;
}
class OrderIdsRequestDto {
  @ApiProperty({ type: [String], maxItems: 100 }) @IsArray() @ArrayMaxSize(100) @IsUUID('4', { each: true }) ids!: string[];
}
class ListTransactionsDto extends BaseListRequestDto {
  @ApiPropertyOptional({ enum: PaymentStatus }) @IsOptional() @IsEnum(PaymentStatus) status?: PaymentStatus;
}

@ApiTags('admin/orders')
@ApiBearerAuth()
@UseGuards(AdminJwtAuthGuard, PermissionsGuard)
@RequirePermissions(AdminPermission.ORDERS_READ)
@Controller('dashboard/orders')
export class AdminOrdersController {
  constructor(private readonly orders: OrderReviewService, private readonly health: HealthScoreService) {}

  /** @see GET /api/v1/dashboard/orders/counts */
  @Get('counts') @ApiOkEnvelope(OrderCountsResponseDto)
  counts() { return this.orders.counts(); }

  /** @see GET /api/v1/dashboard/orders/today */
  @Get('today') @ApiOkEnvelope(TodayOrdersResponseDto)
  today() { return this.orders.today(); }

  /** @see GET /api/v1/dashboard/orders/health */
  @Get('health') @ApiOkEnvelope(DashboardHealthResponseDto)
  async healthScore() {
    const { score, status, checkedAt } = await this.health.calculate();
    return { score, status, checkedAt };
  }

  /** @see GET /api/v1/dashboard/orders/flights */
  @Get('flights') @ApiPaginatedEnvelope(AdminFlightOrderResponseDto)
  async flights(@Query() query: ListAdminFlightsDto) {
    const result = await this.orders.listFlights(query.page, query.limit, Boolean(query.onlyNew));
    return new PaginatedResult(result.items, { page: query.page, limit: query.limit, total: result.total, totalPages: Math.ceil(result.total / query.limit) });
  }

  /** @see GET /api/v1/dashboard/orders/transactions */
  @Get('transactions') @ApiPaginatedEnvelope(AdminTransactionResponseDto)
  async transactions(@Query() query: ListTransactionsDto) {
    const result = await this.orders.transactions(query.page, query.limit, query.status);
    return new PaginatedResult(result.items, { page: query.page, limit: query.limit, total: result.total, totalPages: Math.ceil(result.total / query.limit) });
  }

  /** @see POST /api/v1/dashboard/orders/tours/new */
  @Post('tours/new') @HttpCode(200) @ApiOkEnvelope(OrderNewIdsResponseDto)
  async tourNew(@Body() dto: OrderIdsRequestDto) { return { ids: await this.orders.tourNewIds(dto.ids) }; }

  /** @see POST /api/v1/dashboard/orders/flights/:id/viewed */
  @Post('flights/:id/viewed') @HttpCode(200) @ApiOkEnvelope(OrderViewedResponseDto)
  viewFlight(@Param('id', ParseUUIDPipe) id: string) { return this.orders.markViewed('flight', id); }

  /** @see POST /api/v1/dashboard/orders/tours/:id/viewed */
  @Post('tours/:id/viewed') @HttpCode(200) @ApiOkEnvelope(OrderViewedResponseDto)
  viewTour(@Param('id', ParseUUIDPipe) id: string) { return this.orders.markViewed('tour', id); }
}
