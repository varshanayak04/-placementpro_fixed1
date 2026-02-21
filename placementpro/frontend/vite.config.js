import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Any request to /api/* in dev will be forwarded to the Express backend.
      // This means in dev you can just use "/api/claude" (no full URL needed),
      // and CORS is handled automatically.
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
