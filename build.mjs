// Build: ESM (core + react, shared chunk), IIFE for <script> tags, types, size budget.
// `node build.mjs --demo` also writes demo-dist/index.html, a single self-contained demo page.
import { build, transform } from "esbuild";
import { pathToFileURL } from "node:url";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const banner = { js: `/*! litha-coffee-loader ${pkg.version} MIT */` };
const BUDGET_GZIP = 19 * 1024; // fail the build if the all-in-one IIFE grows past 19 KB gzipped

// Minify the CSS text inside src/styles.js (the JS minifier leaves string contents alone).
const minifyCss = {
  name: "minify-css-string",
  setup(b) {
    b.onLoad({ filter: /src[\\/]styles\.js$/ }, async (args) => {
      const src = readFileSync(args.path, "utf8");
      const { CSS } = await import(pathToFileURL(args.path).href);
      const { code } = await transform(CSS, { loader: "css", minify: true });
      const start = src.indexOf("export const CSS = `");
      const end = src.indexOf("`;", start) + 2;
      return { contents: src.slice(0, start) + `export const CSS = ${JSON.stringify(code.trim())};` + src.slice(end), loader: "js" };
    });
  },
};

// Drop the newlines between tags inside src/template.js markup strings (pure whitespace, no visual change).
const tightMarkup = {
  name: "tight-markup",
  setup(b) {
    b.onLoad({ filter: /src[\\/]template\.js$/ }, (args) => ({
      contents: readFileSync(args.path, "utf8").replace(/([>}])\n(?=[<$])/g, "$1"),
      loader: "js",
    }));
  },
};

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");

// 1. ES modules: core + optional React wrapper. React stays external (optional peer dep).
await build({
  entryPoints: {
    index: "src/index.js",
    react: "src/react.js",
    element: "src/element.js",
    "element-define": "src/element-define.js",
  },
  outdir: "dist",
  bundle: true,
  splitting: true,
  format: "esm",
  target: "es2020",
  mangleProps: /^_[a-z]|^(artwrap|stepsList|btnLabel|display2|needle|chip|meter|live|timer|pumpGain|depth|band|lfo|pump|src|out)$/,
  minify: true,
  sourcemap: true,
  external: ["react"],
  chunkNames: "chunks/[name]-[hash]",
  plugins: [minifyCss, tightMarkup],
  banner,
});

// 2. IIFE for CDN / plain <script>: window.LithaCoffeeLoader + <litha-coffee-loader> registered
await build({
  entryPoints: ["src/iife.js"],
  outfile: "dist/litha-coffee-loader.iife.js",
  bundle: true,
  format: "iife",
  globalName: "LithaCoffeeLoader",
  target: "es2020",
  mangleProps: /^_[a-z]|^(artwrap|stepsList|btnLabel|display2|needle|chip|meter|live|timer|pumpGain|depth|band|lfo|pump|src|out)$/,
  minify: true,
  sourcemap: true,
  plugins: [minifyCss, tightMarkup],
  banner,
});

// 3. Types
copyFileSync("types/index.d.ts", "dist/index.d.ts");
copyFileSync("types/react.d.ts", "dist/react.d.ts");
copyFileSync("types/element.d.ts", "dist/element.d.ts");

// 4. Size report + budget
const size = (f) => {
  const buf = readFileSync(f);
  return { raw: buf.length, gz: gzipSync(buf, { level: 9 }).length };
};
const iife = size("dist/litha-coffee-loader.iife.js");
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const bundleGz = async (entry) => {
  const r = await build({ entryPoints: [entry], bundle: true, write: false, format: "esm", minify: true, target: "es2020",
  mangleProps: /^_[a-z]|^(artwrap|stepsList|btnLabel|display2|needle|chip|meter|live|timer|pumpGain|depth|band|lfo|pump|src|out)$/, external: ["react"], plugins: [minifyCss, tightMarkup] });
  return gzipSync(r.outputFiles[0].contents, { level: 9 }).length;
};
console.log(`IIFE (everything)     ${kb(iife.raw)} min, ${kb(iife.gz)} gzip`);
console.log(`ESM core only         ${kb(await bundleGz("src/index.js"))} gzip`);
console.log(`ESM core + element    ${kb(await bundleGz("src/element-define.js"))} gzip`);
console.log(`React wrapper         +${kb(size("dist/react.js").gz)} gzip on top of the core`);
if (iife.gz > BUDGET_GZIP) {
  console.error(`Size budget exceeded: ${kb(iife.gz)} > ${kb(BUDGET_GZIP)}`);
  process.exit(1);
}

// 5. Optional: self-contained demo page (core inlined, no network needed)
if (process.argv.includes("--demo")) {
  mkdirSync("demo-dist", { recursive: true });
  const lib = readFileSync("dist/litha-coffee-loader.iife.js", "utf8").replace(/\/\/# sourceMappingURL=.*$/m, "");
  const gzFr = `${(iife.gz / 1024).toFixed(1).replace(".", ",")} Ko`;
  const html = readFileSync("demo/index.html", "utf8").replace(/(data-gz>)[^<]*/g, `$1${gzFr}`).replace(
    '<script src="../dist/litha-coffee-loader.iife.js"></script>',
    () => `<script>${lib.replace(/<\/script/gi, "<\\/script")}</script>`
  );
  writeFileSync("demo-dist/index.html", html);
  console.log("demo-dist/index.html written");
}
