import { Badge, Button, Card, Modal, Paper, Select, TextInput, Title, createTheme, type MantineColorsTuple } from "@mantine/core";

/*
 * Design system Wedding Planner.
 * Palet: Dark green #0A3323 · Moss green #839958 · Beige #F7F4D5 · Rosy brown #D3968C · Midnight green #105666.
 * Tiap warna dibuat 10 tingkat (0 paling terang, 9 paling gelap); warna aslinya ditandai komentar.
 */

const forest: MantineColorsTuple = ["#e9f3ee", "#cfe3d8", "#a3c8b4", "#73ab8e", "#4b916e", "#2f7957", "#1b6244", "#104b33", "#0a3323", "#06231a"]; // [8] = Dark green
const moss: MantineColorsTuple = ["#f3f6ec", "#e4ebd6", "#cad8b0", "#afc488", "#98b368", "#8aa75b", "#839958", "#6c7f47", "#5a6a3b", "#46532d"]; // [6] = Moss green
const rosy: MantineColorsTuple = ["#fbf1ef", "#f4e0dc", "#ebc6bf", "#e0aea4", "#d3968c", "#c87f73", "#b5685c", "#975449", "#78423a", "#5a312b"]; // [4] = Rosy brown
const midnight: MantineColorsTuple = ["#e6f4f6", "#c6e3e8", "#94c8d1", "#5faab8", "#358fa0", "#1d7587", "#105666", "#0d4653", "#0a3640", "#06262d"]; // [6] = Midnight green
const beige: MantineColorsTuple = ["#fdfcf4", "#fbf9e9", "#f7f4d5", "#efeabb", "#e5dd9c", "#d6cb7a", "#bfb25e", "#9c9049", "#776e37", "#524c26"]; // [2] = Beige

export const theme = createTheme({
  colors: { forest, moss, rosy, midnight, beige },
  primaryColor: "forest",
  primaryShade: 8,
  black: "#0a3323",

  fontFamily: "var(--font-open-sans), system-ui, sans-serif",
  fontFamilyMonospace: "ui-monospace, SFMono-Regular, Menlo, monospace",
  // Skala teks standar: 12 / 14 / 16 / 18 / 20, body 16px.
  fontSizes: { xs: "0.75rem", sm: "0.875rem", md: "1rem", lg: "1.125rem", xl: "1.25rem" },
  lineHeights: { xs: "1.4", sm: "1.45", md: "1.55", lg: "1.6", xl: "1.65" },
  headings: {
    fontFamily: "var(--font-poppins), system-ui, sans-serif",
    fontWeight: "500",
    sizes: {
      h1: { fontSize: "2.25rem", lineHeight: "1.2", fontWeight: "400" },
      h2: { fontSize: "1.5rem", lineHeight: "1.3" },
      h3: { fontSize: "1.25rem", lineHeight: "1.35" },
      h4: { fontSize: "1.125rem", lineHeight: "1.4" },
      h5: { fontSize: "1rem", lineHeight: "1.45" },
      h6: { fontSize: "0.875rem", lineHeight: "1.5" },
    },
  },

  defaultRadius: "md",
  radius: { xs: "4px", sm: "6px", md: "10px", lg: "14px", xl: "24px" },
  spacing: { xs: "8px", sm: "12px", md: "16px", lg: "24px", xl: "32px" },
  shadows: {
    xs: "0 1px 1px rgba(10, 51, 35, 0.04)",
    sm: "0 1px 3px rgba(10, 51, 35, 0.05)",
    md: "0 8px 24px rgba(10, 51, 35, 0.07)",
    lg: "0 16px 40px rgba(10, 51, 35, 0.08)",
    xl: "0 28px 64px rgba(10, 51, 35, 0.10)",
  },

  components: {
    Title: Title.extend({ defaultProps: { c: "forest.8" } }),
    Button: Button.extend({ defaultProps: { radius: "xl" }, styles: { label: { fontWeight: 500, letterSpacing: "0.01em" } } }),
    Badge: Badge.extend({ defaultProps: { tt: "none", fw: 600, radius: "sm" } }),
    Card: Card.extend({ defaultProps: { radius: "lg", padding: "xl", withBorder: true }, styles: { root: { borderColor: "var(--mantine-color-beige-3)" } } }),
    Paper: Paper.extend({ defaultProps: { radius: "lg" } }),
    TextInput: TextInput.extend({ defaultProps: { radius: "md" } }),
    Select: Select.extend({ defaultProps: { radius: "md" } }),
    Modal: Modal.extend({ defaultProps: { radius: "lg", centered: true } }),
  },

  other: {
    pageBg: "#f7f4d5",
  },
});
