import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrderCountsResponseDto {
  @ApiProperty() flight!: number;
  @ApiProperty() tour!: number;
}
export class TodayPaymentsResponseDto {
  @ApiProperty() currency!: string;
  @ApiProperty() amount!: string;
}
export class TodayOrdersResponseDto {
  @ApiProperty() flightOrders!: number;
  @ApiProperty() tourOrders!: number;
  @ApiProperty({ type: [TodayPaymentsResponseDto] }) paid!: TodayPaymentsResponseDto[];
  @ApiProperty() timeZone!: string;
}
export class DashboardHealthResponseDto {
  @ApiProperty() score!: number;
  @ApiProperty({ enum: ['healthy', 'degraded', 'unhealthy'] }) status!: string;
  @ApiProperty({ format: 'date-time' }) checkedAt!: string;
}
export class AdminTransactionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() customerId!: string;
  @ApiProperty({ enum: ['flight_order', 'tour_booking'] }) payableType!: string;
  @ApiProperty() payableId!: string;
  @ApiProperty() status!: string;
  @ApiProperty() totalAmount!: string;
  @ApiProperty() currency!: string;
  @ApiProperty() provider!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) providerPaymentId!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true }) paymentMethod!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'date-time' }) paidAt!: string | null;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) failureCode!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'date-time' }) fulfillmentProcessedAt!: string | null;
  @ApiPropertyOptional({ type: Number, nullable: true }) fulfillmentAttempts!: number | null;
}
export class OrderViewedResponseDto { @ApiProperty() viewed!: boolean; }
export class OrderNewIdsResponseDto { @ApiProperty({ type: [String] }) ids!: string[]; }
export class AdminFlightOrderResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() customerId!: string;
  @ApiProperty() status!: string;
  @ApiProperty() customerName!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) customerEmail!: string | null;
  @ApiProperty() customerPhone!: string;
  @ApiProperty() carrier!: string;
  @ApiProperty() route!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) departure!: string | null;
  @ApiProperty() totalAmount!: string;
  @ApiProperty() currency!: string;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) recordLocator!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true, format: 'date-time' }) bookingExpiresAt!: string | null;
  @ApiProperty() ticketIssueStatus!: string;
  @ApiProperty({ type: [String] }) ticketNumbers!: string[];
  @ApiProperty() providerManagementAvailable!: boolean;
  @ApiProperty() isNew!: boolean;
}
