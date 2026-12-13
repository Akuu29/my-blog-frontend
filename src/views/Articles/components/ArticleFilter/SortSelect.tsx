import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";

import { DEFAULT_ARTICLE_SORT } from "../../../../config/constants";
import type { ArticleSort } from "../../../../types/article";

// In the order shown in the menu
const SORT_OPTIONS: Array<{ value: ArticleSort; label: string }> = [
  { value: "created_desc", label: "Newest" },
  { value: "created_asc", label: "Oldest" },
  { value: "updated_desc", label: "Recently updated" },
];

type SortSelectProps = {
  // undefined means the default order
  sort?: ArticleSort;
  onChange: (sort: ArticleSort) => void;
};

function SortSelect({ sort = DEFAULT_ARTICLE_SORT, onChange }: SortSelectProps) {
  return (
    <Select
      value={sort}
      onChange={(event) => onChange(event.target.value as ArticleSort)}
      inputProps={{ "aria-label": "Sort by" }}
      MenuProps={{ slotProps: { paper: { sx: { mt: 0.5, borderRadius: 0 } } } }}
      sx={{
        height: 40,
        borderRadius: 0,
        bgcolor: "background.paper",
        fontSize: "0.8125rem",
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "divider" },
        // Same focus style as the keyword search
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "text.primary", borderWidth: 1 },
      }}
    >
      {SORT_OPTIONS.map(({ value, label }) => (
        <MenuItem key={value} value={value} sx={{ fontSize: "0.875rem" }}>{label}</MenuItem>
      ))}
    </Select>
  );
}

export default SortSelect;
