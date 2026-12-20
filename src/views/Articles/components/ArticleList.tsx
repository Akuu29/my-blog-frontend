import ArticleCard, { type CardTagFilter } from "./ArticleCard/ArticleCard";
import ArticleGrid from "./ArticleCard/ArticleGrid";
import type { ArticleSort, ArticleView } from "../../../types/article";

type ArticleListProps = {
  articles: Array<ArticleView>;
  userId?: string;
  sort?: ArticleSort;
  tagFilter?: CardTagFilter;
}

function ArticleList({ articles, userId, sort, tagFilter }: ArticleListProps) {
  return (
    <ArticleGrid>
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          to={userId ? `/user/${userId}/article/${article.id}` : `/article/${article.id}`}
          dateField={sort === "updated_desc" ? "updatedAt" : "createdAt"}
          tagFilter={tagFilter}
        />
      ))}
    </ArticleGrid>
  );
}

export default ArticleList;
