import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import InputBase from "@mui/material/InputBase";
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SearchIcon from "@mui/icons-material/Search";

const OPTION_HEIGHT_PX = 38;
const LIST_MAX_HEIGHT_PX = 280;
const LIST_PADDING_Y_PX = 4;

export type FilterOption = { id: string; name: string };

type FilterPopoverProps<T extends FilterOption> = {
  buttonLabel: string;
  // Accessible name of the popover and its search input, e.g. "Search tags"
  searchLabel: string;
  options: Array<T>;
  buttonHeight: number;
  // Renders the options matching the search. close() closes the popover
  children: (matchedOptions: Array<T>, close: () => void) => React.ReactNode;
};

// Button that opens a searchable list of options, shared by the tag and category filters
function FilterPopover<T extends FilterOption>({
  buttonLabel, searchLabel, options, buttonHeight, children,
}: FilterPopoverProps<T>) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [searchText, setSearchText] = useState("");

  const isOpen = Boolean(anchorEl);
  const close = () => setAnchorEl(null);

  const normalizedText = searchText.trim().toLowerCase();
  const matchedOptions = options.filter(({ name }) => name.toLowerCase().includes(normalizedText));

  // Based on all options, not the matched ones, so that the popover does not resize while typing
  const listHeight = Math.min(options.length * OPTION_HEIGHT_PX + LIST_PADDING_Y_PX * 2, LIST_MAX_HEIGHT_PX);

  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        endIcon={<ArrowDropDownIcon />}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{
          flexShrink: 0,
          height: buttonHeight,
          borderRadius: 0,
          borderColor: "divider",
          bgcolor: "background.paper",
          fontSize: "0.8125rem",
          fontWeight: 400,
          textTransform: "none",
        }}
      >
        {buttonLabel}
      </Button>
      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        // Start from the full list next time, after the closing animation
        TransitionProps={{ onExited: () => setSearchText("") }}
        slotProps={{
          paper: { role: "dialog", "aria-label": searchLabel, sx: { width: 280, mt: 0.5, borderRadius: 0 } },
        }}
      >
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
        <Box sx={{ height: listHeight, overflowY: "auto", py: `${LIST_PADDING_Y_PX}px` }}>
          {matchedOptions.length > 0 ? children(matchedOptions, close) : (
            <Typography sx={{ px: 2, py: 1, fontSize: "0.875rem", color: "text.secondary" }}>
              No matches.
            </Typography>
          )}
        </Box>
      </Popover>
    </>
  );
}

export default FilterPopover;
