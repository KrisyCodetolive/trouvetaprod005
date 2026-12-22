import { build } from "esbuild";
import { copyFileSync, cpSync } from "node:fs";
import { execFileSync } from "node:child_process";

await build({
  entryPoints: ["client.jsx"], bundle: true, minify: true, jsx: "automatic",
  outfile: "dist/public/app.js",
});
await build({
  entryPoints: ["server.mjs"], bundle: true, platform: "node", format: "esm",
  packages: "external", outfile: "dist/server.mjs",
});
cpSync("public", "dist/public", { recursive: true });
execFileSync("node_modules/.bin/tailwindcss", ["-i", "src/app/globals.css", "-o", "dist/public/app.css", "--minify"]);
copyFileSync("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "dist/public/inter.woff2");
copyFileSync("index.html", "dist/public/index.html");
