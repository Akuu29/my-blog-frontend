import type { ArticleFilters } from "../types/article";

// URL query parameter names of the article list filters
export const FILTER_PARAM = { category: "category", keyword: "q", tags: "tags", sort: "sort" } as const;

// Query parameters that open an article list with the category / tags applied
export const toFilterQuery = ({ categoryId, tagIds }: Partial<Pick<ArticleFilters, "categoryId" | "tagIds">>): Record<string, string> => ({
  ...(categoryId && { [FILTER_PARAM.category]: categoryId }),
  ...(tagIds && tagIds.length > 0 && { [FILTER_PARAM.tags]: tagIds.join(",") }),
});
