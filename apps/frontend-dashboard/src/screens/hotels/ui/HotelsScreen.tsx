import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { currentAdminQueryOptions } from '@/features/auth/api/auth.api';
import { createHotel, listHotels } from '@/features/hotels/api/hotels.api';
import { suggestReferences } from '@/features/tours/api/tours.api';
import type { ReferenceSuggestionResponseDto } from '@/shared/api/generated/v1/models';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';

export function HotelsScreen() {
  const { t } = useTranslation();
  const client = useQueryClient();
  const { data: admin } = useQuery(currentAdminQueryOptions());
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [stars, setStars] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [city, setCity] = useState<ReferenceSuggestionResponseDto | null>(null);
  const [suggestions, setSuggestions] = useState<ReferenceSuggestionResponseDto[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const hotels = useQuery({ queryKey: ['admin', 'hotels', search], queryFn: () => listHotels(search) });

  useEffect(() => {
    if (city || cityQuery.trim().length < 2) return;
    let active = true;
    const timer = window.setTimeout(() => {
      void suggestReferences(cityQuery, ['city']).then(items => { if (active) setSuggestions(items); }).catch(() => { if (active) setSuggestions([]); });
    }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [cityQuery, city]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !city) { setError(t('hotelRequired')); return; }
    setSaving(true); setError('');
    try {
      await createHotel({ name: name.trim(), cityId: city.id, stars: stars ? Number(stars) : null });
      setName(''); setStars(''); setCity(null); setCityQuery('');
      await client.invalidateQueries({ queryKey: ['admin', 'hotels'] });
    } catch { setError(t('hotelSaveError')); } finally { setSaving(false); }
  }

  return <div className="space-y-6 p-6">
    <h1 className="text-2xl font-bold">{t('hotelsDirectory')}</h1>
    {admin?.permissions.includes('tours.write') && <form onSubmit={submit} className="grid max-w-3xl gap-4 rounded-xl border bg-card p-5">
      <h2 className="text-lg font-bold">{t('addHotel')}</h2>
      <label className="space-y-1"><span>{t('hotelName')}</span><Input required maxLength={255} value={name} onChange={e => setName(e.target.value)} /></label>
      <label className="space-y-1"><span>{t('city')}</span><Input required value={cityQuery} onChange={e => { setCity(null); setSuggestions([]); setCityQuery(e.target.value); }} /></label>
      {!city && suggestions.length > 0 && <div className="rounded-lg border p-1">{suggestions.map(item => <button type="button" key={item.id} className="block w-full rounded px-3 py-2 text-left hover:bg-muted" onClick={() => { setCity(item); setCityQuery(`${item.name}, ${item.countryName}`); }}>{item.name}, {item.countryName}</button>)}</div>}
      <label className="space-y-1"><span>{t('hotelCategory')}</span><Input type="number" min={1} max={5} value={stars} onChange={e => setStars(e.target.value)} /></label>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div><Button type="submit" disabled={saving}>{t('save')}</Button></div>
    </form>}
    <div className="max-w-3xl space-y-3"><Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('searchHotels')} />
      {hotels.isError && <p className="text-destructive">{t('hotelLoadError')}</p>}
      {hotels.data?.map(hotel => <div className="rounded-lg border bg-card p-3" key={hotel.id}>{hotel.name}{hotel.stars ? ` · ${hotel.stars} ★` : ''} — {hotel.cityName}, {hotel.countryName}</div>)}
    </div>
  </div>;
}
