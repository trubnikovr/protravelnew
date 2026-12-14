import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { saveSettings, settingsQueryKey, settingsQueryOptions } from '@/features/settings/api/settings.api';
import type { AdminSettingsDto } from '@/shared/api/generated/v1/models';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';

export function SettingsScreen() {
  const { t } = useTranslation();
  const query = useQuery(settingsQueryOptions());
  if (query.isPending) return <main className="p-6">{t('loading')}</main>;
  if (query.isError) return <main className="p-6 text-destructive">{t('settingsLoadError')}</main>;
  return <SettingsForm initial={query.data} />;
}

function SettingsForm({ initial }: { initial: AdminSettingsDto }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(false);
  const mutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: data => { setForm(data); setSaved(true); queryClient.setQueryData(settingsQueryKey, data); },
  });
  const appFields = [
    ['mobileMinimumVersion', 'settingsMinimumVersion'],
    ['mobileCurrentVersion', 'settingsCurrentVersion'],
    ['mobileAndroidStoreUrl', 'settingsAndroidStoreUrl'],
    ['mobileIosStoreUrl', 'settingsIosStoreUrl'],
  ] as const;
  const customerFields = [
    ['ttbookingCustomerName', 'settingsCustomerName'],
    ['ttbookingCustomerCountryCode', 'settingsCountryCode'],
    ['ttbookingCustomerAreaCode', 'settingsAreaCode'],
    ['ttbookingCustomerPhoneNumber', 'settingsPhoneNumber'],
  ] as const;
  const submit = (event: FormEvent) => { event.preventDefault(); setSaved(false); mutation.mutate(form); };
  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <h1 className="text-2xl font-bold">{t('settingsTitle')}</h1>
      <form className="mt-6 space-y-6" onSubmit={submit}>
        <section className="space-y-3 rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{t('settingsCompanyAbout')}</h2>
          <p className="text-sm text-muted-foreground">{t('settingsCompanyAboutHint')}</p>
          <textarea
            aria-label={t('settingsCompanyAbout')}
            className="min-h-40 w-full rounded-md border bg-background p-3 text-sm"
            maxLength={10000}
            value={form.companyAbout ?? ''}
            onChange={event => { setSaved(false); setForm({ ...form, companyAbout: event.target.value }); }}
          />
        </section>
        <section className="rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{t('settingsApplication')}</h2>
          <label className="mt-4 flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.mobileEnabled}
              onChange={event => { setSaved(false); setForm({ ...form, mobileEnabled: event.target.checked }); }}
            />
            {t('settingsMobileEnabled')}
          </label>
          <p className="mt-2 text-sm text-muted-foreground">{t('settingsMobileHint')}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {appFields.map(([key, label]) => (
              <label key={key} className="block space-y-1 text-sm">
                <span>{t(label)}</span>
                <Input
                  type={key.endsWith('StoreUrl') ? 'url' : 'text'}
                  value={form[key]}
                  placeholder={key.includes('Version') ? '1.2.0' : undefined}
                  onChange={event => { setSaved(false); setForm({ ...form, [key]: event.target.value }); }}
                />
              </label>
            ))}
          </div>
        </section>
        <section className="space-y-4 rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{t('settingsTtbooking')}</h2>
          <p className="text-sm text-muted-foreground">{t('settingsTtbookingHint')}</p>
          {customerFields.map(([key, label]) => (
            <label key={key} className="block space-y-1 text-sm">
              <span>{t(label)}</span>
              <Input value={form[key]} onChange={event => { setSaved(false); setForm({ ...form, [key]: event.target.value }); }} />
            </label>
          ))}
        </section>
        {mutation.isError && <p role="alert" className="text-sm text-destructive">{t('settingsSaveError')}</p>}
        {saved && <p role="status" className="text-sm text-primary">{t('settingsSaved')}</p>}
        <Button type="submit" disabled={mutation.isPending}>{t('save')}</Button>
      </form>
    </main>
  );
}
