import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { BaseListRequestDto } from '@entrypoints/dashboard/common/dto/request/base-list.request.dto';
import { TourBookingStatus } from '@modules/order-tour';

export class ListTourBookingsRequestDto extends BaseListRequestDto {
  @ApiPropertyOptional({ type: Boolean, description: 'Only bookings not yet viewed by an administrator' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  onlyNew?: boolean;
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: TourBookingStatus })
  @IsOptional()
  @IsEnum(TourBookingStatus)
  status?: TourBookingStatus;
}
