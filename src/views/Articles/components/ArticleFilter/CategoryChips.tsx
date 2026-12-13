import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";

import { useUserCategories } from "../../../../hooks/useUserCategories";

type CategoryChipsProps = {
  // Owner of the categories
  userId: string;
  // undefined means "All"
  selectedId?: string;
  onSelect: (categoryId: string | undefined) => void;
};

// Single-select category row. Scrolls sideways instead of wrapping when it overflows
function CategoryChips({ userId, selectedId, onSelect }: CategoryChipsProps) {
  const { data: categories } = useUserCategories(userId);

  // Nothing to choose from. "All" alone is kept while loading so that the content below does not jump
  if (categories?.length === 0) return null;

  const options = [{ id: undefined, name: "All" }, ...(categories ?? [])];

  return (
    <Box
      role="group"
      aria-label="Categories"
      sx={{
        display: "flex",
        gap: 1,
        overflowX: "auto",
        scrollbarWidth: "thin",
        // Room for the focus ring and the scrollbar, which overflow would cut off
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
  );
}

export default CategoryChips;
