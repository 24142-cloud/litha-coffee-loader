import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { launch, openPage, sleep } from "./_browser.js";

const tmp = fileURLToPath(new URL("../.tmp/", import.meta.url));
let browser;

before(async () => {
  mkdirSync(tmp, { recursive: true });
  await build({
    entryPoints: [fileURLToPath(new URL("../fixtures/react-app.jsx", import.meta.url))],
    outfile: `${tmp}react-app.js`,
    bundle: true,
    format: "iife",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"development"' },
    logLevel: "warning",
  });
  writeFileSync(`${tmp}react.html`, '<!DOCTYPE html><html><body><div id="root"></div><script src="react-app.js"></script></body></html>');
  browser = await launch();
});
after(async () => browser?.close());

test("React wrapper under StrictMode: props → core, onClose, cleanup", async () => {
  const { page: p, errors } = await openPage(browser, new URL("../.tmp/react.html", import.meta.url).href);
  await sleep(300);
  const q = () =>
    p.evaluate(() => ({
      n: document.querySelectorAll(".lcl-overlay").length,
      cls: document.querySelector(".lcl-overlay")?.className || "",
      title: document.querySelector(".lcl-title")?.textContent || "",
    }));

  let s = await q();
  assert.equal(s.n, 1, "exactly one overlay despite StrictMode double-mount");
  assert.match(s.cls, /is-brewing/);
  assert.match(s.title, /Pouring your cappuccino/);

  await p.evaluate(() => __set.setProgress(100));
  await sleep(200);
  assert.match((await q()).cls, /is-ready/);

  await p.click(".lcl-btn");
  await sleep(400);
  assert.equal((await q()).n, 0);
  assert.deepEqual(await p.evaluate(() => __log), ["ready", "close"]);

  await p.evaluate(() => {
    __set.setProgress(undefined);
    __set.setOpen(true);
  });
  await sleep(300);
  s = await q();
  assert.match(s.cls, /is-indet-mode/, "no progress prop → indeterminate");

  await p.evaluate(() => __set.setShow(false));
  await sleep(400);
  assert.equal((await q()).n, 0, "unmount destroys the loader");
  assert.equal(await p.evaluate(() => document.body.style.overflow), "");
  assert.deepEqual(errors, []);
});
