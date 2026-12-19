import { useState } from "react";
import Button from "@mui/material/Button";
import Popover from "@mui/material/Popover";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

import SearchableOptions, { type FilterOption } from "./SearchableOptions";

const LIST_MAX_HEIGHT_PX = 280;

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

  const isOpen = Boolean(anchorEl);
  const close = () => setAnchorEl(null);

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
        slotProps={{
          paper: { role: "dialog", "aria-label": searchLabel, sx: { width: 280, mt: 0.5, borderRadius: 0 } },
        }}
      >
        {/* Unmounted when closed, so the search starts over next time */}
        <SearchableOptions searchLabel={searchLabel} options={options} maxHeight={LIST_MAX_HEIGHT_PX}>
          {(matchedOptions) => children(matchedOptions, close)}
        </SearchableOptions>
      </Popover>
    </>
  );
}

export default FilterPopover;
