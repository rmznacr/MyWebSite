import { readdir, readFile, writeFile } from "node:fs/promises";
import { zipSync, unzipSync } from "fflate";
import assert from "node:assert/strict";
import data from "./content/portfolio.json" with { type: "json" };
const entries = {};

for (const file of await readdir("dist", {
  recursive: true,
  withFileTypes: true,
})) {
  if (!file.isFile()) continue;
  const { relative, join } = await import("node:path");
  const path = join(file.parentPath, file.name);
  const key = relative("dist", path).replaceAll("\\", "/");
  assert.ok(
    /^(?:index\.html|en\/index\.html|robots\.txt|sitemap\.xml|logo\.svg|assets\/[\w.-]+\.(js|css|woff2)|icons\/[\w-]+\.(svg|png)|licenses\/[\w-]+\.txt)$/.test(
      key,
    ),
    key,
  );
  entries[key] = await readFile(path);
}
for (const [path, locale] of [
  ["index.html", data.locales.tr],
  ["en/index.html", data.locales.en],
])
  assert.ok(entries[path].toString().includes("<h1>" + locale.title + "</h1>"));

const name = "site.zip";
await writeFile(name, zipSync(entries, { level: 9 }));
const result = unzipSync(await readFile(name));
assert.deepEqual(Object.keys(result), Object.keys(entries));
for (const key of Object.keys(entries))
  assert.ok(entries[key].equals(result[key]));
console.log(name, Object.keys(result).length, "dosya doğrulandı");
