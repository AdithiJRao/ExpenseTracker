import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Forwards /api calls to the Express backend during local development
    proxy: {
      "/api": "http://127.0.0.1:5000",
    },
  },
});
