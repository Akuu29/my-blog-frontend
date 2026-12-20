import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

import LabelNameInput from "./LabelNameInput";
import { duplicateNameError, type NameError } from "../../../../hooks/useManageLabels";
import { findByName } from "../../../../utils/label-name";
import type { Label, LabelKind } from "../../../../services/label-api";

type LabelRowProps = {
  kind: LabelKind;
  label: Label;
  // All labels of the kind, to tell a duplicate name before asking the API
  labels: Array<Label>;
  onRename: (name: string) => Promise<NameError>;
  onDelete: () => void;
};

// One category or tag, renamed in place
function LabelRow({ kind, label, labels, onRename, onDelete }: LabelRowProps) {
  const [editingName, setEditingName] = useState<string | null>(null);
  const [error, setError] = useState<NameError>(null);
  const [isSaving, setIsSaving] = useState(false);

  const cancel = () => {
    setEditingName(null);
    setError(null);
  };

  const save = async () => {
    if (editingName === null || isSaving) return;
    const name = editingName.trim();
    if (!name || name === label.name) {
      cancel();
      return;
    }
    // Changing only the case of its own name is allowed
    const existing = findByName(labels, name);
    if (existing && existing.id !== label.id) {
      setError(duplicateNameError(name));
      return;
    }
    setIsSaving(true);
    const nameError = await onRename(name);
    setIsSaving(false);
    if (nameError === null) cancel();
    else setError(nameError);
  };

  if (editingName !== null) {
    return (
      <Box component="li" sx={{ display: "flex", alignItems: "flex-start", gap: 0.5, px: 2, py: 1 }}>
        <LabelNameInput
          kind={kind}
          value={editingName}
          onChange={(value) => {
            setEditingName(value);
            setError(null);
          }}
          error={error}
          onSubmit={save}
          onCancel={cancel}
          autoFocus
          disabled={isSaving}
          inputProps={{ "aria-label": `New name of ${label.name}` }}
        />
        <IconButton aria-label="Save" onClick={save} disabled={isSaving}>
          <CheckIcon fontSize="small" />
        </IconButton>
        <IconButton aria-label="Cancel" onClick={cancel} disabled={isSaving}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
    );
  }

  return (
    <Box
      component="li"
      sx={{ display: "flex", alignItems: "center", gap: 0.5, pl: 2, pr: 1, py: 0.5, "&:hover": { bgcolor: "action.hover" } }}
    >
      <Typography sx={{ flex: 1, minWidth: 0, fontSize: "0.875rem", wordBreak: "break-word" }}>
        {kind === "tag" ? `#${label.name}` : label.name}
      </Typography>
      <IconButton aria-label={`Rename ${label.name}`} onClick={() => setEditingName(label.name)}>
        <EditOutlinedIcon fontSize="small" />
      </IconButton>
      <IconButton aria-label={`Delete ${label.name}`} onClick={onDelete}>
        <DeleteOutlineIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

export default LabelRow;
