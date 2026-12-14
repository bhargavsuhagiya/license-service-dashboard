import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// `@` resolves to ./src (shadcn convention). import.meta.dirname works on Node 20.11+ / ESM.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  server: { port: 5173 },
});
