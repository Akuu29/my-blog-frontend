import { useContext } from "react";
import { useParams } from "react-router-dom";
import { format } from "date-fns";
import MarkdownPreview from "@uiw/react-markdown-preview";
import rehypeSanitize from "rehype-sanitize";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

import PageLayout from "../../../components/layout/PageLayout";
import { useArticle } from "../../../hooks/useArticle";
import { UserStatusContext } from "../../../contexts/UserStatusContext";
import ArticleLabelLinks from "./ArticleLabelLinks";
import ArticleSummarySection from "./ArticleSummary/ArticleSummarySection";
import { FONT_FAMILY } from "../../../theme/fonts";
import type { ArticleScope } from "../../../types/article";

// Keeps lines readable on wide screens
const BODY_MAX_WIDTH_PX = 800;

type ArticleProps = {
  // "own" reads the signed-in user's article through /me (needed for private / draft articles)
  scope?: ArticleScope;
};

function ArticleDescription({ scope = "public" }: ArticleProps) {
  const { articleId } = useParams<{ articleId: string }>();
  const { data: article, isPending, isError } = useArticle(articleId ?? "", scope);
  const userStatusContext = useContext(UserStatusContext);
  const isOwner = !!userStatusContext?.currentUserId && userStatusContext.currentUserId === article?.userId;

  return (
    <PageLayout leftSideBar={<>{/* Reserved for the table of contents (U10d) */}</>}>
      {isPending && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}
      {isError && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <Typography color="error">記事の取得に失敗しました。</Typography>
        </Box>
      )}
      {article && (
        <Grid container spacing={1} alignItems={"flex-end"} sx={{ maxWidth: BODY_MAX_WIDTH_PX }}>
          <Grid item xs={12}>
            <ArticleLabelLinks article={article} scope={scope} />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="articleTitle" component="h1" sx={{ fontSize: { xs: "1.75rem", md: "2.25rem" } }}>
              {article.title}
            </Typography>
          </Grid>
          {article.createdAt && (
            <Grid item xs={6}>
              <Typography variant="body1" color="text.secondary">
                created: {format(article.createdAt, "MMMM dd, yyyy")}
              </Typography>
            </Grid>
          )}
          {article.updatedAt !== article.createdAt && (
            <Grid item xs={12}>
              <Typography variant="body1" color="text.secondary">
                updated: {format(article.updatedAt, "MMMM dd, yyyy")}
              </Typography>
            </Grid>
          )}
          <Grid item xs={12} sx={{ my: 2 }}>
            <ArticleSummarySection
              articleId={article.id}
              articleStatus={article.status}
              isOwner={isOwner}
              scope={scope}
            />
          </Grid>
          <Grid
            item
            xs={12}
            sx={{
              // Scroll wide tables on their own instead of widening the page
              "& .wmde-markdown table": { display: "block", overflowX: "auto" },
              "& .wmde-markdown th": { whiteSpace: "nowrap" },
            }}
          >
            <MarkdownPreview
              source={article.body}
              style={{
                backgroundColor: "transparent",
                color: "inherit",
                fontFamily: FONT_FAMILY.article,
              }}
              wrapperElement={{ "data-color-mode": "light" }}
              skipHtml={true}
              rehypePlugins={[rehypeSanitize]}
            />
          </Grid>
        </Grid>
      )}
    </PageLayout>
  );
}

export default ArticleDescription;
