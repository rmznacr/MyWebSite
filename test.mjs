import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";

import data from "./content/portfolio.json" with { type: "json" };

const server = await preview({
  preview: { host: "127.0.0.1", port: 4181 },
  publicDir: false,
});
const origin = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  for (const width of [360, 768, 1440])
    for (const lang of ["tr", "en"])
      for (const theme of ["dark", "light"]) {
        const t = data.locales[lang];
        const page = await browser.newPage({
          viewport: { width, height: 900 },
          colorScheme: theme,
          reducedMotion: "no-preference",
        });
        page.setDefaultTimeout(4000);
        const find = (s) => page.locator(s);
        const click = (s) => find(s).click();
        const url = origin + (lang === "tr" ? "" : "en/");
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => {
          if (m.type() === "error") errors.push(m.text());
        });
        page.on("response", (r) => {
          if (r.status() >= 400 || !r.url().startsWith(origin))
            errors.push(r.url());
        });
        await page.addInitScript(() => localStorage.setItem("motion", "off"));
        await page.goto(url);
        assert.equal(await find("footer button").count(), 0);
        assert.equal(await find(".bottom").count(), 0);
        assert.equal(
          await find(".intro").evaluate(
            (el) => getComputedStyle(el).animationName,
          ),
          "enter",
        );
        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.equal(
          await find(".intro").evaluate(
            (el) => getComputedStyle(el).animationName,
          ),
          "none",
        );
        await page.evaluate(() => document.fonts.ready);
        async function layout() {
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            "overflow " + width + lang,
          );
        }
        await layout();
        assert.equal(await find("html").getAttribute("lang"), lang);
        assert.equal(await find("html").getAttribute("data-theme"), theme);
        const title =
          lang === "tr" ? "Yazılım Geliştirici" : "Software Developer";
        assert.equal(await find("h1").innerText(), title);
        assert.equal(await find("footer small").first().innerText(), title);
        assert.equal(await page.title(), t.metaTitle);
        assert.ok(
          await find("#projects h2").evaluate(
            (el) => el.getBoundingClientRect().top < innerHeight,
          ),
        );
        assert.ok(
          await page.evaluate(() =>
            [...document.images].every((i) => i.naturalWidth > 0),
          ),
        );
        assert.ok(
          await page.evaluate(() =>
            [...document.querySelectorAll('a[href^="#"]')].every((a) =>
              document.querySelector(a.hash),
            ),
          ),
        );
        if (theme === "light" && lang === "tr")
          await page.screenshot({ path: ".ssr/view" + width + ".png" });
        assert.deepEqual(
          await find("#projects a").evaluateAll((links) =>
            links.map((a) => a.href),
          ),
          data.projects.map((p) => p.href),
        );
        const mobile = width < 1101;
        if (mobile) {
          await click(".hamburger");
          assert.ok(await find("header nav").isVisible());
          await page.keyboard.press("Escape");
          await find("header nav").waitFor({ state: "hidden" });
          await click(".hamburger");
        }
        await click('header [href="#stack"]');
        await page.waitForFunction(
          () => location.hash === "#stack" && scrollY > 0,
        );
        assert.ok(
          await find("#stack h2").evaluate(
            (el) =>
              el.getBoundingClientRect().top >=
              document.querySelector("header").getBoundingClientRect().bottom,
          ),
        );
        assert.equal(
          await find("#stack button,#stack h3,#stack [role=tablist]").count(),
          0,
        );
        assert.deepEqual(
          await find("#tools li").allTextContents(),
          data.technologies,
        );
        assert.equal(data.technologies.length, 16);
        assert.ok(data.technologies.includes("Claude"));
        assert.ok(
          await find("#tools li").evaluateAll((items) =>
            items.every(
              (el) =>
                el.offsetHeight > 0 &&
                el.scrollWidth <= el.clientWidth &&
                el.querySelector("img").naturalWidth > 0,
            ),
          ),
        );
        await layout();
        await click(".theme");
        const other = theme === "dark" ? "light" : "dark";
        await page.waitForFunction(
          () => document.querySelector(".languages a").hash === "#stack",
        );
        await click(".languages a:not([aria-current])");
        await page.waitForURL(
          lang === "tr" ? origin + "en/#stack" : origin + "#stack",
        );
        assert.equal(await find("html").getAttribute("data-theme"), other);
        assert.equal(await find("footer button").count(), 0);
        await click('footer .row:last-child a[href="#top"]');
        await page.waitForFunction(() => scrollY === 0);
        await page.goto(url + "#about");
        await layout();
        await page.close();
        assert.deepEqual(errors, []);
        console.log("OK", width, lang, theme);
      }
} finally {
  await browser.close();
  server.httpServer.close();
}
