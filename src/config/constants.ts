import type { ArticleSort } from "../types/article";

export const RECENT_ARTICLES_COUNT = 5;
export const ARTICLES_PER_PAGE = 12;
// Order the API uses when sort is omitted
export const DEFAULT_ARTICLE_SORT: ArticleSort = "created_desc";
