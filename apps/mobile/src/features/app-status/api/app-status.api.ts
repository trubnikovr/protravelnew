import type { MobileAppConfigResponseDto } from '../../../shared/api/generated/v1/models';
import { apiRequest } from '../../../shared/api/api-client';

export type MobilePlatform = 'android' | 'ios';

export function getMobileAppConfig(
  platform: MobilePlatform,
  version: string,
  signal?: AbortSignal,
): Promise<MobileAppConfigResponseDto> {
  const query = new URLSearchParams({ platform, version });
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(abort, 5_000);
  return apiRequest<MobileAppConfigResponseDto>(`/app-config?${query.toString()}`, { signal: controller.signal })
    .finally(() => {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', abort);
    });
}
