import { extendedConfig } from "./src/app/(site)/_lib/extendedConfig";
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    // Only the public site uses Tailwind: the admin uses antd and loads none of Tailwind's styles, and the API has no markup.
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "!./src/app/admin/**",
    "!./src/app/api/**",
  ],

  // The public site is styled by the Groser theme stylesheet; Tailwind's base reset must not fight it.
  corePlugins: { preflight: false },
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-tamil)", "system-ui", "sans-serif"],
      },
      boxShadow: extendedConfig.boxShadow,
      transitionDuration: extendedConfig.transitionDuration,
      maxWidth: extendedConfig.maxWidth,
      borderRadius: extendedConfig.borderRadius,
      screens: extendedConfig.screens,
      colors: extendedConfig.colors,
    },
  },
  plugins: [],
};
export default config;
