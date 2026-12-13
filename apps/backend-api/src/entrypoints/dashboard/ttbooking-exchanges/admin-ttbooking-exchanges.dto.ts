import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

export class ListTtbookingExchangesRequestDto {
  @ApiPropertyOptional({example: '2026-12-11', description: 'UTC calendar day'})
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({strict: true})
  date?: string;

  @ApiPropertyOptional({type: Number, default: 1, minimum: 1, maximum: 10000})
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  page: number = 1;
}

export class TtbookingExchangeDto {
  @ApiProperty({format: 'uuid'}) id!: string;
  @ApiProperty({format: 'date-time'}) createdAt!: string;
  @ApiProperty({type: String, nullable: true}) requestId!: string | null;
  @ApiProperty() command!: string;
  @ApiProperty() state!: string;
  @ApiProperty({type: Number, nullable: true}) httpStatus!: number | null;
  @ApiProperty({type: Number, nullable: true}) durationMs!: number | null;
}

export class TtbookingExchangeListDto {
  @ApiProperty({type: [TtbookingExchangeDto]}) items!: TtbookingExchangeDto[];
  @ApiProperty() page!: number;
  @ApiProperty() hasMore!: boolean;
}

export class TtbookingExchangeDetailDto extends TtbookingExchangeDto {
  @ApiProperty({description: 'Decrypted JSON payload containing request and response'}) payload!: string;
}
