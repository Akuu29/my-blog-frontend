import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";

import { useUserCategories } from "../../../../hooks/useUserCategories";
import { useUserTags } from "../../../../hooks/useUserTags";
import { formatArticleCount } from "../../../../utils/format-article-count";
import type { ArticleFilters } from "../../../../types/article";

type ActiveFiltersProps = {
  // Owner of the articles; category and tag names are looked up from this user's categories and tags
  userId: string;
  filters: ArticleFilters;
  // Number of articles matching the filters. undefined while loading
  total?: number;
  onChange: (changes: Partial<ArticleFilters>) => void;
  onClear: () => void;
};

// The URL only has IDs, so the name is unknown while loading or when the category / tag no longer exists.
// The chip is still shown then, so that the filter can be removed.
const getName = (items: Array<{ id: string; name: string }> | undefined, id: string, isPending: boolean) =>
  items?.find((item) => item.id === id)?.name ?? (isPending ? "…" : "Unknown");

// Row of removable chips for the filters in use. Render it only when at least one filter is active
function ActiveFilters({ userId, filters, total, onChange, onClear }: ActiveFiltersProps) {
  const { categoryId, titleContains, tagIds } = filters;
  const categories = useUserCategories(userId, !!categoryId);
  const tags = useUserTags(userId, tagIds.length > 0);

  const chips = [
    ...(categoryId ? [{
      key: "category",
      label: getName(categories.data, categoryId, categories.isPending),
      onDelete: () => onChange({ categoryId: undefined }),
    }] : []),
    ...(titleContains ? [{
      key: "keyword",
      label: `"${titleContains}"`,
      onDelete: () => onChange({ titleContains: undefined }),
    }] : []),
    ...tagIds.map((tagId) => ({
      key: `tag-${tagId}`,
      label: `#${getName(tags.data, tagId, tags.isPending)}`,
      onDelete: () => onChange({ tagIds: tagIds.filter((id) => id !== tagId) }),
    })),
  ];

  return (
    <Box
      role="group"
      aria-label="Active filters"
      sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}
    >
      <Typography component="span" sx={{ fontSize: "0.8125rem", color: "text.secondary" }}>
        Filtering:
      </Typography>
      {chips.map(({ key, label, onDelete }) => (
        <Chip
          key={key}
          label={label}
          onDelete={onDelete}
          size="small"
          variant="outlined"
          sx={{ maxWidth: "100%", borderRadius: 0, bgcolor: "background.paper" }}
        />
      ))}
      <Button size="small" color="inherit" onClick={onClear} sx={{ textTransform: "none" }}>
        Clear all
      </Button>
      <Typography
        component="span"
        role="status"
        sx={{ ml: { sm: "auto" }, fontSize: "0.8125rem", color: "text.secondary" }}
      >
        {total !== undefined && formatArticleCount(total)}
      </Typography>
    </Box>
  );
}

export default ActiveFilters;
