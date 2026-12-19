import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import handleError from "../utils/handle-error";
import { categoryApi } from "../services/category-api";
import { tagApi } from "../services/tag-api";
import { ErrorSnackbarContext } from "../contexts/ErrorSnackbarContext";
import type { ErrorResponse } from "../types/error-response";
import type { ErrorSnackbarContextProps } from "../types/error-snackbar-context";

const LABEL_KINDS = {
  category: { create: (name: string) => categoryApi.create({ name }), queryKey: "categories" },
  tag: { create: (name: string) => tagApi.create({ name }), queryKey: "tags" },
} as const;

type Label = { id: string; name: string };

// Creates a category or tag of the signed-in user, and returns it (null on failure)
export function useCreateLabel(kind: keyof typeof LABEL_KINDS, userId: string) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { openSnackbar } = useContext(ErrorSnackbarContext) as ErrorSnackbarContextProps;
  const [isCreating, setIsCreating] = useState(false);

  const { create, queryKey } = LABEL_KINDS[kind];
  const listKey = [queryKey, "list", { userId }];

  const createLabel = async (name: string): Promise<Label | null> => {
    setIsCreating(true);
    try {
      const result = await create(name);
      // Lists of this user (editor, filters) show the new one
      await queryClient.invalidateQueries({ queryKey: [queryKey, "list"] });

      if (result.isOk()) return result.unwrap() as Label;

      const error = result.unwrap() as ErrorResponse;
      if (error.status === 409) {
        // Created meanwhile, e.g. in another tab: use that one
        const existing = queryClient.getQueryData<Array<Label>>(listKey)?.find((label) => label.name === name);
        if (existing) return existing;
      }
      handleError(error, navigate, openSnackbar, "top", "center");
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  return { createLabel, isCreating };
}
