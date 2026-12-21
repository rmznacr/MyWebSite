import { build } from "vite";
import { mkdir, writeFile, copyFile } from "node:fs/promises";

import data from "./content/portfolio.json" with { type: "json" };
import dev from "@iconify-json/devicon/icons.json" with { type: "json" };
import logos from "@iconify-json/logos/icons.json" with { type: "json" };

const base = { publicDir: false, logLevel: "error" };
await build({ ...base, build: { ssr: "src/server.tsx", outDir: ".ssr" } });
const { render } = await import("./.ssr/server.js");
const { output } = await build({
  ...base,
  base: "/assets/",
  build: {
    outDir: "dist/assets",
    assetsDir: "",
    rollupOptions: { input: "src/main.tsx" },
  },
});
const js = output.find((x) => x.isEntry).fileName;
const css = output.find((x) => x.fileName.endsWith(".css")).fileName;
for (const folder of ["en", "icons", "licenses"])
  await mkdir("dist/" + folder, { recursive: true });
for (const font of ["manrope", "cormorant-garamond"])
  await copyFile(
    "node_modules/@fontsource-variable/" + font + "/LICENSE",
    "dist/licenses/" + font + ".txt",
  );
for (const file of ["openrpa.png", "excel.svg"])
  await copyFile(file, "dist/icons/" + file);
for (const name of [
  "csharp",
  "typescript",
  "python",
  "solidity",
  "dotnetcore",
  "rest",
  "entityframeworkcore",
  "react",
  "vitejs",
  "web3js",
  "postgresql",
  "git",
  "github",
  "docker",
  "codex",
  "opencode-icon",
]) {
  const set = dev.icons[name] ? dev : logos;
  const {
    body,
    width = set.width ?? 16,
    height = set.height ?? 16,
  } = set.icons[name];
  await writeFile(
    "dist/icons/" + name + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      width +
      " " +
      height +
      '">' +
      body +
      "</svg>",
  );
}
await copyFile("logo.svg", "dist/logo.svg");
const url = (l) => data.origin + (l === "tr" ? "/" : "/en/");
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
for (const lang of ["tr", "en"]) {
  const t = data.locales[lang];

  await writeFile(
    lang === "tr" ? "dist/index.html" : "dist/en/index.html",
    `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(t.metaTitle)}</title><meta name="description" content="${escape(t.description)}">
<link rel="canonical" href="${url(lang)}">
<link rel="alternate" hreflang="tr" href="${url("tr")}"><link rel="alternate" hreflang="en" href="${url("en")}"><link rel="alternate" hreflang="x-default" href="${url("tr")}">
<meta property="og:type" content="website"><meta property="og:url" content="${url(lang)}"><meta property="og:title" content="${escape(t.metaTitle)}"><meta property="og:description" content="${escape(t.description)}"><meta property="og:locale" content="${lang === "tr" ? "tr_TR" : "en_US"}"><meta name="twitter:card" content="summary">
<link rel="icon" href="/logo.svg">
<script>
const prefs=document.documentElement.dataset
prefs.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
try{prefs.theme=localStorage.getItem('theme')||prefs.theme}catch{}
</script>
<link rel="stylesheet" href="/assets/${css}"><script type="module" src="/assets/${js}"></script>
</head><body><div id="root">${render(lang)}</div></body></html>`,
  );
}
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + data.origin + "/sitemap.xml\n",
);
await writeFile(
  "dist/sitemap.xml",
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url("tr")}</loc></url><url><loc>${url("en")}</loc></url></urlset>`,
);
