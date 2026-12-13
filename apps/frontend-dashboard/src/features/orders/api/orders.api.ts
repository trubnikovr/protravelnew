import { AdminOrdersApi, type AdminOrdersTransactionsStatusEnum } from "@/shared/api/generated/v1/apis";
import { createApiConfiguration, normalizeApiError } from "@/shared/api/api-client";
import { authSession } from "@/features/auth/model/auth-session";

const api = new AdminOrdersApi(createApiConfiguration(() => authSession.getToken()));
export const orderCountsKey = ["admin", "order-counts"] as const;
export async function orderCounts() {
  try { return (await api.adminOrdersCounts()).data; } catch (error) { throw await normalizeApiError(error); }
}
export async function todayOrders() {
  try { return (await api.adminOrdersToday()).data; } catch (error) { throw await normalizeApiError(error); }
}
export async function dashboardHealth() {
  try { return (await api.adminOrdersHealthScore()).data; } catch (error) { throw await normalizeApiError(error); }
}
export async function transactions(page: number, status?: AdminOrdersTransactionsStatusEnum) {
  try { return await api.adminOrdersTransactions({ page, limit: 20, status }); } catch (error) { throw await normalizeApiError(error); }
}
export async function flightOrders(page: number, onlyNew: boolean) {
  try { return await api.adminOrdersFlights({ page, limit: 20, onlyNew }); } catch (error) { throw await normalizeApiError(error); }
}
export async function newTourIds(ids: string[]) {
  if (!ids.length) return [];
  try { return (await api.adminOrdersTourNew({ orderIdsRequestDto: { ids } })).data.ids; } catch (error) { throw await normalizeApiError(error); }
}
export async function viewOrder(type: "flight" | "tour", id: string) {
  try { return type === "flight" ? await api.adminOrdersViewFlight({ id }) : await api.adminOrdersViewTour({ id }); } catch (error) { throw await normalizeApiError(error); }
}
