import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { eq } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { appSettings } from '../infrastructure/app-settings.schema';
import type { AppSettings } from '../domain/app-settings';
import { AppHttpException } from '@core/http/errors/app-http.exception';

@Injectable()
export class AppSettingsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: Database, private readonly config: ConfigService) {}

  async get(): Promise<AppSettings> {
    const [row] = await this.db.select().from(appSettings).where(eq(appSettings.id, 1));
    return row ?? this.defaults();
  }

  async save(input: AppSettings): Promise<AppSettings> {
    const [row] = await this.db.insert(appSettings).values({ id: 1, ...input })
      .onConflictDoUpdate({ target: appSettings.id, set: { ...input, updatedAt: new Date() } }).returning();
    return row;
  }

  async ttbookingCustomer(): Promise<AppSettings> {
    const value = await this.get();
    if (!value.ttbookingCustomerName.trim() || !value.ttbookingCustomerEmail || !value.ttbookingCustomerCountryCode || !value.ttbookingCustomerAreaCode || !value.ttbookingCustomerPhoneNumber) {
      throw new AppHttpException(503, 'TTBOOKING_CUSTOMER_NOT_CONFIGURED');
    }
    return value;
  }

  async checkFlightBookingConfiguration(): Promise<void> {
    if (this.config.get<string>('FLIGHT_PROVIDER') === 'ttbooking') await this.ttbookingCustomer();
  }

  private defaults(): AppSettings {
    return {
      mobileEnabled: true,
      ttbookingCustomerName: this.config.get<string>('TTBOOKING_CUSTOMER_NAME') ?? '',
      ttbookingCustomerEmail: this.config.get<string>('TTBOOKING_CUSTOMER_EMAIL') ?? '',
      ttbookingCustomerCountryCode: this.config.get<string>('TTBOOKING_CUSTOMER_COUNTRY_CODE') ?? '',
      ttbookingCustomerAreaCode: this.config.get<string>('TTBOOKING_CUSTOMER_AREA_CODE') ?? '',
      ttbookingCustomerPhoneNumber: this.config.get<string>('TTBOOKING_CUSTOMER_PHONE_NUMBER') ?? '',
    };
  }
}
