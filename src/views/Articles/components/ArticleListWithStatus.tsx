import { useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Box from "@mui/material/Box";

import ArticleAdminMenu from "./ArticleAdminMenu";
import ArticleCard, { type CardTagFilter } from "./ArticleCard/ArticleCard";
import ArticleGrid from "./ArticleCard/ArticleGrid";
import { articleApi } from "../../../services/article-api";
import handleError from "../../../utils/handle-error";
import { ErrorSnackbarContext } from "../../../contexts/ErrorSnackbarContext";
import type { Article, ArticleSort, ArticleStatus, ArticleView } from "../../../types/article";
import type { ErrorResponse } from "../../../types/error-response";
import type { ErrorSnackbarContextProps } from "../../../types/error-snackbar-context";

type ArticleListWithStatusProps = {
  articles: Array<ArticleView>;
  sort?: ArticleSort;
  tagFilter?: CardTagFilter;
}

function ArticleListWithStatus({ articles, sort, tagFilter }: ArticleListWithStatusProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { openSnackbar } = useContext(ErrorSnackbarContext) as ErrorSnackbarContextProps;
  const openSnackbarRef = useRef(openSnackbar);
  useEffect(() => { openSnackbarRef.current = openSnackbar; }, [openSnackbar]);

  const { mutate: deleteArticle } = useMutation<null, ErrorResponse, string>({
    mutationFn: async (articleId: string) => {
      const result = await articleApi.delete(articleId);
      if (result.isErr()) throw result.unwrap();
      return result.unwrap() as null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles", "list"] });
    },
    onError: (error) => {
      handleError(error, navigate, openSnackbarRef.current, "top", "center");
    },
  });

  const { mutate: changeStatus } = useMutation<Article, ErrorResponse, { articleId: string; status: ArticleStatus }>({
    mutationFn: async ({ articleId, status }) => {
      const result = await articleApi.update(articleId, {
        title: null, body: null, status, categoryId: null,
      });
      if (result.isErr()) throw result.unwrap();
      return result.unwrap() as Article;
    },
    onSuccess: (article) => {
      queryClient.invalidateQueries({ queryKey: ["articles", "list"] });
      queryClient.invalidateQueries({ queryKey: ["articles", "detail", article.id] });
    },
    onError: (error) => {
      handleError(error, navigate, openSnackbarRef.current, "top", "center");
    },
  });

  const getStatusBadge = (status: ArticleStatus) => {
    const config = {
      published: { label: "Published", color: "success" as const },
      private: { label: "Private", color: "warning" as const },
      deleted: { label: "Deleted", color: "error" as const },
      draft: { label: "Draft", color: "default" as const },
    };
    const { label, color } = config[status];
    return <Chip label={label} color={color} size="small" />;
  };

  // Own articles (including private / draft) are only readable through /me, so open the own-article page
  const getArticlePath = (article: Article) => `/myarticles/${article.id}`;

  if (articles.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 4 }}>
        <Typography color="text.secondary">No articles found.</Typography>
      </Box>
    );
  }

  return (
    <ArticleGrid>
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          to={getArticlePath(article)}
          dateField={sort === "updated_desc" ? "updatedAt" : "createdAt"}
          tagFilter={tagFilter}
          actions={
            <>
              {getStatusBadge(article.status)}
              <ArticleAdminMenu
                articleStatus={article.status}
                deleteArticle={() => deleteArticle(article.id)}
                editArticle={() => navigate(`/editor/${article.id}`)}
                changeStatus={(status) => changeStatus({ articleId: article.id, status })}
              />
            </>
          }
        />
      ))}
    </ArticleGrid>
  );
}

export default ArticleListWithStatus;
