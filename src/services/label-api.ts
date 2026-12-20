import { categoryApi } from "./category-api";
import { tagApi } from "./tag-api";

// Categories and tags are both named labels of a user, managed the same way
export type LabelKind = "category" | "tag";

export type Label = { id: string; name: string };

export const labelApi = {
  category: {
    create: (name: string) => categoryApi.create({ name }),
    rename: (id: string, name: string) => categoryApi.update(id, { name }),
    delete: (id: string) => categoryApi.delete(id),
  },
  tag: {
    create: (name: string) => tagApi.create({ name }),
    rename: (id: string, name: string) => tagApi.update(id, { name }),
    delete: (id: string) => tagApi.delete(id),
  },
} as const;

// First segment of the query keys of each kind's lists, e.g. ["categories", "list", { userId }]
export const LABEL_QUERY_KEY = { category: "categories", tag: "tags" } as const;
