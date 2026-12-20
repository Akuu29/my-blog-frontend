import InputAdornment from "@mui/material/InputAdornment";
import TextField, { type TextFieldProps } from "@mui/material/TextField";

import { LABEL_NAME_MAX_LENGTH } from "../../../../config/label-kinds";
import type { LabelKind } from "../../../../services/label-api";

type LabelNameInputProps = {
  kind: LabelKind;
  value: string;
  onChange: (value: string) => void;
  // Shown below the input. An empty string marks the input invalid without a message
  error: string | null;
  // Shown below the input when there is no error
  hint?: string;
  // Icon at the start of the input
  startIcon?: React.ReactNode;
  onSubmit: () => void;
  onCancel?: () => void;
} & Pick<TextFieldProps, "placeholder" | "autoFocus" | "disabled" | "inputProps">;

// Name input of the Manage dialog. Enter submits; Esc cancels when onCancel is given
function LabelNameInput({ kind, value, onChange, error, hint, startIcon, onSubmit, onCancel, inputProps, ...props }: LabelNameInputProps) {
  return (
    <TextField
      {...props}
      fullWidth
      size="small"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        // Not while choosing a candidate of an input method
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          onSubmit();
        }
        if (event.key === "Escape" && onCancel) {
          // Otherwise the dialog closes too
          event.stopPropagation();
          onCancel();
        }
      }}
      error={error !== null}
      helperText={error || hint}
      InputProps={startIcon ? { startAdornment: <InputAdornment position="start">{startIcon}</InputAdornment> } : undefined}
      inputProps={{ ...inputProps, maxLength: LABEL_NAME_MAX_LENGTH[kind] }}
      sx={{
        "& .MuiOutlinedInput-root": { borderRadius: 0, bgcolor: "background.paper" },
        // iOS zooms the page in when an input smaller than 16px gets focus
        "& input": { fontSize: { xs: "1rem", sm: "0.875rem" } },
      }}
    />
  );
}

export default LabelNameInput;
