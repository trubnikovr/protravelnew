import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min } from 'class-validator';
import { ApiArrayEnvelope, ApiEnvelope } from '@core/http/swagger/api-envelope.decorator';
import { AdminPermission } from '@modules/admin';
import { HotelsService } from '@modules/hotels/application/hotels.service';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import { RequirePermissions } from '../common/decorators/require-permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';

class CreateHotelRequestDto {
  @ApiProperty({ maxLength: 255 }) @IsString() @Matches(/\S/) @MaxLength(255) name!: string;
  @ApiProperty({ format: 'uuid' }) @IsUUID() cityId!: string;
  @ApiPropertyOptional({ type: Number, nullable: true, minimum: 1, maximum: 5 })
  @IsOptional() @IsInt() @Min(1) @Max(5) stars?: number | null;
}

class ListHotelsRequestDto {
  @ApiPropertyOptional({ maxLength: 255 }) @IsOptional() @IsString() @MaxLength(255) q?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() cityId?: string;
}

class HotelResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional({ type: Number, nullable: true }) stars!: number | null;
  @ApiProperty({ format: 'uuid' }) cityId!: string;
  @ApiProperty() cityName!: string;
  @ApiProperty() countryName!: string;
}

@ApiTags('admin/hotels')
@ApiBearerAuth()
@UseGuards(AdminJwtAuthGuard, PermissionsGuard)
@Controller('dashboard/hotels')
export class AdminHotelsController {
  constructor(private readonly hotels: HotelsService) {}

  @Get()
  @RequirePermissions(AdminPermission.TOURS_READ)
  @ApiOperation({ summary: 'Search hotels for tour administration' })
  @ApiArrayEnvelope(HotelResponseDto)
  list(@Query() query: ListHotelsRequestDto): Promise<HotelResponseDto[]> {
    return this.hotels.list(query.q, query.cityId);
  }

  @Post()
  @RequirePermissions(AdminPermission.TOURS_WRITE)
  @ApiOperation({ summary: 'Create a hotel' })
  @ApiEnvelope(HotelResponseDto, 201)
  create(@Body() dto: CreateHotelRequestDto): Promise<HotelResponseDto> {
    return this.hotels.create({ name: dto.name, cityId: dto.cityId, stars: dto.stars ?? null });
  }
}
