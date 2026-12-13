import { apiRequest, apiRequestWithMeta } from '../../../shared/api/api-client';
import type {
  NewsArticleResponseDto,
  NewsReadResponseDto,
  NewsUnreadStatusResponseDto,
} from '../../../shared/api/generated/v1';
import {
  NewsArticleResponseDtoFromJSON,
  NewsReadResponseDtoFromJSON,
} from '../../../shared/api/generated/v1';

export type NewsCategory = NewsArticleResponseDto['category'];

export type NewsArticle = NewsArticleResponseDto;

type NewsReadResult = NewsReadResponseDto;

export type NewsUnreadStatus = NewsUnreadStatusResponseDto;

export type NewsPage = { articles: NewsArticle[]; nextPage?: number };

export async function listNews(page: number): Promise<NewsPage> {
  const result = await apiRequestWithMeta<unknown[]>(`/news?page=${page}&limit=10`);
  const pagination = result.meta?.pagination;
  return {
    articles: result.data.map(NewsArticleResponseDtoFromJSON),
    nextPage: pagination && pagination.page < pagination.totalPages ? pagination.page + 1 : undefined,
  };
}

export function getNewsUnreadStatus(): Promise<NewsUnreadStatus> {
  return apiRequest('/news/unread-status');
}

export async function markNewsRead(newsId: string): Promise<NewsReadResult> {
  const data = await apiRequest<unknown>(`/news/${newsId}/read`, {
    method: 'POST',
  });
  return NewsReadResponseDtoFromJSON(data);
}
