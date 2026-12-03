// Shared helpers for the browser tests (Playwright + Chromium, file:// fixtures, no server needed).
import { chromium } from "playwright";

export const fixture = (name) => new URL(`../fixtures/${name}`, import.meta.url).href;

export async function openPage(browser, url, options = {}) {
  const page = await browser.newPage(options);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url);
  return { page, errors };
}

export const launch = () => chromium.launch();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
