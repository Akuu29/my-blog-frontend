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

export type ArticleFilter = {
  status?: ArticleStatus;
  categoryId?: string;
  titleContains?: string;
  userId?: string;
};

// /me endpoints always use the signed-in user, so userId is not sent
export type MyArticleFilter = Omit<ArticleFilter, "userId">;

// Which API an article is fetched from:
// "public" = /articles (published only), "own" = /me/articles (the signed-in user's articles in any status)
export type ArticleScope = "public" | "own";

export type ArticlesByTagFilter = {
  tagIds: Array<string>;
  userId?: string;
  articleStatus?: ArticleStatus;
};

export type MyArticlesByTagFilter = Omit<ArticlesByTagFilter, "userId">;
