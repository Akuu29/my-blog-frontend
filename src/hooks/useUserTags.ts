import { useQuery } from "@tanstack/react-query";
import { tagApi } from "../services/tag-api";
import type { PagedBody } from "../types/paged-body";
import type { Tag } from "../types/tag";

// Tags created by the user
export function useUserTags(userId: string, enabled = true) {
  return useQuery({
    queryKey: ["tags", "list", { userId }],
    queryFn: async () => {
      const result = await tagApi.all({ userId });
      if (result.isErr()) throw result.unwrap();
      return (result.unwrap() as PagedBody<Tag>).items;
    },
    enabled: enabled && !!userId,
  });
}
