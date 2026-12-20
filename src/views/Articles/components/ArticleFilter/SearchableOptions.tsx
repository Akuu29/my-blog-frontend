import { useState } from "react";
import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import Typography from "@mui/material/Typography";
import SearchIcon from "@mui/icons-material/Search";

const OPTION_HEIGHT_PX = 38;
const LIST_PADDING_Y_PX = 4;

export type FilterOption = { id: string; name: string };

type SearchableOptionsProps<T extends FilterOption> = {
  // Accessible name of the search input, also used as its placeholder, e.g. "Search tags"
  searchLabel: string;
  options: Array<T>;
  // The list scrolls on its own above this height. Omit to let the parent scroll
  maxHeight?: number;
  // Renders the options matching the search
  children: (matchedOptions: Array<T>) => React.ReactNode;
};

// Search input with the list of options matching it
function SearchableOptions<T extends FilterOption>({
  searchLabel, options, maxHeight, children,
}: SearchableOptionsProps<T>) {
  const [searchText, setSearchText] = useState("");

  const normalizedText = searchText.trim().toLowerCase();
  const matchedOptions = options.filter(({ name }) => name.toLowerCase().includes(normalizedText));

  // Based on all options, not the matched ones, so that the list does not resize while typing
  const fullHeight = options.length * OPTION_HEIGHT_PX + LIST_PADDING_Y_PX * 2;

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 2, py: 1, borderBottom: 1, borderColor: "divider" }}>
        <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
        <InputBase
          fullWidth
          placeholder={`${searchLabel}...`}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          inputProps={{ "aria-label": searchLabel }}
          // iOS zooms the page in when an input smaller than 16px gets focus
          sx={{ fontSize: { xs: "1rem", sm: "0.875rem" } }}
        />
      </Box>
      <Box
        sx={{
          ...(maxHeight === undefined
            ? { minHeight: fullHeight }
            : { height: Math.min(fullHeight, maxHeight), overflowY: "auto" }),
          py: `${LIST_PADDING_Y_PX}px`,
        }}
      >
        {matchedOptions.length > 0 ? children(matchedOptions) : (
          <Typography sx={{ px: 2, py: 1, fontSize: "0.875rem", color: "text.secondary" }}>
            No matches.
          </Typography>
        )}
      </Box>
    </>
  );
}

export default SearchableOptions;
