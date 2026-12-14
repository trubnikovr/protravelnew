import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsString, IsUrl, Matches, MaxLength, ValidateIf } from 'class-validator';

export class AdminSettingsDto {
  @ApiProperty({ required: false, maxLength: 10000 }) @ValidateIf((_object, value: unknown) => value !== undefined) @IsString() @MaxLength(10000) companyAbout!: string;
  @ApiProperty() @IsBoolean() mobileEnabled!: boolean;
  @ApiProperty({ example: '1.0.0', description: 'Minimum supported mobile version; lower versions are blocked.' }) @IsString() @Matches(/^(?:\d+\.\d+\.\d+)?$/) mobileMinimumVersion!: string;
  @ApiProperty({ example: '1.2.0', description: 'Current mobile version recommended to users.' }) @IsString() @Matches(/^(?:\d+\.\d+\.\d+)?$/) mobileCurrentVersion!: string;
  @ApiProperty({ example: 'https://play.google.com/store/apps/details?id=com.caravantur' }) @IsString() @ValidateIf((_object, value: string) => value !== '') @IsUrl({ require_protocol: true }) @MaxLength(2048) mobileAndroidStoreUrl!: string;
  @ApiProperty({ example: 'https://apps.apple.com/app/id0000000000' }) @IsString() @ValidateIf((_object, value: string) => value !== '') @IsUrl({ require_protocol: true }) @MaxLength(2048) mobileIosStoreUrl!: string;
  @ApiProperty() @IsString() @MaxLength(160) ttbookingCustomerName!: string;
  @ApiProperty() @IsString() @ValidateIf((_object, value: string) => value !== '') @IsEmail() @MaxLength(254) ttbookingCustomerEmail!: string;
  @ApiProperty() @IsString() @Matches(/^(?:\d{1,3})?$/) ttbookingCustomerCountryCode!: string;
  @ApiProperty() @IsString() @Matches(/^(?:\d{1,6})?$/) ttbookingCustomerAreaCode!: string;
  @ApiProperty() @IsString() @Matches(/^(?:\d{1,15})?$/) ttbookingCustomerPhoneNumber!: string;
}
