import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { eq } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { appSettings } from '../infrastructure/app-settings.schema';
import type { AppSettings, MobileAppConfig, MobileAppPlatform } from '../domain/app-settings';
import { AppHttpException } from '@core/http/errors/app-http.exception';

@Injectable()
export class AppSettingsService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: Database, private readonly config: ConfigService) {}

  async get(): Promise<AppSettings> {
    const [row] = await this.db.select().from(appSettings).where(eq(appSettings.id, 1));
    return row ?? this.defaults();
  }

  async save(input: AppSettings): Promise<AppSettings> {
    this.validateVersionRange(input);
    if (input.companyAbout === undefined) input = { ...input, companyAbout: (await this.get()).companyAbout };
    const [row] = await this.db.insert(appSettings).values({ id: 1, ...input })
      .onConflictDoUpdate({ target: appSettings.id, set: { ...input, updatedAt: new Date() } }).returning();
    return row;
  }

  async mobileAppConfig(platform: MobileAppPlatform, installedVersion: string): Promise<MobileAppConfig> {
    const [settings] = await this.db.select().from(appSettings).where(eq(appSettings.id, 1));
    if (!settings) return this.unconfiguredMobileApp();
    return this.resolveMobileAppConfig(settings, platform, installedVersion);
  }

  async ttbookingCustomer(): Promise<AppSettings> {
    const value = await this.get();
    if (!value.ttbookingCustomerName.trim() || !value.ttbookingCustomerCountryCode || !value.ttbookingCustomerAreaCode || !value.ttbookingCustomerPhoneNumber) {
      throw new AppHttpException(503, 'TTBOOKING_CUSTOMER_NOT_CONFIGURED');
    }
    return value;
  }

  async checkFlightBookingConfiguration(): Promise<void> {
    if (this.config.get<string>('FLIGHT_PROVIDER') === 'ttbooking') await this.ttbookingCustomer();
  }

  private defaults(): AppSettings {
    return {
      companyAbout: '',
      mobileEnabled: true,
      mobileMinimumVersion: '',
      mobileCurrentVersion: '',
      mobileAndroidStoreUrl: '',
      mobileIosStoreUrl: '',
      ttbookingCustomerName: '',
      ttbookingCustomerEmail: '',
      ttbookingCustomerCountryCode: '',
      ttbookingCustomerAreaCode: '',
      ttbookingCustomerPhoneNumber: '',
    };
  }

  private resolveMobileAppConfig(settings: AppSettings, platform: MobileAppPlatform, installedVersion: string): MobileAppConfig {
    const minimumVersion = settings.mobileMinimumVersion || null;
    const currentVersion = settings.mobileCurrentVersion || null;
    const isConfigured = !settings.mobileEnabled || Boolean(minimumVersion || currentVersion);
    const updateRequired = Boolean(minimumVersion && this.compareVersions(installedVersion, minimumVersion) < 0);
    const updateRecommended = Boolean(!updateRequired && currentVersion && this.compareVersions(installedVersion, currentVersion) < 0);
    return {
      isConfigured, mobileEnabled: settings.mobileEnabled, updateRequired,
      updateRecommended, minimumVersion, currentVersion,
      storeUrl: this.storeUrl(settings, platform),
    };
  }

  private unconfiguredMobileApp(): MobileAppConfig {
    return { isConfigured: false, mobileEnabled: true, updateRequired: false, updateRecommended: false, minimumVersion: null, currentVersion: null, storeUrl: null };
  }

  private storeUrl(settings: AppSettings, platform: MobileAppPlatform): string | null {
    const value = platform === 'ios' ? settings.mobileIosStoreUrl : settings.mobileAndroidStoreUrl;
    return value || null;
  }

  private validateVersionRange(input: AppSettings): void {
    if (input.mobileMinimumVersion && input.mobileCurrentVersion && this.compareVersions(input.mobileMinimumVersion, input.mobileCurrentVersion) > 0) {
      throw new BadRequestException({ code: 'MOBILE_MINIMUM_VERSION_EXCEEDS_CURRENT' });
    }
  }

  private compareVersions(left: string, right: string): number {
    const leftParts = this.versionParts(left);
    const rightParts = this.versionParts(right);
    for (let index = 0; index < 3; index += 1) {
      if (leftParts[index] !== rightParts[index]) return leftParts[index] > rightParts[index] ? 1 : -1;
    }
    return 0;
  }

  private versionParts(value: string): [number, number, number] {
    const [major = '0', minor = '0', patch = '0'] = value.split('.');
    return [Number(major), Number(minor), Number(patch)];
  }
}
