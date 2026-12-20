import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";

import { filterWithCreateOption, getOptionLabel, isCreateOption, type CreateOption } from "./creatable-options";
import { LABEL_NAME_MAX_LENGTH } from "../../config/label-kinds";
import { useCreateLabel } from "../../hooks/useCreateLabel";
import { useUserCategories } from "../../hooks/useUserCategories";
import type { ArticleCategory } from "../../types/article";

type ArticleCategorySelectorProps = {
  // The signed-in user, who owns the categories
  userId: string;
  value: ArticleCategory | null;
  onChange: (category: ArticleCategory | null) => void;
};

// Picks one of the user's categories, or creates one from the typed name
function ArticleCategorySelector({ userId, value, onChange }: ArticleCategorySelectorProps) {
  const { data: categories = [] } = useUserCategories(userId);
  const { createLabel, isCreating } = useCreateLabel("category", userId);

  const handleChange = async (option: ArticleCategory | CreateOption | null) => {
    if (option && isCreateOption(option)) {
      const category = await createLabel(option.createName);
      if (category) onChange(category);
      return;
    }
    onChange(option);
  };

  return (
    <Autocomplete<ArticleCategory | CreateOption>
      options={categories}
      value={value}
      onChange={(_, option) => handleChange(option)}
      filterOptions={filterWithCreateOption<ArticleCategory>(categories)}
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={(option, selected) =>
        !isCreateOption(option) && !isCreateOption(selected) && option.id === selected.id}
      renderOption={(props, option) => (
        <li {...props}>
          {isCreateOption(option) ? `Create "${option.createName}"` : option.name}
        </li>
      )}
      autoHighlight
      loading={isCreating}
      disabled={isCreating}
      sx={{ width: "100%" }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Category"
          variant="standard"
          inputProps={{ ...params.inputProps, maxLength: LABEL_NAME_MAX_LENGTH.category }}
        />
      )}
    />
  );
}

export default ArticleCategorySelector;
