import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import MarkdownPreview from "@uiw/react-markdown-preview";
import rehypeSanitize from "rehype-sanitize";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

import { FONT_FAMILY } from "../../../theme/fonts";
import type { Article } from "../../../types/article";

type ArticleListProps = {
  articles: Array<Article>;
  userId?: string;
}

function ArticleList({ articles, userId }: ArticleListProps) {
  const navigate = useNavigate();

  const onClickArticle = (article: Article) => {
    navigate(userId ? `/user/${userId}/article/${article.id}` : `/article/${article.id}`);
  };

  return (
    <Stack spacing={2} direction="column">
      {
        articles.map((article => (
          <Card
            variant="elevation"
            key={article.id}
            sx={{ height: 230, padding: 1 }}
            onClick={() => onClickArticle(article)}>
            <Grid container spacing={1}>
              <Grid item xs={12}>
                <Typography variant="articleTitle">
                  {article.title}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  {format(article.updatedAt, "MMMM dd, yyyy")}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <div style={{
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 3,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  wordBreak: "break-word",
                  whiteSpace: "normal",
                }}>
                  <MarkdownPreview
                    source={article.body}
                    style={{
                      backgroundColor: "transparent",
                      color: "inherit",
                      fontFamily: FONT_FAMILY.article,
                    }}
                    skipHtml={true}
                    rehypePlugins={[rehypeSanitize]}
                  />
                </div>
              </Grid>
            </Grid>
          </Card>
        )))
      }
    </Stack >
  );
}

export default ArticleList;
