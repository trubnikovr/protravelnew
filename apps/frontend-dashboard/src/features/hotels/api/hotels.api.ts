import { AdminHotelsApi } from '@/shared/api/generated/v1/apis';
import type { CreateHotelRequestDto } from '@/shared/api/generated/v1/models';
import { createApiConfiguration, normalizeApiError } from '@/shared/api/api-client';
import { authSession } from '@/features/auth/model/auth-session';

const api = new AdminHotelsApi(createApiConfiguration(() => authSession.getToken()));

export async function listHotels(q?: string, cityId?: string) {
  return (await api.adminHotelsList({ q, cityId })).data;
}

export async function createHotel(data: CreateHotelRequestDto) {
  try {
    return (await api.adminHotelsCreate({ createHotelRequestDto: data })).data;
  } catch (error) {
    throw await normalizeApiError(error);
  }
}
