import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";

import ActiveFilters from "./ActiveFilters";
import CategoryChips from "./CategoryChips";
import FilterSheet from "./FilterSheet";
import KeywordSearch from "./KeywordSearch";
import SortSelect from "./SortSelect";
import TagFilter from "./TagFilter";
import type { ArticleFilters } from "../../../../types/article";

type ArticleFilterBarProps = {
  // Owner of the articles
  userId: string;
  filters: ArticleFilters;
  hasFilters: boolean;
  // Number of articles matching the filters. undefined while loading
  total?: number;
  onChange: (changes: Partial<ArticleFilters>) => void;
  onClear: () => void;
  // Shown at the right end of the category row
  categoryActions?: React.ReactNode;
};

// Filter area above the article grid, shared by the user and own article lists
function ArticleFilterBar({ userId, filters, hasFilters, total, onChange, onClear, categoryActions }: ArticleFilterBarProps) {
  return (
    <Stack spacing={2}>
      <CategoryChips
        userId={userId}
        selectedId={filters.categoryId}
        onSelect={(categoryId) => onChange({ categoryId })}
        actions={categoryActions}
      />
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        <KeywordSearch
          keyword={filters.titleContains}
          onSearch={(titleContains) => onChange({ titleContains })}
        />
        {/* From sm up. Phones have the same controls in the sheet */}
        <Box sx={{ display: { xs: "none", sm: "contents" } }}>
          <TagFilter
            userId={userId}
            selectedIds={filters.tagIds}
            onChange={(tagIds) => onChange({ tagIds })}
          />
          <SortSelect sort={filters.sort} onChange={(sort) => onChange({ sort })} />
        </Box>
        <FilterSheet userId={userId} filters={filters} total={total} onChange={onChange} />
      </Box>
      {hasFilters && (
        <ActiveFilters userId={userId} filters={filters} total={total} onChange={onChange} onClear={onClear} />
      )}
    </Stack>
  );
}

export default ArticleFilterBar;
