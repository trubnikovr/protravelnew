import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { transactions } from "@/features/orders/api/orders.api";
import { AdminOrdersTransactionsStatusEnum, type AdminOrdersTransactionsStatusEnum as Status } from "@/shared/api/generated/v1/apis";
import { Pagination } from "@/shared/ui/Pagination";
import { Select } from "@/shared/ui/Select";

export function TransactionsScreen() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<Status | undefined>();
  const result = useQuery({ queryKey: ["admin", "transactions", page, status], queryFn: () => transactions(page, status), refetchInterval: 30000 });
  return <main className="p-4 sm:p-6 lg:p-8">
    <h1 className="text-2xl font-bold">{t("transactions")}</h1>
    <Select className="my-5 w-56" value={status ?? ""} onChange={event => { setStatus((event.target.value || undefined) as Status | undefined); setPage(1); }}>
      <option value="">{t("allStatuses")}</option>
      {Object.values(AdminOrdersTransactionsStatusEnum).map(value => <option key={value} value={value}>{t(`transactionStatus_${value}`)}</option>)}
    </Select>
    {result.isPending && <p>{t("loading")}</p>}
    {result.isError && <p className="text-destructive">{result.error.message}</p>}
    {result.data?.data.length === 0 && <p className="rounded-lg border p-4 text-muted-foreground">{t("transactionsEmpty")}</p>}
    <div className="space-y-3">{result.data?.data.map(item => <article key={item.id} className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap justify-between gap-2"><p className="font-semibold">{t(`transactionPayable_${item.payableType}`)} · {t(`transactionStatus_${item.status}`)}</p><p className="font-semibold">{new Intl.NumberFormat("ru-RU", { style: "currency", currency: item.currency }).format(Number(item.totalAmount) / 100)}</p></div>
      <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2 lg:grid-cols-3">
        <p>{t("created")}: {item.createdAt.toLocaleString("ru-RU")}</p><p>{t("paidAt")}: {item.paidAt?.toLocaleString("ru-RU") ?? "—"}</p>
        <p>{t("customer")}: <Link className="text-primary hover:underline" to="/customers/$customerId" params={{ customerId: item.customerId }}>{item.customerId}</Link></p>
        <p>{t("transactionProvider")}: {item.provider}</p><p>{t("transactionMethod")}: {item.paymentMethod || "—"}</p><p>{t("transactionBankId")}: {item.providerPaymentId || "—"}</p>
        <p>{t("transactionProcessing")}: {item.status !== "succeeded" ? "—" : item.fulfillmentProcessedAt ? t("transactionProcessingDone") : item.fulfillmentAttempts == null ? t("transactionProcessingLegacy") : item.fulfillmentAttempts > 0 ? t("transactionProcessingRetry", { count: item.fulfillmentAttempts }) : t("transactionProcessingPending")}</p>
        {item.failureCode && <p>{t("transactionStatus_failed")}: {item.failureCode}</p>}
        {item.payableType === "tour_booking" ? <Link className="text-primary hover:underline" to="/tour-bookings/$bookingId" params={{ bookingId: item.payableId }}>{item.payableId}</Link> : <p>{t("flightOrders")}: {item.payableId}</p>}
      </div>
    </article>)}</div>
    {result.data && <Pagination page={page} total={result.data.meta.pagination.total} totalPages={result.data.meta.pagination.totalPages} onPageChange={setPage} />}
  </main>;
}
