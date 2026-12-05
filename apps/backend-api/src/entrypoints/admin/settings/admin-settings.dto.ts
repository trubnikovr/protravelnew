import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

export class AdminSettingsDto {
  @ApiProperty() @IsBoolean() mobileEnabled!: boolean;
  @ApiProperty() @IsString() @MaxLength(160) ttbookingCustomerName!: string;
  @ApiProperty() @IsString() @ValidateIf((_object, value: string) => value !== '') @IsEmail() @MaxLength(254) ttbookingCustomerEmail!: string;
  @ApiProperty() @IsString() @Matches(/^(?:\d{1,3})?$/) ttbookingCustomerCountryCode!: string;
  @ApiProperty() @IsString() @Matches(/^(?:\d{1,6})?$/) ttbookingCustomerAreaCode!: string;
  @ApiProperty() @IsString() @Matches(/^(?:\d{1,15})?$/) ttbookingCustomerPhoneNumber!: string;
}
