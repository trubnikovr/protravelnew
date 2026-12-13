import { ApiProperty } from '@nestjs/swagger';

export class MobileAppConfigResponseDto {
  @ApiProperty() isConfigured!: boolean;
  @ApiProperty() mobileEnabled!: boolean;
  @ApiProperty() updateRequired!: boolean;
  @ApiProperty() updateRecommended!: boolean;
  @ApiProperty({ nullable: true, type: String }) minimumVersion!: string | null;
  @ApiProperty({ nullable: true, type: String }) currentVersion!: string | null;
  @ApiProperty({ nullable: true, type: String }) storeUrl!: string | null;
}
