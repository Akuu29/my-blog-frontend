import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import type { ArticleFilters } from "../types/article";

const PARAM = { category: "category", keyword: "q", tags: "tags", page: "page" } as const;

const setOrDelete = (params: URLSearchParams, key: string, value: string | undefined) => {
  if (value) params.set(key, value);
  else params.delete(key);
};

// Filter and page state of an article list, stored in the URL query so that
// reload, sharing and browser back restore it. Other params (e.g. tab) are kept as they are.
export function useArticleFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryId = searchParams.get(PARAM.category) || undefined;
  const titleContains = searchParams.get(PARAM.keyword)?.trim() || undefined;
  const rawTags = searchParams.get(PARAM.tags) ?? "";
  const rawPage = Number(searchParams.get(PARAM.page) ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  // Stable reference while the filter values stay the same
  const filters = useMemo<ArticleFilters>(() => ({
    categoryId,
    titleContains,
    tagIds: [...new Set(rawTags.split(",").filter(Boolean))],
  }), [categoryId, titleContains, rawTags]);

  const hasFilters = !!filters.categoryId || !!filters.titleContains || filters.tagIds.length > 0;

  // Changes only the given filters and goes back to the first page
  const updateFilters = useCallback((changes: Partial<ArticleFilters>) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if ("categoryId" in changes) setOrDelete(next, PARAM.category, changes.categoryId);
      if ("titleContains" in changes) setOrDelete(next, PARAM.keyword, changes.titleContains?.trim());
      if ("tagIds" in changes) setOrDelete(next, PARAM.tags, changes.tagIds?.join(","));
      next.set(PARAM.page, "1");
      return next;
    });
  }, [setSearchParams]);

  const clearFilters = useCallback(() => {
    updateFilters({ categoryId: undefined, titleContains: undefined, tagIds: [] });
  }, [updateFilters]);

  const setPage = useCallback((value: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set(PARAM.page, String(value));
      return next;
    });
  }, [setSearchParams]);

  return { filters, hasFilters, page, updateFilters, clearFilters, setPage };
}
