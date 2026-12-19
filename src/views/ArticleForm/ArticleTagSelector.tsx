import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";

import { filterWithCreateOption, getOptionLabel, isCreateOption, type CreateOption } from "./creatable-options";
import { LABEL_NAME_MAX_LENGTH } from "../../config/label-kinds";
import { useCreateLabel } from "../../hooks/useCreateLabel";
import { useUserTags } from "../../hooks/useUserTags";
import type { ArticleTag } from "../../types/article";

// Further tags are shown as "+n" while the input is not focused, to keep the header row on one line
const VISIBLE_TAGS = 2;

type ArticleTagSelectorProps = {
  // The signed-in user, who owns the tags
  userId: string;
  value: Array<ArticleTag>;
  onChange: (tags: Array<ArticleTag>) => void;
};

// Picks the user's tags, or creates one from the typed name
function ArticleTagSelector({ userId, value, onChange }: ArticleTagSelectorProps) {
  const { data: tags = [] } = useUserTags(userId);
  const { createLabel, isCreating } = useCreateLabel("tag", userId);

  const handleChange = async (options: Array<ArticleTag | CreateOption>) => {
    const selected = options.filter((option): option is ArticleTag => !isCreateOption(option));
    const toCreate = options.find(isCreateOption);
    if (!toCreate) {
      onChange(selected);
      return;
    }
    const tag = await createLabel(toCreate.createName);
    onChange(tag && !selected.some(({ id }) => id === tag.id) ? [...selected, tag] : selected);
  };

  return (
    <Autocomplete<ArticleTag | CreateOption, true>
      multiple
      options={tags}
      value={value}
      onChange={(_, options) => handleChange(options)}
      filterOptions={filterWithCreateOption<ArticleTag>([...tags, ...value])}
      filterSelectedOptions
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={(option, selected) =>
        !isCreateOption(option) && !isCreateOption(selected) && option.id === selected.id}
      renderOption={(props, option) => (
        <li {...props}>
          {isCreateOption(option) ? `Create "${option.createName}"` : option.name}
        </li>
      )}
      autoHighlight
      limitTags={VISIBLE_TAGS}
      loading={isCreating}
      disabled={isCreating}
      ChipProps={{ size: "small" }}
      sx={{ width: "100%" }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Tags"
          variant="standard"
          inputProps={{ ...params.inputProps, maxLength: LABEL_NAME_MAX_LENGTH.tag }}
        />
      )}
    />
  );
}

export default ArticleTagSelector;
