import { build } from "esbuild";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

await build({
  entryPoints: ["client.jsx"], bundle: true, minify: true, jsx: "automatic",
  alias: { "@/components/ui/button": "./button.jsx", "@/components": "./src/components" },
  outfile: "dist/public/app.js",
});
await build({
  entryPoints: ["server.mjs"], bundle: true, platform: "node", format: "esm",
  packages: "external", outfile: "dist/server.mjs",
});
const css = readFileSync("src/app/globals.css", "utf8")
  .replace('@import "tw-animate-css";', '')
  .replace('@import "shadcn/tailwind.css";', '');
writeFileSync("site.css", css);
execFileSync("node_modules/.bin/tailwindcss", ["-i", "site.css", "-o", "dist/public/app.css", "--minify"]);
copyFileSync("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "dist/public/inter.woff2");
copyFileSync("index.html", "dist/public/index.html");
