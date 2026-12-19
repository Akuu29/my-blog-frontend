import type { LabelKind } from "../../../../services/label-api";

export const LABEL_TEXT = {
  category: { singular: "category", plural: "Categories" },
  tag: { singular: "tag", plural: "Tags" },
} as const satisfies Record<LabelKind, { singular: string; plural: string }>;
