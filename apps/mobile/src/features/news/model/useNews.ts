import { useCallback, useMemo } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import {
  getNewsUnreadStatus,
  listNews,
  markNewsRead,
  type NewsArticle,
  type NewsPage,
  type NewsUnreadStatus,
} from '../api/news.api';

type NewsState = {
  articles: NewsArticle[];
  loading: boolean;
  error: boolean;
  errorCause: unknown;
  unreadCount: number;
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreError: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  markRead: (newsId: string) => Promise<void>;
};

type NewsPages = InfiniteData<NewsPage, number>;
export const newsQueryKey = ['news', 'feed'] as const;
export const newsUnreadStatusQueryKey = ['news', 'unread-status'] as const;

export function useNewsUnreadStatus(): NewsUnreadStatus {
  const { data } = useQuery({
    queryKey: newsUnreadStatusQueryKey,
    queryFn: getNewsUnreadStatus,
    staleTime: 30 * 1000,
    gcTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: 30 * 1000,
    retry: false,
    retryOnMount: false,
  });
  return data ?? { hasUnread: false, unreadCount: 0, systemMessages: [] };
}

function updateArticle(pages: NewsPages | undefined, newsId: string, readAt?: Date): NewsPages | undefined {
  if (!pages) return pages;
  return {...pages, pages: pages.pages.map(page => ({...page, articles: page.articles.map(article =>
    article.id === newsId ? {...article, isRead: true, ...(readAt ? {readAt} : {})} : article,
  )}))};
}

export function useNews(): NewsState {
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: newsQueryKey,
    queryFn: ({pageParam}) => listNews(pageParam),
    initialPageParam: 1,
    getNextPageParam: page => page.nextPage,
  });
  const { isError: mutationError, error: mutationErrorCause, mutateAsync } = useMutation({
    mutationFn: markNewsRead,
    onMutate: async newsId => {
      await queryClient.cancelQueries({ queryKey: newsQueryKey });
      const previous = queryClient.getQueryData<NewsPages>(newsQueryKey);
      const previousStatus = queryClient.getQueryData<NewsUnreadStatus>(newsUnreadStatusQueryKey);
      const wasUnread = previous?.pages.some(page => page.articles.some(article => article.id === newsId && !article.isRead));
      queryClient.setQueryData<NewsPages>(newsQueryKey, current => updateArticle(current, newsId));
      if (wasUnread) queryClient.setQueryData<NewsUnreadStatus>(newsUnreadStatusQueryKey, current => {
        if (!current) return current;
        const unreadCount = Math.max(0, current.unreadCount - 1);
        return { ...current, hasUnread: unreadCount > 0, unreadCount };
      });
      return { previous, previousStatus };
    },
    onError: (_error, _newsId, context) => {
      queryClient.setQueryData(newsQueryKey, context?.previous);
      queryClient.setQueryData(newsUnreadStatusQueryKey, context?.previousStatus);
    },
    onSuccess: result => {
      queryClient.setQueryData<NewsPages>(newsQueryKey, current => updateArticle(current, result.newsId, result.readAt));
    },
  });
  const {refetch, fetchNextPage, hasNextPage, isFetchingNextPage} = query;
  const refresh = useCallback(async () => { await refetch(); }, [refetch]);
  const loadMore = useCallback(async () => {
    if (hasNextPage && !isFetchingNextPage) await fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);
  const markRead = useCallback(async (newsId: string) => {
    try { await mutateAsync(newsId); } catch { /* Mutation state exposes the error. */ }
  }, [mutateAsync]);
  const articles = useMemo(() => {
    const unique = new Map<string, NewsArticle>();
    query.data?.pages.forEach(page => page.articles.forEach(article => unique.set(article.id, article)));
    return [...unique.values()];
  }, [query.data]);

  return {
    articles,
    loading: query.isPending || (query.isRefetching && !query.isFetchingNextPage),
    error: (query.isError && !query.isFetchNextPageError) || mutationError,
    errorCause: query.error ?? mutationErrorCause,
    unreadCount: articles.filter(article => !article.isRead).length,
    hasMore: query.hasNextPage,
    loadingMore: query.isFetchingNextPage,
    loadMoreError: query.isFetchNextPageError,
    loadMore,
    refresh,
    markRead,
  };
}
