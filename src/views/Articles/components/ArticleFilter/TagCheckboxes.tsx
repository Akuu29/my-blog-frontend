import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

import type { Tag } from "../../../../types/tag";

type TagCheckboxesProps = {
  tags: Array<Tag>;
  selectedIds: Array<string>;
  onChange: (tagIds: Array<string>) => void;
};

function TagCheckboxes({ tags, selectedIds, onChange }: TagCheckboxesProps) {
  const handleToggle = (tagId: string, checked: boolean) => {
    onChange(checked ? [...selectedIds, tagId] : selectedIds.filter((id) => id !== tagId));
  };

  return tags.map((tag) => (
    <FormControlLabel
      key={tag.id}
      label={tag.name}
      control={
        <Checkbox
          size="small"
          color="default"
          checked={selectedIds.includes(tag.id)}
          onChange={(_, checked) => handleToggle(tag.id, checked)}
          sx={{ "&.Mui-checked": { color: "text.primary" } }}
        />
      }
      sx={{
        display: "flex",
        mx: 0,
        px: 1,
        "&:hover": { bgcolor: "action.hover" },
        "& .MuiFormControlLabel-label": { fontSize: "0.875rem", wordBreak: "break-word" },
      }}
    />
  ));
}

export default TagCheckboxes;
