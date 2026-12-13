import {useQuery} from '@tanstack/react-query';
import {
  ReferenceCountryResponseDtoFromJSON,
  type ReferenceCountryResponseDto,
} from '../api/generated/v1/models';
import {apiRequestWithMeta} from '../api/api-client';
import {i18n} from '../i18n';

const countriesQueryKey = ['reference', 'countries'] as const;
const COUNTRIES_STALE_TIME = 24 * 60 * 60 * 1000;
const COUNTRIES_CACHE_TIME = 7 * 24 * 60 * 60 * 1000;

export function useCountries(enabled = true) {
  const locale = i18n.resolvedLanguage ?? i18n.language ?? 'ru';
  return useQuery({
    enabled,
    queryKey: [...countriesQueryKey, locale],
    queryFn: ({signal}) => fetchCountries(signal, locale),
    staleTime: COUNTRIES_STALE_TIME,
    gcTime: COUNTRIES_CACHE_TIME,
  });
}

async function fetchCountries(signal: AbortSignal, locale: string): Promise<ReferenceCountryResponseDto[]> {
  const countries: ReferenceCountryResponseDto[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await apiRequestWithMeta<unknown[], {pagination?: {totalPages: number}}>(
      `/reference/countries?page=${page}&limit=100`,
      {signal, headers: {'Accept-Language': locale}},
    );
    countries.push(...response.data.map(ReferenceCountryResponseDtoFromJSON));
    totalPages = response.meta?.pagination?.totalPages ?? page;
    page += 1;
  } while (page <= totalPages);

  return countries;
}
