import ArticleDescription from "./Articles/components/ArticleDescription";

// The signed-in user's own article in any status (opened from My Articles)
function MyArticle() {
  return <ArticleDescription scope="own" />;
}

export default MyArticle;
