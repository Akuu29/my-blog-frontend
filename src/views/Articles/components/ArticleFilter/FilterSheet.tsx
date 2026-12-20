import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";

import SearchableOptions from "./SearchableOptions";
import TagCheckboxes from "./TagCheckboxes";
import { SORT_OPTIONS } from "./sort-options";
import { DEFAULT_ARTICLE_SORT } from "../../../../config/constants";
import { useUserTags } from "../../../../hooks/useUserTags";
import { formatArticleCount } from "../../../../utils/format-article-count";
import type { ArticleFilters, ArticleSort } from "../../../../types/article";

type FilterSheetProps = {
  // Owner of the tags
  userId: string;
  filters: ArticleFilters;
  // Number of articles matching the filters. undefined while loading
  total?: number;
  onChange: (changes: Partial<ArticleFilters>) => void;
};

const sectionTitleSx = { px: 2, pt: 2, pb: 0.5, fontSize: "0.8125rem", fontWeight: 700 } as const;

// Button and bottom sheet that hold the sort order and tags on phones, where the filter bar has no room for them.
// Changes are applied right away, like in the filter bar
function FilterSheet({ userId, filters, total, onChange }: FilterSheetProps) {
  const { data: tags = [] } = useUserTags(userId);
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  const { tagIds, sort = DEFAULT_ARTICLE_SORT } = filters;

  return (
    <>
      <Button
        fullWidth
        variant="outlined"
        color="inherit"
        startIcon={<TuneIcon />}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        sx={{
          display: { sm: "none" },
          height: 40,
          borderRadius: 0,
          borderColor: "divider",
          bgcolor: "background.paper",
          fontSize: "0.8125rem",
          fontWeight: 400,
          textTransform: "none",
        }}
      >
        {tagIds.length > 0 ? `Filter & Sort (${tagIds.length})` : "Filter & Sort"}
      </Button>
      <Drawer
        anchor="bottom"
        open={isOpen}
        onClose={close}
        PaperProps={{
          role: "dialog",
          "aria-modal": true,
          "aria-label": "Filter and sort",
          sx: { maxHeight: "85dvh", borderRadius: 0 },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pl: 2, pr: 1, py: 1, borderBottom: 1, borderColor: "divider" }}>
          <Typography sx={{ fontWeight: 700 }}>Filter & Sort</Typography>
          <IconButton aria-label="Close" onClick={close}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
          <Typography id="filter-sheet-sort" sx={sectionTitleSx}>Sort by</Typography>
          <RadioGroup
            aria-labelledby="filter-sheet-sort"
            value={sort}
            onChange={(_, value) => onChange({ sort: value as ArticleSort })}
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <FormControlLabel
                key={value}
                value={value}
                label={label}
                control={<Radio size="small" color="default" sx={{ "&.Mui-checked": { color: "text.primary" } }} />}
                sx={{ mx: 0, px: 1, "& .MuiFormControlLabel-label": { fontSize: "0.875rem" } }}
              />
            ))}
          </RadioGroup>

          {tags.length > 0 && (
            <>
              <Typography sx={sectionTitleSx}>Tags</Typography>
              <SearchableOptions searchLabel="Search tags" options={tags}>
                {(matchedTags) => (
                  <TagCheckboxes
                    tags={matchedTags}
                    selectedIds={tagIds}
                    onChange={(newTagIds) => onChange({ tagIds: newTagIds })}
                  />
                )}
              </SearchableOptions>
            </>
          )}
        </Box>

        <Box sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
          <Button
            fullWidth
            variant="contained"
            disableElevation
            onClick={close}
            sx={{
              height: 44,
              borderRadius: 0,
              textTransform: "none",
              "&, &:hover": { bgcolor: "text.primary" },
            }}
          >
            {total === undefined ? "Show articles" : `Show ${formatArticleCount(total)}`}
          </Button>
        </Box>
      </Drawer>
    </>
  );
}

export default FilterSheet;
