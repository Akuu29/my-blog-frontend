import { useQuery } from "@tanstack/react-query";
import { tagApi } from "../services/tag-api";
import { fetchAllPages } from "../utils/fetch-all-pages";

// All tags created by the user, newest first
export function useUserTags(userId: string, enabled = true) {
  return useQuery({
    queryKey: ["tags", "list", { userId }],
    queryFn: () => fetchAllPages((pagination) => tagApi.all({ userId }, pagination)),
    enabled: enabled && !!userId,
  });
}
