import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, Outlet } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import {
  ClipboardCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  Moon,
  Newspaper,
  Settings,
  Sun,
  Map,
  Plane,
  Files,
  Lightbulb,
  ListTree,
  UserRound,
  Users,
} from "lucide-react";
import { useTheme } from "@/app/providers/theme-context";
import { currentAdminQueryOptions } from "@/features/auth/api/auth.api";
import { useLogout } from "@/features/auth/model/use-logout";
import { Button } from "@/shared/ui/Button";
import { Logo } from "@/shared/ui/Logo";
import { orderCounts, orderCountsKey } from "@/features/orders/api/orders.api";

function initials(firstName: string, lastName?: string | null): string {
  return `${firstName[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase();
}

export function AppShell() {
  const { data: admin } = useQuery(currentAdminQueryOptions());
  const { theme, toggleTheme } = useTheme();
  const logout = useLogout();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const counts = useQuery({ queryKey: orderCountsKey, queryFn: orderCounts, enabled: Boolean(admin?.permissions.includes("orders.read")), refetchInterval: 30000 });

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_1fr]">
      {menuOpen && <button type="button" aria-label={t("openMenu")} className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[248px] flex-col border-r bg-card px-4 py-5 transition-transform lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="px-2">
          <Logo />
        </div>
        <nav className="mt-8 flex-1 overflow-y-auto" onClick={() => setMenuOpen(false)}>
          <p className="px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            {t("management")}
          </p>
          <div className="mt-2 space-y-1">
            <Link to="/" activeOptions={{ exact: true }} className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground" activeProps={{ className: "bg-primary/10 text-primary" }}><LayoutDashboard className="size-4" />{t("overview")}</Link>
            {admin.permissions.includes("orders.read") && <div className="pb-2">
              <div className="flex h-9 items-center gap-3 px-3 text-sm font-semibold text-foreground"><ClipboardCheck className="size-4" />{t("orders")}</div>
              <div className="ml-5 space-y-1 border-l pl-3">
                <Link to="/flight-orders" className="flex h-9 items-center justify-between rounded-lg px-3 text-sm font-medium hover:bg-muted" activeProps={{ className: "bg-primary/10 text-primary" }}><span>{t("flightOrders")}</span>{Boolean(counts.data?.flight) && <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">{counts.data?.flight}</span>}</Link>
                <Link to="/tour-bookings" search={{ page: 1, search: undefined, status: undefined, onlyNew: undefined }} className="flex h-9 items-center justify-between rounded-lg px-3 text-sm font-medium hover:bg-muted" activeProps={{ className: "bg-primary/10 text-primary" }}><span>{t("tourBookings")}</span>{Boolean(counts.data?.tour) && <span className="rounded-full bg-primary px-2 text-xs text-primary-foreground">{counts.data?.tour}</span>}</Link>
                <Link to="/transactions" className="flex h-9 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted" activeProps={{ className: "bg-primary/10 text-primary" }}>{t("transactions")}</Link>
                <Link to="/booking-audit" search={{ entityId: undefined }} className="flex h-9 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted" activeProps={{ className: "bg-primary/10 text-primary" }}>{t("bookingAudit")}</Link>
              </div>
            </div>}
            <div className="pt-2">
              <div className="flex h-9 items-center gap-3 px-3 text-sm font-semibold text-foreground">
                <Users className="size-4" />
                {t("customers")}
              </div>
              <div className="ml-5 space-y-1 border-l pl-3">
                <Link
                  to="/customers"
                  search={{
                    page: 1,
                    search: undefined,
                    status: undefined,
                    sortBy: "createdAt",
                  }}
                  activeOptions={{ exact: true }}
                  className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  activeProps={{ className: "bg-primary/10 text-primary" }}
                >
                  <UserRound className="size-4" />
                  {t("customerList")}
                </Link>
                <Link
                  to="/customers/documents"
                  search={{ page: 1, search: undefined }}
                  className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  activeProps={{ className: "bg-primary/10 text-primary" }}
                >
                  <Files className="size-4" />
                  {t("documents")}
                </Link>
              </div>
            </div>
            {[
              { to: "/tours", label: t("tours"), icon: Map },
              ...(admin.permissions.includes("tours.read") ? [{ to: "/hotels", label: t("hotelsDirectory"), icon: Map }] : []),
              ...(admin.role === "super_admin" ? [{ to: "/settings", label: t("settingsTitle"), icon: Settings }] : []),
              {
                to: "/featured-flight-locations",
                label: t("featuredFlightLocations"),
                icon: Plane,
              },
              ...(admin.permissions.includes("content.read")
                ? [
                    { to: "/news", label: t("news"), icon: Newspaper },
                    { to: "/travel-facts", label: t("travelFacts"), icon: Lightbulb },
                  ]
                : []),
            ].map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground"
                activeProps={{ className: "bg-primary/10 text-primary" }}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
            {admin.role === "super_admin" && <Link to="/ttbooking-exchanges" className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "bg-primary/10 text-primary" }}><ListTree className="size-4" />{t("ttbookingExchanges")}</Link>}
            {admin.permissions.includes("content.read") && <Link to="/system-messages" className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "bg-primary/10 text-primary" }}><Megaphone className="size-4" />{t("systemMessages")}</Link>}
          </div>
        </nav>
        <div className="relative">
          {accountOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-2 rounded-xl border bg-card p-1 shadow-lg">
              <button type="button" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => { toggleTheme(); setAccountOpen(false); }}>
                {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                {t("theme")}
              </button>
              <button type="button" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => void logout()}>
                <LogOut className="size-4" />
                {t("logout")}
              </button>
            </div>
          )}
          <button type="button" aria-expanded={accountOpen} onClick={() => setAccountOpen(!accountOpen)} className="flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition hover:bg-muted">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              {initials(admin.firstName, admin.lastName)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{admin.firstName} {admin.lastName}</span>
              <span className="block truncate text-xs text-muted-foreground">{admin.email}</span>
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </button>
        </div>
      </aside>

      <div className="lg:col-start-2">
        <div className="p-4 lg:hidden">
          <Button variant="ghost" size="icon" aria-label={t("openMenu")} onClick={() => setMenuOpen(true)}>
            <Menu className="size-5" />
          </Button>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
