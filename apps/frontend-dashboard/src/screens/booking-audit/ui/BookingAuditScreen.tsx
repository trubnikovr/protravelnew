import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { authSession } from '@/features/auth/model/auth-session';
import { createApiConfiguration } from '@/shared/api/api-client';
import { AdminBookingAuditApi } from '@/shared/api/generated/v1/apis';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';

const api = new AdminBookingAuditApi(createApiConfiguration(() => authSession.getToken()));
type Filters = { entityId: string; actorId: string; requestId: string; days: number };
const initial: Filters = { entityId: '', actorId: '', requestId: '', days: 30 };

export function BookingAuditScreen() {
  const { t, i18n } = useTranslation();
  const search = useSearch({ strict: false }) as { entityId?: string };
  const [form, setForm] = useState({ ...initial, entityId: search.entityId ?? '' });
  const [filters, setFilters] = useState({ ...initial, entityId: search.entityId ?? '' });
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ['admin', 'booking-audit', filters, page],
    queryFn: () => api.adminBookingAuditList({
      entityId: filters.entityId.trim() || undefined, actorId: filters.actorId.trim() || undefined,
      requestId: filters.requestId.trim() || undefined, days: filters.days, page, limit: 50,
    }),
  });
  const totalPages = query.data?.meta.pagination.totalPages ?? 0;
  return <div className="space-y-5 p-6">
    <div><h1 className="text-2xl font-bold">{t('bookingAudit')}</h1><p className="mt-1 text-sm text-muted-foreground">{t('bookingAuditHint')}</p></div>
    <form className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-2" onSubmit={e => { e.preventDefault(); setPage(1); setFilters(form); }}>
      <label className="space-y-1"><span>{t('bookingAuditEntity')}</span><Input value={form.entityId} placeholder="UUID" pattern="[0-9a-fA-F-]{36}" onChange={e => setForm({ ...form, entityId: e.target.value })} /></label>
      <label className="space-y-1"><span>{t('bookingAuditActor')}</span><Input value={form.actorId} placeholder="UUID" pattern="[0-9a-fA-F-]{36}" onChange={e => setForm({ ...form, actorId: e.target.value })} /></label>
      <label className="space-y-1"><span>{t('bookingAuditRequest')}</span><Input value={form.requestId} maxLength={128} onChange={e => setForm({ ...form, requestId: e.target.value })} /></label>
      <label className="space-y-1"><span>{t('bookingAuditPeriod')}</span><Select value={String(form.days)} onChange={e => setForm({ ...form, days: Number(e.target.value) })}><option value="30">30</option><option value="90">90</option><option value="365">365</option><option value="3650">3650</option></Select></label>
      <div><Button type="submit">{t('search')}</Button></div>
    </form>
    {query.isError && <p className="text-sm text-destructive">{t('bookingAuditLoadError')}</p>}
    {query.isLoading && <p>{t('loading')}</p>}
    {!query.isLoading && !query.isError && !query.data?.data.length && <p className="text-muted-foreground">{t('bookingAuditEmpty')}</p>}
    <div className="space-y-3">{query.data?.data.map(item => <article className="rounded-xl border bg-card p-4" key={`${item.occurredAt.toISOString()}-${item.id}`}>
      <div className="flex flex-wrap justify-between gap-2"><strong>{t(eventKey(item.eventType))}</strong><time className="text-sm text-muted-foreground">{item.occurredAt.toLocaleString(i18n.language)}</time></div>
      <p className="text-xs text-muted-foreground">{item.eventType}</p>
      <p className="mt-2 break-all text-sm">{item.entityType}: {item.entityId}</p>
      {item.relatedEntityId && <p className="break-all text-sm">{item.relatedEntityType}: {item.relatedEntityId}</p>}
      <p className="mt-1 text-sm">{t('bookingAuditActor')}: {t(`bookingAuditActor_${item.actorType}`)}{item.actorId ? ` · ${item.actorId}` : ''}</p>
      {(item.previousStatus || item.newStatus) && <p className="text-sm">{t('status')}: {item.previousStatus ? `${displayStatus(t, i18n.exists.bind(i18n), item.previousStatus, item.entityType, item.eventType)} → ` : ''}{displayStatus(t, i18n.exists.bind(i18n), item.newStatus, item.entityType, item.eventType)}</p>}
      {item.provider && <p className="text-sm">{t('bookingAuditProvider')}: {item.provider}</p>}
      {item.resultCode && <p className="text-sm">{t('bookingAuditCode')}: {item.resultCode}</p>}
      {item.durationMs != null && <p className="text-sm">{t('bookingAuditDuration')}: {item.durationMs} ms</p>}
      {item.requestId && <p className="break-all text-xs text-muted-foreground">{t('bookingAuditRequest')}: {item.requestId}</p>}
    </article>)}</div>
    <div className="flex items-center gap-3"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t('back')}</Button><span>{page} / {Math.max(totalPages, 1)}</span><Button variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>{t('next')}</Button></div>
  </div>;
}

function eventKey(event: string): string {
  if (event === 'payment.created') return 'bookingAuditPaymentCreated';
  if (event.endsWith('.reused')) return 'bookingAuditReused';
  if (event.endsWith('.requested')) return 'bookingAuditRequested';
  if (event.endsWith('.response')) return 'bookingAuditProviderResponse';
  if (event.endsWith('.request_failed')) return 'bookingAuditFailed';
  if (event.endsWith('.started')) return 'bookingAuditStarted';
  if (event.endsWith('.created')) return 'bookingAuditCreated';
  if (event === 'flight.ticket.status_changed') return 'bookingAuditTicketStatus';
  if (event === 'payment.status_changed') return 'bookingAuditPaymentStatus';
  return 'bookingAuditStatusChanged';
}

function displayStatus(t: (key: string) => string, exists: (key: string) => boolean, status: string | null | undefined, entityType: string, event: string): string {
  if (status === 'unknown') return t('bookingAuditUnknown');
  if (status === 'received') return t('bookingAuditReceived');
  if (status === 'rejected') return t('bookingAuditRejected');
  if (status === 'request_failed') return t('bookingAuditFailed');
  if (!status) return '—';
  const prefix = event === 'flight.ticket.status_changed' ? 'flightTicket_' : entityType === 'flight_order' ? 'flightStatus_' : entityType === 'tour_booking' ? 'booking_' : entityType === 'payment' ? 'bookingAuditPayment_' : '';
  const key = `${prefix}${status}`;
  return prefix && exists(key) ? t(key) : status;
}
