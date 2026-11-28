import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The React dev server proxies /api calls to the Node server (server/index.js)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
