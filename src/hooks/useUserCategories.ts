import { useQuery } from "@tanstack/react-query";
import { categoryApi } from "../services/category-api";
import type { Category } from "../types/category";
import type { PagedBody } from "../types/paged-body";

// Categories created by the user
export function useUserCategories(userId: string, enabled = true) {
  return useQuery({
    queryKey: ["categories", "list", { userId }],
    queryFn: async () => {
      const result = await categoryApi.all({ userId });
      if (result.isErr()) throw result.unwrap();
      return (result.unwrap() as PagedBody<Category>).items;
    },
    enabled: enabled && !!userId,
  });
}
