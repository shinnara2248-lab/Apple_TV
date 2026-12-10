import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    server: {
      open: true,
      proxy: {
        "/api/football": {
          target: "https://api.football-data.org",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/football/, ""),
          headers: {
            "X-Auth-Token": env.FOOTBALL_API_KEY || "",
          },
        },
      },
    },
  };
});
