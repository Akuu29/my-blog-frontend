import { useQuery } from "@tanstack/react-query";
import { categoryApi } from "../services/category-api";
import { fetchAllPages } from "../utils/fetch-all-pages";

// All categories created by the user, newest first
export function useUserCategories(userId: string, enabled = true) {
  return useQuery({
    queryKey: ["categories", "list", { userId }],
    queryFn: () => fetchAllPages((pagination) => categoryApi.all({ userId }, pagination)),
    enabled: enabled && !!userId,
  });
}
