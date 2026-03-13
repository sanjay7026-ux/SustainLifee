import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "."),
      },
    },
    server: {
      port: 5173,
      proxy: {
        "/api": {
          target: "http://localhost:3000",
          changeOrigin: true,
        },
      },
      // HMR disabled in AI Studio via DISABLE_HMR env var
      hmr: process.env.DISABLE_HMR !== "true",
    },
    build: {
      outDir: "dist",
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom"],
          },
        },
      },
    },
    // FIX: Removed process.env.GEMINI_API_KEY define — project uses Groq, not Gemini.
    // Keeping define block only if needed downstream.
    define: {
      ...(env.GEMINI_API_KEY ? { "process.env.GEMINI_API_KEY": JSON.stringify(env.GEMINI_API_KEY) } : {}),
    },
  };
});
