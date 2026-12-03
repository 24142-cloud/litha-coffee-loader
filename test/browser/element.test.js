import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { launch, openPage, fixture, sleep } from "./_browser.js";

let browser;
before(async () => (browser = await launch()));
after(async () => browser?.close());

test("<litha-coffee-loader>: attributes, properties, events", async () => {
  const { page: p, errors } = await openPage(browser, fixture("element.html"));
  assert.equal(await p.locator(".lcl-overlay").count(), 0, "closed until `open`");

  await p.evaluate(() => {
    window.events = [];
    for (const e of ["litha-open", "litha-ready", "litha-close"]) document.addEventListener(e, () => events.push(e));
    document.getElementById("el").open = true;
  });
  let st = await p.evaluate(() => document.getElementById("el").loader.state);
  assert.equal(st.open, true);
  assert.equal(st.mode, "progress");
  assert.equal(st.progress, 40);
  assert.equal(st.drink, "lungo");

  await p.evaluate(() => (document.getElementById("el").progress = 100));
  assert.ok(await p.evaluate(() => document.querySelector(".lcl-overlay").classList.contains("is-ready")));
  await p.click(".lcl-btn");
  await sleep(350);
  const after1 = await p.evaluate(() => ({ events, open: document.getElementById("el").hasAttribute("open") }));
  assert.deepEqual(after1.events, ["litha-open", "litha-ready", "litha-close"]);
  assert.equal(after1.open, false, "open attribute removed on dismiss");

  // reopen as indeterminate: a fresh brew, not the old ready state
  await p.evaluate(() => {
    const el = document.getElementById("el");
    el.progress = null;
    el.setAttribute("tone", "fun");
    el.open = true;
  });
  st = await p.evaluate(() => document.getElementById("el").loader.state);
  assert.equal(st.mode, "indeterminate");
  assert.equal(st.ready, false);
  assert.equal(await p.evaluate(() => document.getElementById("el").loader.o.tone), "fun");

  // property-only option + imperative method
  await p.evaluate(() => {
    const el = document.getElementById("el");
    el.messages = { ready: "Servi !" };
    el.complete();
  });
  assert.equal(await p.textContent(".lcl-title"), "Servi !");

  await p.evaluate(() => document.getElementById("el").remove());
  await sleep(50);
  assert.equal(await p.locator(".lcl-overlay").count(), 0, "removed element cleans up");
  assert.deepEqual(errors, []);
});

test("properties set before registration are upgraded (Vue/Angular timing)", async () => {
  const { page: p, errors } = await openPage(browser, fixture("element.html"));
  const st = await p.evaluate(() => {
    const x = document.createElement("x-coffee");
    x.drink = "cappuccino";
    x.progress = 70;
    document.body.append(x);
    window.LithaCoffeeLoader.defineCoffeeLoaderElement("x-coffee");
    x.open = true;
    return x.loader.state;
  });
  assert.equal(st.drink, "cappuccino");
  assert.equal(st.progress, 70);
  assert.equal(st.open, true);
  assert.deepEqual(errors, []);
});
