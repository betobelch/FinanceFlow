import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the build works from any folder (GitHub Pages serves it from /FinanceFlow/).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
