import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { getTtbookingExchange, listTtbookingExchanges } from "@/features/ttbooking-exchanges/api/ttbooking-exchanges.api";
import type { TtbookingExchangeDto } from "@/shared/api/generated/v1/models";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/Button";
import { DataTable } from "@/shared/ui/DataTable";
import { Dialog } from "@/shared/ui/Dialog";
import { Input } from "@/shared/ui/Input";

function formatPayload(payload: string): string {
  try {
    const value: unknown = JSON.parse(payload);
    if (value && typeof value === "object" && "responseBody" in value && typeof value.responseBody === "string") {
      try { return JSON.stringify({...value, responseBody: JSON.parse(value.responseBody) as unknown}, null, 2); }
      catch { return JSON.stringify(value, null, 2); }
    }
    return JSON.stringify(value, null, 2);
  } catch { return payload; }
}

function ExchangeDetails({id, onClose}: {id: string; onClose: () => void}) {
  const {t} = useTranslation();
  const query = useQuery({queryKey: ["ttbooking-exchange", id], queryFn: () => getTtbookingExchange(id), gcTime: 0, staleTime: Infinity, refetchOnWindowFocus: false, retry: false});
  return <Dialog open title={t("ttbookingExchangeDetails")} description={id} onClose={onClose} wide>
    <div className="space-y-4 p-6">
      {query.isLoading && <p>{t("loading")}</p>}
      {query.isError && <p className="text-destructive">{t("ttbookingExchangeLoadError")}</p>}
      {query.data && <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap break-all rounded-lg border bg-muted/40 p-4 text-xs">{formatPayload(query.data.payload)}</pre>}
    </div>
  </Dialog>;
}

export function TtbookingExchangesScreen() {
  const {t} = useTranslation();
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const query = useQuery({queryKey: ["ttbooking-exchanges", date, page], queryFn: () => listTtbookingExchanges(date, page)});
  const columns = useMemo<ColumnDef<TtbookingExchangeDto>[]>(() => [
    {header: t("ttbookingExchangeDate"), cell: ({row}) => row.original.createdAt.toLocaleString("ru-RU")},
    {header: t("ttbookingExchangeCommand"), accessorKey: "command"},
    {header: t("status"), cell: ({row}) => <Badge>{row.original.state === "pending" ? t("ttbookingExchangeStatePending") : row.original.state === "completed" ? t("ttbookingExchangeStateCompleted") : row.original.state === "failed" ? t("ttbookingExchangeStateFailed") : row.original.state}</Badge>},
    {header: "HTTP", cell: ({row}) => row.original.httpStatus ?? "—"},
    {header: t("ttbookingExchangeDuration"), cell: ({row}) => row.original.durationMs == null ? "—" : `${row.original.durationMs} ${t("ttbookingExchangeMilliseconds")}`},
    {header: t("ttbookingExchangeRequestId"), cell: ({row}) => <span className="break-all text-xs">{row.original.requestId ?? "—"}</span>},
    {id: "open", header: "", cell: ({row}) => <Button size="sm" variant="outline" onClick={() => setSelected(row.original.id)}>{t("ttbookingExchangeOpen")}</Button>},
  ], [t]);
  return <main className="p-4 sm:p-6 lg:p-8">
    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("ttbookingExchanges")}</h1>
    <p className="mt-1 text-sm text-muted-foreground">{t("ttbookingExchangesSubtitle")}</p>
    <div className="my-6 max-w-xs"><label className="mb-2 block text-sm font-medium" htmlFor="ttbooking-date">{t("ttbookingExchangeFilterDate")}</label><Input id="ttbooking-date" type="date" value={date} onChange={event => {setDate(event.target.value); setPage(1);}} /></div>
    {query.isError ? <div className="rounded-lg border border-destructive/20 p-4 text-destructive">{t("ttbookingExchangeLoadError")} <Button size="sm" variant="ghost" onClick={() => void query.refetch()}>{t("retry")}</Button></div> : <DataTable columns={columns} data={query.data?.items ?? []} emptyText={query.isLoading ? t("loading") : t("ttbookingExchangeEmpty")} />}
    <div className="mt-4 flex items-center justify-end gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>{t("back")}</Button><span className="text-sm">{t("ttbookingExchangePage", {page})}</span><Button variant="outline" disabled={!query.data?.hasMore} onClick={() => setPage(value => value + 1)}>{t("next")}</Button></div>
    {selected && <ExchangeDetails id={selected} onClose={() => setSelected(null)} />}
  </main>;
}
