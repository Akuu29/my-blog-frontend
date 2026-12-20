import type { Category } from "./category";
import type { Tag } from "./tag";

export type ArticleStatus = "draft" | "private" | "published" | "deleted";

export type Article = {
  id: string;
  userId: string;
  title: string;
  body: string;
  status: ArticleStatus;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ArticleCategory = Pick<Category, "id" | "name">;
export type ArticleTag = Pick<Tag, "id" | "name">;

// Returned by the read endpoints (list and single, public and /me).
// Create / update return a plain Article without the embedded category and tags
export type ArticleView = Article & {
  category: ArticleCategory | null;
  tags: Array<ArticleTag>;
};

export type NewArticle = {
  title?: string;
  body?: string;
  status: ArticleStatus;
  categoryId?: string;
};

export type UpdateArticle = {
  title: string | null;
  body: string | null;
  status: ArticleStatus | null;
  categoryId: string | null;
};

export type ArticleSort = "created_desc" | "created_asc" | "updated_desc";

export type ArticleFilter = {
  status?: ArticleStatus;
  categoryId?: string;
  titleContains?: string;
  userId?: string;
  // Articles with any of these tags (OR). Empty or omitted means no tag condition
  tagIds?: Array<string>;
  // Omitted means created_desc
  sort?: ArticleSort;
};

// Filters and sort order a reader can apply to an article list. Different kinds of filters are combined with AND
export type ArticleFilters = Pick<ArticleFilter, "categoryId" | "titleContains" | "sort"> & {
  tagIds: Array<string>;
};

// /me endpoints always use the signed-in user, so userId is not sent
export type MyArticleFilter = Omit<ArticleFilter, "userId">;

// Which API an article is fetched from:
// "public" = /articles (published only), "own" = /me/articles (the signed-in user's articles in any status)
export type ArticleScope = "public" | "own";
