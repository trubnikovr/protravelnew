import { Controller, ForbiddenException, Get, Header, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiOkEnvelope } from '@core/http/swagger/api-envelope.decorator';
import { TtbookingExchangeReader } from '@app/integrations/ttbooking/ttbooking-exchange-reader.service';
import { AdminRole } from '@modules/admin';
import { CurrentAdmin } from '../common/decorators/current-admin.decorator';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import type { AuthenticatedAdmin } from '../auth/admin-auth.types';
import { ListTtbookingExchangesRequestDto, TtbookingExchangeDetailDto, TtbookingExchangeListDto } from './admin-ttbooking-exchanges.dto';

@ApiTags('admin/ttbooking-exchanges')
@ApiBearerAuth()
@UseGuards(AdminJwtAuthGuard)
@Controller(['dashboard/ttbooking-exchanges', 'admin/ttbooking-exchanges'])
export class AdminTtbookingExchangesController {
  constructor(private readonly reader: TtbookingExchangeReader) {}

  /** @see GET /api/v1/dashboard/ttbooking-exchanges */
  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOkEnvelope(TtbookingExchangeListDto)
  list(@CurrentAdmin() admin: AuthenticatedAdmin, @Query() query: ListTtbookingExchangesRequestDto): Promise<TtbookingExchangeListDto> {
    this.requireSuperAdmin(admin);
    return this.reader.list(query.date, query.page);
  }

  /** @see GET /api/v1/dashboard/ttbooking-exchanges/:id */
  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @ApiOkEnvelope(TtbookingExchangeDetailDto)
  get(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id', ParseUUIDPipe) id: string): Promise<TtbookingExchangeDetailDto> {
    this.requireSuperAdmin(admin);
    return this.reader.get(id, admin.id);
  }

  private requireSuperAdmin(admin: AuthenticatedAdmin): void {
    if (admin.role !== AdminRole.SUPER_ADMIN) throw new ForbiddenException({code: 'ADMIN_PERMISSION_DENIED'});
  }
}
