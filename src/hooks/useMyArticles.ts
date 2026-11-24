import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { myArticleApi } from "../services/article-api";
import { ARTICLES_PER_PAGE } from "../config/constants";
import type { ArticleStatus } from "../types/article";
import type { Article } from "../types/article";
import type { PagedBody } from "../types/paged-body";

const MY_ARTICLES_STALE_TIME = 5 * 60 * 1000; // 5 min

// The signed-in user's own articles (/me/articles) in any status
export function useMyArticles(
  status: ArticleStatus,
  tagIds: string[],
  page: number,
  enabled = true,
) {
  const queryClient = useQueryClient();
  const perPage = ARTICLES_PER_PAGE;
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  const offset = (safePage - 1) * perPage;

  const query = useQuery({
    queryKey: ["articles", "list", { scope: "own", status, tagIds, page: safePage, perPage }],
    queryFn: async () => {
      const result = tagIds.length > 0
        ? await myArticleApi.findByTag(
          { tagIds, articleStatus: status },
          { offset, perPage },
        )
        : await myArticleApi.all(
          { status },
          { offset, perPage },
        );
      if (result.isErr()) throw result.unwrap();
      return result.unwrap() as PagedBody<Article>;
    },
    staleTime: MY_ARTICLES_STALE_TIME,
    enabled,
  });

  useEffect(() => {
    if (!query.data?.hasNext) return;
    queryClient.prefetchQuery({
      queryKey: ["articles", "list", { scope: "own", status, tagIds, page: safePage + 1, perPage }],
      queryFn: async () => {
        const result = tagIds.length > 0
          ? await myArticleApi.findByTag(
            { tagIds, articleStatus: status },
            { offset: offset + perPage, perPage },
          )
          : await myArticleApi.all(
            { status },
            { offset: offset + perPage, perPage },
          );
        if (result.isErr()) throw result.unwrap();
        return result.unwrap() as PagedBody<Article>;
      },
      staleTime: MY_ARTICLES_STALE_TIME,
    });
  }, [safePage, query.data?.hasNext, queryClient, status, tagIds, offset, perPage]);

  return query;
}
