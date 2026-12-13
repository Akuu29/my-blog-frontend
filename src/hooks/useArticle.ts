import { useQuery } from "@tanstack/react-query";
import { articleApi, myArticleApi } from "../services/article-api";
import type { ArticleScope, ArticleView } from "../types/article";

const ARTICLE_DETAIL_STALE_TIME = 30 * 60 * 1000; // 30 min
const ARTICLE_DETAIL_GC_TIME = 2 * 60 * 60 * 1000; // 2 hours

export function useArticle(articleId: string, scope: ArticleScope = "public") {
  return useQuery({
    // Separate cache entries per scope; ["articles", "detail", articleId] still invalidates both
    queryKey: ["articles", "detail", articleId, scope],
    queryFn: async () => {
      const result = scope === "own"
        ? await myArticleApi.find(articleId)
        : await articleApi.find(articleId);
      if (result.isErr()) throw result.unwrap();
      return result.unwrap() as ArticleView;
    },
    staleTime: ARTICLE_DETAIL_STALE_TIME,
    gcTime: ARTICLE_DETAIL_GC_TIME,
    enabled: !!articleId,
  });
}
