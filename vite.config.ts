import { defineConfig, loadEnv, type Plugin } from "vite";
import { readFile } from "fs/promises";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Só no servidor de desenvolvimento: mostra o template do e-mail com dados de exemplo.
const previewEmail = (): Plugin => ({
  name: "preview-email",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__email/codigo", async (_req, res) => {
      const modelo = await readFile(path.resolve(__dirname, "emails/codigo-roleta.html"), "utf8");
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(modelo.replaceAll("{{nome}}", "cliente").replaceAll("{{codigo}}", "482915").replaceAll("{{logo}}", "/ticos/assets/logo-tico-completa.png").replaceAll("{{link}}", "/roleta"));
    });
  },
});

// Dev: ROLETA_API_PROXY (no .env.local) aponta a API da roleta para outro backend (ex.: o de dev via túnel).
const envDev = loadEnv("development", process.cwd(), "");

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    // Dev: /api/roleta vai para o backend da roleta no thanos (o backend não tem CORS).
    proxy: {
      "/api/roleta": { target: envDev.ROLETA_API_PROXY || "http://100.97.123.78:8200", changeOrigin: true },
    },
  },
  plugins: [react(), mode === "development" && componentTagger(), previewEmail()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
