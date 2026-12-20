import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";

// The API rejects longer keywords with 400
const KEYWORD_MAX_LENGTH = 100;

type KeywordSearchProps = {
  // Keyword currently applied to the list
  keyword?: string;
  onSearch: (keyword: string | undefined) => void;
};

// Title search within the list. Applied on Enter, like the search in the header
function KeywordSearch({ keyword = "", onSearch }: KeywordSearchProps) {
  const [input, setInput] = useState(keyword);

  // Follow changes made outside this input (chip removal, "Clear all", browser back)
  const [appliedKeyword, setAppliedKeyword] = useState(keyword);
  if (keyword !== appliedKeyword) {
    setAppliedKeyword(keyword);
    setInput(keyword);
  }

  const search = (value: string) => {
    const trimmed = value.trim();
    setInput(trimmed);
    if (trimmed !== keyword) onSearch(trimmed || undefined);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    search(input);
  };

  return (
    <Box
      component="form"
      role="search"
      onSubmit={handleSubmit}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        width: { xs: "100%", sm: 320 },
        height: 40,
        px: 1.5,
        border: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        "&:focus-within": { borderColor: "text.primary" },
      }}
    >
      <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
      <InputBase
        fullWidth
        placeholder="Search titles..."
        value={input}
        onChange={(event) => setInput(event.target.value)}
        inputProps={{ "aria-label": "Search titles", maxLength: KEYWORD_MAX_LENGTH, enterKeyHint: "search" }}
        // iOS zooms the page in when an input smaller than 16px gets focus
        sx={{ fontSize: { xs: "1rem", sm: "0.875rem" } }}
      />
      {input && (
        <IconButton size="small" edge="end" aria-label="Clear keyword" onClick={() => search("")}>
          <CloseIcon fontSize="small" />
        </IconButton>
      )}
    </Box>
  );
}

export default KeywordSearch;
