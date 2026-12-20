import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { articleApi } from "../services/article-api";
import { ARTICLES_PER_PAGE } from "../config/constants";
import type { ArticleFilters, ArticleView } from "../types/article";
import type { PagedBody } from "../types/paged-body";

const USER_ARTICLES_STALE_TIME = 5 * 60 * 1000; // 5 min

// A user's published articles (public API)
export function useUserArticles(
  userId: string,
  filters: ArticleFilters,
  page: number,
  enabled = true,
) {
  const status = "published";
  const queryClient = useQueryClient();
  const perPage = ARTICLES_PER_PAGE;
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  const offset = (safePage - 1) * perPage;

  const query = useQuery({
    queryKey: ["articles", "list", { status, userId, ...filters, page: safePage, perPage }],
    queryFn: async () => {
      const result = await articleApi.all(
        { status, userId, ...filters },
        { offset, perPage },
      );
      if (result.isErr()) throw result.unwrap();
      return result.unwrap() as PagedBody<ArticleView>;
    },
    staleTime: USER_ARTICLES_STALE_TIME,
    enabled: enabled && !!userId,
  });

  useEffect(() => {
    if (!query.data?.hasNext) return;
    queryClient.prefetchQuery({
      queryKey: ["articles", "list", { status, userId, ...filters, page: safePage + 1, perPage }],
      queryFn: async () => {
        const result = await articleApi.all(
          { status, userId, ...filters },
          { offset: offset + perPage, perPage },
        );
        if (result.isErr()) throw result.unwrap();
        return result.unwrap() as PagedBody<ArticleView>;
      },
      staleTime: USER_ARTICLES_STALE_TIME,
    });
  }, [safePage, query.data?.hasNext, queryClient, userId, status, filters, offset, perPage]);

  return query;
}
