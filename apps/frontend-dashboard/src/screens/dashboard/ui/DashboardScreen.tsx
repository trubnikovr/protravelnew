import { useQuery } from "@tanstack/react-query";
import { Activity, CircleDollarSign, Map, Plane } from "lucide-react";
import { useTranslation } from "react-i18next";
import { currentAdminQueryOptions } from "@/features/auth/api/auth.api";
import { dashboardHealth, todayOrders } from "@/features/orders/api/orders.api";

export function DashboardScreen() {
  const { t } = useTranslation();
  const admin = useQuery(currentAdminQueryOptions());
  const enabled = Boolean(admin.data?.permissions.includes("orders.read"));
  const today = useQuery({ queryKey: ["admin", "orders-today"], queryFn: todayOrders, enabled, refetchInterval: 60000 });
  const health = useQuery({ queryKey: ["admin", "health-score"], queryFn: dashboardHealth, enabled, refetchInterval: 30000, retry: false });
  const paid = today.data?.paid.map(item => new Intl.NumberFormat("ru-RU", { style: "currency", currency: item.currency }).format(Number(item.amount) / 100)).join(" / ") || "0 ₽";
  const cards = [
    { label: t("todayFlightOrders"), value: today.data?.flightOrders, icon: Plane },
    { label: t("todayTourOrders"), value: today.data?.tourOrders, icon: Map },
    { label: t("todayPayments"), value: today.data ? paid : undefined, icon: CircleDollarSign },
  ];
  return <main className="p-4 sm:p-6 lg:p-8">
    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("overview")}</h1>
    <p className="mt-1 text-sm text-muted-foreground">{t("todayStatistics")}{today.data ? ` · ${t("todayTimeZone", { timeZone: today.data.timeZone })}` : ""}</p>
    {!enabled && <p className="mt-6 text-sm text-muted-foreground">{t("statisticsNoAccess")}</p>}
    {enabled && <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon }) => <article key={label} className="rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between"><p className="text-sm font-medium text-muted-foreground">{label}</p><Icon className="size-5 text-primary" /></div>
        <p className="mt-5 text-3xl font-bold">{today.isError ? "—" : value ?? "…"}</p>
        {today.isError && <p className="mt-1 text-xs text-destructive">{t("statisticsUnavailable")}</p>}
      </article>)}
      <article className="rounded-xl border bg-card p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between"><p className="text-sm font-medium text-muted-foreground">{t("healthScore")}</p><Activity className="size-5 text-primary" /></div>
        <p className="mt-5 text-3xl font-bold">{health.isError ? "—" : health.data ? `${health.data.score}/100` : "…"}</p>
        <p className="mt-1 text-xs text-muted-foreground">{health.isError ? t("healthUnavailable") : health.data ? t(`health_${health.data.status}`) : t("loading")}</p>
      </article>
    </div>}
  </main>;
}
