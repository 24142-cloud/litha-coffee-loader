// The core's state machine, run in Node without a DOM (also proves it is SSR-safe).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCoffeeLoader, CoffeeLoader, DEFAULTS } from "../../src/index.js";

test("defaults: indeterminate, espresso, French, sound off", () => {
  const l = createCoffeeLoader();
  assert.ok(l instanceof CoffeeLoader);
  assert.equal(l.state.mode, "indeterminate");
  assert.equal(l.state.drink, "espresso");
  assert.equal(DEFAULTS.locale, "fr");
  assert.equal(DEFAULTS.sound, false);
  assert.equal(DEFAULTS.tone, "classic");
});

test("open/start without a DOM is a safe no-op", () => {
  const l = createCoffeeLoader();
  assert.doesNotThrow(() => l.start().open().close().destroy());
  assert.equal(l.isOpen, false);
});

test("progress phases: warming → brewing → finishing → ready", () => {
  const l = createCoffeeLoader();
  const phase = (p) => l.setProgress(p).state.phase;
  assert.equal(l.setProgress(5).state.mode, "progress");
  assert.equal(phase(5), "warming");
  assert.equal(phase(50), "brewing");
  assert.equal(phase(97), "finishing");
  assert.equal(phase(100), "ready");
  assert.equal(l.state.ready, true);
});

test("progress is clamped and sanitised", () => {
  const l = createCoffeeLoader();
  assert.equal(l.setProgress(-20).state.progress, 0);
  assert.equal(l.setProgress(150).state.progress, 100);
  assert.equal(l.setProgress("abc").state.progress, 0);
});

test("readyAt moves the ready threshold", () => {
  const l = createCoffeeLoader({ readyAt: 90 });
  assert.equal(l.setProgress(89).state.ready, false);
  assert.equal(l.setProgress(90).state.ready, true);
});

test("complete(), setReady(false) and setProgress() below readyAt", () => {
  const l = createCoffeeLoader();
  assert.equal(l.complete().state.phase, "ready");
  assert.equal(l.setReady(false).state.ready, false);
  l.complete();
  assert.equal(l.setProgress(40).state.ready, false, "a lower progress value un-readies");
});

test("start(): no argument = indeterminate, { progress } = progress mode", () => {
  const l = createCoffeeLoader({ mode: "progress", progress: 60 });
  assert.equal(l.start().state.mode, "indeterminate");
  assert.equal(l.start({ progress: 0 }).state.mode, "progress");
  assert.equal(l.state.progress, 0);
  assert.equal(l.start({ mode: "indeterminate" }).state.mode, "indeterminate");
});

test("setIndeterminate() clears the ready state", () => {
  const l = createCoffeeLoader();
  l.setProgress(100);
  assert.equal(l.setIndeterminate().state.ready, false);
  assert.equal(l.state.mode, "indeterminate");
});

test("track() completes on resolve and returns the value", async () => {
  const l = createCoffeeLoader();
  const v = await l.track(Promise.resolve(42));
  assert.equal(v, 42);
  assert.equal(l.state.ready, true);
});

test("track() re-throws on reject", async () => {
  const l = createCoffeeLoader();
  await assert.rejects(l.track(Promise.reject(new Error("boom"))), /boom/);
  assert.equal(l.state.ready, false);
});

test("progress events: on(), unsubscribe and onProgress option", () => {
  const seen = [];
  const l = createCoffeeLoader({ onProgress: (p) => seen.push(`opt:${p}`) });
  const off = l.on("progress", (p) => seen.push(`on:${p}`));
  l.setProgress(10);
  off();
  l.setProgress(20);
  assert.deepEqual(seen, ["opt:10", "on:10", "opt:20"]);
});

test("update() merges options and switches mode", () => {
  const l = createCoffeeLoader();
  l.update({ drink: "cappuccino", mode: "progress", progress: 30 });
  assert.equal(l.state.drink, "cappuccino");
  assert.equal(l.state.mode, "progress");
  assert.equal(l.state.progress, 30);
});

test("defaults keep sound off, lighting on, motion following the system", async () => {
  const { DEFAULTS: D } = await import("../../src/loader.js");
  assert.equal(D.sound, false);
  assert.equal(D.muted, false);
  assert.equal(D.lighting, true);
  assert.equal(D.motion, "auto");
  assert.match(D.brand, /Litha Espresso/);
});

test("pourProfile: pre-infusion → extraction → last drops", async () => {
  const { pourProfile } = await import("../../src/loader.js");
  const pre = pourProfile(15);
  const mid = pourProfile(50);
  const late = pourProfile(93);
  assert.equal(pre.pre, true);
  assert.ok(pre.width < 1 && pre.bar > 1 && pre.bar < 4, "thin trickle at low pressure");
  assert.equal(mid.pre, false);
  assert.equal(mid.bar, 9, "9 bar during extraction");
  assert.ok(mid.width > pre.width);
  assert.ok(late.width < mid.width, "stream thins at the end");
  assert.ok(late.bar < 9, "pressure drops at the end");
  assert.notEqual(late.color, mid.color, "stream turns blonde at the end");
});

test("setMuted() toggles state.muted", () => {
  const l = createCoffeeLoader({ sound: true });
  assert.equal(l.setMuted(true).state.muted, true);
  assert.equal(l.setMuted(false).state.muted, false);
});

test("pourProfile starts from the drink's own stream colour", async () => {
  const { pourProfile } = await import("../../src/loader.js");
  assert.notEqual(pourProfile(50, "#5c321a").color, pourProfile(50).color);
});

test("grains: on by default, stages warmup → grinding → brewing in progress mode", async () => {
  const { DEFAULTS: D, GRIND_AT } = await import("../../src/loader.js");
  assert.equal(D.grains, true);
  assert.equal(GRIND_AT, 0.8);
  const l = createCoffeeLoader();
  assert.equal(l.setProgress(0).state.stage, "warmup");
  assert.equal(l.setProgress(7.9).state.stage, "warmup");
  assert.equal(l.setProgress(8).state.stage, "grinding");
  assert.equal(l.state.phase, "warming", "grinding is the end of Préchauffe");
  assert.equal(l.setProgress(10).state.stage, "brewing");
  assert.equal(l.setProgress(100).state.stage, "ready");
  assert.equal(l.state.grainsFlying, false, "never flying while closed (no DOM here)");
});
