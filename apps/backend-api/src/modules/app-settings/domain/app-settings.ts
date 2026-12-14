export type AppSettings = {
  companyAbout: string;
  mobileEnabled: boolean;
  mobileMinimumVersion: string;
  mobileCurrentVersion: string;
  mobileAndroidStoreUrl: string;
  mobileIosStoreUrl: string;
  ttbookingCustomerName: string;
  ttbookingCustomerEmail: string;
  ttbookingCustomerCountryCode: string;
  ttbookingCustomerAreaCode: string;
  ttbookingCustomerPhoneNumber: string;
};

export type MobileAppPlatform = 'android' | 'ios';

export type MobileAppConfig = {
  isConfigured: boolean;
  mobileEnabled: boolean;
  updateRequired: boolean;
  updateRecommended: boolean;
  minimumVersion: string | null;
  currentVersion: string | null;
  storeUrl: string | null;
};
