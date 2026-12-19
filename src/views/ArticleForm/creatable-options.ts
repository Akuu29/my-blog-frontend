import { createFilterOptions } from "@mui/material/Autocomplete";
import type { FilterOptionsState } from "@mui/material";

// Extra option shown when the typed name does not exist yet
export type CreateOption = { createName: string };

type Named = { id: string; name: string };

export const isCreateOption = (option: Named | CreateOption): option is CreateOption => "createName" in option;

// Names are unique per user, case-sensitively on the server. Matching ignoring case here keeps
// "Rust" and "rust" from both being created by mistake: the existing one is offered instead.
export const findByName = <T extends Named>(items: Array<T>, name: string) =>
  items.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());

const defaultFilter = createFilterOptions<Named>();

// Filters the options by the typed text and adds a "Create" option when no item has that name.
// allItems includes the ones already selected, which are not among the options of a multi-select
export const filterWithCreateOption = <T extends Named>(allItems: Array<T>) =>
  (options: Array<T | CreateOption>, state: FilterOptionsState<T | CreateOption>) => {
    const matched = defaultFilter(
      options.filter((option): option is T => !isCreateOption(option)),
      state as FilterOptionsState<Named>,
    ) as Array<T | CreateOption>;
    const name = state.inputValue.trim();
    return name && !findByName(allItems, name) ? [...matched, { createName: name }] : matched;
  };

export const getOptionLabel = (option: Named | CreateOption) =>
  isCreateOption(option) ? option.createName : option.name;
