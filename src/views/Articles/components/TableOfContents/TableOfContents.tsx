import { useEffect, useRef } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import HeadingLinks from "./HeadingLinks";
import { useActiveHeading } from "./useActiveHeading";
import type { ArticleHeading } from "./useArticleHeadings";

// With fewer headings there is nothing to navigate
const MIN_HEADINGS = 2;

type TableOfContentsProps = {
  headings: Array<ArticleHeading>;
};

// For the sidebar. Marks the section being read; hidden on narrow screens
export function SideTableOfContents({ headings }: TableOfContentsProps) {
  const activeId = useActiveHeading(headings);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Keep the marked link in view when the list is longer than the window, without scrolling the page
  useEffect(() => {
    const area = scrollAreaRef.current;
    const link = area?.querySelector("[aria-current]");
    if (!area || !link) return;
    const areaRect = area.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.top < areaRect.top) area.scrollTop -= areaRect.top - linkRect.top;
    if (linkRect.bottom > areaRect.bottom) area.scrollTop += linkRect.bottom - areaRect.bottom;
  }, [activeId]);

  if (headings.length < MIN_HEADINGS) return null;

  return (
    <Box component="nav" aria-label="Table of contents" sx={{ display: { xs: "none", md: "block" } }}>
      <Typography sx={{ mb: 1, fontSize: "0.8125rem", fontWeight: 700 }}>Contents</Typography>
      {/* Leaves room for the title above and the fixed footer below */}
      <Box ref={scrollAreaRef} sx={{ maxHeight: "calc(100vh - 96px)", overflowY: "auto", scrollbarWidth: "thin" }}>
        <HeadingLinks headings={headings} activeId={activeId} />
      </Box>
    </Box>
  );
}

// For narrow screens, folded above the body
export function InlineTableOfContents({ headings }: TableOfContentsProps) {
  if (headings.length < MIN_HEADINGS) return null;

  return (
    <Accordion
      component="nav"
      aria-label="Table of contents"
      disableGutters
      elevation={0}
      sx={{ display: { md: "none" }, border: "1px solid", borderColor: "divider", borderRadius: 1 }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="subtitle2" fontWeight="bold">Contents</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <HeadingLinks headings={headings} />
      </AccordionDetails>
    </Accordion>
  );
}
