import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppSettingsService } from '@modules/app-settings';
import { ApiOkEnvelope } from '@core/http/swagger/api-envelope.decorator';
import { GetMobileAppConfigRequestDto } from './dto/request/get-mobile-app-config.request.dto';
import { MobileAppConfigResponseDto } from './dto/response/mobile-app-config.response.dto';

@ApiTags('mobile/app-config')
@Controller('app-config')
export class MobileAppConfigController {
  constructor(private readonly settings: AppSettingsService) {}

  /** @see GET /api/v1/app-config */
  @Get()
  @ApiOperation({ summary: 'Get mobile availability and update policy' })
  @ApiOkEnvelope(MobileAppConfigResponseDto)
  get(@Query() query: GetMobileAppConfigRequestDto): Promise<MobileAppConfigResponseDto> {
    return this.settings.mobileAppConfig(query.platform, query.version);
  }
}
