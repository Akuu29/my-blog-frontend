// Single source of truth for fonts. Change the imports and FONT_FAMILY here to switch fonts app-wide.
// Do not hardcode font names in components; use theme variants or FONT_FAMILY instead.

// Web fonts for the application UI (headings / UI). Article content uses OS fonts and loads nothing.
import "@fontsource/oswald/600.css";
import "@fontsource/oswald/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-jp/700.css";

export const FONT_FAMILY = {
  // Application UI (everything except article content)
  heading: `"Oswald", "Noto Sans JP", sans-serif`,
  ui: `"JetBrains Mono", "Noto Sans JP", monospace`,
  // Article content (titles, excerpts, body): OS default fonts on Windows / macOS
  article: [
    "-apple-system",
    "BlinkMacSystemFont",
    `"Hiragino Sans"`,
    `"Hiragino Kaku Gothic ProN"`,
    `"Segoe UI"`,
    // "Yu Gothic" (non-UI) renders thin at regular weight on Windows, so prefer "Yu Gothic UI" then Meiryo
    `"Yu Gothic UI"`,
    "Meiryo",
    "sans-serif",
  ].join(", "),
} as const;
