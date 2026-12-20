import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { DEFAULT_ARTICLE_SORT } from "../config/constants";
import { FILTER_PARAM } from "../utils/article-filter-query";
import type { ArticleFilters, ArticleSort } from "../types/article";

const PARAM = { ...FILTER_PARAM, page: "page" } as const;

const VALID_SORTS: Array<ArticleSort> = ["created_desc", "created_asc", "updated_desc"];

// The default order and unknown values are both treated as "not specified"
const parseSort = (value: string | null): ArticleSort | undefined =>
  VALID_SORTS.find((sort) => sort === value && sort !== DEFAULT_ARTICLE_SORT);

const setOrDelete = (params: URLSearchParams, key: string, value: string | undefined) => {
  if (value) params.set(key, value);
  else params.delete(key);
};

// Filter, sort and page state of an article list, stored in the URL query so that
// reload, sharing and browser back restore it. Other params (e.g. tab) are kept as they are.
export function useArticleFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryId = searchParams.get(PARAM.category) || undefined;
  const titleContains = searchParams.get(PARAM.keyword)?.trim() || undefined;
  const rawTags = searchParams.get(PARAM.tags) ?? "";
  const sort = parseSort(searchParams.get(PARAM.sort));
  const rawPage = Number(searchParams.get(PARAM.page) ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  // Stable reference while the filter values stay the same
  const filters = useMemo<ArticleFilters>(() => ({
    categoryId,
    titleContains,
    tagIds: [...new Set(rawTags.split(",").filter(Boolean))],
    sort,
  }), [categoryId, titleContains, rawTags, sort]);

  // The sort order does not narrow the list, so it is not counted as a filter
  const hasFilters = !!filters.categoryId || !!filters.titleContains || filters.tagIds.length > 0;

  // Changes only the given filters / sort order and goes back to the first page
  const updateFilters = useCallback((changes: Partial<ArticleFilters>) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if ("categoryId" in changes) setOrDelete(next, PARAM.category, changes.categoryId);
      if ("titleContains" in changes) setOrDelete(next, PARAM.keyword, changes.titleContains?.trim());
      if ("tagIds" in changes) setOrDelete(next, PARAM.tags, changes.tagIds?.join(","));
      if ("sort" in changes) setOrDelete(next, PARAM.sort, parseSort(changes.sort ?? null));
      next.set(PARAM.page, "1");
      return next;
    });
  }, [setSearchParams]);

  // Keeps the sort order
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
