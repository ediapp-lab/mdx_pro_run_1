// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Allow JSX inside both .jsx and .js files
      jsxRuntime: "automatic",
      include: ["**/*.jsx", "**/*.js"],
    }),
  ],
  build: {
    outDir: "dist",   // React build output
  },
  server: {
    port: 3000,       // Local dev server
  }
});

