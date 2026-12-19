import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isProduction = mode === "production";
  const isDevelopment = mode === "development";
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || "http://localhost:5000";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: Number(env.VITE_DEV_PORT) || 4000,
      host: isDevelopment ? "localhost" : "0.0.0.0",
      strictPort: true,
      open: isDevelopment,
      proxy: {
        "/api": {
          target: apiProxyTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      port: parseInt(process.env.PORT || "10000", 10),
      host: "0.0.0.0",
      strictPort: true,
      allowedHosts: [
        "bookstore-client-6l1s.onrender.com",
        ".onrender.com",
        "localhost",
      ],
    },
    build: {
      outDir: "dist",
      sourcemap: !isProduction,
      minify: isProduction,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            "react-vendor": ["react", "react-dom", "react-router-dom"],
            "ui-vendor": ["lucide-react"],
            "redux-vendor": ["@reduxjs/toolkit", "react-redux"],
          },
        },
      },
    },
  };
});
