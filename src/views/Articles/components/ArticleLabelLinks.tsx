import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";

import { categoryLabelSx, tagLabelSx } from "./article-label-styles";
import { toFilterQuery } from "../../../utils/article-filter-query";
import type { ArticleScope, ArticleView } from "../../../types/article";

// Larger than on the cards, to match the text size of the detail page
const FONT_SIZE = "0.8125rem";

type ArticleLabelLinksProps = {
  article: ArticleView;
  scope: ArticleScope;
};

// Where the category and tag links lead: the author's articles, or My Articles when reading through it
const getListUrl = (
  { userId, status }: ArticleView,
  scope: ArticleScope,
  filter: Parameters<typeof toFilterQuery>[0],
) => {
  const params = new URLSearchParams(toFilterQuery(filter));
  if (scope === "public") return `/user/${userId}/articles?${params}`;

  // Open the tab that contains this article (published is the default)
  if (status === "private") params.set("tab", "private");
  return `/myarticles?${params}`;
};

// Category and tags of an article, linked to the article list filtered by them
function ArticleLabelLinks({ article, scope }: ArticleLabelLinksProps) {
  const { category, tags } = article;
  if (!category && tags.length === 0) return null;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1 }}>
      {category && (
        <Link
          component={RouterLink}
          to={getListUrl(article, scope, { categoryId: category.id })}
          color="inherit"
          underline="hover"
          sx={{ ...categoryLabelSx, fontSize: FONT_SIZE, maxWidth: "100%" }}
        >
          {category.name}
        </Link>
      )}
      {tags.length > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", columnGap: 1.5, rowGap: 0.5 }}>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              component={RouterLink}
              to={getListUrl(article, scope, { tagIds: [tag.id] })}
              underline="hover"
              sx={{ ...tagLabelSx, fontSize: FONT_SIZE, "&:hover": { color: "text.primary" } }}
            >
              #{tag.name}
            </Link>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default ArticleLabelLinks;
