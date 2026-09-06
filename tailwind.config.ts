import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Strict 3-color system: black/near-black, white, navy. Green/red
        // are muted data-only colors for gains/losses, not decoration.
        base: "#05070B", // page background
        panel: "#0A1220", // sidebar / recessed surfaces
        panel2: "#0F1A2E", // elevated cards, chart panel, hero-type sections
        ink: "#C7D0E0", // headings & primary readable text (not pure white — white stays an accent)
        muted: "#7C8AA0", // secondary/tertiary text, labels, captions
        gain: "#7CA37A", // muted sage — gains, read as data not decoration
        loss: "#B5564A", // muted brick — losses
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
