import Box from "@mui/material/Box";

import { PAGE_PADDING_X } from "../../theme/layout";

const SIDE_BAR_WIDTH_PX = 240;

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
        // minmax(0, ...) keeps wide content such as code blocks from stretching the column
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          ...(leftSideBar && { md: `${SIDE_BAR_WIDTH_PX}px minmax(0, 1fr)` }),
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
