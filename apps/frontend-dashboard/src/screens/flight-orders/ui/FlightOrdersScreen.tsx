import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { flightOrders, orderCountsKey, viewOrder } from "@/features/orders/api/orders.api";
import { Button } from "@/shared/ui/Button";
import { Pagination } from "@/shared/ui/Pagination";

export function FlightOrdersScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [onlyNew, setOnlyNew] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);
  const orders = useQuery({ queryKey: ["admin", "flight-orders", page, onlyNew], queryFn: () => flightOrders(page, onlyNew) });
  const viewed = useMutation({ mutationFn: (id: string) => viewOrder("flight", id), onSuccess: () => {
    void queryClient.invalidateQueries({ queryKey: orderCountsKey });
    if (!onlyNew) void queryClient.invalidateQueries({ queryKey: ["admin", "flight-orders"] });
  } });
  return <main className="p-4 sm:p-6 lg:p-8">
    <h1 className="text-2xl font-bold">{t("flightOrders")}</h1>
    <label className="my-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyNew} onChange={e => { setOnlyNew(e.target.checked); setPage(1); setOpened(null); }} />{t("onlyNewOrders")}</label>
    {orders.isPending && <p>{t("loading")}</p>}
    {orders.isError && <p className="text-destructive">{orders.error.message}</p>}
    {viewed.isError && <p className="text-destructive">{viewed.error.message}</p>}
    {orders.data?.data.length === 0 && <p className="rounded-lg border p-4 text-muted-foreground">{t("noFlightOrders")}</p>}
    <div className="space-y-3">{orders.data?.data.map(order => <article key={order.id} className="rounded-xl border bg-card p-4">
      <button type="button" className="flex w-full flex-wrap items-center justify-between gap-3 text-left" onClick={() => { const opening = opened !== order.id; setOpened(opening ? order.id : null); if (opening && order.isNew) viewed.mutate(order.id); if (!opening && onlyNew) void orders.refetch(); }}>
        <span><span className="font-semibold">{order.route || order.carrier}</span> {order.isNew && <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">{t("newOrder")}</span>}<span className="block text-sm text-muted-foreground">{order.customerName} · {order.createdAt.toLocaleString("ru-RU")}</span></span>
        <span className="text-sm">{t(`flightStatus_${order.status}`)} · {new Intl.NumberFormat("ru-RU", { style: "currency", currency: order.currency }).format(Number(order.totalAmount) / 100)}</span>
      </button>
      {opened === order.id && <div className="mt-4 grid gap-2 border-t pt-4 text-sm sm:grid-cols-2">
        <Link className="font-medium text-primary hover:underline sm:col-span-2" to="/booking-audit" search={{ entityId: order.id }}>{t("bookingAudit")}</Link>
        <p>{t("customer")}: <Link className="text-primary hover:underline" to="/customers/$customerId" params={{ customerId: order.customerId }}>{order.customerName}</Link></p>
        <p>{t("flightCarrier")}: {order.carrier}</p><p>{t("flightReference")}: {order.recordLocator || "—"}</p>
        <p>{t("flightTicketStatus")}: {t(`flightTicket_${order.ticketIssueStatus}`)}</p>
        <p>{t("flightPhone")}: {order.customerPhone || "—"}</p><p>Email: {order.customerEmail || "—"}</p>
        <p>{t("departureDate")}: {order.departure || "—"}</p>
        <p>{t("flightDeadline")}: {order.bookingExpiresAt?.toLocaleString("ru-RU") ?? "—"}</p><p>{t("flightTicketNumbers")}: {order.ticketNumbers.join(", ") || "—"}</p>
        {!order.providerManagementAvailable && <p className="text-destructive">{t("flightProviderUnavailable")}</p>}
        {order.ticketIssueStatus === "failed" && <p className="text-destructive">{t("flightIssueFailed")}</p>}
      </div>}
    </article>)}</div>
    {orders.data && <Pagination page={page} total={orders.data.meta.pagination.total} totalPages={orders.data.meta.pagination.totalPages} onPageChange={setPage} />}
    {orders.isError && <Button variant="outline" onClick={() => void orders.refetch()}>{t("retry")}</Button>}
  </main>;
}
