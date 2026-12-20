import { useState } from "react";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";

import LabelManager from "./LabelManager";
import { LABEL_TEXT } from "./label-text";
import type { Label, LabelKind } from "../../../../services/label-api";

type ManageLabelsDialogProps = {
  // The signed-in user, who owns the categories and tags
  userId: string;
  open: boolean;
  onClose: () => void;
  onDeleted: (kind: LabelKind, label: Label) => void;
};

const KINDS: Array<LabelKind> = ["category", "tag"];

// Adds, renames and deletes the user's categories and tags. Opened from the own article list
function ManageLabelsDialog({ userId, open, onClose, onDeleted }: ManageLabelsDialogProps) {
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"));
  const [kind, setKind] = useState<LabelKind>("category");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={isPhone}
      fullWidth
      maxWidth="sm"
      aria-labelledby="manage-labels-title"
      PaperProps={{ sx: { borderRadius: 0, ...(!isPhone && { height: "min(640px, 85vh)" }) } }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pl: 2, pr: 1, py: 1 }}>
        <Typography id="manage-labels-title" sx={{ fontWeight: 700 }}>Manage</Typography>
        <IconButton aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Tabs
        value={kind}
        onChange={(_, value: LabelKind) => setKind(value)}
        variant="fullWidth"
        textColor="inherit"
        TabIndicatorProps={{ sx: { bgcolor: "text.primary" } }}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        {KINDS.map((value) => (
          <Tab key={value} value={value} label={LABEL_TEXT[value].plural} sx={{ textTransform: "none" }} />
        ))}
      </Tabs>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        <LabelManager key={kind} kind={kind} userId={userId} onDeleted={(label) => onDeleted(kind, label)} />
      </Box>
    </Dialog>
  );
}

export default ManageLabelsDialog;
