import { apiRequest, apiRequestWithMeta } from '../../../shared/api/api-client';
import type {
  PublicTourListItemResponseDto,
  PublicTourResponseDto,
} from '../../../shared/api/generated/v1/models';
import {
  PublicTourListItemResponseDtoFromJSON,
  PublicTourResponseDtoFromJSON,
} from '../../../shared/api/generated/v1/models';

export type TourListItem = PublicTourListItemResponseDto;
export type TourDetails = PublicTourResponseDto;
export type TourSort = 'recommended' | 'price';

export type TourListFilters = {
  destination?: string;
  sort?: TourSort;
  collection?: 'featured' | 'hot';
};

export async function getTours(
  filters: TourListFilters,
): Promise<TourListItem[]> {
  const query = new URLSearchParams({ limit: '100' });
  if (filters.destination) query.set('destination', filters.destination);
  if (filters.sort) query.set('sort', filters.sort);
  if (filters.collection) query.set(filters.collection, 'true');
  const items: TourListItem[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    query.set('page', String(page));
    const result = await apiRequestWithMeta<unknown[]>(`/tours?${query.toString()}`);
    items.push(...result.data.map(PublicTourListItemResponseDtoFromJSON));
    totalPages = result.meta?.pagination?.totalPages ?? 1;
    page += 1;
  } while (page <= totalPages);
  return items;
}

export async function getTour(id: string): Promise<TourDetails> {
  const data = await apiRequest<unknown>(`/tours/${encodeURIComponent(id)}`);
  return PublicTourResponseDtoFromJSON(data);
}
