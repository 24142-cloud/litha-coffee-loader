import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { launch, openPage, fixture, sleep } from "./_browser.js";

let browser;
before(async () => (browser = await launch()));
after(async () => browser?.close());

const page = async (opts) => openPage(browser, fixture("core.html"), opts);
const make = (p, opts = {}) =>
  p.evaluate((o) => {
    window.l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0, ...o });
  }, opts);

test("lifecycle, dialog semantics, focus and Escape", async () => {
  const { page: p, errors } = await page();
  await p.focus("#trigger");
  await make(p);
  await p.evaluate(() => l.start());
  const info = await p.evaluate(() => {
    const card = document.querySelector(".lcl-card");
    const meter = document.querySelector(".lcl-meter");
    return {
      role: card.getAttribute("role"),
      modal: card.getAttribute("aria-modal"),
      heading: document.getElementById(card.getAttribute("aria-labelledby")).textContent,
      focusInCard: document.activeElement === card,
      indet: document.querySelector(".lcl-overlay").classList.contains("is-indet"),
      valuenow: meter.hasAttribute("aria-valuenow"),
      overflow: document.body.style.overflow,
    };
  });
  assert.equal(info.role, "dialog");
  assert.equal(info.modal, "true");
  assert.ok(info.heading.length > 0);
  assert.ok(info.focusInCard, "focus moves into the dialog");
  assert.ok(info.indet, "indeterminate loop running");
  assert.equal(info.valuenow, false, "no aria-valuenow in indeterminate mode");
  assert.equal(info.overflow, "hidden", "page scroll locked");

  await p.keyboard.press("Escape");
  assert.equal(await p.locator(".lcl-overlay").count(), 1, "Escape ignored while brewing");

  await p.evaluate(() => l.complete());
  await sleep(150);
  const ready = await p.evaluate(() => ({
    btnVisible: !document.querySelector(".lcl-btn").hidden,
    btnFocused: document.activeElement.classList.contains("lcl-btn"),
    live: document.querySelector(".lcl-sr").textContent,
    busy: document.querySelector(".lcl-card").getAttribute("aria-busy"),
  }));
  assert.ok(ready.btnVisible && ready.btnFocused);
  assert.match(ready.live, /prêt/);
  assert.equal(ready.busy, "false");

  await p.keyboard.press("Escape");
  await sleep(400);
  assert.equal(await p.locator(".lcl-overlay").count(), 0, "Escape closes once ready");
  assert.equal(await p.evaluate(() => document.body.style.overflow), "");
  assert.equal(await p.evaluate(() => document.activeElement.id), "trigger", "focus restored");
  assert.deepEqual(errors, []);
});

test("progress mode: aria-valuenow, liquid level, single ready event", async () => {
  const { page: p, errors } = await page();
  await make(p);
  const r = await p.evaluate(async () => {
    let readyCount = 0;
    l.on("ready", () => readyCount++);
    l.start({ progress: 0 });
    l.setProgress(50);
    await new Promise((res) => setTimeout(res, 700));
    const valuenow = document.querySelector(".lcl-meter").getAttribute("aria-valuenow");
    const ty = new DOMMatrix(getComputedStyle(document.querySelector(".lcl-liquid")).transform).f;
    l.setProgress(100);
    l.setProgress(100);
    return { valuenow, ty, readyCount, phase: l.state.phase };
  });
  assert.equal(r.valuenow, "50");
  assert.ok(r.ty < -10, `coffee level rises (translateY ${r.ty})`);
  assert.equal(r.readyCount, 1);
  assert.equal(r.phase, "ready");
  assert.deepEqual(errors, []);
});

test("Tab stays inside the dialog; backdrop closes only once ready", async () => {
  const { page: p } = await page();
  await make(p);
  await p.evaluate(() => l.start());
  await p.mouse.click(4, 4);
  assert.equal(await p.locator(".lcl-overlay").count(), 1, "backdrop ignored while brewing");
  await p.evaluate(() => l.complete());
  await p.keyboard.press("Tab");
  await p.keyboard.press("Tab");
  assert.ok(await p.evaluate(() => document.activeElement.classList.contains("lcl-btn")));
  await p.mouse.click(4, 4);
  await sleep(400);
  assert.equal(await p.locator(".lcl-overlay").count(), 0);
});

test("autoCloseDelay closes after the ready state", async () => {
  const { page: p } = await page();
  await make(p, { autoCloseDelay: 300 });
  await p.evaluate(() => l.start({ progress: 100 }));
  assert.ok(await p.evaluate(() => document.querySelector(".lcl-timer").classList.contains("is-on")));
  await sleep(750);
  assert.equal(await p.locator(".lcl-overlay").count(), 0);
});

test("drinks and visual extras", async () => {
  const { page: p } = await page();
  await make(p, { drink: "cappuccino", beans: true, steam: false });
  await p.evaluate(() => l.start({ progress: 60 }));
  assert.equal(await p.locator(".lcl-bean").count(), 3);
  assert.equal(await p.locator(".lcl-steam").count(), 0);
  const capp = await p.locator(".lcl-glass").getAttribute("d");
  await p.evaluate(() => l.update({ drink: "lungo", steam: true }));
  const lungo = await p.locator(".lcl-glass").getAttribute("d");
  assert.notEqual(capp, lungo, "glass changes with the drink");
  assert.equal(await p.locator(".lcl-steam").count(), 1);
  assert.match(await p.textContent(".lcl-title"), /café long/);
});

test('tone "fun" rotates developer jokes', async () => {
  const { page: p } = await page();
  await make(p, { tone: "fun", tipInterval: 1500 });
  await p.evaluate(() => l.start());
  await sleep(1700);
  const sub = await p.textContent(".lcl-sub");
  const tips = await p.evaluate(() => window.LithaCoffeeLoader.FUN_MESSAGES.fr.tips);
  assert.ok(tips.includes(sub), `"${sub}" is a fun tip`);
  assert.match(await p.textContent(".lcl-title"), /déploiement/i);
});

test("prefers-reduced-motion stops the loops", async () => {
  const { page: p } = await page({ reducedMotion: "reduce" });
  await make(p);
  await p.evaluate(() => l.start());
  const anim = await p.evaluate(() => ({
    liquid: getComputedStyle(document.querySelector(".lcl-liquid")).animationName,
    cup: getComputedStyle(document.querySelector(".lcl-cup")).animationName,
    flow: getComputedStyle(document.querySelector(".lcl-flow")).animationName,
  }));
  assert.deepEqual(anim, { liquid: "none", cup: "none", flow: "none" });
});

test("a pale custom accent still gives a readable button", async () => {
  const { page: p } = await page();
  await make(p, { accentColor: "#f3d98b" });
  await p.evaluate(() => l.start({ progress: 100 }));
  const ratio = await p.evaluate(() => {
    const cs = getComputedStyle(document.querySelector(".lcl-btn"));
    const rgb = (s) => s.match(/\d+/g).slice(0, 3).map(Number);
    const lum = ([r, g, b]) =>
      [r, g, b].map((c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
    const [a, b] = [lum(rgb(cs.color)), lum(rgb(cs.backgroundColor))].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  });
  assert.ok(ratio >= 4.5, `contrast ${ratio.toFixed(2)}`);
});

test("sound: silent by default, brewing sound + chime only when enabled", async () => {
  const { page: p } = await page();
  await p.evaluate(() => {
    window.__ctx = 0;
    const AC = window.AudioContext;
    window.AudioContext = class extends AC {
      constructor(...a) {
        super(...a);
        window.__ctx++;
      }
    };
  });
  await make(p);
  await p.evaluate(() => l.start({ progress: 50 }).setProgress(100));
  assert.equal(await p.evaluate(() => window.__ctx), 0, "no AudioContext when sound is off");
  const r = await p.evaluate(() => {
    const s = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0, sound: true });
    s.start({ progress: 40 });
    const pouring = s.state.soundPlaying;
    s.setProgress(100);
    const afterReady = s.state.soundPlaying;
    s.destroy();
    return { pouring, afterReady, ctx: window.__ctx };
  });
  assert.equal(r.pouring, true, "brewing sound while pouring");
  assert.equal(r.afterReady, false, "brewing sound stops when ready");
  assert.ok(r.ctx >= 1);
});

test("stage-aware progress: pre-infusion, extraction, last drops", async () => {
  const { page: p, errors } = await page();
  await make(p);
  const at = (v) =>
    p.evaluate(async (v) => {
      l.isOpen ? l.setProgress(v) : l.start({ progress: v });
      await new Promise((r) => setTimeout(r, 120));
      const o = document.querySelector(".lcl-overlay");
      return {
        pre: o.classList.contains("is-pre"),
        title: document.querySelector(".lcl-title").textContent,
        line2: document.querySelector(".lcl-display2").textContent,
        sw: o.style.getPropertyValue("--lcl-sw"),
        sc: o.style.getPropertyValue("--lcl-sc"),
        f: +o.style.getPropertyValue("--lcl-f"),
      };
    }, v);
  const pre = await at(15);
  assert.equal(pre.pre, true);
  assert.match(pre.title, /Pré-infusion/);
  assert.equal(pre.line2, "2.0 BAR");
  const mid = await at(50);
  assert.equal(mid.pre, false);
  assert.equal(mid.line2, "9.0 BAR");
  assert.ok(+mid.sw > +pre.sw, "stream widens");
  const late = await at(92);
  assert.match(late.title, /dernières gouttes/i);
  assert.notEqual(late.sc, mid.sc, "stream colour shifts (blonding)");
  assert.ok(late.f > mid.f, "ambient glow follows the fill");
  assert.deepEqual(errors, []);
});

test("lighting can be switched off; motion can be forced to reduce", async () => {
  const { page: p } = await page();
  await make(p, { lighting: false, motion: "reduce" });
  await p.evaluate(() => l.start());
  const r = await p.evaluate(() => ({
    cls: document.querySelector(".lcl-overlay").className,
    beam: getComputedStyle(document.querySelector(".lcl-beam")).display,
    liquid: getComputedStyle(document.querySelector(".lcl-liquid")).animationName,
  }));
  assert.match(r.cls, /lcl-dim/);
  assert.match(r.cls, /lcl-rm/);
  assert.equal(r.beam, "none");
  assert.equal(r.liquid, "none");
  await p.evaluate(() => l.update({ lighting: true, motion: "auto" }));
  assert.doesNotMatch(await p.evaluate(() => document.querySelector(".lcl-overlay").className), /lcl-dim|lcl-rm/);
});

test("auto theme follows prefers-color-scheme", async () => {
  const { page: p } = await page({ colorScheme: "dark" });
  await make(p);
  await p.evaluate(() => l.start());
  const r = await p.evaluate(() => ({
    cls: document.querySelector(".lcl-overlay").className,
    bg: getComputedStyle(document.querySelector(".lcl-overlay")).getPropertyValue("--lcl-bg").trim(),
  }));
  assert.match(r.cls, /lcl-dark/);
  assert.equal(r.bg, "#1d1814");
});

test("mute stops the brewing sound; unmute brings it back", async () => {
  const { page: p } = await page();
  await make(p, { sound: { volume: 0.2 } });
  const r = await p.evaluate(() => {
    l.start({ progress: 40 });
    const on = l.state.soundPlaying;
    l.setMuted(true);
    const muted = l.state.soundPlaying;
    l.setMuted(false);
    const back = l.state.soundPlaying;
    l.destroy();
    return { on, muted, back };
  });
  assert.deepEqual(r, { on: true, muted: false, back: true });
});

test("ready moment: burst and lamp react", async () => {
  const { page: p } = await page();
  await make(p);
  await p.evaluate(() => l.start({ progress: 100 }));
  const r = await p.evaluate(() => ({
    burst: getComputedStyle(document.querySelector(".lcl-burst")).animationName,
    lamp: getComputedStyle(document.querySelector(".lcl-l3")).opacity,
    line2: document.querySelector(".lcl-display2").textContent,
  }));
  assert.equal(r.burst, "lcl-burst");
  assert.equal(r.lamp, "1");
  assert.equal(r.line2, "ESPRESSO");
});

test("portafilter locks in, trembles while pouring, settles when ready", async () => {
  const { page: p } = await page();
  await make(p);
  const anim = () => p.evaluate(() => getComputedStyle(document.querySelector(".lcl-pf")).animationName);
  await p.evaluate(() => l.start({ progress: 5 }));
  assert.equal(await anim(), "lcl-lock");
  await p.evaluate(() => l.setProgress(50));
  assert.equal(await anim(), "lcl-press");
  await p.evaluate(() => l.setProgress(100));
  assert.equal(await anim(), "lcl-settle");
});

test("portafilter has no motion under reduced motion", async () => {
  const { page: p } = await page({ reducedMotion: "reduce" });
  await make(p);
  await p.evaluate(() => l.start({ progress: 50 }));
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector(".lcl-pf")).animationName), "none");
});

test("drinks differ in glass, pour, finish and copy", async () => {
  const { page: p } = await page();
  await make(p);
  const look = (drink) =>
    p.evaluate(async (drink) => {
      l.update({ drink });
      l.isOpen ? l.setProgress(100) : l.start({ progress: 100 });
      await new Promise((r) => setTimeout(r, 900));
      const o = document.querySelector(".lcl-overlay");
      return {
        glass: document.querySelector(".lcl-glass").getAttribute("d"),
        dome: document.querySelectorAll(".lcl-dome").length,
        domeOpacity: document.querySelector(".lcl-dome") ? getComputedStyle(document.querySelector(".lcl-dome")).opacity : null,
        cycle: o.style.getPropertyValue("--lcl-cycle"),
        title: document.querySelector(".lcl-title").textContent,
        line2: document.querySelector(".lcl-display2").textContent,
        coffee: document.querySelector("[id$='-coffee'] stop").getAttribute("stop-color"),
      };
    }, drink);
  const e = await look("espresso");
  const g = await look("lungo");
  const c = await look("cappuccino");
  assert.equal(new Set([e.glass, g.glass, c.glass]).size, 3, "three glasses");
  assert.equal(new Set([e.cycle, g.cycle, c.cycle]).size, 3, "three pour rhythms");
  assert.notEqual(e.coffee, g.coffee, "lungo body is lighter");
  assert.equal(e.dome, 0);
  assert.ok(c.dome > 0 && c.domeOpacity === "1", "cappuccino foam dome rises when ready");
  assert.deepEqual([e.line2, g.line2, c.line2], ["ESPRESSO", "CAFÉ LONG", "CAPPUCCINO"]);
  assert.match(g.title, /café long/);
});

test("grains: beans fly from launch and stop as soon as grinding starts (progress)", async () => {
  const { page: p, errors } = await page();
  await make(p);
  const look = () =>
    p.evaluate(() => {
      const o = document.querySelector(".lcl-overlay");
      const bean = document.querySelector(".lcl-fly g");
      return {
        flying: o.classList.contains("is-grains"),
        grind: o.classList.contains("is-grind"),
        play: getComputedStyle(bean).animationPlayState,
        stage: l.state.stage,
        api: l.state.grainsFlying,
        line2: document.querySelector(".lcl-display2").textContent,
      };
    });
  await p.evaluate(() => l.start({ progress: 0 }));
  let s = await look();
  assert.deepEqual([s.flying, s.play, s.stage, s.api], [true, "running", "warmup", true], "beans fly on launch");
  await p.evaluate(() => l.setProgress(5));
  assert.equal((await look()).flying, true, "still flying during warm-up");
  await p.evaluate(() => l.setProgress(8));
  s = await look();
  assert.deepEqual([s.flying, s.grind, s.play, s.stage, s.api], [false, true, "paused", "grinding", false], "stopped at grinding");
  assert.equal(s.line2, "MOUTURE");
  await sleep(700);
  const op = +(await p.evaluate(() => getComputedStyle(document.querySelector(".lcl-fly")).opacity));
  assert.ok(op < 0.01, `faded out, not left on screen (opacity ${op})`);
  await p.evaluate(() => l.setProgress(40));
  s = await look();
  assert.deepEqual([s.flying, s.grind, s.stage], [false, false, "brewing"], "nothing flies during extraction");
  await p.evaluate(() => l.setProgress(100));
  assert.equal((await look()).flying, false, "nothing flies when ready");
  assert.deepEqual(errors, []);
});

test("grains in indeterminate mode: fly during warm-up, stop at grinding", async () => {
  const { page: p } = await page();
  await p.evaluate(() => {
    window.l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 1000 });
    l.start();
  });
  await sleep(150);
  assert.equal(await p.evaluate(() => l.state.stage), "warmup");
  assert.ok(await p.evaluate(() => document.querySelector(".lcl-overlay").classList.contains("is-grains")));
  await sleep(800); // past 80 % of the warm-up
  const s = await p.evaluate(() => [l.state.stage, document.querySelector(".lcl-overlay").classList.contains("is-grains")]);
  assert.ok(["grinding", "brewing"].includes(s[0]), `stage ${s[0]}`);
  assert.equal(s[1], false);
});

test("grains: false renders no flying beans; turning it back on works", async () => {
  const { page: p } = await page();
  await make(p, { grains: false });
  await p.evaluate(() => l.start({ progress: 0 }));
  assert.equal(await p.locator(".lcl-fly").count(), 0);
  assert.equal(await p.evaluate(() => l.state.grainsFlying), false);
  await p.evaluate(() => l.update({ grains: true }));
  assert.equal(await p.locator(".lcl-fly").count(), 1);
  assert.equal(await p.evaluate(() => l.state.grainsFlying), true);
});

test("grains under reduced motion: hidden, no motion", async () => {
  for (const opts of [{ reducedMotion: "reduce" }, {}]) {
    const { page: p } = await page(opts);
    await make(p, opts.reducedMotion ? {} : { motion: "reduce" });
    await p.evaluate(() => l.start({ progress: 0 }));
    const r = await p.evaluate(() => ({
      display: getComputedStyle(document.querySelector(".lcl-fly")).display,
      pf: getComputedStyle(document.querySelector(".lcl-pf")).animationName,
    }));
    assert.equal(r.display, "none", "flying beans hidden");
    assert.equal(r.pf, "none");
  }
});

test("no timers or nodes left after stop() and destroy()", async () => {
  const { page: p } = await page();
  await p.evaluate(() => {
    const live = (window.__timers = new Set());
    const si = setInterval, ci = clearInterval, st = setTimeout, ct = clearTimeout;
    window.setInterval = (f, ms, ...a) => { const id = si(f, ms, ...a); live.add(id); return id; };
    window.clearInterval = (id) => { live.delete(id); ci(id); };
    window.setTimeout = (f, ms, ...a) => { const id = st(() => { live.delete(id); f(...a); }, ms); live.add(id); return id; };
    window.clearTimeout = (id) => { live.delete(id); ct(id); };
  });
  for (const end of ["stop", "destroy"]) {
    await p.evaluate(() => {
      window.l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 1500, tipInterval: 1500, autoCloseDelay: 5000 });
      l.start(); // warm-up interval + grains running
    });
    await sleep(200);
    assert.ok(await p.evaluate(() => l.state.grainsFlying));
    await p.evaluate((end) => l[end](), end);
    await sleep(450);
    const r = await p.evaluate(() => ({ timers: window.__timers.size, nodes: document.querySelectorAll(".lcl-overlay, .lcl-fly").length, flying: l.state.grainsFlying }));
    assert.deepEqual(r, { timers: 0, nodes: 0, flying: false }, `after ${end}()`);
  }
});

test("empty cup leans in, sways once and settles upright (0deg), inside the machine", async () => {
  const { page: p, errors } = await page();
  await make(p);
  await p.evaluate(() => l.start({ progress: 5 }));
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector(".lcl-enter")).opacity), "0", "no cup during warm-up");
  const r = await p.evaluate(() => {
    l.setProgress(12); // brew starts: the empty cup arrives
    const el = document.querySelector(".lcl-enter");
    const a = el.getAnimations().find((x) => x.animationName === "lcl-arrive");
    a.pause();
    const m = () => new DOMMatrix(getComputedStyle(el).transform);
    const samples = [];
    for (let t = 0; t <= 800; t += 40) {
      a.currentTime = t;
      samples.push({ t, deg: (Math.atan2(m().b, m().a) * 180) / Math.PI, x: m().e, o: +getComputedStyle(el).opacity });
    }
    a.finish();
    return {
      samples,
      end: getComputedStyle(el).transform,
      endOpacity: getComputedStyle(el).opacity,
      clip: el.parentNode.getAttribute("clip-path"),
      cupInside: el.contains(document.querySelector(".lcl-cup")),
    };
  });
  const degs = r.samples.map((x) => x.deg);
  assert.ok(degs[0] > 5, `starts leaning (${degs[0].toFixed(1)}deg)`);
  assert.ok(Math.max(...degs.map(Math.abs)) <= 8.01, "the tilt stays subtle (≤ 8deg)");
  assert.ok(degs.some((d) => d < -0.5), "sways once past upright");
  assert.ok(Math.abs(degs.at(-1)) < 0.01 && Math.abs(r.samples.at(-1).x) < 0.01, "lands upright at 0deg, in place");
  assert.ok(r.samples[0].x > 30, "glides in from the side");
  assert.equal(r.end, "none", "rests with no transform at all");
  assert.equal(r.endOpacity, "1");
  assert.match(r.clip, /-cav\)$/, "clipped to the brewing area, so it never draws outside the machine");
  assert.ok(r.cupInside);
  assert.deepEqual(errors, []);
});

test("cup entrance under reduced motion: upright and in place immediately", async () => {
  for (const opts of [{ reducedMotion: "reduce" }, {}]) {
    const { page: p } = await page(opts);
    await make(p, opts.reducedMotion ? {} : { motion: "reduce" });
    await p.evaluate(() => l.start({ progress: 5 }));
    const r = await p.evaluate(async () => {
      l.setProgress(12);
      const el = document.querySelector(".lcl-enter");
      const cs = getComputedStyle(el); // style is resolved right away: no entrance animation, no tilt
      const now = { anim: cs.animationName, transform: cs.transform };
      return { ...now, opacity: cs.opacity, running: el.getAnimations().length }; // no transition either: instant
    });
    assert.deepEqual(r, { anim: "none", transform: "none", opacity: "1", running: 0 });
  }
});

test("cup entrance restarts cleanly after stop(); destroy() mid-entrance leaves nothing", async () => {
  const { page: p, errors } = await page();
  await make(p);
  await p.evaluate(() => l.start({ progress: 12 })); // entrance running
  await p.evaluate(() => l.stop());
  await sleep(400);
  assert.equal(await p.locator(".lcl-enter").count(), 0, "removed with the overlay");
  await p.evaluate(() => l.start({ progress: 0 }));
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector(".lcl-enter")).opacity), "0", "back to no cup");
  const replay = await p.evaluate(() => {
    l.setProgress(12);
    return document.querySelector(".lcl-enter").getAnimations().some((a) => a.animationName === "lcl-arrive" && a.playState === "running");
  });
  assert.ok(replay, "a fresh entrance plays");
  await p.evaluate(() => l.destroy());
  assert.equal(await p.locator(".lcl-enter, .lcl-overlay").count(), 0);
  assert.equal(await p.evaluate(() => l.state.open), false);
  assert.deepEqual(errors, []);
});

test("ready state reads calmly by default: plain heading, 'Fermer', no tagline", async () => {
  const { page: p } = await page();
  await make(p, { tips: false });
  await p.evaluate(() => l.start({ progress: 100 }));
  const r = await p.evaluate(() => ({
    title: document.querySelector(".lcl-title").textContent,
    btn: document.querySelector(".lcl-btn").textContent.trim(),
    sub: document.querySelector(".lcl-sub").textContent,
  }));
  assert.deepEqual(r, { title: "Votre espresso est prêt.", btn: "Fermer", sub: "" });
  await p.evaluate(() => l.update({ locale: "en" }));
  assert.equal(await p.evaluate(() => document.querySelector(".lcl-btn").textContent.trim()), "Close");
});

test("destroy() removes everything", async () => {
  const { page: p, errors } = await page();
  await make(p);
  await p.evaluate(() => l.start());
  await p.evaluate(() => l.destroy());
  assert.equal(await p.locator(".lcl-overlay").count(), 0);
  assert.equal(await p.evaluate(() => document.body.style.overflow), "");
  assert.deepEqual(errors, []);
});

test("short landscape: machine in its own column, text never overlaps it; ready is green", async () => {
  const { page, errors } = await openPage(browser, fixture("core.html"), { viewport: { width: 820, height: 420 } });
  await page.evaluate(() => {
    const l = LithaCoffeeLoader.createCoffeeLoader({ drink: "cappuccino" });
    l.start({ progress: 0 });
    l.setProgress(100);
  });
  await sleep(700);
  const r = await page.evaluate(() => {
    const box = (s) => document.querySelector(s).getBoundingClientRect();
    const art = box(".lcl-artwrap");
    const others = [".lcl-brandline", ".lcl-steps", ".lcl-title", ".lcl-sub", ".lcl-foot"].map(box);
    const dot = getComputedStyle(document.querySelector(".lcl-steps li:last-child .lcl-dot")).backgroundColor;
    return { overlap: others.some((b) => b.left < art.right - 1), artLeft: art.left, minLeft: Math.min(...others.map((b) => b.left)), dot };
  });
  assert.equal(r.overlap, false, "text column must sit right of the machine");
  assert.ok(r.artLeft < r.minLeft);
  assert.equal(r.dot, "rgb(63, 163, 79)");
  assert.deepEqual(errors, []);
  await page.close();
});

test("custom colours and messages: applied as CSS vars and plain text (no HTML injection)", async () => {
  const { page: p, errors } = await page();
  const r = await p.evaluate(() => {
    const l = window.LithaCoffeeLoader.createCoffeeLoader({
      warmup: 0,
      tips: false,
      colors: { machine: "#3f5a46", trim: "#c9a46a" },
      messages: { indeterminate: "<img src=x onerror=window.__x=1>Ristretto…" },
    });
    l.start();
    const ov = document.querySelector(".lcl-overlay");
    const out = {
      machine: ov.style.getPropertyValue("--lcl-machine"),
      trim: ov.style.getPropertyValue("--lcl-trim"),
      title: document.querySelector(".lcl-title").textContent,
      imgs: document.querySelectorAll(".lcl-card img").length,
    };
    l.update({ colors: null });
    out.reset = ov.style.getPropertyValue("--lcl-machine");
    l.destroy();
    return out;
  });
  assert.equal(r.machine, "#3f5a46");
  assert.equal(r.trim, "#c9a46a");
  assert.match(r.title, /^<img/);
  assert.equal(r.imgs, 0);
  assert.equal(r.reset, "");
  assert.equal(await p.evaluate(() => window.__x), undefined);
  assert.deepEqual(errors, []);
  await p.close();
});

test("destroy() while open also drops its matchMedia listeners and restores the page", async () => {
  const { page: p } = await page();
  const r = await p.evaluate(() => {
    let live = 0;
    const MQ = MediaQueryList.prototype;
    const add = MQ.addEventListener, rem = MQ.removeEventListener;
    MQ.addEventListener = function (...a) { live++; return add.apply(this, a); };
    MQ.removeEventListener = function (...a) { live--; return rem.apply(this, a); };
    const l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0 });
    l.start();
    const during = live;
    l.destroy();
    return { during, after: live, overflow: document.body.style.overflow, nodes: document.querySelectorAll(".lcl-overlay").length };
  });
  assert.ok(r.during > 0);
  assert.equal(r.after, 0, "no listener left behind");
  assert.equal(r.overflow, "");
  assert.equal(r.nodes, 0);
  await p.close();
});

test("sound: the AudioContext is suspended once nothing plays", async () => {
  const { page: p } = await page();
  await p.evaluate(() => {
    const AC = window.AudioContext;
    window.AudioContext = class extends AC {
      constructor(...a) { super(...a); window.__ac = this; }
    };
    const s = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0, sound: true });
    s.start({ progress: 40 });
    window.__s = s;
  });
  await sleep(300);
  await p.evaluate(() => window.__s.destroy());
  await sleep(2200);
  assert.equal(await p.evaluate(() => window.__ac.state), "suspended");
  await p.close();
});

test("tips stop rotating while the tab is hidden", async () => {
  const { page: p } = await page();
  await p.evaluate(() => {
    window.__l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0, tipInterval: 1500 });
    window.__l.start();
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
  });
  const before = await p.evaluate(() => document.querySelector(".lcl-sub").textContent);
  await sleep(1800);
  assert.equal(await p.evaluate(() => document.querySelector(".lcl-sub").textContent), before);
  await p.evaluate(() => Object.defineProperty(document, "hidden", { configurable: true, get: () => false }));
  await sleep(1700);
  assert.notEqual(await p.evaluate(() => document.querySelector(".lcl-sub").textContent), before);
  await p.close();
});

test("glass mark: revealed from the bottom as the cup fills, fully shown when ready or reduced motion", async () => {
  const { page: p } = await page();
  const r0 = await p.evaluate(() => {
    const l = (window.__gl = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0, drink: "lungo" }));
    const ov = () => document.querySelector(".lcl-overlay");
    const mi = () => parseFloat(ov().style.getPropertyValue("--lcl-mi"));
    l.start({ progress: 10 });
    const empty = mi();
    l.setProgress(80);
    const mid = mi();
    const text = document.querySelector(".lcl-mark-t").textContent;
    l.setProgress(100);
    return { empty, mid, text };
  });
  await sleep(800); // let the reveal transition finish
  const r = await p.evaluate((r0) => {
    const l = window.__gl;
    const ready = getComputedStyle(document.querySelector(".lcl-mark")).clipPath;
    l.update({ motion: "reduce" });
    l.setProgress(30);
    const rm = getComputedStyle(document.querySelector(".lcl-mark")).clipPath;
    l.destroy();
    return { ...r0, ready, rm };
  }, r0);
  assert.equal(r.empty, 100, "hidden while the glass is empty");
  assert.ok(r.mid < 100, "partly revealed mid-fill");
  assert.equal(r.text, "CAFÉ LONG");
  assert.match(r.ready, /inset\(0/);
  assert.equal(r.rm, "none", "reduced motion: shown, no reveal");
  await p.close();
});

test("drinks are unmistakable: chip, brew rhythm and the cappuccino milk stage", async () => {
  const { page: p } = await page();
  const r = await p.evaluate(() => {
    const out = {};
    for (const d of ["espresso", "lungo", "cappuccino"]) {
      const l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0, drink: d });
      l.start({ progress: 70 });
      const ov = document.querySelector(".lcl-overlay");
      out[d] = {
        chip: document.querySelector(".lcl-chip").textContent,
        cycle: ov.style.getPropertyValue("--lcl-cycle"),
        milk: ov.classList.contains("is-milk"),
        title: document.querySelector(".lcl-title").textContent,
      };
      l.destroy();
    }
    return out;
  });
  assert.equal(new Set(Object.values(r).map((x) => x.chip)).size, 3);
  assert.equal(new Set(Object.values(r).map((x) => x.cycle)).size, 3);
  assert.equal(r.cappuccino.milk, true);
  assert.equal(r.espresso.milk, false);
  assert.equal(r.lungo.milk, false);
  assert.match(r.cappuccino.title, /lait/);
  await p.close();
});

test("cup: absent during warm-up, arrives empty, static under reduced motion, reset by stop()/destroy()", async () => {
  const { page: p, errors } = await page();
  const cup = () => p.evaluate(() => {
    const c = document.querySelector(".lcl-enter"); // the cup's entrance wrapper
    const liq = document.querySelector(".lcl-liquid");
    return c ? { opacity: +getComputedStyle(c).opacity, anim: getComputedStyle(c).animationName, lift: liq.style.transform } : null;
  });
  await p.evaluate(() => (window.__c = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0 })));
  // progress mode: warm-up (< 10 %) hides the cup, brewing brings it in empty
  await p.evaluate(() => window.__c.start({ progress: 5 }));
  await sleep(400);
  assert.equal((await cup()).opacity, 0, "no cup during warm-up");
  await p.evaluate(() => window.__c.setProgress(10));
  await sleep(800);
  const arrived = await cup();
  assert.equal(arrived.opacity, 1, "cup has arrived");
  assert.match(arrived.lift, /translateY\(-?0(\.0+)?px\)/, "and it arrives empty");
  // stop() then start() again: back to an absent cup
  await p.evaluate(() => window.__c.stop());
  await sleep(400);
  await p.evaluate(() => window.__c.start({ progress: 0 }));
  await sleep(400);
  assert.equal((await cup()).opacity, 0, "reset after stop()");
  // indeterminate: entrance animation, then the serve loop
  await p.evaluate(() => window.__c.start());
  await sleep(100);
  assert.match((await cup()).anim, /lcl-arrive/);
  // reduced motion: no entrance animation, cup simply there
  await p.evaluate(() => window.__c.update({ motion: "reduce" }));
  await sleep(100);
  const rm = await cup();
  assert.equal(rm.anim, "none");
  assert.equal(rm.opacity, 1);
  await p.evaluate(() => window.__c.destroy());
  assert.equal(await cup(), null, "destroy() removes the cup");
  assert.equal(await p.evaluate(() => document.querySelectorAll(".lcl-overlay").length), 0);
  assert.deepEqual(errors, []);
  await p.close();
});

test("walking cup rides the progress bar, paces in indeterminate mode, stands still under reduced motion", async () => {
  const { page: p, errors } = await page();
  const r = await p.evaluate(async () => {
    const wait = (ms) => new Promise((f) => setTimeout(f, ms));
    const l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0 });
    const w = () => document.querySelector(".lcl-walker");
    l.start({ progress: 20 });
    await wait(500);
    const x20 = w().getBoundingClientRect().left;
    const legs = getComputedStyle(w().querySelector(".lcl-leg")).animationName;
    l.setProgress(80);
    await wait(500);
    const x80 = w().getBoundingClientRect().left;
    const hidden = w().closest("[aria-hidden]") !== null || w().querySelector("svg").getAttribute("aria-hidden") === "true";
    l.start();
    await wait(50);
    const pace = getComputedStyle(w()).animationName;
    l.update({ motion: "reduce" });
    await wait(50);
    const rm = [getComputedStyle(w()).animationName, getComputedStyle(w().querySelector(".lcl-leg")).animationName];
    l.destroy();
    return { x20, x80, legs, hidden, pace, rm, left: document.querySelectorAll(".lcl-walker").length };
  });
  assert.ok(r.x80 > r.x20 + 50, "moves right with progress");
  assert.equal(r.legs, "lcl-step", "legs walk while coffee flows");
  assert.equal(r.hidden, true, "decorative: hidden from assistive tech");
  assert.equal(r.pace, "lcl-pace");
  assert.deepEqual(r.rm, ["none", "none"]);
  assert.equal(r.left, 0);
  assert.deepEqual(errors, []);
  await p.close();
});

test("progress bar: rounded percentage readout in sync with fill and mini cup; indeterminate wave; reduced motion", async () => {
  const { page: p, errors } = await page();
  const r = await p.evaluate(async () => {
    const wait = (ms) => new Promise((f) => setTimeout(f, ms));
    const l = window.LithaCoffeeLoader.createCoffeeLoader({ warmup: 0, drink: "lungo" });
    const q = (s) => document.querySelector(s);
    const read = () => {
      const t = q(".lcl-track").getBoundingClientRect();
      const f = q(".lcl-fill").getBoundingClientRect();
      const c = q(".lcl-walker").getBoundingClientRect();
      return { pct: q(".lcl-pct").textContent, fillRatio: f.width / t.width, cupCentre: c.left + c.width / 2 - f.right, now: q(".lcl-meter").getAttribute("aria-valuenow") };
    };
    l.start({ progress: 0 });
    await wait(500);
    const zero = read();
    l.setProgress(42.6);
    await wait(600);
    const mid = read();
    const ts = getComputedStyle(q(".lcl-track"));
    const track = { radius: parseFloat(ts.borderRadius), height: parseFloat(ts.height) };
    const cupCoffee = getComputedStyle(q(".lcl-overlay")).getPropertyValue("--lcl-sc").trim();
    l.start();
    await wait(80);
    const indet = { pct: getComputedStyle(q(".lcl-pct")).visibility, wave: getComputedStyle(q(".lcl-fill")).animationName };
    l.update({ motion: "reduce" });
    await wait(50);
    const rmWave = getComputedStyle(q(".lcl-fill")).animationName;
    l.destroy();
    return { zero, mid, ...track, cupCoffee, indet, rmWave };
  });
  assert.equal(r.zero.pct, "0%");
  assert.equal(r.mid.pct, "43%", "rounded");
  assert.equal(r.mid.now, "43");
  assert.ok(Math.abs(r.mid.fillRatio - 0.43) < 0.01, "fill width matches the readout");
  assert.ok(Math.abs(r.mid.cupCentre) <= 2, "mini cup sits at the end of the fill");
  assert.ok(r.radius >= r.height / 2, "pill-shaped track");
  assert.ok(r.cupCoffee.startsWith("#"), "mini cup gets the drink colour");
  assert.equal(r.indet.pct, "hidden", "no fake percentage in indeterminate mode");
  assert.equal(r.indet.wave, "lcl-indet-bar");
  assert.equal(r.rmWave, "none", "wave paused under reduced motion");
  assert.deepEqual(errors, []);
  await p.close();
});

test("compact text: one-line heading and status, the machine and progress bar take the space", async () => {
  for (const vw of [375, 1280]) {
    const { page: p, errors } = await page({ viewport: { width: vw, height: 820 } });
    const r = await p.evaluate(() => {
      const L = window.LithaCoffeeLoader;
      const l = L.createCoffeeLoader({ warmup: 0, tips: false });
      l.start({ progress: 40 });
      const q = (s) => document.querySelector(s);
      const h = (s) => q(s).getBoundingClientRect().height;
      const title = q(".lcl-title"), sub = q(".lcl-sub");
      const line = (e) => parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.2;
      const cut = [], wraps = [];
      for (const loc of ["fr", "en"]) for (const tone of ["classic", "fun"]) {
        const m = { ...L.MESSAGES[loc], ...(tone === "fun" ? L.FUN_MESSAGES[loc] : {}) };
        for (const t of m.tips) { sub.textContent = t; if (sub.scrollWidth > sub.clientWidth) cut.push(t); }
        for (const k of ["warming", "brewing", "indeterminate", "preinfusion", "finishing", "milk", "ready"]) {
          title.textContent = m[k].replace("{drink}", loc === "fr" ? "café long" : "cappuccino");
          if (h(".lcl-title") > line(title) * 1.5) wraps.push(title.textContent);
        }
      }
      // a long custom message stays on one line (ellipsis) but keeps its full text for assistive tech
      const long = "Message personnalisé très long qui ne tiendrait jamais sur une seule ligne du modal";
      l.update({ messages: { subtitle: long } });
      const subH = h(".lcl-sub"), subLine = line(sub);
      const res = {
        cut, wraps, subH, subLine, subText: sub.textContent,
        ellipsis: getComputedStyle(sub).textOverflow,
        art: h(".lcl-artwrap"), card: h(".lcl-card"),
        text: [".lcl-brandline", ".lcl-chip", ".lcl-steps", ".lcl-title", ".lcl-sub"].reduce((a, s) => a + h(s), 0),
      };
      l.destroy();
      return res;
    });
    assert.deepEqual(r.cut, [], `${vw}px: every built-in tip fits on one line`);
    assert.deepEqual(r.wraps, [], `${vw}px: every built-in heading fits on one line`);
    assert.ok(r.subH <= r.subLine * 1.1, `${vw}px: status line is a single line (${r.subH} vs ${r.subLine})`);
    assert.equal(r.ellipsis, "ellipsis");
    assert.ok(r.subText.startsWith("Message personnalisé"), "custom messages are still applied");
    assert.ok(r.art > r.card * 0.5, `${vw}px: machine takes over half the card (${r.art}/${r.card})`);
    assert.ok(r.text < r.art / 2.5, `${vw}px: text blocks stay small next to the machine (${r.text} vs ${r.art})`);
    assert.deepEqual(errors, []);
    await p.close();
  }
});
