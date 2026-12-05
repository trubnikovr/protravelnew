import { queryOptions } from '@tanstack/react-query';
import { authSession } from '@/features/auth/model/auth-session';
import { createApiConfiguration, normalizeApiError } from '@/shared/api/api-client';
import { AdminSettingsApi } from '@/shared/api/generated/v1/apis';
import type { AdminSettingsDto } from '@/shared/api/generated/v1/models';

const api = new AdminSettingsApi(createApiConfiguration(() => authSession.getToken()));
export const settingsQueryKey = ['admin', 'settings'] as const;
export const settingsQueryOptions = () => queryOptions({
  queryKey: settingsQueryKey,
  queryFn: async () => {
    try { return (await api.adminSettingsGet()).data; }
    catch (error) { throw await normalizeApiError(error); }
  },
});
export async function saveSettings(input: AdminSettingsDto) {
  try { return (await api.adminSettingsSave({ adminSettingsDto: input })).data; }
  catch (error) { throw await normalizeApiError(error); }
}
