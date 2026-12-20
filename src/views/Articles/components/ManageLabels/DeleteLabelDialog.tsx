import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

import { LABEL_TEXT } from "./label-text";
import { myArticleApi } from "../../../../services/article-api";
import { formatArticleCount } from "../../../../utils/format-article-count";
import type { ArticleView } from "../../../../types/article";
import type { PagedBody } from "../../../../types/paged-body";
import type { Label, LabelKind } from "../../../../services/label-api";

type DeleteLabelDialogProps = {
  kind: LabelKind;
  // The label to delete. null closes the dialog
  label: Label | null;
  onClose: () => void;
  onConfirm: (label: Label) => Promise<boolean>;
};

// Number of the user's articles in any status that use the label
const useArticleCount = (kind: LabelKind, label: Label | null) => useQuery({
  queryKey: ["articles", "count", { scope: "own", kind, id: label?.id }],
  queryFn: async () => {
    const filter = kind === "category" ? { categoryId: label!.id } : { tagIds: [label!.id] };
    const result = await myArticleApi.all(filter, { offset: 0, perPage: 1 });
    if (result.isErr()) throw result.unwrap();
    return (result.unwrap() as PagedBody<ArticleView>).total;
  },
  enabled: label !== null,
  // Always counted afresh, as the dialog is about to change the articles
  staleTime: 0,
});

const describeEffect = (kind: LabelKind, count: number) => {
  if (count === 0) return "No articles use it.";
  const articles = formatArticleCount(count);
  return kind === "category"
    ? `${articles} will have no category.`
    : `It will be removed from ${articles}.`;
};

function DeleteLabelDialog({ kind, label, onClose, onConfirm }: DeleteLabelDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { data: count, isError } = useArticleCount(kind, label);

  const handleDelete = async () => {
    if (!label) return;
    setIsDeleting(true);
    const deleted = await onConfirm(label);
    setIsDeleting(false);
    if (deleted) onClose();
  };

  const name = label ? (kind === "tag" ? `#${label.name}` : label.name) : "";

  return (
    <Dialog
      open={label !== null}
      onClose={isDeleting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: 0 } }}
    >
      <DialogTitle sx={{ fontSize: "1rem", fontWeight: 700, wordBreak: "break-word" }}>
        Delete the {LABEL_TEXT[kind].singular} "{name}"?
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ fontSize: "0.875rem" }}>
          {isError ? "" : count === undefined ? "Counting articles…" : describeEffect(kind, count)}
          {" "}The articles themselves are not deleted. This cannot be undone.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isDeleting} color="inherit" sx={{ borderRadius: 0, textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          onClick={handleDelete}
          disabled={isDeleting}
          variant="contained"
          color="error"
          disableElevation
          sx={{ borderRadius: 0, textTransform: "none" }}
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DeleteLabelDialog;
