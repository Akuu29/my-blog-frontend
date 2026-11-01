import MarkdownPreview from "@uiw/react-markdown-preview";
import rehypeSanitize from "rehype-sanitize";
import Box from "@mui/material/Box";

import { FONT_FAMILY } from "../../../../theme/fonts";

// Only the head of the body is rendered; the rest would be clamped away anyway
const EXCERPT_SOURCE_LENGTH = 300;
const EXCERPT_LINES = 3;
const EXCERPT_LINE_HEIGHT = 1.7;

type ArticleExcerptProps = {
  body: string;
};

function ArticleExcerpt({ body }: ArticleExcerptProps) {
  return (
    <Box
      sx={{
        display: "-webkit-box",
        WebkitBoxOrient: "vertical",
        WebkitLineClamp: EXCERPT_LINES,
        overflow: "hidden",
        // Fallback for block children that line-clamp does not cut
        maxHeight: `${EXCERPT_LINE_HEIGHT * EXCERPT_LINES}em`,
        wordBreak: "break-word",
        fontSize: "0.875rem",
        lineHeight: EXCERPT_LINE_HEIGHT,
        color: "text.secondary",
        // Flatten markdown so the excerpt always reads as plain lines
        "& .wmde-markdown": { fontSize: "inherit", lineHeight: "inherit" },
        "& .wmde-markdown :is(h1, h2, h3, h4, h5, h6)": {
          fontSize: "inherit",
          fontWeight: 700,
          lineHeight: "inherit",
          margin: 0,
          padding: 0,
          border: 0,
        },
        "& .wmde-markdown :is(p, ul, ol, blockquote)": { margin: 0, padding: 0, border: 0 },
        "& .wmde-markdown :is(img, pre, table, hr)": { display: "none" },
        "& .wmde-markdown .anchor": { display: "none" },
      }}
    >
      <MarkdownPreview
        source={body.slice(0, EXCERPT_SOURCE_LENGTH)}
        style={{
          backgroundColor: "transparent",
          color: "inherit",
          fontFamily: FONT_FAMILY.article,
        }}
        wrapperElement={{ "data-color-mode": "light" }}
        skipHtml={true}
        rehypePlugins={[rehypeSanitize]}
      />
    </Box>
  );
}

export default ArticleExcerpt;
