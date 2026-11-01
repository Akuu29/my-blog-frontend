import ArticleCard from "./ArticleCard/ArticleCard";
import ArticleGrid from "./ArticleCard/ArticleGrid";
import type { Article } from "../../../types/article";

type ArticleListProps = {
  articles: Array<Article>;
  userId?: string;
}

function ArticleList({ articles, userId }: ArticleListProps) {
  return (
    <ArticleGrid>
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          to={userId ? `/user/${userId}/article/${article.id}` : `/article/${article.id}`}
        />
      ))}
    </ArticleGrid>
  );
}

export default ArticleList;
