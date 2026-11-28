/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages는 https://<아이디>.github.io/<저장소명>/ 아래에서 열리므로 base 경로를 맞춰 줍니다.
const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
const base =
  process.env.GITHUB_ACTIONS === "true" && repository
    ? repository.endsWith(".github.io") ? "/" : `/${repository}/`
    : "./";

export default defineConfig({
  base,
  plugins: [react()],
  test: { environment: "node" }
});
