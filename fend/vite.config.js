import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    host: true, // lets you open http://<your-LAN-IP>:3000 on a phone to test mobile
    // Proxy /api calls to XAMPP during development
    proxy: {
      "/api": {
        target: "http://localhost/solace-backend",
        changeOrigin: true,
        rewrite: (path) => path,
      },
    },
  },
});
