import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

import FilterPopover from "./FilterPopover";
import { useUserTags } from "../../../../hooks/useUserTags";

type TagFilterProps = {
  // Owner of the tags
  userId: string;
  selectedIds: Array<string>;
  onChange: (tagIds: Array<string>) => void;
};

// Multi-select tag filter. The list shows articles with any of the selected tags (OR)
function TagFilter({ userId, selectedIds, onChange }: TagFilterProps) {
  const { data: tags } = useUserTags(userId);

  // Nothing to choose from
  if (tags?.length === 0) return null;

  const handleToggle = (tagId: string, checked: boolean) => {
    onChange(checked ? [...selectedIds, tagId] : selectedIds.filter((id) => id !== tagId));
  };

  return (
    <FilterPopover
      buttonLabel={selectedIds.length > 0 ? `# Tags (${selectedIds.length})` : "# Tags"}
      searchLabel="Search tags"
      options={tags ?? []}
      buttonHeight={40}
    >
      {(matchedTags) => matchedTags.map((tag) => (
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
      ))}
    </FilterPopover>
  );
}

export default TagFilter;
