import Box from "@mui/material/Box";
import Link from "@mui/material/Link";

import type { ArticleHeading } from "./useArticleHeadings";

type HeadingLinksProps = {
  headings: Array<ArticleHeading>;
  activeId?: string;
};

function HeadingLinks({ headings, activeId }: HeadingLinksProps) {
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {headings.map(({ id, text, level }) => {
        const isActive = id === activeId;
        return (
          <li key={id}>
            <Link
              href={`#${encodeURIComponent(id)}`}
              underline="none"
              aria-current={isActive ? "location" : undefined}
              sx={{
                display: "block",
                py: 0.5,
                pl: level === 2 ? 1.5 : 3,
                borderLeft: 2,
                borderColor: isActive ? "text.primary" : "divider",
                color: isActive ? "text.primary" : "text.secondary",
                fontSize: "0.8125rem",
                lineHeight: 1.5,
                wordBreak: "break-word",
                "&:hover": { color: "text.primary" },
              }}
            >
              {text}
            </Link>
          </li>
        );
      })}
    </Box>
  );
}

export default HeadingLinks;
