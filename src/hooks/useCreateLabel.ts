import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import handleError from "../utils/handle-error";
import { labelApi, LABEL_QUERY_KEY, type Label, type LabelKind } from "../services/label-api";
import { ErrorSnackbarContext } from "../contexts/ErrorSnackbarContext";
import type { ErrorResponse } from "../types/error-response";
import type { ErrorSnackbarContextProps } from "../types/error-snackbar-context";

// Creates a category or tag of the signed-in user, and returns it (null on failure)
export function useCreateLabel(kind: LabelKind, userId: string) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { openSnackbar } = useContext(ErrorSnackbarContext) as ErrorSnackbarContextProps;
  const [isCreating, setIsCreating] = useState(false);

  const { create } = labelApi[kind];
  const queryKey = LABEL_QUERY_KEY[kind];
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
