import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";

import FilterPopover from "./FilterPopover";
import { useUserCategories } from "../../../../hooks/useUserCategories";
import type { Category } from "../../../../types/category";

// The rest is reachable from "More"
const MAX_VISIBLE_CATEGORIES = 8;

type CategoryChipsProps = {
  // Owner of the categories
  userId: string;
  // undefined means "All"
  selectedId?: string;
  onSelect: (categoryId: string | undefined) => void;
  // Shown at the right end of the row, e.g. the Manage button
  actions?: React.ReactNode;
};

// The first categories, with the selected one moved to the front when it would be hidden otherwise
const getVisibleCategories = (categories: Array<Category>, selectedId?: string) => {
  const visible = categories.slice(0, MAX_VISIBLE_CATEGORIES);
  const hiddenSelected = categories.slice(MAX_VISIBLE_CATEGORIES).find(({ id }) => id === selectedId);
  return hiddenSelected ? [hiddenSelected, ...visible.slice(0, -1)] : visible;
};

// Single-select category row. Scrolls sideways instead of wrapping when it overflows
function CategoryChips({ userId, selectedId, onSelect, actions }: CategoryChipsProps) {
  const { data: categories = [], isSuccess } = useUserCategories(userId);

  // Nothing to choose from. "All" alone is kept while loading so that the content below does not jump
  if (isSuccess && categories.length === 0) {
    return actions ? <Box sx={{ display: "flex", justifyContent: "flex-end" }}>{actions}</Box> : null;
  }

  const options = [{ id: undefined, name: "All" }, ...getVisibleCategories(categories, selectedId)];

  return (
    <Box role="group" aria-label="Categories" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Box
        sx={{
          display: "flex",
          gap: 1,
          minWidth: 0,
          overflowX: "auto",
          scrollbarWidth: "thin",
          // Room for the focus ring, which overflow would cut off
          p: 0.5,
          m: -0.5,
        }}
      >
        {options.map(({ id, name }) => {
          const isSelected = id === selectedId;
          return (
            <Chip
              key={id ?? "all"}
              label={name}
              onClick={() => { if (!isSelected) onSelect(id); }}
              aria-pressed={isSelected}
              variant="outlined"
              sx={{
                flexShrink: 0,
                borderRadius: 0,
                bgcolor: "background.paper",
                ...(isSelected && {
                  color: "background.paper",
                  borderColor: "text.primary",
                  "&, &&:hover, &&.Mui-focusVisible": { bgcolor: "text.primary" },
                }),
              }}
            />
          );
        })}
      </Box>

      {/* Outside the scroll area so that it is always visible */}
      {categories.length > MAX_VISIBLE_CATEGORIES && (
        <FilterPopover buttonLabel="More" searchLabel="Search categories" options={categories} buttonHeight={32}>
          {(matchedCategories, close) => matchedCategories.map(({ id, name }) => (
            <ListItemButton
              key={id}
              dense
              selected={id === selectedId}
              aria-pressed={id === selectedId}
              onClick={() => {
                if (id !== selectedId) onSelect(id);
                close();
              }}
            >
              <ListItemText primary={name} sx={{ wordBreak: "break-word" }} />
            </ListItemButton>
          ))}
        </FilterPopover>
      )}
      {actions && <Box sx={{ flexShrink: 0, ml: "auto" }}>{actions}</Box>}
    </Box>
  );
}

export default CategoryChips;
