import { Link as RouterLink } from "react-router-dom";
import { format } from "date-fns";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import PushPinIcon from "@mui/icons-material/PushPin";

import ArticleExcerpt from "./ArticleExcerpt";
import type { ArticleView } from "../../../../types/article";

// Lets the reader filter the list by clicking a tag on a card
export type CardTagFilter = {
  selectedIds: Array<string>;
  onAdd: (tagId: string) => void;
};

type ArticleCardProps = {
  article: ArticleView;
  to: string;
  // Which date to show. Use the one the list is sorted by, so that the dates read in order
  dateField?: "createdAt" | "updatedAt";
  // Omit on lists without a tag filter; tags are plain text then
  tagFilter?: CardTagFilter;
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

function ArticleCard({
  article, to, dateField = "createdAt", tagFilter, isPinned = false, actions,
}: ArticleCardProps) {
  const { category, tags } = article;
  const date = article[dateField];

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
      {/* Top row: category label / pin / owner actions. Left out when empty */}
      {(category || isPinned || actions) && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minHeight: 28 }}>
          {category && (
            <Box
              component="span"
              sx={{
                ...labelSx,
                px: 0.75,
                bgcolor: "background.band",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {category.name}
            </Box>
          )}
          {isPinned && <PushPinIcon sx={{ fontSize: 16, color: "text.secondary" }} aria-label="Pinned" />}
          {actions && (
            // Above the stretched title link so the controls stay clickable
            <Box sx={{ ml: "auto", flexShrink: 0, display: "flex", alignItems: "center", gap: 0.5, position: "relative", zIndex: 1 }}>
              {actions}
            </Box>
          )}
        </Box>
      )}

      {tags.length > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", columnGap: 1 }}>
          {tags.map((tag) => {
            const isSelected = tagFilter?.selectedIds.includes(tag.id) ?? false;
            const tagSx = {
              ...labelSx,
              textTransform: "none",
              wordBreak: "break-word",
              color: isSelected ? "text.primary" : "text.secondary",
              fontWeight: isSelected ? 700 : 400,
            } as const;

            return tagFilter && !isSelected ? (
              <Link
                key={tag.id}
                component="button"
                type="button"
                underline="hover"
                aria-label={`Filter by tag ${tag.name}`}
                onClick={() => tagFilter.onAdd(tag.id)}
                // Above the stretched title link so the tag stays clickable
                sx={{ ...tagSx, position: "relative", zIndex: 1, textAlign: "left", "&:hover": { color: "text.primary" } }}
              >
                #{tag.name}
              </Link>
            ) : (
              <Typography key={tag.id} component="span" sx={tagSx}>
                #{tag.name}
              </Typography>
            );
          })}
        </Box>
      )}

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

      <Typography component="time" dateTime={date} sx={{ ...labelSx, color: "text.secondary" }}>
        {dateField === "updatedAt" && "Updated "}{format(date, "MMMM dd, yyyy")}
      </Typography>

      <ArticleExcerpt body={article.body} />
    </Box>
  );
}

export default ArticleCard;
