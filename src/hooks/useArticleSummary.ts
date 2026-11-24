import { useQuery } from "@tanstack/react-query";
import { articleSummaryApi } from "../services/article-summary-api";
import type { ArticleSummary } from "../types/article-summary";
import type { ArticleScope } from "../types/article";
import type { ErrorResponse } from "../types/error-response";

const SUMMARY_STALE_TIME = 30 * 60 * 1000; // 30 min

export function useArticleSummary(articleId: string, scope: ArticleScope = "public") {
  return useQuery<ArticleSummary | null, ErrorResponse>({
    // Separate cache entries per scope; ["articles", "summary", articleId] still invalidates both
    queryKey: ["articles", "summary", articleId, scope],
    queryFn: async () => {
      const result = scope === "own"
        ? await articleSummaryApi.getMine(articleId)
        : await articleSummaryApi.get(articleId);
      if (result.isErr()) {
        const err = result.unwrap() as ErrorResponse;
        if (err.status === 404) return null;
        throw err;
      }
      return result.unwrap() as ArticleSummary;
    },
    staleTime: SUMMARY_STALE_TIME,
    enabled: !!articleId,
  });
}
