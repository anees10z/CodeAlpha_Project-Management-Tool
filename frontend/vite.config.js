
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,

    proxy: {
      "/api": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
      },

      "/socket.io": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true,
        ws: true,

        // Backend Socket.IO currently allows CLIENT_URL=http://localhost:5173.
        // Keep the proxied Origin consistent with that setting.
        configure: (proxy) => {
          const rewriteOrigin = (proxyReq) => {
            proxyReq.setHeader(
              "origin",
              "http://localhost:5173"
            );
          };

          proxy.on("proxyReq", rewriteOrigin);
          proxy.on("proxyReqWs", rewriteOrigin);
        },
      },
    },
  },
});
