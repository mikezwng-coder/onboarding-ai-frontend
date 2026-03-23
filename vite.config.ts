import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** Same proxy for dev + preview so `/api` works with `npm run dev` and `npm run preview`. */
const apiProxy = {
  "/api": {
    target: "http://127.0.0.1:8000",
    changeOrigin: true,
    secure: false,
  },
  "/health": {
    target: "http://127.0.0.1:8000",
    changeOrigin: true,
    secure: false,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: apiProxy,
  },
  preview: {
    port: 4173,
    proxy: apiProxy,
  },
});
