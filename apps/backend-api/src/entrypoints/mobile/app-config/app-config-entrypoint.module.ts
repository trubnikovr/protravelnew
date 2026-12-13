import { Module } from '@nestjs/common';
import { AppSettingsModule } from '@modules/app-settings';
import { MobileAppConfigController } from './mobile-app-config.controller';

@Module({
  imports: [AppSettingsModule],
  controllers: [MobileAppConfigController],
})
export class AppConfigEntrypointModule {}
