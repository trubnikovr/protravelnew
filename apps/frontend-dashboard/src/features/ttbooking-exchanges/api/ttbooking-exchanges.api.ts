import { authSession } from "@/features/auth/model/auth-session";
import { createApiConfiguration, normalizeApiError } from "@/shared/api/api-client";
import { AdminTtbookingExchangesApi } from "@/shared/api/generated/v1/apis";

const api = new AdminTtbookingExchangesApi(createApiConfiguration(() => authSession.getToken()));

export async function listTtbookingExchanges(date: string, page: number) {
  try {
    return (await api.adminTtbookingExchangesList({date: date || undefined, page})).data;
  } catch (error) { throw await normalizeApiError(error); }
}

export async function getTtbookingExchange(id: string) {
  try {
    return (await api.adminTtbookingExchangesGet({id})).data;
  } catch (error) { throw await normalizeApiError(error); }
}
