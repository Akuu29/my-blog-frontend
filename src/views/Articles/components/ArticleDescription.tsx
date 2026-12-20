import { useContext, useEffect, useRef } from "react";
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
import { InlineTableOfContents, SideTableOfContents } from "./TableOfContents/TableOfContents";
import { useArticleHeadings } from "./TableOfContents/useArticleHeadings";
import { FONT_FAMILY } from "../../../theme/fonts";
import type { ArticleScope } from "../../../types/article";

type ArticleProps = {
  // "own" reads the signed-in user's article through /me (needed for private / draft articles)
  scope?: ArticleScope;
};

const getHashId = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    // Malformed percent-encoding in the URL
    return "";
  }
};

function ArticleDescription({ scope = "public" }: ArticleProps) {
  const { articleId } = useParams<{ articleId: string }>();
  const { data: article, isPending, isError } = useArticle(articleId ?? "", scope);
  const userStatusContext = useContext(UserStatusContext);
  const isOwner = !!userStatusContext?.currentUserId && userStatusContext.currentUserId === article?.userId;

  const bodyRef = useRef<HTMLDivElement>(null);
  const headings = useArticleHeadings(bodyRef, article?.body);

  // Opened with a link to a heading: the browser looked for it before the article was loaded
  const isBodyReady = headings.length > 0;
  useEffect(() => {
    const headingId = getHashId();
    if (isBodyReady && headingId) document.getElementById(headingId)?.scrollIntoView();
  }, [isBodyReady, articleId]);

  return (
    <PageLayout leftSideBar={<SideTableOfContents headings={headings} />}>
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
        <Grid container spacing={1} alignItems={"flex-end"}>
          <Grid item xs={12}>
            <ArticleLabelLinks article={article} scope={scope} />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="articleTitle" component="h1" sx={{ fontSize: { xs: "1.75rem", md: "2.25rem" } }}>
              {article.title}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            {/* Each date stays on one line; on narrow screens the second one moves below */}
            <Box sx={{ display: "flex", flexWrap: "wrap", columnGap: 2, color: "text.secondary" }}>
              {article.createdAt && (
                <Typography component="time" dateTime={article.createdAt} sx={{ whiteSpace: "nowrap" }}>
                  Created {format(article.createdAt, "MMMM dd, yyyy")}
                </Typography>
              )}
              {article.updatedAt !== article.createdAt && (
                <Typography component="time" dateTime={article.updatedAt} sx={{ whiteSpace: "nowrap" }}>
                  Updated {format(article.updatedAt, "MMMM dd, yyyy")}
                </Typography>
              )}
            </Box>
          </Grid>
          <Grid item xs={12} sx={{ my: 2 }}>
            <ArticleSummarySection
              articleId={article.id}
              articleStatus={article.status}
              isOwner={isOwner}
              scope={scope}
            />
          </Grid>
          <Grid item xs={12} sx={{ display: { md: "none" } }}>
            <InlineTableOfContents headings={headings} />
          </Grid>
          <Grid
            item
            xs={12}
            ref={bodyRef}
            sx={{
              // Scroll wide tables on their own instead of widening the page
              "& .wmde-markdown table": { display: "block", overflowX: "auto" },
              "& .wmde-markdown th": { whiteSpace: { xs: "nowrap", md: "normal" } },
              // Space above a heading opened from the table of contents
              "& :is(h2, h3)": { scrollMarginTop: 16 },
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
