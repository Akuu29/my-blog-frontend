import { createTheme, responsiveFontSizes } from "@mui/material/styles";
import { FONT_FAMILY } from "./fonts";

declare module "@mui/material/styles" {
  interface TypeBackground {
    // Header and page header band
    band: string;
  }
  interface TypographyVariants {
    articleTitle: React.CSSProperties;
    articleBody: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    articleTitle?: React.CSSProperties;
    articleBody?: React.CSSProperties;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    articleTitle: true;
    articleBody: true;
  }
}

const headingStyle = {
  fontFamily: FONT_FAMILY.heading,
  fontWeight: 600,
};

const baseTheme = createTheme({
  palette: {
    background: {
      default: "#F3F4F5",
      band: "#E9EBED",
    },
    text: {
      primary: "#111111",
      secondary: "#6B6F73",
    },
  },
  typography: {
    fontFamily: FONT_FAMILY.ui,
    h1: headingStyle,
    h2: headingStyle,
    h3: headingStyle,
    h4: headingStyle,
    h5: headingStyle,
    h6: headingStyle,
    articleTitle: {
      fontFamily: FONT_FAMILY.article,
      fontWeight: 700,
      fontSize: "1.375rem",
      lineHeight: 1.4,
    },
    articleBody: {
      fontFamily: FONT_FAMILY.article,
      fontSize: "1rem",
      lineHeight: 1.8,
    },
  },
  components: {
    MuiTypography: {
      defaultProps: {
        variantMapping: {
          articleTitle: "h2",
          articleBody: "p",
        },
      },
    },
  },
});

// Scales h1-h6 etc. down on smaller breakpoints
export const theme = responsiveFontSizes(baseTheme);
