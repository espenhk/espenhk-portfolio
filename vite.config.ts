import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { fillCurrentRole } from "./src/data/currentRoleHtml";
import { currentJob } from "./src/data/currentRole";

// Static metadata in index.html is read by crawlers that never run the app, so fill the
// current role in at build time from the same source the app uses.
const currentRoleHtml = (): Plugin => ({
  name: "current-role-html",
  transformIndexHtml: (html) => fillCurrentRole(html, currentJob),
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), currentRoleHtml(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
