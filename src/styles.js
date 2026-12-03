/** All component CSS, injected once into <head>. Every class is prefixed `lcl-`.
 *  Theme hooks (set on .lcl-overlay): --lcl-accent, --lcl-machine, --lcl-trim, --lcl-bg, --lcl-ink,
 *  --lcl-muted, --lcl-font. Runtime vars set by the loader: --lcl-f (fill 0–1), --lcl-sw / --lcl-sc (stream). */

const LIGHT =
  "--lcl-bg:#fbf6ef;--lcl-ink:#2a1c13;--lcl-muted:#6f6054;--lcl-track:rgba(42,28,19,.1);--lcl-edge:rgba(42,28,19,.07);--lcl-glow:rgba(201,133,69,.2);--lcl-ai:var(--lcl-ai-l);--lcl-au:var(--lcl-au-l);";
const DARK =
  "--lcl-bg:#1d1814;--lcl-ink:#f5ece2;--lcl-muted:#b5a596;--lcl-track:rgba(245,236,226,.12);--lcl-edge:rgba(255,255,255,.08);--lcl-glow:rgba(201,133,69,.22);--lcl-ai:var(--lcl-ai-d);--lcl-au:var(--lcl-au-d);";

/** Reduced-motion rules (.lcl-rm). The loader adds the class when prefers-reduced-motion matches
 *  (live, via matchMedia) or when `motion: "reduce"` is set. Dark theme works the same way (.lcl-dark). */
const RM = (s) => `${s},${s} *{animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important}
${s} :is(.lcl-flow,.lcl-sway,.lcl-ripple,.lcl-jitter,.lcl-lamp,.lcl-heat,.lcl-ambient,.lcl-steam path,.lcl-liquid,.lcl-cup,.lcl-enter,.lcl-pf,.lcl-pour,.lcl-fill,.lcl-walker,.lcl-walker *),${s} .lcl-card::after{animation:none!important}
${s} :is(.lcl-fly,.lcl-sweep,.lcl-celebrate,.lcl-drip,.lcl-puff,.lcl-timer,.lcl-ripple){display:none}
${s}.is-ready .lcl-steam path{opacity:.45}
${s} .lcl-mark{clip-path:none!important}
${s}.is-indet .lcl-liquid{transform:translateY(calc(var(--lcl-indet-top) * .6))!important}
${s}.is-indet-mode .lcl-fill{width:100%!important;opacity:.35}`;

export const CSS = `
.lcl-overlay{${LIGHT}--lcl-accent:#c07a3e;--lcl-machine:#2a2421;--lcl-trim:#b8743f;--lcl-display-ink:#e0a66d;--lcl-indet-top:-38px;--lcl-cycle:5.2s;position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;box-sizing:border-box;background:rgba(22,14,9,.62);font-family:var(--lcl-font,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI Variable Text","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;font-kerning:normal;-webkit-tap-highlight-color:transparent;animation:lcl-fade-in .26s ease-out both}
.lcl-dark{${DARK}}
.lcl-overlay *,.lcl-overlay *::before,.lcl-overlay *::after{box-sizing:border-box}
.lcl-overlay.is-closing{animation:lcl-fade-out .28s ease-in both;pointer-events:none}

.lcl-card{position:relative;width:min(380px,100%);max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;padding:16px 22px 22px;border-radius:28px;background:radial-gradient(120% 55% at 50% 0,var(--lcl-glow),transparent 70%),var(--lcl-bg);color:var(--lcl-ink);box-shadow:0 32px 72px -22px rgba(30,15,5,.6),0 0 0 1px var(--lcl-edge);font-size:15px;line-height:1.45;text-align:center;outline:none;animation:lcl-pop .4s cubic-bezier(.2,.9,.25,1.1) backwards}
.lcl-card::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 2px var(--lcl-au),0 0 46px var(--lcl-au);opacity:0}
.is-ready .lcl-card::after{animation:lcl-flash 1.4s ease-out}
.is-closing .lcl-card{animation:lcl-pop-out .26s ease-in both}
.lcl-brandline{display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 2px;font-size:12px;line-height:1.3;font-weight:600;letter-spacing:.01em;color:var(--lcl-ai)}
.lcl-brandline[hidden]{display:none}
.lcl-artwrap{display:block}
.lcl-art{display:block;width:100%;max-width:258px;height:auto;margin:0 auto;overflow:visible}

.lcl-chip{display:table;margin:6px auto 0;padding:2px 11px;border-radius:99px;background:var(--lcl-edge);box-shadow:inset 0 0 0 1px var(--lcl-edge);font-size:12.5px;line-height:1.45;color:var(--lcl-muted)}
.lcl-chip b{display:inline-block;color:var(--lcl-ink);font-weight:650}
.lcl-chip b::after{content:"·";margin:0 6px;color:var(--lcl-muted);font-weight:400}
.lcl-chip b::first-letter{text-transform:uppercase}
.lcl-steps{display:flex;justify-content:center;gap:6px 16px;flex-wrap:wrap;margin:8px 0 0;padding:0;list-style:none;font-size:12px;line-height:1.3;font-weight:500;color:var(--lcl-muted)}
.lcl-steps[hidden]{display:none}
.lcl-steps li{display:flex;align-items:center;gap:6px;transition:color .3s}
.lcl-dot{width:8px;height:8px;border-radius:50%;border:1.5px solid currentColor;transition:background .3s,border-color .3s,transform .3s,box-shadow .3s}
.lcl-steps .is-active{color:var(--lcl-ink);font-weight:650}
.lcl-steps .is-active .lcl-dot{border-color:var(--lcl-au);background:var(--lcl-au);transform:scale(1.15);box-shadow:0 0 0 4px var(--lcl-glow)}
.lcl-steps .is-done .lcl-dot{border-color:var(--lcl-au);background:var(--lcl-au);opacity:.55}
.is-ready .lcl-steps li:last-child .lcl-dot{border-color:#2f8a3e;background:#3fa34f;box-shadow:0 0 0 4px rgba(63,163,79,.22)}
.is-ready .lcl-steps li:last-child{color:var(--lcl-ink)}
.is-ready .lcl-display,.is-ready .lcl-display2{fill:#8fe39a!important}

.lcl-title{min-height:1.2em;display:flex;align-items:center;justify-content:center;margin:8px 0 2px;font-size:18px;font-weight:780;line-height:1.18;letter-spacing:-.028em;text-wrap:balance}
.lcl-anim{animation:lcl-rise .4s ease-out backwards}
.lcl-sub{min-height:1.5em;margin:0 0 8px;font-size:12.5px;line-height:1.5;color:var(--lcl-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.lcl-foot{position:relative;height:48px}
.lcl-meter{position:absolute;inset:0;display:flex;align-items:center;gap:12px;transition:opacity .3s,transform .3s}
.is-ready .lcl-meter{opacity:0;transform:translateY(6px);pointer-events:none}
.lcl-track{position:relative;flex:1;height:12px;border-radius:99px;background:var(--lcl-track);box-shadow:inset 0 0 0 1px var(--lcl-edge);overflow:hidden}
.lcl-fill{position:relative;height:100%;min-width:10px;border-radius:inherit;background:var(--lcl-au);overflow:hidden;transition:width .4s ease-out}
.lcl-walker{position:absolute;display:flex;left:calc((100% - 57px) * var(--lcl-w,0) - 9px);bottom:calc(50% + 4px);color:var(--lcl-ink);transition:left .4s ease-out;pointer-events:none}
.lcl-walker svg{transform-origin:50%}
.lcl-leg{transform-box:fill-box;transform-origin:50% 0}
.is-flowing .lcl-leg{animation:lcl-step .36s ease-in-out infinite alternate}
.is-flowing .lcl-leg2{animation-direction:alternate-reverse}
.is-indet-mode .lcl-walker{animation:lcl-pace 3s ease-in-out infinite alternate}
.is-indet-mode .lcl-walker svg{animation:lcl-turn 6s step-end infinite}
.lcl-pct{min-width:3.2em;text-align:right;font-variant-numeric:tabular-nums;font-weight:700;font-size:15px;color:var(--lcl-ai)}

.lcl-btn{position:absolute;inset:0;width:100%;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:16px;background:var(--lcl-btn);color:var(--lcl-on-btn);font:inherit;font-size:15px;font-weight:650;letter-spacing:-.005em;cursor:pointer;overflow:hidden;box-shadow:0 10px 22px -12px var(--lcl-btn);animation:lcl-rise .42s .12s cubic-bezier(.2,.9,.25,1.1) backwards;transition:filter .15s,transform .15s}
.lcl-btn:hover{filter:brightness(1.06)}.lcl-btn:active{transform:scale(.98)}
.lcl-btn:focus-visible{outline:3px solid var(--lcl-ink);outline-offset:3px}
.lcl-btn svg{flex:none}
.lcl-btn[hidden]{display:none}
.lcl-timer{position:absolute;left:0;bottom:0;height:3px;width:100%;background:currentColor;opacity:0;transform-origin:0 50%}
.lcl-timer.is-on{opacity:.4;animation:lcl-timer linear forwards}
.lcl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}

/* machine: display, gauge, lamps */
.lcl-display{font:700 10.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;font-variant-numeric:tabular-nums}
.lcl-long{font-size:8.4px;letter-spacing:.04em}
.lcl-display2{font:700 5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.16em;opacity:.72}
.lcl-brand{font-size:6.6px;font-weight:800;letter-spacing:.42em}
.lcl-needle{transition:transform .9s cubic-bezier(.3,1.4,.5,1)}
.is-flowing .lcl-jitter{animation:lcl-jitter .22s ease-in-out infinite alternate}
.lcl-lamp{opacity:.3;transition:opacity .4s}
.lcl-halo{opacity:0;transform-box:fill-box;transform-origin:50% 50%;transition:opacity .4s}
.is-warming .lcl-l1{opacity:1;animation:lcl-breathe 1.4s ease-in-out infinite}
.is-warming .lcl-l1 .lcl-halo,.is-flowing .lcl-l2 .lcl-halo,.is-finishing .lcl-l2 .lcl-halo,.is-ready .lcl-l3 .lcl-halo{opacity:1}
.is-brewing .lcl-l1,.is-finishing .lcl-l1,.is-ready .lcl-l1,.is-brewing .lcl-l2,.is-finishing .lcl-l2,.is-ready .lcl-l2,.is-ready .lcl-l3{opacity:1}
.is-flowing .lcl-l2{animation:lcl-breathe .9s ease-in-out infinite}
.is-ready .lcl-l3 .lcl-halo{animation:lcl-pop-halo .9s ease-out backwards}
.lcl-heat{opacity:0}
.is-warming .lcl-heat{animation:lcl-heat 1.8s ease-in-out infinite}

/* lighting: warm ambient glow follows the fill, LED cup light, glass sweep, ready burst */
.lcl-ambient{opacity:calc(.1 + var(--lcl-f,0) * .32);transform-box:fill-box;transform-origin:50% 60%;transition:opacity .8s}
.is-flowing .lcl-ambient{animation:lcl-glow 2.6s ease-in-out infinite alternate}
.is-ready .lcl-ambient{opacity:.55}
.lcl-beam,.lcl-pool{opacity:.5;transition:opacity .8s}
.is-flowing .lcl-beam,.is-finishing .lcl-beam,.is-flowing .lcl-pool{opacity:.8}
.is-ready .lcl-beam,.is-ready .lcl-pool{opacity:1}
.lcl-sweep{opacity:0}
.is-flowing .lcl-sweep{animation:lcl-sweep 4.4s ease-in-out 1s infinite}
.is-ready .lcl-sweep{animation:lcl-sweep 1.1s .3s ease-out backwards}
.lcl-burst,.lcl-spark{opacity:0;transform-box:fill-box;transform-origin:50% 50%}
.is-ready .lcl-burst{animation:lcl-burst 1s .15s ease-out backwards}
.is-ready .lcl-spark{animation:lcl-spark .9s ease-out backwards}
.is-ready .lcl-spark:nth-of-type(2){animation-delay:.12s}
.is-ready .lcl-spark:nth-of-type(3){animation-delay:.24s}
.is-ready .lcl-spark:nth-of-type(4){animation-delay:.36s}
.is-ready .lcl-spark:nth-of-type(5){animation-delay:.48s}
.lcl-dim :is(.lcl-ambient,.lcl-beam,.lcl-pool,.lcl-halo,.lcl-sweep,.lcl-celebrate,.lcl-heat){display:none}
.lcl-dim .lcl-card::after{content:none}

/* pour: stream width/colour follow the extraction, pre-infusion drips, finishing */
.lcl-stream{fill:none;stroke:var(--lcl-sc,#4a2716);stroke-width:var(--lcl-sw,2.4);transition:stroke-width .4s,stroke .6s}
.lcl-pour{opacity:0;transition:opacity .25s,transform .45s cubic-bezier(.5,0,.9,.5)}
.is-flowing .lcl-pour{opacity:1}
.is-finishing .lcl-pour,.is-ready .lcl-pour{transform:translateY(34px);opacity:0;transition:opacity .4s .05s,transform .45s cubic-bezier(.5,0,.9,.5)}
.lcl-pour-in{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0);transition:transform .55s cubic-bezier(.4,0,.6,1)}
.is-flowing .lcl-pour-in,.is-finishing .lcl-pour-in,.is-ready .lcl-pour-in{transform:scaleY(1)}
.lcl-flow{animation:lcl-flow .4s linear infinite;animation-play-state:paused}
.is-flowing .lcl-flow{animation-play-state:running}
.lcl-drip{opacity:0;transform-box:fill-box;transform-origin:50% 50%}
.is-pre .lcl-drip{animation:lcl-drip .7s cubic-bezier(.5,0,1,.6) infinite}
.is-ready .lcl-drip{animation:lcl-drip .9s .3s cubic-bezier(.5,0,1,.6) both}
.is-pre .lcl-drip+.lcl-drip{animation-delay:.35s}
.is-ready .lcl-drip+.lcl-drip{animation-delay:.55s}
.lcl-liquid{transition:transform .55s cubic-bezier(.3,.7,.4,1)}
.lcl-sway{animation:lcl-sway 2.6s ease-in-out infinite alternate;animation-play-state:paused}
.is-flowing .lcl-sway{animation-play-state:running}
.lcl-ripple{opacity:0;transform-box:fill-box;transform-origin:50% 50%}
.is-flowing .lcl-ripple{animation:lcl-ripple .9s ease-out infinite}
.is-flowing .lcl-ripple+.lcl-ripple{animation-delay:.45s}
.lcl-puff circle{opacity:0;transform-box:fill-box;transform-origin:50% 100%}
.is-flowing .lcl-puff circle{animation:lcl-puff 1.5s ease-out infinite}
.is-flowing .lcl-puff circle+circle{animation-delay:.7s}
.lcl-steam path{opacity:0;transform-box:fill-box;transform-origin:50% 100%}
.is-ready .lcl-steam path{animation:lcl-steam 3.2s ease-out infinite}
.is-ready .lcl-steam path:nth-child(1){animation-delay:.5s}
.is-ready .lcl-steam path:nth-child(2){animation-delay:1.5s}
.is-ready .lcl-steam path:nth-child(3){animation-delay:2.5s}

/* portafilter: locks in on open, trembles under pressure while pouring, settles when ready */
.lcl-pf{transform-box:view-box;transform-origin:110px 101px;animation:lcl-lock .8s .1s cubic-bezier(.3,1.3,.5,1) backwards}
.is-flowing .lcl-pf{animation:lcl-press .2s ease-in-out infinite alternate}
.is-finishing .lcl-pf{animation:lcl-ease 1.1s ease-out}
.is-ready .lcl-pf{animation:lcl-settle .6s ease-out}
/* glass mark: leaf + drink name, uncovered from the bottom as the coffee rises behind it */
.lcl-mark{clip-path:inset(var(--lcl-mi,100%) 0 0 0);transition:clip-path .55s cubic-bezier(.3,.7,.4,1)}
.lcl-mark-t{font-size:4.4px;font-weight:800;letter-spacing:.16em;fill-opacity:.92}
.is-ready .lcl-mark{clip-path:inset(0 0 0 0)}
/* cappuccino: milk stage turns the stream creamy and puffs the wand harder */
.is-milk .lcl-puff circle{animation-duration:.9s}
.is-milk .lcl-flow{stroke:#fff}
.lcl-dome{opacity:0;transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(.2);transition:opacity .5s,transform .7s cubic-bezier(.2,1.4,.4,1)}
.is-ready .lcl-dome{opacity:1;transform:none}

/* flying beans: from launch until grinding starts, then they freeze and fade (no motion left running) */
.lcl-fly{opacity:0;transition:opacity .3s}
.is-grains .lcl-fly{opacity:1}
.lcl-fly g{transform-box:fill-box;transform-origin:50% 50%;animation:lcl-fly 1.15s ease-in-out infinite paused}
.is-grains .lcl-fly g{animation-play-state:running}
.is-grind .lcl-pf{animation:lcl-press .07s linear infinite alternate}

/* indeterminate mode: endless "serve a cup, start another" loop, pure CSS */
.lcl-cup{transition:transform .6s cubic-bezier(.2,.8,.3,1),opacity .45s ease}
/* the cup is absent during warm-up, then glides in empty with a slight lean, sways once and settles upright (0deg)
   under the spout. It lives on its own wrapper (.lcl-enter), clipped to the brewing area, so it never leaves the machine. */
.lcl-enter{transform-origin:110px 206px;animation:lcl-arrive .8s ease-out backwards}
.is-warming .lcl-enter{animation:none;opacity:0}
.is-indet .lcl-liquid{animation:lcl-indet-fill var(--lcl-cycle) .6s cubic-bezier(.35,.55,.45,1) infinite backwards}
.is-indet .lcl-cup{animation:lcl-serve var(--lcl-cycle) .6s ease-in-out infinite}
.is-indet .lcl-pour{animation:lcl-indet-pour var(--lcl-cycle) .6s linear infinite backwards}
.is-indet-mode .lcl-fill{width:38%!important;background:linear-gradient(90deg,transparent,var(--lcl-au) 35% 65%,transparent);animation:lcl-indet-bar 1.6s ease-in-out infinite}
.is-indet-mode .lcl-pct{visibility:hidden}
.lcl-bean{transform-box:fill-box;transform-origin:50% 50%}
.is-ready .lcl-bean{animation:lcl-hop .5s ease-out backwards}

@media (max-height:540px) and (min-width:560px){
.lcl-card{width:min(640px,100%);display:grid;grid-template-columns:200px minmax(0,1fr);column-gap:24px;align-items:center;text-align:left;padding:18px 24px}
.lcl-card>*{grid-column:2}
.lcl-card>.lcl-artwrap{grid-column:1;grid-row:1/span 7;align-self:center}
.lcl-art{max-width:200px;max-height:calc(100dvh - 72px)}
.lcl-chip{margin:8px 0 0}
.lcl-brandline,.lcl-steps,.lcl-title{justify-content:flex-start}
.lcl-title{min-height:0}
.lcl-steps{margin-top:8px}
}
@media (max-width:360px){.lcl-card{padding:12px 16px 18px;border-radius:24px}.lcl-art{max-width:214px}.lcl-title{font-size:16.5px}}
@media (forced-colors:active){.lcl-fill,.lcl-dot,.lcl-btn{forced-color-adjust:none}.lcl-card{border:2px solid CanvasText}}

@keyframes lcl-fade-in{from{opacity:0}}
@keyframes lcl-fade-out{to{opacity:0}}
@keyframes lcl-pop{from{opacity:0;transform:translateY(14px) scale(.94)}}
@keyframes lcl-pop-out{to{opacity:0;transform:translateY(8px) scale(.96)}}
@keyframes lcl-rise{from{opacity:0;transform:translateY(6px)}}
@keyframes lcl-breathe{0%,100%{opacity:.4}50%{opacity:1}}
@keyframes lcl-heat{0%,100%{opacity:.1}50%{opacity:.6}}
@keyframes lcl-jitter{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes lcl-flow{to{stroke-dashoffset:-14}}
@keyframes lcl-sway{from{transform:translateX(-4px)}to{transform:translateX(4px)}}
@keyframes lcl-ripple{0%{opacity:.75;transform:scale(.35)}100%{opacity:0;transform:scale(1.35)}}
@keyframes lcl-drip{0%{opacity:1;transform:translateY(0) scale(.7)}20%{transform:translateY(0) scale(1)}100%{opacity:1;transform:translateY(34px) scale(1)}}
@keyframes lcl-steam{0%{opacity:0;transform:translateY(6px) scaleY(.6)}30%{opacity:.7}100%{opacity:0;transform:translateY(-18px) scaleY(1.15)}}
@keyframes lcl-puff{0%{opacity:0;transform:translate(0,0) scale(.5)}30%{opacity:.75}100%{opacity:0;transform:translate(3px,-9px) scale(1.6)}}
@keyframes lcl-glow{from{transform:scale(.94)}to{transform:scale(1.05)}}
@keyframes lcl-sweep{0%{opacity:0;transform:translateX(0)}12%{opacity:.9}42%{opacity:.9;transform:translateX(84px)}43%,100%{opacity:0;transform:translateX(84px)}}
@keyframes lcl-burst{0%{opacity:0;transform:scale(.6)}20%{opacity:.6}100%{opacity:0;transform:scale(1.6)}}
@keyframes lcl-spark{0%{opacity:0;transform:scale(0) rotate(0)}40%{opacity:1;transform:scale(1.25) rotate(45deg)}100%{opacity:0;transform:scale(.3) rotate(90deg)}}
@keyframes lcl-pop-halo{0%{transform:scale(.4)}60%{transform:scale(1.6)}100%{transform:scale(1)}}
@keyframes lcl-flash{0%{opacity:0}25%{opacity:.55}100%{opacity:0}}
@keyframes lcl-timer{to{transform:scaleX(0)}}
@keyframes lcl-indet-fill{0%{transform:translateY(0)}74%,90%{transform:translateY(var(--lcl-indet-top))}90.01%,100%{transform:translateY(0)}}
@keyframes lcl-serve{0%,80%{transform:none;opacity:1}88%{transform:translateX(30px);opacity:0}92%{transform:translateX(-30px);opacity:0}100%{transform:none;opacity:1}}
@keyframes lcl-indet-pour{0%{opacity:0}3%,74%{opacity:1}78%,100%{opacity:0}}
@keyframes lcl-arrive{0%{opacity:0;transform:translateX(40px) rotate(8deg)}30%{opacity:1}68%{transform:translateX(-3px) rotate(-2deg)}100%{transform:none}}
@keyframes lcl-indet-bar{from{transform:translateX(-105%)}to{transform:translateX(270%)}}
@keyframes lcl-lock{0%{transform:translateY(6px) rotate(-14deg)}65%{transform:rotate(2deg)}100%{transform:none}}
@keyframes lcl-press{to{transform:translateY(.35px) rotate(.4deg)}}
@keyframes lcl-settle{40%{transform:translateY(-.6px) rotate(-.8deg)}}
@keyframes lcl-ease{0%{transform:translateY(.35px) rotate(.4deg)}100%{transform:none}}
@keyframes lcl-step{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
@keyframes lcl-pace{from{left:-9px}to{left:calc(100% - 66px)}}
@keyframes lcl-turn{50%{transform:scaleX(-1)}}
@keyframes lcl-fly{0%{opacity:0;transform:none}15%,80%{opacity:1}50%{transform:translate(calc(var(--dx) * .5),calc(var(--dy) * .5 - 9px)) rotate(200deg)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(400deg) scale(.6)}}
@keyframes lcl-hop{40%{transform:translateY(-3px) rotate(8deg)}}

${RM(".lcl-rm")}
`;

const STYLE_ID = "litha-coffee-loader-css";

export function injectStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = CSS;
  document.head.appendChild(el);
}
