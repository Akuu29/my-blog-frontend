import Box from "@mui/material/Box";

const GRID_GAP_PX = 16;
const CARD_MIN_WIDTH_PX = 260;
const MAX_COLUMNS = 3;

type ArticleGridProps = {
  children: React.ReactNode;
};

// Column count follows the container width (1 -> 2 -> 3), so it also works next to sidebars.
// The max() term caps the grid at MAX_COLUMNS columns on wide containers,
// and min(..., 100%) keeps a single column from overflowing very narrow containers.
function ArticleGrid({ children }: ArticleGridProps) {
  const maxColumnWidth = `(100% - ${(MAX_COLUMNS - 1) * GRID_GAP_PX}px) / ${MAX_COLUMNS}`;
  return (
    <Box
      sx={{
        display: "grid",
        gap: `${GRID_GAP_PX}px`,
        gridTemplateColumns: `repeat(auto-fill, minmax(max(min(${CARD_MIN_WIDTH_PX}px, 100%), ${maxColumnWidth}), 1fr))`,
      }}
    >
      {children}
    </Box>
  );
}

export default ArticleGrid;
