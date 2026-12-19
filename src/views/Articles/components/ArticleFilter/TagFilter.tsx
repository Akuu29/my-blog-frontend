import FilterPopover from "./FilterPopover";
import TagCheckboxes from "./TagCheckboxes";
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

  return (
    <FilterPopover
      buttonLabel={selectedIds.length > 0 ? `# Tags (${selectedIds.length})` : "# Tags"}
      searchLabel="Search tags"
      options={tags ?? []}
      buttonHeight={40}
    >
      {(matchedTags) => <TagCheckboxes tags={matchedTags} selectedIds={selectedIds} onChange={onChange} />}
    </FilterPopover>
  );
}

export default TagFilter;
