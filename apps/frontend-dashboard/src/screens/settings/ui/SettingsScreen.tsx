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
  const fields = [
    ['ttbookingCustomerName', 'settingsCustomerName'],
    ['ttbookingCustomerEmail', 'settingsCustomerEmail'],
    ['ttbookingCustomerCountryCode', 'settingsCountryCode'],
    ['ttbookingCustomerAreaCode', 'settingsAreaCode'],
    ['ttbookingCustomerPhoneNumber', 'settingsPhoneNumber'],
  ] as const;
  const submit = (event: FormEvent) => { event.preventDefault(); setSaved(false); mutation.mutate(form); };
  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <h1 className="text-2xl font-bold">{t('settingsTitle')}</h1>
      <form className="mt-6 space-y-6" onSubmit={submit}>
        <section className="rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{t('settingsApplication')}</h2>
          <label className="mt-4 flex items-center gap-3 text-sm">
            <input type="checkbox" checked={form.mobileEnabled} disabled />
            {t('settingsMobileEnabled')}
          </label>
          <p className="mt-2 text-sm text-muted-foreground">{t('settingsMobileHint')}</p>
        </section>
        <section className="space-y-4 rounded-xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{t('settingsTtbooking')}</h2>
          <p className="text-sm text-muted-foreground">{t('settingsTtbookingHint')}</p>
          {fields.map(([key, label]) => (
            <label key={key} className="block space-y-1 text-sm">
              <span>{t(label)}</span>
              <Input value={form[key]} type={key === 'ttbookingCustomerEmail' ? 'email' : 'text'} onChange={event => { setSaved(false); setForm({ ...form, [key]: event.target.value }); }} />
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
