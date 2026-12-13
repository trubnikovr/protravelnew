import { Body, Controller, ForbiddenException, Get, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { ApiOkEnvelope } from '@core/http/swagger/api-envelope.decorator';
import { AppSettingsService } from '@modules/app-settings';
import { AdminRole } from '@modules/admin';
import { AdminJwtAuthGuard } from '../auth/admin-jwt-auth.guard';
import type { AuthenticatedAdmin } from '../auth/admin-auth.types';
import { AdminSettingsDto } from './admin-settings.dto';

@ApiTags('admin/settings')
@ApiBearerAuth()
@UseGuards(AdminJwtAuthGuard)
@Controller(['dashboard/settings', 'admin/settings'])
export class AdminSettingsController {
  constructor(private readonly settings: AppSettingsService) {}

  /** @see GET /api/v1/dashboard/settings */
  @Get()
  @ApiOkEnvelope(AdminSettingsDto)
  get(@Req() request: Request): Promise<AdminSettingsDto> {
    this.requireSuperAdmin(request);
    return this.settings.get();
  }

  /** @see PUT /api/v1/dashboard/settings */
  @Put()
  @ApiOkEnvelope(AdminSettingsDto)
  save(@Req() request: Request, @Body() input: AdminSettingsDto): Promise<AdminSettingsDto> {
    this.requireSuperAdmin(request);
    return this.settings.save(input);
  }

  private requireSuperAdmin(request: Request): void {
    if ((request.user as AuthenticatedAdmin).role !== AdminRole.SUPER_ADMIN) {
      throw new ForbiddenException({ code: 'ADMIN_PERMISSION_DENIED' });
    }
  }
}
