import type { ArticleSort } from "../../../../types/article";

// In the order shown to the reader
export const SORT_OPTIONS: Array<{ value: ArticleSort; label: string }> = [
  { value: "created_desc", label: "Newest" },
  { value: "created_asc", label: "Oldest" },
  { value: "updated_desc", label: "Recently updated" },
];
