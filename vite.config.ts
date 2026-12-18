import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { summarizeDevPlugin } from "./config/summarizeDevPlugin.ts";

const publicSettings = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_APP_ID",
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), [...publicSettings, "HUGGING_FACE_API_TOKEN"]);

  return {
    // Disable automatic prefix matching even in development. Only publish these exact names.
    envPrefix: [],
    define: Object.fromEntries(publicSettings.map((name) => [
      `import.meta.env.${name}`,
      JSON.stringify(env[name] ?? ""),
    ])),
    plugins: [
      react(),
      tailwindcss(),
      summarizeDevPlugin(env.HUGGING_FACE_API_TOKEN),
    ],
  };
});
