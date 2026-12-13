import Box from "@mui/material/Box";

import { PAGE_PADDING_X } from "../../theme/layout";

type PageLayoutProps = {
  // Sticks to the left of the content on md and up, and comes before it on narrower screens
  leftSideBar?: React.ReactNode;
  children: React.ReactNode;
};

function PageLayout({ leftSideBar, children }: PageLayoutProps) {
  return (
    <Box
      sx={{
        display: "grid",
        // minmax(0, ...) keeps wide content such as code blocks from stretching the column.
        // With a sidebar the columns are 2:6:2; the empty right one keeps the content centered
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          ...(leftSideBar && { md: "minmax(0, 2fr) minmax(0, 6fr) minmax(0, 2fr)" }),
        },
        columnGap: 4,
        px: PAGE_PADDING_X,
        py: { xs: 2, md: 4 },
      }}
    >
      {leftSideBar && (
        <Box component="aside">
          <Box sx={{ position: { md: "sticky" }, top: 16 }}>{leftSideBar}</Box>
        </Box>
      )}
      <Box>{children}</Box>
    </Box>
  );
}

export default PageLayout;
