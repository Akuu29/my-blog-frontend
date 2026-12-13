// Category and tag labels, shared by the article card and the article detail
export const labelSx = {
  fontSize: "0.6875rem",
  letterSpacing: ".06em",
  textTransform: "uppercase",
  lineHeight: 1.6,
} as const;

export const categoryLabelSx = {
  ...labelSx,
  px: 0.75,
  bgcolor: "background.band",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

export const tagLabelSx = {
  ...labelSx,
  textTransform: "none",
  wordBreak: "break-word",
  color: "text.secondary",
} as const;
