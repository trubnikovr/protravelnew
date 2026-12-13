import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import {ApiBearerAuth, ApiOperation, ApiTags} from '@nestjs/swagger';
import {CurrentCustomer} from '@entrypoints/mobile/common/decorators/current-customer.decorator';
import {UpdateTravelerDocumentRequestDto} from '@entrypoints/mobile/travelers/dto/request/update-traveler-document.request.dto';
import {TravelerDocumentResponseDto, TravelerResponseDto} from '@entrypoints/mobile/travelers/dto/response/traveler.response.dto';
import {TravelerApiMapper} from '@entrypoints/mobile/travelers/mappers/traveler-api.mapper';
import {ApiOkEnvelope} from '@core/http/swagger/api-envelope.decorator';
import {CustomerJwtAuthGuard, type AuthenticatedCustomer} from '@modules/customer-auth';
import {CustomerTravelersService} from '@modules/customers/submodules/customer-travelers';

@ApiTags('me/documents')
@ApiBearerAuth()
@UseGuards(CustomerJwtAuthGuard)
@Controller('me/documents')
export class CustomerDocumentsController {
  constructor(private readonly travelers: CustomerTravelersService) {}

  /** @see GET /api/v1/me/documents/:documentId */
  @Get(':documentId')
  @ApiOperation({summary: 'Get one owned traveler document'})
  @ApiOkEnvelope(TravelerDocumentResponseDto)
  async getById(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Param('documentId', ParseUUIDPipe) documentId: string,
  ): Promise<TravelerDocumentResponseDto> {
    const document = await this.travelers.getOwnedDocumentById(customer.id, documentId);
    return TravelerApiMapper.toDocumentResponse(document);
  }

  /** @see PATCH /api/v1/me/documents/:documentId */
  @Patch(':documentId')
  @ApiOperation({summary: 'Update one owned traveler document'})
  @ApiOkEnvelope(TravelerResponseDto)
  async update(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @Body() dto: UpdateTravelerDocumentRequestDto,
  ): Promise<TravelerResponseDto> {
    const traveler = await this.travelers.updateOwnedDocument(customer.id, documentId, dto);
    return TravelerApiMapper.toResponse(traveler);
  }

  /** @see DELETE /api/v1/me/documents/:documentId */
  @Delete(':documentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({summary: 'Delete one owned traveler document'})
  async delete(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Param('documentId', ParseUUIDPipe) documentId: string,
  ): Promise<void> {
    await this.travelers.deleteOwnedDocument(customer.id, documentId);
  }
}
