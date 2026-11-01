import { Link as RouterLink } from "react-router-dom";
import { format } from "date-fns";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import PushPinIcon from "@mui/icons-material/PushPin";

import ArticleExcerpt from "./ArticleExcerpt";
import type { Article } from "../../../../types/article";
import type { Tag } from "../../../../types/tag";

type ArticleCardProps = {
  article: Article;
  to: string;
  // Category name and tags are not in the list API response yet (backend B4); hidden when absent
  categoryName?: string;
  tags?: Array<Tag>;
  isPinned?: boolean;
  // Owner-only controls (status badge, admin menu) shown at the top right
  actions?: React.ReactNode;
};

const labelSx = {
  fontSize: "0.6875rem",
  letterSpacing: ".06em",
  textTransform: "uppercase",
  lineHeight: 1.6,
} as const;

function ArticleCard({ article, to, categoryName, tags, isPinned = false, actions }: ArticleCardProps) {
  return (
    <Box
      component="article"
      sx={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: 1,
        height: "100%",
        p: 2,
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        transition: "border-color .15s",
        "&:hover": { borderColor: "text.primary" },
      }}
    >
      {/* Top row: category label / pin / owner actions */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, minHeight: 28 }}>
        {categoryName && (
          <Box component="span" sx={{ ...labelSx, px: 0.75, bgcolor: "background.band" }}>
            {categoryName}
          </Box>
        )}
        {isPinned && <PushPinIcon sx={{ fontSize: 16, color: "text.secondary" }} aria-label="Pinned" />}
        {actions && (
          // Above the stretched title link so the controls stay clickable
          <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 0.5, position: "relative", zIndex: 1 }}>
            {actions}
          </Box>
        )}
      </Box>

      <Typography
        variant="articleTitle"
        sx={{
          fontSize: "1.125rem",
          display: "-webkit-box",
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: 2,
          overflow: "hidden",
          wordBreak: "break-word",
        }}
      >
        <Link
          component={RouterLink}
          to={to}
          color="inherit"
          underline="none"
          // Stretch the link over the whole card so the card is clickable without nesting interactive elements
          sx={{ "&::after": { content: '""', position: "absolute", inset: 0 } }}
        >
          {article.title}
        </Link>
      </Typography>

      <Typography component="time" dateTime={article.updatedAt} sx={{ ...labelSx, color: "text.secondary" }}>
        {format(article.updatedAt, "MMMM dd, yyyy")}
      </Typography>

      <ArticleExcerpt body={article.body} />

      {tags && tags.length > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: "auto", pt: 1 }}>
          {tags.map((tag) => (
            <Typography key={tag.id} component="span" sx={{ ...labelSx, textTransform: "none", color: "text.secondary" }}>
              #{tag.name}
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default ArticleCard;
