import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";

import { PAGE_PADDING_X } from "../../theme/layout";

type PageHeaderBandProps = {
  // undefined while loading (e.g. the user name is being fetched)
  title?: string;
  subtitle?: string;
  // Page-level actions shown at the right (wraps below the title on narrow screens)
  actions?: React.ReactNode;
};

// Gray band under the header with the page title, in the same color as the header
function PageHeaderBand({ title, subtitle, actions }: PageHeaderBandProps) {
  return (
    <Box
      component="section"
      sx={{
        bgcolor: "background.band",
        borderBottom: 1,
        borderColor: "divider",
        px: PAGE_PADDING_X,
        py: { xs: 3, md: 5 },
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: "2rem", md: "3rem" },
            fontWeight: 700,
            lineHeight: 1.1,
            textTransform: "uppercase",
            wordBreak: "break-word",
          }}
        >
          {title ?? <Skeleton width={200} />}
        </Typography>
        <Typography
          sx={{
            mt: 1,
            minHeight: "1.5em",
            fontSize: "0.8125rem",
            letterSpacing: ".06em",
            textTransform: "uppercase",
            color: "text.secondary",
          }}
        >
          {subtitle}
        </Typography>
      </Box>
      {actions && <Box sx={{ display: "flex", gap: 1 }}>{actions}</Box>}
    </Box>
  );
}

export default PageHeaderBand;
