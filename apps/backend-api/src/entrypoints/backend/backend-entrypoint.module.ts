import { Module } from '@nestjs/common';
import { HealthEntrypointModule } from './health/health-entrypoint.module';

@Module({
  imports: [HealthEntrypointModule],
})
export class BackendEntrypointModule {}
