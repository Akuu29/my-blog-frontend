import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import handleError from "../utils/handle-error";
import { labelApi, LABEL_QUERY_KEY, type LabelKind } from "../services/label-api";
import { ErrorSnackbarContext } from "../contexts/ErrorSnackbarContext";
import type { ErrorResponse } from "../types/error-response";
import type { ErrorSnackbarContextProps } from "../types/error-snackbar-context";

// Error to show next to the name input, or null on success
export type NameError = string | null;

export const duplicateNameError = (name: string) => `"${name.trim()}" already exists.`;

// Adds, renames and deletes the signed-in user's categories or tags
export function useManageLabels(kind: LabelKind) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { openSnackbar } = useContext(ErrorSnackbarContext) as ErrorSnackbarContextProps;
  const api = labelApi[kind];

  // Articles embed the names of their category and tags, so they are refetched too when a name changes or goes
  const refetch = (includeArticles: boolean) => Promise.all([
    queryClient.invalidateQueries({ queryKey: [LABEL_QUERY_KEY[kind], "list"] }),
    includeArticles && queryClient.invalidateQueries({ queryKey: ["articles"] }),
  ]);

  // A duplicate name is reported to the caller; any other error is shown in the snackbar
  const toNameError = (error: ErrorResponse, name: string): NameError => {
    if (error.status === 409) return duplicateNameError(name);
    handleError(error, navigate, openSnackbar, "top", "center");
    return "";
  };

  const add = async (name: string): Promise<NameError> => {
    const result = await api.create(name.trim());
    await refetch(false);
    return result.isOk() ? null : toNameError(result.unwrap() as ErrorResponse, name);
  };

  const rename = async (id: string, name: string): Promise<NameError> => {
    const result = await api.rename(id, name.trim());
    await refetch(result.isOk());
    return result.isOk() ? null : toNameError(result.unwrap() as ErrorResponse, name);
  };

  const remove = async (id: string): Promise<boolean> => {
    const result = await api.delete(id);
    if (result.isErr()) {
      handleError(result.unwrap() as ErrorResponse, navigate, openSnackbar, "top", "center");
      return false;
    }
    await refetch(true);
    return true;
  };

  return { add, rename, remove };
}
