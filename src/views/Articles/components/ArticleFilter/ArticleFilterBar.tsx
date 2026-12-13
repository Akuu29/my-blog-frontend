import Stack from "@mui/material/Stack";

import ActiveFilters from "./ActiveFilters";
import CategoryChips from "./CategoryChips";
import KeywordSearch from "./KeywordSearch";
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
};

// Filter area above the article grid, shared by the user and own article lists
function ArticleFilterBar({ userId, filters, hasFilters, total, onChange, onClear }: ArticleFilterBarProps) {
  return (
    // useFlexGap: the default spacing would override the negative margin of CategoryChips
    <Stack spacing={2} useFlexGap>
      <CategoryChips
        userId={userId}
        selectedId={filters.categoryId}
        onSelect={(categoryId) => onChange({ categoryId })}
      />
      <KeywordSearch
        keyword={filters.titleContains}
        onSearch={(titleContains) => onChange({ titleContains })}
      />
      {hasFilters && (
        <ActiveFilters userId={userId} filters={filters} total={total} onChange={onChange} onClear={onClear} />
      )}
    </Stack>
  );
}

export default ArticleFilterBar;
