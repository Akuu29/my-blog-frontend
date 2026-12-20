import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import SearchIcon from "@mui/icons-material/Search";

import DeleteLabelDialog from "./DeleteLabelDialog";
import LabelNameInput from "./LabelNameInput";
import LabelRow from "./LabelRow";
import { LABEL_TEXT } from "./label-text";
import { duplicateNameError, useManageLabels, type NameError } from "../../../../hooks/useManageLabels";
import { useUserCategories } from "../../../../hooks/useUserCategories";
import { useUserTags } from "../../../../hooks/useUserTags";
import { findByName } from "../../../../utils/label-name";
import type { Label, LabelKind } from "../../../../services/label-api";

type LabelManagerProps = {
  kind: LabelKind;
  // The signed-in user, who owns the labels
  userId: string;
  onDeleted: (label: Label) => void;
};

// By name, ignoring case, so that the one to edit is easy to find
const byName = (a: Label, b: Label) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" });

// One input to search the list and to add a label of the typed name, so that a similar existing name shows up
// before a new one is added
function LabelManager({ kind, userId, onDeleted }: LabelManagerProps) {
  const categories = useUserCategories(userId, kind === "category");
  const tags = useUserTags(userId, kind === "tag");
  const { data: labels = [], isPending } = kind === "category" ? categories : tags;
  const { add, rename, remove } = useManageLabels(kind);

  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState<NameError>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deleting, setDeleting] = useState<Label | null>(null);

  const { singular, plural } = LABEL_TEXT[kind];

  const searchText = newName.trim();
  const sortedLabels = [...labels].sort(byName);
  const matchedLabels = sortedLabels.filter(({ name }) => name.toLowerCase().includes(searchText.toLowerCase()));
  const existing = searchText ? findByName(labels, searchText) : undefined;

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name || existing || isAdding) return;
    setIsAdding(true);
    const error = await add(name);
    setIsAdding(false);
    if (error === null) setNewName("");
    else setAddError(error);
  };

  const handleDelete = async (label: Label) => {
    const deleted = await remove(label.id);
    if (deleted) onDeleted(label);
    return deleted;
  };

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, p: 2, borderBottom: 1, borderColor: "divider" }}>
        <LabelNameInput
          kind={kind}
          value={newName}
          onChange={(value) => {
            setNewName(value);
            setAddError(null);
          }}
          error={addError}
          hint={existing ? duplicateNameError(existing.name) : undefined}
          startIcon={<SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />}
          onSubmit={handleAdd}
          disabled={isAdding}
          placeholder={`Search or add a ${singular}`}
          inputProps={{ "aria-label": `Search or add a ${singular}` }}
        />
        <Button
          variant="contained"
          disableElevation
          onClick={handleAdd}
          disabled={!searchText || !!existing || isAdding}
          sx={{
            flexShrink: 0,
            height: 40,
            borderRadius: 0,
            textTransform: "none",
            "&:not(.Mui-disabled), &:not(.Mui-disabled):hover": { bgcolor: "text.primary" },
          }}
        >
          Add
        </Button>
      </Box>

      {isPending ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={24} />
        </Box>
      ) : labels.length === 0 ? (
        <Typography sx={{ px: 2, py: 3, fontSize: "0.875rem", color: "text.secondary" }}>
          No {plural.toLowerCase()} yet.
        </Typography>
      ) : matchedLabels.length === 0 ? (
        <Typography sx={{ px: 2, py: 3, fontSize: "0.875rem", color: "text.secondary", wordBreak: "break-word" }}>
          No {plural.toLowerCase()} match "{searchText}".
        </Typography>
      ) : (
        <Box component="ul" aria-label={plural} sx={{ listStyle: "none", m: 0, p: 0, py: 0.5 }}>
          {matchedLabels.map((label) => (
            <LabelRow
              key={label.id}
              kind={kind}
              label={label}
              labels={labels}
              onRename={(name) => rename(label.id, name)}
              onDelete={() => setDeleting(label)}
            />
          ))}
        </Box>
      )}

      <DeleteLabelDialog kind={kind} label={deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} />
    </>
  );
}

export default LabelManager;
