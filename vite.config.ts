/**
 * Configuração do Vite para a versão standalone do Cofre.
 *
 * Diferenças em relação à versão usada no monorepo Replit:
 *  - Não depende dos plugins do Replit (cartographer, dev-banner,
 *    runtime-error-overlay).
 *  - Não exige variáveis de ambiente PORT/BASE_PATH — funciona com os
 *    padrões do Vite (porta 5173, base "/"). Você pode sobrescrever via
 *    `VITE_PORT` ou `VITE_BASE` se quiser.
 *  - Build estático para `dist/` — pronto para hospedar em qualquer
 *    serviço de arquivos estáticos (Vercel, Netlify, GitHub Pages,
 *    Cloudflare Pages, S3, Apache, Nginx, etc.).
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const port = process.env.VITE_PORT ? Number(process.env.VITE_PORT) : 5173;
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
    dedupe: ["react", "react-dom"],
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    port,
    host: "0.0.0.0",
    strictPort: false,
  },
  preview: {
    port,
    host: "0.0.0.0",
  },
});
