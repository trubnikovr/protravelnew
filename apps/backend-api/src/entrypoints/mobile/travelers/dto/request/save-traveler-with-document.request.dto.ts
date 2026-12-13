import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDefined, ValidateNested } from 'class-validator';
import { CreateTravelerRequestDto } from './create-traveler.request.dto';
import { CreateTravelerDocumentRequestDto } from './create-traveler-document.request.dto';
import { UpdateTravelerRequestDto } from './update-traveler.request.dto';
import { UpdateTravelerDocumentRequestDto } from './update-traveler-document.request.dto';

export class CreateTravelerWithDocumentRequestDto {
  @ApiProperty({ type: CreateTravelerRequestDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => CreateTravelerRequestDto)
  traveler!: CreateTravelerRequestDto;

  @ApiProperty({ type: CreateTravelerDocumentRequestDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => CreateTravelerDocumentRequestDto)
  document!: CreateTravelerDocumentRequestDto;
}

export class UpdateTravelerWithDocumentRequestDto {
  @ApiProperty({ type: UpdateTravelerRequestDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => UpdateTravelerRequestDto)
  traveler!: UpdateTravelerRequestDto;

  @ApiProperty({ type: UpdateTravelerDocumentRequestDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => UpdateTravelerDocumentRequestDto)
  document!: UpdateTravelerDocumentRequestDto;
}

export class AddTravelerDocumentWithDetailsRequestDto {
  @ApiProperty({ type: UpdateTravelerRequestDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => UpdateTravelerRequestDto)
  traveler!: UpdateTravelerRequestDto;

  @ApiProperty({ type: CreateTravelerDocumentRequestDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => CreateTravelerDocumentRequestDto)
  document!: CreateTravelerDocumentRequestDto;
}
