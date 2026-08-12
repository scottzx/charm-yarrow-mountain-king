import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  publicDir: "public",
  plugins: [tailwindcss(), viteReact()],
  resolve: {
    alias: { "@": path.resolve(root, "src") },
  },
  build: {
    outDir: "dist-xhs",
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(root, "xhs.html"),
    },
  },
});
