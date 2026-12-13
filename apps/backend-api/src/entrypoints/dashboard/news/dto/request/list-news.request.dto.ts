import { ApiPropertyOptional, PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { BaseListRequestDto } from '@entrypoints/dashboard/common/dto/request/base-list.request.dto';

export class ListNewsRequestDto extends PickType(BaseListRequestDto, ['page', 'limit'] as const) {
  @ApiPropertyOptional({ type: Number, default: 10, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  override limit = 10;
}
