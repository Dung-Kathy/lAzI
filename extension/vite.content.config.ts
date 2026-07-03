import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

// Content script build: a single self-contained IIFE (no code splitting,
// no ES module imports), which is what Chrome MV3 content scripts require.
export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: "dist",
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, "src/content/index.tsx"),
      name: "lazi",
      formats: ["iife"],
      fileName: () => "content.js",
    },
    rollupOptions: {
      output: { extend: true },
    },
  },
});
