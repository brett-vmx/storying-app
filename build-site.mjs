import fs from 'fs';
import { storiesPage } from './build-stories.mjs';

const BIBLIFY = 'https://biblify.app';
const HELLO = 'hello@biblify.app';

const langs = JSON.parse(fs.readFileSync('data/languages.json', 'utf8'));
const storyData = JSON.parse(fs.readFileSync('data/stories.json', 'utf8'));
const storyText = JSON.parse(fs.readFileSync('data/story-text.json', 'utf8'));
const cellp = JSON.parse(fs.readFileSync('data/a-cellpaths.json', 'utf8'));
const W = JSON.parse(fs.readFileSync('data/a-world.json', 'utf8'));

// Images are referenced by path, not inlined: the browser can then paint text
// immediately and fetch these in parallel, instead of blocking on one giant document.
// ap() (asset path) just checks the file exists so a typo still fails the build loudly,
// the way a missing file passed to fs.readFileSync used to.
const ap = f => { if (!fs.existsSync(f)) throw new Error('missing asset: ' + f); return f; };
const LOGO = ap('assets/logo-tr.png'), LOGOSQ = ap('assets/logo.png');
// WebP at the same visual quality: storyboard.jpg 333KB -> 152KB, c2c-desktop.jpg 196KB ->
// 76KB, both resized to ~2x their CSS display width for a sharp retina render.
const SBOARD = ap('assets/storyboard.webp'), DESK = ap('assets/c2c-desktop.webp');
// hero.jpg is the read-only master photo; hero-web.jpg is a display-sized derivative
// (the hero is only ever shown at up to 338px CSS wide, so the full-res original is
// needlessly heavy for the page's LCP element).
const HERO = ap('assets/hero-web.jpg');
const C2CLOGO = ap('assets/c2c-app-logo-icon.webp');
const COPYICON = (size = 20, color = 'currentColor', sw = 1.9) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const L = n => ap(`assets/logos/${n}.png`);
const AV = n => ap(`assets/adv/${n}.png`);
const SI = n => ap(`assets/stories/thumbs/${n}.jpg`);
// These five are only ever shown at 34x34 CSS px (search results, playlist rows), so they
// load from pre-cropped 160x160 thumbnails rather than the full source photos.
const IMG = {
  creation: SI('1-Creation-of-the-Physical-World'),
  res: SI('13-Resurrection'), zac: SI('11-Zaccheaus'), feed: SI('8-Jesus-Feeds-5000'),
  blind: SI('10-The-Blind-Man'),
};
const ic = (n, size = 20, color = 'currentColor', sw = 1.9) => {
  const body = fs.readFileSync(`assets/icons/${n}.svg`, 'utf8')
    .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
};

const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(2).replace(/0$/, '') + 'B'
  : n >= 1e7 ? Math.round(n / 1e6) + 'M' : (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
const arrow = () => '<svg width="22" height="30" viewBox="0 0 22 30" fill="none" stroke="#5E86A2" '
  + 'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2 V22"/><path d="M4 16 l7 7 l7 -7"/></svg>';
const fmtWord = n => n >= 1e9 ? (n / 1e9).toFixed(2).replace(/0$/, '') + ' billion'
  : Math.round(n / 1e6) + ' million';
const totalNative = langs.reduce((a, b) => a + b.native, 0);
const w40 = langs.filter(l => l.w1040).length;
/* ---------- language grid ---------- */
const gridCells = langs.map((l, i) => `<div class="cell${l.w1040 ? ' is40' : ''}">
  <svg class="silh" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="${cellp[l.num]}"/></svg>
  <div class="cnum">${String(i + 1).padStart(2, '0')}</div>${l.w1040 ? '<i class="w40"></i>' : ''}
  <div class="cname">${l.name}</div><div class="cpop">${fmt(l.native)}</div>
  <div class="ciso${l.note ? ' hasnote' : ''}">${l.note ? l.note : l.iso + ' &middot; ' + l.country}</div>
</div>`).join('\n');

/* ---------- map dots ---------- */
const rad = n => Math.max(5, Math.min(30, Math.sqrt(n / 1e6) * 1.62));
const dots = langs.map(l => {
  const [x, y] = W.pts[l.iso], r = rad(l.native);
  if (l.note) return `<g><path d="M${x} ${y - r} A${r} ${r} 0 0 0 ${x} ${y + r} Z" class="half40"/>`
    + `<path d="M${x} ${y - r} A${r} ${r} 0 0 1 ${x} ${y + r} Z" class="halfreach"/>`
    + `<circle cx="${x}" cy="${y}" r="${r}" class="ringline"/></g>`;
  return `<circle cx="${x}" cy="${y}" r="${r}" class="${l.w1040 ? 'd40' : 'dtrade'}"/>`;
}).join('');
const [wx, wy] = W.rings.fraW, [cx2, cy2] = W.rings.fraC, [lx, ly] = W.rings.fraLab;
const [kx, ky] = W.rings.nkorea, [frcx, frcy] = W.pts.FRA;
const reach = `
<path d="M${frcx} ${frcy + 8} Q ${frcx - 34} ${(frcy + wy) / 2} ${wx - 4} ${wy - 36}" class="leader"/>
<path d="M${wx + 14} ${wy + 32} Q ${(wx + cx2) / 2 - 6} ${cy2 + 34} ${cx2 - 18} ${cy2 + 22}" class="leader"/>
<circle cx="${wx}" cy="${wy}" r="34" class="reachring"/><circle cx="${cx2}" cy="${cy2}" r="34" class="reachring"/>
<text x="${lx}" y="${ly + 30}" class="reachlab">Francophone</text><text x="${lx}" y="${ly + 46}" class="reachlab">Africa</text>
<circle cx="${kx}" cy="${ky}" r="25" class="reachring"/><text x="${kx}" y="${ky - 32}" class="reachlab">North Korea</text>`;

const t10shapes = W.top10.map(t => `<path d="${t.d}" class="hot"/>`).join('');
const LBL = { India: [22, 54], Pakistan: [-64, -16], Nigeria: [-44, 34], China: [40, -30], Ethiopia: [50, 10],
  Bangladesh: [58, 4], Egypt: [16, -46], Afghanistan: [-48, -54], Brazil: [34, 22], 'DR Congo': [34, 42] };
const t10labels = W.top10.map(t => {
  const [dx, dy] = LBL[t.name] || [24, 0], anchor = dx < 0 ? 'end' : 'start';
  return `<g><line x1="${t.cx}" y1="${t.cy}" x2="${t.cx + dx}" y2="${t.cy + dy}" class="lbline"/>
  <text x="${t.cx + dx + (dx < 0 ? -4 : 4)}" y="${t.cy + dy}" class="t10n" style="text-anchor:${anchor}">${t.name} <tspan class="t10m">${t.m}M</tspan></text></g>`;
}).join('');

/* ---------- story sets ----------
   Twelve sets, no longer grouped by priority: the build order will follow whichever
   languages find reviewers first. Icon file, set name, domain (empty where none is
   secured yet), and whether the set is live. */
const SETS = [
  // [icon file, name, Biblify set id, stories in the set]. Counts are Biblify's own (14 Dec 2026).
  ['creation-to-christ-world.png', 'Creation to Christ', 'creation-to-christ', 10],
  ['c2c-full.webp', 'Creation to Revelation', 'creation-to-revelation', 50],
  ['commands-of-christ.webp', 'Commands of Christ', 'commands-of-christ', 10],
  ['stories-of-hope.webp', 'Stories of Hope', 'stories-of-hope', 8],
  ['sacrifice-stories-2.webp', 'Sacrifice Stories', 'sacrifice-stories', 7],
  ['baptism-hammer.webp', 'Baptism Stories', 'baptism-stories', 9],
  ['pauls-journeys.webp', "Paul's Journeys", 'pauls-journeys', 25],
  ['sermon-on-the-mount.webp', 'Sermon on the Mount', 'sermon-on-the-mount', 18],
  ['7-signs-of-john.webp', '7 Signs of John', 'seven-signs-of-john', 7],
  ['kingdom-of-god.webp', 'Kingdom of God', 'kingdom-of-god', 11],
];
const SETIC = n => ap(`assets/story-set-icons/${n}`);
const setTiles = SETS.map(([icon, name, id, n]) =>
  `<a class="stile settile" href="${BIBLIFY}/set/${id}" target="_blank" rel="noopener"><img src="${SETIC(icon)}" alt="" loading="lazy"><div><div class="sn">${name}</div><div class="sd">${n} stories</div></div></a>`).join('\n');


/* ---------- process ---------- */
const STEPS = [
  [1, 'Craft story', 'Spoken English from Scripture', 'tech', true, 'feather'],
  [2, 'Review story', 'The English locks here', 'eng', false, 'clipboard-check'],
  [3, 'Create storyboard', 'Drawn once for all 40', 'des', false, 'palette'],
  [4, 'Add English audio', 'Story and questions', 'tech', true, 'mic'],
  [5, 'Translate', 'Draft into each language', 'tech', true, 'languages'],
  [6, 'Back-translate', 'Blind return to English', 'tech', true, 'pencil-line'],
  [7, 'Check back-translation', 'Catches fluent but wrong', 'eng', false, 'clipboard-check'],
  [8, 'Native review', 'Story, questions, key terms', 'loc', false, 'user-check'],
  [9, 'Add local audio', 'Pronunciation per language', 'tech', true, 'audio-lines'],
  [10, 'Check audio', 'Names, pacing, truncation', 'loc', false, 'headphones'],
  [11, 'Publish', 'Sites and bundles update', 'tech', false, 'send'],
];
const stepTiles = STEPS.map(([n, t, d, own, ai, icon], i) => {
  const row = Math.floor(i / 4), col = i % 4;
  const c = row % 2 === 1 ? 3 - col : col;
  return `<div class="pstep o-${own}" style="grid-row:${row + 1};grid-column:${c + 1}">
    <span class="pn">${n}</span><span class="pic">${ic(icon, 17)}</span>${ai ? '<span class="ai">AI</span>' : ''}
    <span class="ptxt"><span class="pt">${t}</span><span class="pd">${d}</span></span></div>`;
}).join('');

/* ---------- tech stack ---------- */
const STACK = [
  ['Authoring and translation', [
    ['anthropic-com-logo', 'Anthropic', 'Story drafts and draft translations'],
    ['chatgpt-com-logo', 'OpenAI', 'Second model for back-translation'],
    ['claude-ai-logo', 'Claude Code', 'Builds Biblify and this site'],
  ]],
  ['Media', [
    ['elevenlabs-io-logo', 'ElevenLabs', 'Generated audio in every language'],
    ['Adobe_Illustrator_icon', 'Illustrator', 'Storyboards as vector art'],
  ]],
  ['Platform', [
    ['cloudflare-com-logo', 'Cloudflare', 'Hosting and media storage'],
    ['supabase-com-logo', 'Supabase', 'Accounts, saved story sets, auth'],
  ]],
  ['Project management', [
    ['notion-so-logo', 'Notion', 'Tracks progress across 40 languages'],
  ]],
];

/* ---------- footnotes ----------
   Sources move out of the flow into one Notes and sources block at the foot of
   the page. Each marker is a link both ways, and carries the note as a title
   attribute so a desktop hover shows it without leaving the section. */
const NOTES = [
  ['need', "739 million from UNESCO, International Literacy Day 2025 factsheet, 2024 data. 5.7 billion is the International Orality Network's estimate of the world's oral preference learners."],
  ['ten', 'UNESCO, International Literacy Day 2025 factsheet. Illiterate adults aged 15 and over, latest available year in the 2015 to 2024 census decade. 10/40 Window membership per Joshua Project: Brazil and DR Congo fall outside it.'],
];
const nIndex = Object.fromEntries(NOTES.map(([k], i) => [k, i + 1]));
const ref = k => `<a class="fnref" id="ref-${k}" href="#fn-${k}" title="${NOTES[nIndex[k] - 1][1].replace(/"/g, '&quot;')}"><sup>${nIndex[k]}</sup></a>`;
const footNotes = `<div class="wrap fnotes" id="notes">
  <div class="fnh">Notes and sources</div>
  <ol class="fnlist">
    ${NOTES.map(([k, t]) => `<li id="fn-${k}">${t} <a class="fnback" href="#ref-${k}" aria-label="Back to text">&#8617;</a></li>`).join('\n    ')}
  </ol>
</div>`;

const NAV = [
  ['biblify/', 'Biblify'], ['stories/', 'Library'], ['story-groups/', 'Story Groups'], ['for-crafters/', 'For Crafters'], ['about/', 'About'],
];
const TAGLINE = 'Resources for Bible storying';

const CSS = `
:root{
  --navy:#1C3144; --teal:#1A9DB8; --lav:#8681B7; --pink:#B23F72; --sand:#D7CEB2;
  --navy-c:#26415A; --navy-d:#152838;
  --tealL:#63CBE0; --lavL:#B0ACD9; --pinkL:#E8799F; --sandL:#E6E0CB;
  --paper:#F3F5F6; --white:#fff; --sandbg:#EDE7D7; --ink:#1C3144; --ink-s:#4E677A; --mut:#96AEBD;
  --sans:ui-sans-serif,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
  --gut:clamp(20px,4vw,40px);
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:var(--sans);background:var(--navy-d);color:var(--paper);-webkit-font-smoothing:antialiased;
  overflow-x:hidden;line-height:1.5}
img{max-width:100%}
a{color:inherit}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}

/* ---- footnotes ---- */
.fnref{text-decoration:none;color:var(--tealL);font-weight:700;padding:0 2px}
.fnref sup{font-size:.62em}
.lt .fnref{color:#137F97}
.fnlist{margin:0 auto;padding-left:20px;max-width:90ch;text-align:left}
.fnlist li{font-size:13px;line-height:1.65;color:#5B7080;margin-bottom:12px}
.fnlist li:target{color:var(--ink)}
.fnback{text-decoration:none;color:#137F97;margin-left:4px}

/* ---- shell ---- */
.wrap{width:min(1180px,100% - var(--gut) * 2);margin:0 auto}
.sec{padding:clamp(54px,7.5vw,108px) 0;position:relative;scroll-margin-top:64px;background:var(--navy)}
.sec.paper{background:var(--paper);color:var(--ink)}
.sec.white{background:var(--white);color:var(--ink)}
.sec.sand{background:var(--sandbg);color:var(--ink)}
.sec.deep{background:var(--navy-d)}
.kicker{font-size:12px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--tealL);margin-bottom:12px}
.lt .kicker{color:#137F97}
/* Headings are centred throughout: h2 opens a numbered section, h3 opens a block
   inside one. Both carry their subtext in .sub directly beneath. */
h2{font-size:clamp(28px,6vw,56px);line-height:1.1;letter-spacing:-.02em;font-weight:680;max-width:44ch;
  text-align:center;margin:0 auto}
h2.wide{max-width:60ch}
h3.h3s{font-size:clamp(21px,3vw,28px);font-weight:680;letter-spacing:-.01em;line-height:1.2;
  margin:clamp(38px,4.5vw,58px) auto 0;text-align:center;max-width:44ch}
.sub{font-size:clamp(16px,2vw,18px);line-height:1.6;color:#c2d4de;max-width:68ch;margin:14px auto 0;text-align:center}
.sub + .sub{margin-top:6px}
.sub span.cl-pink,.sub span.cl-teal{display:block;font-weight:700}
.lt .sub{color:var(--ink-s)}
#need .sub{max-width:640px}
#need .sub b{color:var(--ink)}
.ptext{font-size:clamp(16px,2vw,18px);line-height:1.6}
.src{font-size:12px;line-height:1.6;color:#8CA5B4;margin-top:22px;max-width:100ch}
.lt .src{color:#7E8F99}
.secthead{font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:var(--mut);margin-bottom:12px}
.lt .secthead{color:#7E8F99}
.secthead.teal{color:#137F97}
.secthead.mid{text-align:center}
.legend{display:flex;gap:20px;align-items:center;justify-content:center;font-size:12.5px;color:var(--mut);
  margin-top:18px;flex-wrap:wrap;line-height:1.5}
.legend i{width:10px;height:10px;border-radius:50%;display:inline-block;margin-right:7px;vertical-align:-1px;flex-shrink:0}
.legend b{color:var(--paper);font-weight:660}
.lt .legend{color:#7E8F99}.lt .legend b{color:var(--ink)}
.head{display:flex;align-items:flex-end;justify-content:space-between;gap:28px;flex-wrap:wrap;margin-bottom:26px}
.bigstat{text-align:right;flex-shrink:0}
.bigstat .v{font-size:clamp(32px,4vw,44px);font-weight:700;letter-spacing:-.03em;line-height:1;color:var(--tealL)}
.bigstat .v.pinkv{color:#F2A7C2}
.bigstat .k{font-size:11px;color:var(--mut);letter-spacing:.08em;text-transform:uppercase;margin-top:5px}
.bigstat.left{text-align:center;margin:44px auto 48px}


/* ---- sticky nav ----
   The bar never wraps (default flex nowrap). A small script measures whether the mark +
   links + CTA actually fit the available width and, if not, adds #top.collapsed, which
   swaps the inline links/CTA for a hamburger button and a dropdown panel. This reacts to
   the real rendered width of whatever NAV contains, not a hardcoded breakpoint, so it
   keeps working correctly if nav items are ever added or removed. */
#top{position:sticky;top:0;z-index:60;background:rgba(21,40,56,.9);backdrop-filter:saturate(150%) blur(14px);
  -webkit-backdrop-filter:saturate(150%) blur(14px);border-bottom:1px solid rgba(255,255,255,.1)}
#top .bar{display:flex;align-items:center;gap:20px;min-height:66px;padding:9px 0}
#top .mk{display:flex;align-items:center;gap:12px;text-decoration:none;color:#fff;flex-shrink:0}
#top.collapsed .mk{flex:1;min-width:0}
#top .mk img{width:42px;height:42px;flex-shrink:0}
#top .mktext{display:block;line-height:1.2}
#top .mk b{display:block;font-size:19px;font-weight:700;letter-spacing:-.01em}
#top .mk b span{color:var(--tealL)}
#top .mk em{display:block;font-style:normal;font-size:11.5px;color:var(--mut);margin-top:2px;font-weight:500}
#top nav{display:flex;gap:4px;margin-left:auto;flex-shrink:0}
#top nav a{font-size:13.5px;color:#bcd0dc;text-decoration:none;padding:7px 11px;border-radius:8px;white-space:nowrap}
#top nav a:hover{background:rgba(255,255,255,.09);color:#fff}
#top nav a.cur{color:#fff;background:rgba(99,203,224,.18)}
#top .navcta{flex-shrink:0;background:var(--teal);color:#fff;font-size:13.5px;font-weight:700;text-decoration:none;
  padding:9px 16px;border-radius:9px;white-space:nowrap;transition:background .15s}
#top .navcta:hover{background:#1789A1}
#top.collapsed .bar>nav,#top.collapsed .bar>.navcta{display:none}
#top .navburger{display:none;flex-shrink:0;width:38px;height:38px;border-radius:9px;border:none;
  background:transparent;cursor:pointer;align-items:center;justify-content:center;flex-direction:column;gap:5px}
#top .navburger:hover{background:rgba(255,255,255,.09)}
#top.collapsed .navburger{display:flex}
#top .navburger span{display:block;width:20px;height:2px;background:#fff;border-radius:2px;
  transition:transform .2s,opacity .2s}
#top.open .navburger span:nth-child(1){transform:translateY(7px) rotate(45deg)}
#top.open .navburger span:nth-child(2){opacity:0}
#top.open .navburger span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
.navmobile{max-height:0;overflow:hidden;transition:max-height .25s ease}
#top.open .navmobile{max-height:420px}
.navmobile nav{display:flex;flex-direction:column;gap:2px;padding:8px 0 20px}
.navmobile nav a{color:#dce8ee;text-decoration:none;font-size:15px;font-weight:600;padding:11px 4px;border-radius:8px}
.navmobile nav a:hover,.navmobile nav a.cur{background:rgba(255,255,255,.08);color:#fff}
.navmobile .navcta{margin-top:10px;text-align:center;display:block}
@media (max-width:520px){#top .mk img{width:38px;height:38px}
  #top .mk b{font-size:17.5px}#top .mk em{font-size:10.5px;line-height:1.35}}

/* ---- hero ---- */
.sec-hero{background:var(--navy)}
#hero{padding:clamp(48px,6vw,86px) 0 clamp(52px,6.5vw,92px);position:relative;overflow:hidden}
.tmap{position:absolute;inset:0;opacity:.085;display:flex;align-items:center;justify-content:center;pointer-events:none}
.tmap svg{width:150%;min-width:1100px;height:auto}.tmap path{fill:#7fd4d0}
.herogrid{display:grid;grid-template-columns:1fr minmax(260px,338px);gap:clamp(32px,4.4vw,60px);
  align-items:center;position:relative;z-index:2}
.bigclaim{font-size:clamp(26px,3.2vw,36px);line-height:1.2;font-weight:660;letter-spacing:-.02em}
.bigclaim span{display:block;font-weight:700}
.cl-pink{color:var(--pinkL)}
.cl-teal{color:var(--tealL)}
.sub b.cl-pink,.sub b.cl-teal{white-space:nowrap}
.herosub{font-size:clamp(16px,2vw,18px);line-height:1.6;color:#c2d4de;margin-top:24px}
.heroshot{position:relative}
.heroshot img{width:100%;height:auto;display:block;border-radius:16px;
  border:1px solid rgba(255,255,255,.22);box-shadow:0 22px 60px rgba(0,0,0,.42)}
.herobtns{display:flex;gap:12px;margin-top:32px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:9px;font-size:15px;font-weight:700;text-decoration:none;
  padding:13px 22px;border-radius:11px;border:1px solid transparent}
.btn.primary{background:var(--teal);color:#fff}.btn.primary:hover{background:#1789A1}
.btn.ghost{border-color:rgba(255,255,255,.32);color:#dbe7ec}.btn.ghost:hover{background:rgba(255,255,255,.09)}
@media (max-width:860px){.herogrid{grid-template-columns:1fr;gap:30px}
  .bigclaim{max-width:none}
  .heroshot{order:1;max-width:330px;margin:0 auto}}

/* ---- maps ----
   Both maps sit at full width on desktop. On narrow screens the ten-country map
   crops to the region that holds all ten and drops its leader labels for a list,
   and the forty map keeps only its three ring labels, scaled up in user units.
   Neither needs horizontal scrolling. */
.mapsvg{width:100%;height:auto;display:block;margin-top:26px}
.t10list{display:none}
.ringnote{display:none}
.land{fill:rgba(255,255,255,.075);stroke:rgba(255,255,255,.15);stroke-width:.5}
.hot{fill:rgba(178,63,114,.68);stroke:#E8799F;stroke-width:.7}
.lbline{stroke:rgba(255,255,255,.4);stroke-width:.8}
.t10n{font:600 13.5px var(--sans);fill:#eaf1f4;paint-order:stroke fill;stroke:#1C3144;stroke-width:3.5;stroke-linejoin:round}
.t10m{font:700 13.5px var(--sans);fill:#F2A7C2}
.deep .t10n{stroke:#152838}
.d40{fill:rgba(26,157,184,.62);stroke:#63CBE0;stroke-width:1.1}
.dtrade{fill:rgba(134,129,183,.55);stroke:#B0ACD9;stroke-width:1.1}
.half40{fill:rgba(26,157,184,.72)}.halfreach{fill:rgba(178,63,114,.72)}
.ringline{fill:none;stroke:#d6e6ee;stroke-width:1.1}
.reachring{fill:none;stroke:#E8799F;stroke-width:1.4;stroke-dasharray:5 4}
.reachlab{font:600 12px var(--sans);fill:#F2A7C2;text-anchor:middle}
.leader{fill:none;stroke:#E8799F;stroke-width:1.2;stroke-dasharray:4 4}

@media (max-width:900px){
  .t10map .t10labels{display:none}
  .t10list{display:grid;grid-template-columns:repeat(2,1fr);gap:2px 26px;margin:20px 0 0;padding:0;list-style:none;counter-reset:t}
  .t10list li{counter-increment:t;display:grid;grid-template-columns:20px 1fr auto;gap:8px;align-items:baseline;
    font-size:14px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.1)}
  .t10list li:before{content:counter(t);font-size:10.5px;font-weight:700;color:#5F7D91}
  .t10list .tn{color:#e3ecf0}
  .t10list .tv{font-weight:700;color:#F2A7C2}
  .t10list .ttot{grid-column:1 / -1;border-bottom:0;background:var(--pink);border-radius:9px;
    margin-top:14px;padding:13px 16px;font-size:15.5px;font-weight:700;grid-template-columns:1fr auto}
  .t10list .ttot:before{content:none}
  .t10list .ttot .tn,.t10list .ttot .tv{color:#fff}
  .fortymap .reachlab{display:none}
  .ringnote{display:list-item}
  .fortymap .reachring{stroke-width:3;stroke-dasharray:10 8}
  .fortymap .leader{stroke-width:2.6;stroke-dasharray:8 8}
  .fortymap .ringline{stroke-width:2.2}
  .fortymap .d40,.fortymap .dtrade{stroke-width:2.2}
}
@media (max-width:520px){.t10list{grid-template-columns:1fr}}

/* ---- ten-country map / list on a light section ---- */
.lt .t10map .land{fill:rgba(28,49,68,.07);stroke:rgba(28,49,68,.22)}
.lt .t10map .lbline{stroke:rgba(28,49,68,.35)}
.lt .t10map .hot{stroke:var(--pink)}
.lt .t10map .t10n{fill:#1C3144;stroke:#fff}
.lt .t10map .t10m{fill:var(--pink)}
.lt .t10list li{border-bottom-color:rgba(28,49,68,.14)}
.lt .t10list li:before{color:#96AEBD}
.lt .t10list .tn{color:#1C3144}
.lt .cl-pink{color:var(--pink)}
.lt .cl-teal{color:#137F97}


/* ---- story set grid ----
   Twelve sets as one 4x3 grid of tech-stack-style tiles: icon, set name, and the
   domain that set will live at. The one live set links out and is flagged. */
.setgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:32px}
@media (max-width:1000px){.setgrid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:560px){.setgrid{grid-template-columns:1fr}}
.settile{position:relative;text-decoration:none}
.settile .sd{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px}
.settile .sd.tbd{font-family:var(--sans);font-style:italic;opacity:.75}
a.settile{transition:transform .25s,border-color .25s,box-shadow .25s}
a.settile:hover{transform:translateY(-3px);border-color:#63CBE0;box-shadow:0 14px 34px rgba(28,49,68,.22)}
.settile.islive{background:#194957;border-color:var(--teal)}
.livetag{position:absolute;top:9px;right:10px;font-style:normal;font-size:8.5px;font-weight:700;letter-spacing:.1em;
  text-transform:uppercase;color:#75D4E6;display:flex;align-items:center;gap:5px}
.lt .browser{border-color:rgba(28,49,68,.18)}

/* ---- live indicator: a small pulsing dot with an outward-breathing ring.
   Reused wherever the page needs to say "this one is real, right now". ---- */
.livedot{width:7px;height:7px;border-radius:50%;background:#63CBE0;display:inline-block;position:relative;
  flex-shrink:0;animation:livepulse 2.6s ease-in-out infinite}
.livedot:after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1.5px solid #63CBE0;
  animation:livering 2.6s ease-out infinite}
@keyframes livepulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes livering{0%{transform:scale(.6);opacity:.9}70%,100%{transform:scale(2.2);opacity:0}}
@media (prefers-reduced-motion:reduce){.livedot,.livedot:after{animation:none}.livedot:after{opacity:.5;transform:scale(1)}}

/* ---- story set totals: three big stat tiles ---- */
.bignums{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:30px}
@media (max-width:820px){.bignums{grid-template-columns:1fr}}
.bignum{display:flex;align-items:center;gap:18px;border-radius:13px;padding:18px 22px;color:#fff}
.bnico{width:48px;height:48px;border-radius:12px;background:rgba(255,255,255,.2);
  display:flex;align-items:center;justify-content:center;flex-shrink:0}
.bignum .bn{font-size:clamp(30px,3.2vw,35px);font-weight:700;letter-spacing:-.03em;line-height:1}
.bignum .bl{font-size:13px;line-height:1.3;color:rgba(255,255,255,.92);margin-top:3px}
.b-teal{background:var(--teal)}.b-lav{background:var(--lav)}.b-pink{background:var(--pink)}

/* ---- Creation to Christ callout: the one live set gets its own promo band ---- */
.c2cband{margin:56px auto 0;background:var(--navy);border-radius:20px;padding:clamp(28px,4vw,48px);
  display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(24px,4vw,44px);align-items:center}
@media (max-width:860px){.c2cband{grid-template-columns:1fr;padding:26px 22px}}
.c2clogo{width:56px;height:56px;border-radius:14px;display:block;margin-bottom:16px;object-fit:cover}
.c2ctext .kicker{display:flex;align-items:center;gap:8px;justify-content:flex-start}
.c2ctitle{font-size:clamp(25px,3vw,34px);font-weight:680;letter-spacing:-.02em;line-height:1.15;color:#fff;
  text-align:left;margin:8px 0 0}
.c2ctext .sub{text-align:left;margin:12px 0 0;max-width:52ch;color:#c2d4de}
.c2ctext .btn{margin-top:24px}

/* ---- language grid ---- */
.lgrid{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
@media (max-width:1080px){.lgrid{grid-template-columns:repeat(5,1fr)}}
@media (max-width:820px){.lgrid{grid-template-columns:repeat(3,1fr)}}
@media (max-width:520px){.lgrid{grid-template-columns:repeat(2,1fr)}}
.cell{position:relative;border:1px solid rgba(255,255,255,.13);border-radius:8px;padding:9px;overflow:hidden;
  background:rgba(255,255,255,.03);display:flex;flex-direction:column;justify-content:flex-end;min-height:104px}
.cell.is40{background:rgba(26,157,184,.14);border-color:rgba(99,203,224,.42)}
.silh{position:absolute;inset:0;width:100%;height:100%;opacity:.2}
.silh path{fill:#9fb6c4;stroke:#9fb6c4;stroke-width:.3}
.cell.is40 .silh path{fill:#63CBE0;stroke:#63CBE0}
.cnum{position:absolute;top:7px;left:9px;font-size:9px;font-weight:700;color:rgba(255,255,255,.32)}
.w40{position:absolute;top:8px;right:9px;width:6px;height:6px;border-radius:50%;background:#63CBE0}
.cname{position:relative;font-size:13.5px;font-weight:660;line-height:1.18}
.cpop{position:relative;font-size:18px;font-weight:700;color:#75D4E6;letter-spacing:-.02em;line-height:1.1;margin-top:2px}
.ciso{position:relative;font-size:9px;color:var(--mut);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ciso.hasnote{color:#F2A7C2;font-weight:700}

/* ---- second benefit: vertical flow ----
   Was a wide SVG that had to be scrolled sideways on a phone. Now a centred
   vertical flow: three narrow steps joined by arrows, then a fan of rays opening
   into the full-width panel of minority languages. */
.flow{margin:32px auto 0;display:flex;flex-direction:column;align-items:center;max-width:900px}
.fnode{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.22);border-radius:12px;
  padding:15px 26px;text-align:center;width:min(100%,420px)}
.fnode .sk{font:700 9.5px var(--sans);letter-spacing:.15em;text-transform:uppercase;color:var(--mut);margin-bottom:5px}
.fnode .st{font-size:19px;font-weight:700;letter-spacing:-.01em;line-height:1.25}
.fnode .st em{font-style:normal;font-size:13px;font-weight:600;color:#adc2ce;white-space:nowrap}
.fnode.hi{background:rgba(26,157,184,.18);border-color:#63CBE0}
.fnode.hi .sk{color:#9fe3f0}
.fnode.hi .st em{color:#9fe3f0}
.farrow{display:flex;padding:9px 0}
.ffan{width:100%;height:74px;display:block;margin-top:2px}
.ffan line{stroke:#E8799F;stroke-width:1.1;opacity:.55}
.ffan .fhead{fill:#5E86A2;stroke:none}
.fnode.fan{width:100%;background:rgba(178,63,114,.16);border-color:#E8799F;padding:20px 24px}
.fnode.fan .sk{color:#F2A7C2}
.fnode.fan .st b{font-size:30px;color:#fff;margin-right:6px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;justify-content:center}
.chips span{font-size:12px;font-weight:600;color:#ffd9e6;background:rgba(178,63,114,.3);
  border:1px solid #E8799F;border-radius:6px;padding:5px 11px}
.chips span.more{background:none;border-style:dashed;color:#f0b8cb}
.fannote{font-size:13.5px;color:#e6eef2;font-weight:600;margin-top:18px;padding-top:15px;
  border-top:1px solid rgba(232,121,159,.4)}
@media (max-width:520px){.fnode{padding:13px 18px}.fnode .st{font-size:17px}
  .fnode .st em{display:block;white-space:normal;margin-top:2px}
  .ffan{height:52px}.fnode.fan{padding:18px 16px}}
/* The Nubri proof point: the stat leads, the story follows as plain body copy. */
.nubri{margin:clamp(90px,10vw,140px) auto 0;max-width:82ch;text-align:center}
.nubri .nstat{font-size:15px;font-weight:660;line-height:1.3}
.nubri .nstat b{display:block;font-size:54px;color:var(--pinkL);letter-spacing:-.02em;line-height:1;margin-bottom:2px}
.nubri .ptext{margin-top:36px;color:#e6eef2;text-align:left}
.nubri .ptext b{color:var(--pinkL);font-weight:700}
.nubri .ptext a{color:var(--tealL);font-weight:700;text-decoration:none}

/* ---- the live site shot ---- */
.browser{display:block;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.2);
  background:#0f2231;text-decoration:none;position:relative;transition:transform .25s,box-shadow .25s,border-color .25s}
.browser:hover{transform:translateY(-3px);border-color:#63CBE0;box-shadow:0 16px 40px rgba(0,0,0,.35)}
.bbar{height:30px;background:var(--navy-c);display:flex;align-items:center;padding:0 12px;gap:7px}
.bbar i{width:10px;height:10px;border-radius:50%;display:block}
.bbar i:nth-child(1){background:#FF5F57}
.bbar i:nth-child(2){background:#FEBC2E}
.bbar i:nth-child(3){background:#28C840}
.bbar span{font-size:11px;color:#9fb6c4;margin-left:10px;font-family:ui-monospace,monospace}
.browser img{width:100%;display:block}

/* ---- filter and search ----
   Both mockups sit in their own navy panel so the white UI chrome inside them
   reads as a screen, not as floating cards on the light section. */
.fsgrid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,2.6vw,28px);margin-top:32px;align-items:start}
@media (max-width:860px){.fsgrid{grid-template-columns:1fr}}
.fscol{background:var(--navy);border-radius:16px;padding:clamp(18px,2.4vw,26px)}
.lt .fscol .secthead{color:var(--tealL)}
.fscol .srule{background:rgba(255,255,255,.18)}
.fscol .fsnote{font-size:12.5px;color:#adc2ce;margin-top:13px}
.fsh{font-size:clamp(21px,3vw,28px);font-weight:680;letter-spacing:-.01em;color:#fff;
  text-align:center;margin:14px 0 10px}
.fsdesc{font-size:18px;color:#adc2ce;text-align:center;line-height:1.5;margin:0 auto 22px;width:80%}
.fbtn{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid #cfd8dc;border-radius:9px;
  padding:9px 13px;font-size:14px;font-weight:660;color:var(--ink);margin-bottom:10px}
.fbtn b{background:var(--teal);color:#fff;font-size:10.5px;width:18px;height:18px;border-radius:50%;
  display:flex;align-items:center;justify-content:center}
/* Column two stacks two panels, so Filter and View each read as their own screen. */
.fsstack{display:flex;flex-direction:column;gap:clamp(20px,2.6vw,28px)}
/* Stacked, the three panels need more separating them than they do side by side. */
@media (max-width:860px){.fsgrid,.fsstack{gap:30px}}
/* Under both columns rather than under one, so it stays on the section's centre line at
   every width. */
.fscta{display:flex;justify-content:center;margin-top:clamp(22px,2.6vw,30px)}
.fcard{background:#fff;border:1px solid #dde3e6;border-radius:13px;padding:6px 18px 18px;box-shadow:0 3px 14px rgba(28,49,68,.08)}
/* The real controls, rather than a list standing in for them. */
.fcard.fcrow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;padding:16px}
.fcrow .fbtn{margin:0}
.vseg{display:inline-flex;border:1px solid #cfd8dc;border-radius:10px;overflow:hidden;background:#fff}
.vseg span{display:inline-flex;align-items:center;gap:7px;padding:10px 14px;font-size:14px;font-weight:660;color:#5E727C}
.vseg span+span{border-left:1px solid #e3eaed}
.vseg span.on{background:var(--navy);color:#fff}
.uirow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 2px;font-size:15px;font-weight:660;border-bottom:1px solid #e6ebee}
.uirow:last-child{border-bottom:0}
.uirow small{font-weight:400;color:#8A99A2;font-size:12px;margin-left:7px}
.sbar{display:flex;align-items:center;gap:11px;background:#fff;border:1px solid #cfd8dc;border-radius:11px;padding:13px 16px}
.sbar span{font-size:16px;color:#7B8B94;font-weight:500}
.srule{height:1px;background:#dde3e6;margin:16px 0 14px}
.tog{width:36px;height:20px;border-radius:99px;background:#d3dade;position:relative;flex-shrink:0}
.tog:after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff}
.tog.on{background:var(--teal)}.tog.on:after{left:18px}
.chev{color:#9AA8AE;font-size:15px}
.uifoot{display:flex;gap:10px;margin-top:16px}
.uifoot span{flex:1;text-align:center;font-size:13px;font-weight:700;padding:10px;border-radius:9px;border:1px solid #cfd8dc;color:var(--ink)}
.uifoot span.pri{background:var(--teal);border-color:var(--teal);color:#fff}
.reslist{display:grid;gap:8px}
.res{display:flex;align-items:center;gap:12px;font-size:13.5px;background:#fff;border:1px solid #e2e7ea;border-radius:10px;padding:11px 14px}
.res .rs{font-size:11.5px;color:#7E8F99;margin-top:2px}
.res img{width:34px;height:34px;border-radius:6px;object-fit:cover;flex-shrink:0}
.res b{font-weight:660}.res .rm{margin-left:auto;font-size:11px;color:#8A99A2;text-align:right;line-height:1.35;flex-shrink:0}
.res mark{background:#FDE7A9;color:var(--ink);border-radius:2px;padding:0 2px}

/* ---- playlist ---- */
.plwrap{max-width:560px;margin:32px auto 0}
.pl{background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.17);border-radius:14px;padding:18px}
.plhead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}
.plheadleft{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.plhead .pln{font-size:16.5px;font-weight:700}
.plhead .plm{font-size:11px;color:var(--mut);letter-spacing:.06em;text-transform:uppercase;font-weight:700}
.plrow{display:grid;grid-template-columns:16px 34px 1fr 42px;gap:12px;align-items:center;
  background:rgba(255,255,255,.05);border-radius:8px;padding:8px 11px;margin-bottom:7px}
.plrow .h{color:#7B95A6;font-size:13px}
.plrow img{width:34px;height:34px;border-radius:6px;object-fit:cover;display:block}
.plrow .t{font-size:13.5px;font-weight:600}
.plrow .m{font-size:11px;color:var(--mut);text-align:right}
.plrow.add{background:rgba(26,157,184,.16);border:1px dashed #63CBE0}.plrow.add .t{color:#75D4E6}
/* Share, download and copy sit right next to the playlist title now, each with a
   gentle idle bob to read as clickable, plus a hover tip. */
.plactions{display:flex;gap:8px}
.picon{width:32px;height:32px;border-radius:9px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);
  display:flex;align-items:center;justify-content:center;color:#9fe3f0;position:relative;cursor:pointer;
  animation:iconhint 4.5s ease-in-out infinite;transition:transform .2s,background .2s,border-color .2s}
.picon:nth-child(2){animation-delay:.5s}
.picon:nth-child(3){animation-delay:1s}
.picon:hover{transform:translateY(-3px) scale(1.08);background:rgba(26,157,184,.3);border-color:#63CBE0;animation-play-state:paused}
.picon[data-tip]:hover:after{content:attr(data-tip);position:absolute;bottom:calc(100% + 9px);left:50%;
  transform:translateX(-50%);background:#0c1b26;color:#eaf1f4;font-size:11px;font-weight:600;white-space:nowrap;
  padding:6px 10px;border-radius:7px;box-shadow:0 8px 18px rgba(0,0,0,.4);pointer-events:none;z-index:5}
.picon[data-tip]:hover:before{content:"";position:absolute;bottom:calc(100% + 4px);left:50%;
  transform:translateX(-50%);border:5px solid transparent;border-top-color:#0c1b26;z-index:5}
@keyframes iconhint{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.picon{animation:none}}
/* The playlist mockup keeps its own navy panel even on the light section. Storyboards
   gets a full navy panel of its own, so the "why" list needs light text again. */
.lt .pl{background:var(--navy);border-color:rgba(28,49,68,.2);color:var(--paper)}
.navypanel{background:var(--navy);border-radius:20px;padding:clamp(24px,3.5vw,40px);margin-top:32px;color:#fff}
.navypanel .sbgrid{margin-top:0}
.navypanel .why .wd{color:#adc2ce}
.sbwhyhead{font-weight:700;margin-bottom:14px}

/* ---- storyboards ---- */
.sbgrid{display:grid;grid-template-columns:1fr 330px;gap:clamp(28px,4vw,44px);margin-top:30px;align-items:center}
@media (max-width:900px){.sbgrid{grid-template-columns:1fr}}
.sbimg{border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,.2);background:#fff}
.sbimg img{width:100%;display:block}
.why{display:flex;gap:14px;align-items:flex-start;margin-bottom:18px}
.why .ico{width:36px;height:36px;border-radius:9px;background:rgba(26,157,184,.2);border:1px solid #63CBE0;
  display:flex;align-items:center;justify-content:center;flex-shrink:0}
.why .wt{font-size:15.5px;font-weight:660;line-height:1.3}
.why .wd{font-size:12.5px;color:#b3c8d3;margin-top:4px;line-height:1.5}

/* ---- process ---- */
.pwrap{position:relative;height:480px;margin-top:34px}
.pgrid{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,160px);
  gap:0 40px;height:480px;align-items:center;position:relative;z-index:2;
  width:calc(100% - 132px);margin:0 auto}
.pstep{position:relative;border-radius:11px;padding:11px 13px;background:#26415A;
  border:1px solid rgba(255,255,255,.18);align-self:center;
  display:grid;grid-template-columns:auto auto 1fr;grid-template-areas:"n i a" "t t t";
  align-items:center;column-gap:7px}
.pn{grid-area:n;width:20px;height:20px;border-radius:50%;font-size:10.5px;font-weight:700;
  display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#1C3144}
.pic{grid-area:i;display:flex;align-items:center;opacity:.95}
.ai{grid-area:a;justify-self:end;font-size:8.5px;font-weight:700;letter-spacing:.1em;padding:1px 5px;border-radius:4px;
  background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.4);color:#eaf1f4}
.ptxt{grid-area:t;margin-top:6px}
.pt{display:block;font-size:14px;font-weight:660;line-height:1.25;color:#eaf1f4}
.pd{display:block;font-size:11px;color:#adc2ce;margin-top:3px;line-height:1.35}
.o-tech{background:#194957}.o-tech .pn{background:#63CBE0}.o-tech .pic{color:#75D4E6}
.o-eng{background:#38375B}.o-eng .pn{background:#B0ACD9}.o-eng .pic{color:#C3BFE6}
.o-loc{background:#4A2440}.o-loc .pn{background:#E8799F}.o-loc .pic{color:#F2A7C2}
.o-des{background:#4A452F}.o-des .pn{background:#E6E0CB}.o-des .pic{color:#E6E0CB}
.snake{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.snake path{fill:none;stroke:var(--teal);stroke-width:26;stroke-linecap:round;stroke-linejoin:round}
.snake circle{fill:var(--teal);stroke:none}
/* Narrow screens: the snake becomes a plain stack. The step number moves out of
   the tile into the left gutter, where the rail used to be, and each tile
   collapses to one line of icon, title, then subtitle. */
@media (max-width:1000px){
  .pwrap{height:auto;padding-left:34px}
  .snake{display:none}
  .pgrid{grid-template-columns:1fr;grid-template-rows:none;height:auto;width:100%;gap:9px}
  .pgrid .pstep{grid-row:auto!important;grid-column:auto!important;
    grid-template-columns:auto 1fr auto;grid-template-areas:"i t a";column-gap:10px;padding:12px 13px}
  .pgrid .pn{position:absolute;left:-34px;top:50%;transform:translateY(-50%);width:24px;height:24px;font-size:11.5px}
  .pgrid .ptxt{margin-top:0;display:block}
  .pgrid .pt{display:inline;font-size:13.5px}
  .pgrid .pd{display:inline;margin-top:0;font-size:11.5px}
  .pgrid .pd:before{content:"·";margin:0 6px;color:#6C8698}}
.aidot{border:1px solid rgba(255,255,255,.45);border-radius:4px;padding:1px 6px;font-size:9.5px}
.paper .aidot{border-color:rgba(28,49,68,.35)}

/* ---- shared freely ---- */
.threecard{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:34px}
@media (max-width:900px){.threecard{grid-template-columns:1fr}}
.fc{background:var(--navy);border:1px solid rgba(255,255,255,.16);border-radius:15px;padding:30px 28px;text-align:center}
.fc .fcico{width:56px;height:56px;border-radius:15px;display:flex;align-items:center;justify-content:center;margin:0 auto 17px}
.fc h4{font-size:22px;font-weight:680;letter-spacing:-.01em;line-height:1.2;color:#eaf1f4}
.fc p{font-size:14px;line-height:1.6;color:#adc2ce;margin-top:10px}
.i-teal{background:var(--teal)}.i-lav{background:var(--lav)}.i-pink{background:var(--pink)}

/* ---- stack ---- */
.stack{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(20px,3vw,30px);margin-top:34px}
@media (max-width:900px){.stack{grid-template-columns:1fr;gap:30px}}
.scol{display:flex;flex-direction:column;gap:14px}
.scolh{font-size:10.5px;letter-spacing:.15em;text-transform:uppercase;font-weight:700;color:var(--tealL);
  padding-bottom:9px;border-bottom:1px solid rgba(99,203,224,.4);margin-bottom:2px}
.scolh.later{margin-top:16px}
.stile{background:#26415A;border:1px solid rgba(255,255,255,.16);border-radius:11px;
  padding:15px;display:flex;gap:14px;align-items:center}
.stile img{width:38px;height:38px;object-fit:contain;flex-shrink:0;background:#fff;border-radius:8px;padding:4px}
.stile .sn{font-size:15.5px;font-weight:700;letter-spacing:-.01em;color:#eaf1f4}
.stile .sd{font-size:11.5px;color:#adc2ce;margin-top:3px;line-height:1.4}
.stacknote{margin:26px auto 0;color:#a8bfcc;max-width:90ch;text-align:center}
.stacknote b{color:#e8eef1;font-weight:660}
.lt .scolh{color:#137F97;border-bottom-color:rgba(19,127,151,.35)}
.lt .stacknote{color:#5B7080}
.lt .stacknote b{color:var(--ink)}

/* ---- team ---- */
/* minmax(0,1fr) not 1fr: plain 1fr has a min-content floor, so the wide reviewers tile
   would inflate the tracks it spans and leave the four role tiles unequal. */
.teamgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-top:34px}
.tcard{background:#26415A;border:1px solid rgba(255,255,255,.16);border-radius:13px;padding:20px 18px;display:flex;flex-direction:column}
.tcard.needed{background:#194957;border-color:#63CBE0}
.tcard .tico{width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;margin-bottom:14px;
  flex-shrink:0;background:rgba(255,255,255,.1);color:#cfe0e8}
.tcard.needed .tico{background:rgba(99,203,224,.22);color:#75D4E6}
.tcard .tr{font-size:15.5px;font-weight:700;line-height:1.25;color:#eaf1f4}
.tcard .tw{font-size:12px;color:#b3c8d3;margin-top:7px;line-height:1.5;flex:1}
.tcard .tag{font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:4px 10px;
  border-radius:99px;margin-top:14px;align-self:flex-start;flex-shrink:0}
/* The reviewers tile sits inside the grid so its edges line up with the Graphic designer
   and Language coordinator tiles: the last two columns at four across, the full row at two,
   and a normal single card at one. These media queries must come after this base rule or
   the 3 / -1 span leaks into the narrower layouts and invents a third column. */
.tcard.wide{grid-column:3 / -1;flex-direction:row;align-items:flex-start;gap:16px}
.tcard.wide .tico{margin-bottom:0}
.tcard.wide .tw{margin-top:6px;flex:none}
.t-have{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.28);color:#c7d8e2}
.t-need{background:rgba(26,157,184,.3);border:1px solid #63CBE0;color:#9fe3f0}
@media (max-width:1000px){
  .teamgrid{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:1fr 1fr auto}
  .tcard.wide{grid-column:1 / -1}}
@media (max-width:560px){
  .teamgrid{grid-template-columns:minmax(0,1fr);grid-template-rows:none}
  .tcard.wide{grid-column:1 / -1;flex-direction:column}
  .tcard.wide .tico{margin-bottom:14px}.tcard.wide .tw{flex:1}}
.advgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:22px}
@media (max-width:900px){.advgrid{grid-template-columns:repeat(2,1fr)}}
.acard{background:#194957;border:1px solid #63CBE0;border-radius:13px;padding:22px 16px;text-align:center}
.acard img{width:52px;height:52px;object-fit:contain;display:block;margin:0 auto 14px;opacity:.95}
.acard .an{font-size:14.5px;font-weight:660;line-height:1.3;color:#eaf1f4}

/* ---- CTA ---- */
#contact{background:linear-gradient(135deg,#1DA7C3 0%,#15788E 58%,#116579 100%);text-align:center}
#contact h2{max-width:none;font-size:clamp(28px,4.4vw,46px);margin:0 auto}
#contact p{font-size:clamp(15px,1.6vw,18px);line-height:1.6;color:rgba(255,255,255,.9);max-width:56ch;margin:16px auto 0}
.ctabtns{display:flex;gap:14px;justify-content:center;margin-top:32px;flex-wrap:wrap}
.btn.solid{background:#fff;color:#12657A}
.btn.solid:hover{background:#eaf7fa}
.btn.line{border-color:rgba(255,255,255,.55);color:#fff}
.btn.line:hover{background:rgba(255,255,255,.14)}
footer{background:var(--navy-d);padding:34px 0;font-size:13px;color:#8CA5B4}
footer .fbar{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
footer a{color:#bcd0dc}
footer .fm{display:flex;align-items:center;gap:10px;font-weight:700;color:#fff;font-size:15px}
footer .fm img{width:24px;height:24px;border-radius:5px}
footer .fm b{font-weight:700}
footer .fm span{color:var(--tealL)}

/* ---- phone frame: real Biblify screenshots ---- */
.phone{border-radius:34px;padding:8px;background:#0b141c;border:1px solid rgba(255,255,255,.2);
  box-shadow:0 22px 60px rgba(0,0,0,.42);width:100%}
.phone img{display:block;width:100%;height:auto;border-radius:27px;border:0;box-shadow:none}
.heroshot .phone{max-width:300px;margin:0 auto}
.lt .phone{box-shadow:0 22px 54px rgba(28,49,68,.28)}

/* ---- available now / on the way ---- */
.nowsoon{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:clamp(36px,4.5vw,56px)}
.ns{border-radius:16px;padding:22px 24px;border:1px solid rgba(255,255,255,.16);background:var(--navy-c)}
.ns.now{border-color:var(--teal);background:#194957}
.ns .nsh{font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:var(--tealL);margin-bottom:10px}
.ns.soon .nsh{color:var(--lavL)}
.ns ul{list-style:none;display:grid;gap:8px}
.ns li{font-size:15.5px;line-height:1.5;color:#dce8ee;padding-left:22px;position:relative}
.ns li::before{content:"";position:absolute;left:2px;top:.55em;width:8px;height:8px;border-radius:50%;background:var(--teal)}
.ns.soon li::before{background:transparent;border:2px solid var(--lavL)}
.ns.wide{margin:clamp(36px,4.5vw,56px) auto 0;max-width:640px}
@media (max-width:700px){.nowsoon{grid-template-columns:minmax(0,1fr)}}

/* ---- features page ---- */
.eq{display:grid;grid-template-columns:1fr auto 1fr auto 1fr auto 1fr;gap:14px;align-items:stretch;
  margin-top:clamp(36px,4.5vw,56px)}
.eqc{background:var(--navy-c);border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:20px 18px;
  display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.eqc b{font-size:18px;font-weight:700;color:#fff}
.eqc span{font-size:14.5px;line-height:1.5;color:#c2d4de}
.eqc.res{background:var(--teal);border-color:var(--teal);justify-content:center}
.eqc.res span{color:#fff}
.eqi{width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;margin-bottom:4px}
.eqo{align-self:center;font-size:30px;font-weight:700;color:var(--tealL)}
.i-teal{background:var(--teal)}.i-lav{background:var(--lav)}.i-pink{background:var(--pink)}
@media (max-width:900px){.eq{grid-template-columns:minmax(0,1fr)}.eqo{justify-self:center;line-height:1}}
.ftr{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(32px,5vw,72px);align-items:center}
.ftr.rev{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)}
.ftr.rev .ftxt{order:2}
.ftxt h3{font-size:clamp(26px,3.4vw,38px);line-height:1.15;letter-spacing:-.02em;font-weight:680;margin-bottom:16px}
.ftxt p{font-size:clamp(16px,2vw,18px);line-height:1.6;margin-bottom:14px}
.sec:not(.lt) .ftxt p,.sec:not(.lt) .ftxt li{color:#c2d4de}
.lt .ftxt p,.lt .ftxt li{color:var(--ink-s)}
.lt .ftxt p b{color:var(--ink)}.sec:not(.lt) .ftxt p b{color:#fff}
.ticks{list-style:none;display:grid;gap:10px;margin-top:18px}
.ticks li{position:relative;padding-left:30px;font-size:16px;line-height:1.55}
.ticks li::before{content:"";position:absolute;left:0;top:.2em;width:20px;height:20px;border-radius:50%;background:var(--teal)}
.ticks li::after{content:"";position:absolute;left:7px;top:.4em;width:5px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.fshot{display:flex;gap:18px;justify-content:center;align-items:flex-start}
.fshot .phone{max-width:290px}
.fshot.duo .phone{max-width:230px}
.fshot.duo .phone + .phone{margin-top:48px}
@media (max-width:860px){
  .ftr,.ftr.rev{grid-template-columns:minmax(0,1fr)}
  .ftr.rev .ftxt{order:0}
  .fshot .phone{max-width:260px}.fshot.duo .phone{max-width:44%}
}
.ptable{width:100%;border-collapse:collapse;margin:18px 0 6px;font-size:16px}
.ptable th{font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;text-align:left;color:#137F97;padding:0 0 8px}
.ptable th:last-child,.ptable td:last-child{text-align:right;white-space:nowrap}
.ptable td{padding:9px 0;border-top:1px solid rgba(28,49,68,.14);color:var(--ink)}
.ptable td:last-child{font-weight:700}
.ptable tr.tot td{font-weight:700;background:rgba(26,157,184,.1);padding-left:10px;padding-right:10px}

/* ---- email shown as text with a copy button, instead of a mailto link ---- */
.mailrow{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;margin:26px auto 0}
.mailaddr{font-size:clamp(18px,2.6vw,24px);font-weight:700;letter-spacing:-.01em;color:#fff;user-select:all;
  background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);border-radius:11px;padding:10px 18px}
.mailrow.lt .mailaddr{color:var(--ink);background:#fff;border-color:rgba(28,49,68,.22)}
.copybtn{font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;border:0;border-radius:10px;padding:12px 18px;
  background:var(--teal);color:#fff}
.copybtn:hover{background:#1789A1}
/* ---- 14 Dec 2026, second pass ---- */
/* hero: the phone sits on a tilted teal and lavender card so it does not melt into the navy */
.heroshot{padding:22px 0}
.heroshot::before{content:"";position:absolute;inset:3% -9% 3% -9%;border-radius:38px;transform:rotate(-5deg);
  background:linear-gradient(150deg,#1DA7C3 0%,#8681B7 100%);box-shadow:0 30px 70px rgba(0,0,0,.35)}
.heroshot .phone{position:relative;z-index:1;border-color:rgba(255,255,255,.5);background:#0b141c}
.inl{color:var(--tealL);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.lt .inl{color:#137F97}
.pk{color:#F2A7C2}.lt .pk{color:var(--pink)}
/* the languages map on a light section */
.lt .fortymap .land{fill:rgba(28,49,68,.07);stroke:rgba(28,49,68,.22)}
.lt .d40{fill:rgba(26,157,184,.55);stroke:#137F97}
.lt .dtrade{fill:rgba(134,129,183,.55);stroke:#6B66A6}
.lt .half40{fill:rgba(26,157,184,.7)}
.lt .ringline{stroke:#1C3144}
.lt .reachring,.lt .leader{stroke:var(--pink)}
.lt .reachlab{fill:var(--pink)}
.lt .legend{color:#4E677A}
/* free / paid eyebrows */
.fp{display:inline-block;font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:700;padding:5px 14px;border-radius:99px;border:1px solid}
.fp.free{color:var(--tealL);border-color:rgba(99,203,224,.55);background:rgba(26,157,184,.16)}
.fp.paid{color:#F2A7C2;border-color:rgba(242,167,194,.55);background:rgba(178,63,114,.2)}
.lt .fp.free{color:#137F97;border-color:rgba(19,127,151,.45);background:rgba(26,157,184,.1)}
.lt .fp.paid{color:#9B2F5F;border-color:rgba(178,63,114,.45);background:rgba(178,63,114,.08)}
.kicker .fp{margin-bottom:2px}
/* storyboard shown whole, not in a phone */
.fshot.board{display:block}
.sbframe{background:#fff;border-radius:16px;padding:10px;box-shadow:0 22px 54px rgba(28,49,68,.28)}
.sbframe img{display:block;width:100%;height:auto;border-radius:9px}
#features .setgrid,.sec .setgrid{margin-top:clamp(36px,4.5vw,56px)}
#solution .fc,#digital .fc{background:var(--navy-c)}
#solution .threecard{margin-top:clamp(30px,3.6vw,44px)}
.smallhelp{margin-top:26px!important;font-size:15px!important}
.smallhelp b{font-weight:700;color:#fff}
/* pricing */
.packrow{display:flex;align-items:center;justify-content:center;gap:clamp(14px,3vw,30px);margin-top:clamp(28px,3.4vw,44px)}
.pack{background:var(--navy-c);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:18px 34px;text-align:center;min-width:140px}
.pack b{display:block;font-size:clamp(34px,5vw,50px);font-weight:700;letter-spacing:-.03em;line-height:1;color:var(--tealL)}
.pack span{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#adc2ce;font-weight:700}
.packeq{font-size:32px;font-weight:700;color:var(--lavL)}
.freelist{max-width:760px;margin:clamp(28px,3.4vw,40px) auto 0;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 36px}
@media (max-width:700px){.freelist{grid-template-columns:minmax(0,1fr)}}
.lt .ticks li{color:var(--ink)}
.ptable.dk th{color:var(--tealL)}
.ptable.dk td{border-top-color:rgba(255,255,255,.16);color:#eaf1f4}
.ptable.dk tr.tot td{background:rgba(26,157,184,.28)}
/* team: partner logos in place of the role icon */
.tcard .tico.logo{background:none;padding:0;overflow:hidden;border-radius:10px;text-decoration:none}
.tcard .tico.logo img{width:100%;height:100%;object-fit:contain;display:block;background:#fff}
.tcard .trole{font-size:12px;font-weight:700;letter-spacing:.04em;color:var(--tealL);margin-top:3px}
.tcard .tw{margin-top:9px}


/* ---- 14 Dec 2026, third pass ---- */
/* screenshots are links to the screen they show */
a.phone,a.sbframe{display:block;text-decoration:none;color:inherit;transition:transform .2s}
a.phone:hover,a.sbframe:hover{transform:translateY(-4px)}
a.phone:focus-visible,a.sbframe:focus-visible,a.ctaphone:focus-visible{outline:3px solid var(--tealL);outline-offset:5px}
/* hero: the teal and lavender card is square to the phone and reads as a wide border */
.heroshot{padding:clamp(20px,2.6vw,32px);background:linear-gradient(150deg,#1DA7C3 0%,#8681B7 100%);border-radius:46px;
  box-shadow:0 30px 70px rgba(0,0,0,.35)}
.heroshot::before{content:none}
.heroshot .phone{border-color:rgba(255,255,255,.55);box-shadow:0 14px 34px rgba(11,20,28,.4)}
#hero .bigclaim{font-size:clamp(38px,5.4vw,64px);line-height:1.08}
#hero .herosub{font-size:clamp(18px,2.2vw,22px);max-width:34em}
/* the solution: home screen on the left, three features on the right */
.solgrid{display:grid;grid-template-columns:minmax(0,290px) minmax(0,1fr);gap:clamp(32px,5.5vw,80px);align-items:center;margin-top:clamp(34px,4.4vw,54px)}
.solshot .phone{max-width:290px;margin:0 auto}
.solfeats{display:grid;gap:16px}
#digital .fc{display:flex;gap:20px;align-items:flex-start;text-align:left;padding:24px 26px}
#digital .fc .fcico{margin:0;flex:none;width:54px;height:54px}
#digital .fc h4{font-size:21px}
#digital .fc p{font-size:15.5px;margin-top:6px}
.fscta.left{justify-content:flex-start;margin-top:10px}
@media (max-width:860px){.solgrid{grid-template-columns:minmax(0,1fr)}.solshot .phone{max-width:250px}}
/* features: story sets as a bulleted list, and the closing call to action */
.setlinks{margin:18px 0 0 22px;display:grid;gap:7px}
.setlinks li{font-size:17px;line-height:1.4}
.setlinks li::marker{color:var(--teal)}
.setlinks a{font-weight:700;color:#137F97;text-decoration:none}
.setlinks a:hover{color:var(--navy)}
.setlinks span{font-size:13.5px;color:#6A8294;margin-left:6px}
.ctacard{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(24px,4vw,56px);align-items:end;
  border-radius:30px;background:linear-gradient(135deg,#1A9DB8 0%,#4F86B3 50%,#8681B7 100%);
  padding:clamp(34px,5vw,64px) clamp(26px,5vw,64px) 0;overflow:hidden;box-shadow:0 26px 70px rgba(0,0,0,.35)}
.ctacard .ctatxt{align-self:center;padding-bottom:clamp(34px,5vw,64px)}
.ctacard .kicker{color:#fff;opacity:.9}
.ctacard h2{text-align:left;margin:0;font-size:clamp(30px,4.4vw,48px);text-wrap:balance}
.ctacard .ctatxt>p{font-size:clamp(17px,2vw,19px);line-height:1.55;color:#f2f8fa;margin-top:16px;max-width:36em;text-wrap:pretty}
.ctabtns.left{justify-content:flex-start}
.ctacard .ontheway{font-size:14px;color:#e4f0f5;margin-top:24px;line-height:1.55}
.ctacard .ontheway b{color:#fff}
.ctaphone{display:block;width:100%;max-width:290px;margin:0 auto;height:clamp(300px,32vw,400px);overflow:hidden;align-self:end}
.ctaphone .phone{border-bottom-left-radius:0;border-bottom-right-radius:0;border-bottom:0;box-shadow:none;padding-bottom:0}
.ctaphone .phone img{border-bottom-left-radius:0;border-bottom-right-radius:0}
@media (max-width:860px){.ctacard{grid-template-columns:minmax(0,1fr)}.ctaphone{height:290px;max-width:250px}}
/* pricing: one table, free first, then credits */
.ptablebox{max-width:680px;margin:0 auto;background:#fff;border:1px solid rgba(28,49,68,.28);border-radius:16px;padding:6px clamp(16px,3vw,30px) 10px}
.ptable.big{margin:0;font-size:clamp(16px,2vw,18px)}
.ptable.big tr.sep td{border-top:2px solid rgba(28,49,68,.35)}
.ptable.big th{padding:16px 0 12px;font-size:clamp(14px,1.8vw,16px);font-weight:800;letter-spacing:.1em;color:var(--navy);border-bottom:2px solid var(--navy)}
.ptablebox + .ptablebox{margin-top:clamp(24px,3vw,36px)}
.ptable.big td{padding:12px 0}
.ptable.big td:last-child{color:var(--ink)}
.ptable.big td.fr{color:var(--ink)}
.ptnote{max-width:680px;margin:clamp(20px,2.6vw,28px) auto 0;font-size:clamp(16px,2vw,18px);line-height:1.6;color:var(--ink-s)}
.ptable tr.grp td{border-top:0;padding:30px 0 8px;text-align:left!important}
.ptable tbody tr.grp:first-child td{padding-top:14px}
.packrow.left{justify-content:flex-start;margin:22px 0 24px}
.ftxt p.fine{font-size:14px;opacity:.8}
.ctabtns.left{margin-top:22px}
/* footer: page links, and the home page's notes in small type */
.flinks{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:20px;padding-top:20px;border-top:1px solid rgba(255,255,255,.12)}
.flinks a{font-size:14px;font-weight:600;text-decoration:none;color:#bcd0dc}
.flinks a:hover{color:#fff;text-decoration:underline}
.fnotes{margin-top:22px;padding-top:20px;border-top:1px solid rgba(255,255,255,.12)}
.fnh{font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:#8CA5B4;margin-bottom:8px}
.fnotes .fnlist{max-width:none;margin:0;padding-left:18px}
.fnotes .fnlist li{font-size:11.5px;line-height:1.6;color:#8CA5B4;margin-bottom:6px}
.fnotes .fnlist li:target{color:#dbe7ec}
.fnotes .fnback{color:var(--tealL)}
#rep .sub{text-align:left;max-width:60ch}
#rep .sub + .sub{margin-top:18px}
#rep h2 + .sub{margin-top:28px}
.repcall{display:flex;align-items:center;gap:18px;max-width:760px;margin:clamp(26px,3.2vw,38px) auto 0;padding:18px 22px;border-radius:18px;
  background:linear-gradient(135deg,rgba(134,129,183,.34),rgba(26,157,184,.28));border:1px solid rgba(176,172,217,.65);box-shadow:0 14px 40px rgba(0,0,0,.25)}
.rcico{flex:none;width:50px;height:50px;border-radius:14px;background:var(--lav);display:flex;align-items:center;justify-content:center}
.rctxt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;text-align:left}
.rctxt>b{font-size:clamp(18px,2.4vw,22px);font-weight:700;color:#fff;line-height:1.25}
.rctxt span{font-size:clamp(15px,1.8vw,17px);color:#e3ecf1;line-height:1.5}
.rctxt span b{color:#fff}
.rcbtn{flex:none;background:#fff;color:#4A4580;padding:11px 20px}
.rcbtn:hover{background:#eeedf7}
@media (max-width:620px){.repcall{flex-wrap:wrap;padding:18px}.rctxt{flex-basis:calc(100% - 70px)}.rcbtn{width:100%;justify-content:center}}
/* about: partner logo with its name beside it, role styled like the other roles */
.orgrow{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.orgrow .tico{margin-bottom:0;flex:none}
.orgname{font-size:17px;font-weight:700;line-height:1.2;color:#eaf1f4;text-decoration:none}
.orgname:hover{text-decoration:underline}
/* ---- 15 Dec 2026: restructure (home teasers, Story Groups, For Crafters, Biblify page) ---- */
.pillars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:clamp(32px,4vw,48px)}
a.pil{display:flex;gap:16px;align-items:flex-start;background:var(--navy-c);border:1px solid rgba(255,255,255,.16);border-radius:15px;padding:22px;text-decoration:none;color:inherit;transition:transform .15s,border-color .15s}
a.pil:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.4)}
a.pil:focus-visible{outline:3px solid var(--tealL);outline-offset:3px}
.pil .pico{width:48px;height:48px;flex:none;border-radius:13px;display:flex;align-items:center;justify-content:center}
.pil h4{font-size:20px;font-weight:680;color:#eaf1f4;line-height:1.2}
.pil p{font-size:14.5px;line-height:1.55;color:#adc2ce;margin-top:6px}
@media (max-width:900px){.pillars{grid-template-columns:minmax(0,1fr)}}
.stack3{display:grid;gap:12px;width:100%;max-width:460px}
.look{background:#fff;border:1px solid rgba(28,49,68,.16);border-left:6px solid var(--teal);border-radius:14px;padding:16px 18px}
.look.up{border-left-color:var(--lav)}.look.ahead{border-left-color:var(--pink)}
.look b{display:block;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink)}
.look span{display:block;font-size:15.5px;line-height:1.5;color:var(--ink-s);margin-top:4px}
.quals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;width:100%}
.qual{background:var(--navy-c);border:1px solid rgba(255,255,255,.16);border-radius:15px;padding:20px 18px;color:#fff}
.qual .qico{width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center}
.qual b{display:block;font-size:17px;font-weight:700;color:#fff;margin-top:12px}
.qual span{display:block;font-size:14px;line-height:1.5;color:#c2d4de;margin-top:4px}
@media (max-width:460px){.quals{grid-template-columns:minmax(0,1fr)}}
.sgsteps{list-style:none;counter-reset:s;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:980px;margin:clamp(28px,4vw,44px) auto 0}
.sgsteps li{counter-increment:s;position:relative;background:#fff;border:1px solid rgba(28,49,68,.16);border-radius:15px;padding:18px 20px 18px 68px}
.sgsteps li::before{content:counter(s);position:absolute;left:18px;top:17px;width:34px;height:34px;border-radius:50%;background:var(--teal);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}
.sgsteps b{display:block;font-size:18px;font-weight:700;color:var(--ink)}
.sgsteps span{display:block;font-size:15px;line-height:1.55;color:var(--ink-s);margin-top:3px}
.sec:not(.lt) .sgsteps li{background:var(--navy-c);border-color:rgba(255,255,255,.16)}
.sec:not(.lt) .sgsteps b{color:#fff}.sec:not(.lt) .sgsteps span{color:#c2d4de}
.sgsteps.k li::before{background:var(--pink)}
@media (max-width:760px){.sgsteps{grid-template-columns:minmax(0,1fr)}}
.qlist{list-style:none;counter-reset:q;display:grid;gap:10px;width:100%;max-width:520px}
.qlist li{counter-increment:q;position:relative;background:var(--navy-c);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:15px 18px 15px 58px;font-size:16px;line-height:1.45;color:#eaf1f4}
.qlist li::before{content:counter(q);position:absolute;left:16px;top:13px;width:30px;height:30px;border-radius:50%;background:var(--lav);color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}
.crumb{display:inline-block;font-size:14px;font-weight:700;color:var(--tealL);text-decoration:none;margin-bottom:18px}
.crumb:hover{text-decoration:underline}
.btn.lineD{border-color:rgba(28,49,68,.45);color:var(--ink)}.btn.lineD:hover{background:rgba(28,49,68,.07)}
.ftxt .ctabtns.left .btn.primary{color:#fff}
/* 15 Dec 2026, third pass: light hero on the Biblify page, features as tiles */
.ftiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(32px,4vw,52px);margin-top:clamp(30px,4vw,48px)}
.ftile{background:#fff;border:1px solid rgba(28,49,68,.14);border-radius:22px;padding:clamp(22px,2.4vw,30px);display:flex;flex-direction:column;gap:22px;scroll-margin-top:84px;box-shadow:0 2px 0 rgba(28,49,68,.04)}
.ftile .ftxt h3{font-size:clamp(22px,2.2vw,26px);margin-bottom:10px;line-height:1.2}
.ftile .ftxt p{font-size:16px;margin-bottom:10px}
.ftile .ftxt .kicker{margin-bottom:10px}
.ftile .ticks{margin-top:12px;gap:7px}
.ftile .ticks li{font-size:15.5px}
.ftile .setlinks{margin:12px 0 0 20px;gap:4px}.ftile .setlinks li{font-size:15.5px}
.ftile .fshot{order:-1;background:#EAF0F4;border-radius:16px;padding:24px 18px;align-items:center}
.ftile .fshot .phone{max-width:230px;margin:0 auto}
.ftile.board{grid-column:1/-1;flex-direction:row;align-items:center;gap:clamp(24px,4vw,52px)}
.ftile.board .ftxt{flex:0 0 32%}
.ftile.board .fshot{order:0;flex:1;padding:clamp(18px,2.4vw,30px)}
@media (max-width:1000px){
  .ftiles{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ftile:last-child{grid-column:1/-1}
}
@media (max-width:700px){
  .ftiles{grid-template-columns:minmax(0,1fr)}
  .ftile.board{flex-direction:column;align-items:stretch}
  .ftile.board .ftxt{flex:none}
  .ftile.board .fshot{order:-1}
}
/* features on navy: the tiles are white, so their text uses the light-section colors */
.sec .ftile h3{color:var(--ink)}
.sec .ftile .ftxt p,.sec .ftile .ftxt li{color:var(--ink-s)}
.sec .ftile .kicker{color:#137F97}
.sec .ftile .fp.free{color:#137F97;border-color:rgba(19,127,151,.45);background:rgba(26,157,184,.1)}
.sec .ftile .fp.paid{color:#9B2F5F;border-color:rgba(178,63,114,.45);background:rgba(178,63,114,.08)}
.numlist{list-style:none;counter-reset:n;display:grid;gap:10px;margin-top:14px}
.numlist li{counter-increment:n;position:relative;padding-left:32px;font-size:15.5px;line-height:1.55;color:var(--ink-s)}
.numlist li::before{content:counter(n);position:absolute;left:0;top:.1em;width:22px;height:22px;border-radius:50%;background:var(--teal);color:#fff;font-weight:700;font-size:12.5px;display:flex;align-items:center;justify-content:center}
/* build tiles on a light section */
.lt .eqc{background:#fff;border-color:rgba(28,49,68,.16)}
.lt .eqc b{color:var(--ink)}.lt .eqc span{color:var(--ink-s)}
.lt .eqo{color:#137F97}
.lt .eqc.res{background:var(--teal);border-color:var(--teal)}.lt .eqc.res b{color:#fff}
/* 15 Dec 2026, second pass */
.credh{text-align:center;font-size:clamp(22px,3vw,30px);font-weight:700;color:var(--ink);margin:clamp(40px,5vw,60px) 0 0;line-height:1.2}
.sgwheel{max-width:420px;margin:clamp(26px,4vw,40px) auto 0}
.sgwheel img{width:100%;height:auto;display:block}
#sg-process{padding-top:clamp(34px,4vw,50px)}
.qwrap{max-width:680px}
.qwrap .qh{font-size:clamp(24px,3.2vw,32px);font-weight:700;color:#fff;margin:0 0 10px;line-height:1.2}
.qwrap .qp{font-size:16.5px;line-height:1.6;color:#c2d4de;margin-bottom:20px}
.qwrap .qlist{max-width:none}
.qlist.t li::before{background:var(--teal)}
.qwrap .ontheway{font-size:15px;color:#c2d4de;margin-top:clamp(28px,4vw,40px);line-height:1.55;text-align:center}
.mk{font-style:normal;color:#137F97}
.mk.kill{color:#E8799F}
.quals.q4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:1100px;margin:clamp(28px,4vw,44px) auto 0}
@media (max-width:980px){.quals.q4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:460px){.quals.q4{grid-template-columns:minmax(0,1fr)}}
.sgsteps i{display:block;font-style:normal;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:#E8799F;margin-top:8px}
.sgsteps i+span{margin-top:2px}
/* Bible text vs crafted story */
.hl-faithful{background:#fef08a}.hl-understandable{background:#bae6fd}.hl-natural{background:#bbf7d0}.hl-interesting{background:#fed7aa}
mark{color:inherit;padding:0 1px;border-radius:2px}
.legend-grid{display:grid;grid-template-columns:auto auto;align-items:center;gap:8px 16px;justify-content:center;margin:clamp(24px,3vw,32px) 0 clamp(26px,3vw,36px)}
.legend-pill{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:4px 12px;font-size:13px;font-weight:700;white-space:nowrap;justify-self:end}
.legend-pill.hl-faithful{color:#92400e}.legend-pill.hl-understandable{color:#1e40af}.legend-pill.hl-natural{color:#166534}.legend-pill.hl-interesting{color:#9a3412}
.legend-desc{font-size:14px;color:#374151;justify-self:start}
.cmpgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;max-width:1040px;margin:0 auto}
.cmpcol{background:#fff;border:1px solid rgba(28,49,68,.2);border-radius:14px;padding:clamp(18px,2.4vw,26px)}
.cmphead{display:flex;align-items:baseline;gap:8px}
.cmphead b{font-size:17px;color:var(--ink)}
.wcount{background:#f0f0f0;border-radius:999px;padding:2px 9px;font-size:12px;color:#6b7280}
.cmpref{font-size:12.5px;color:#6b7280;margin:3px 0 16px}
.cmptext p{font-size:15px;line-height:1.7;color:#4b5563;margin-bottom:14px}
.cmptext p:last-child{margin-bottom:0}
.cmpmore{text-align:center;margin-top:10px;display:none}
.read-more-btn{background:none;border:0;color:#137F97;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;padding:4px 0}
@media (max-width:760px){
  .cmpgrid{grid-template-columns:minmax(0,1fr)}
  .cmptext{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
  .cmptext.expanded{display:block;overflow:visible}
  .cmpmore{display:block}
  .legend-grid{grid-template-columns:minmax(0,auto) minmax(0,auto);gap:8px 10px}
  .legend-desc{font-size:13px}
}
.internalize{background:#f0f9ff;border-left:4px solid var(--teal);border-radius:10px;padding:clamp(20px,3vw,28px) clamp(20px,3.4vw,34px);max-width:740px;margin:clamp(30px,4vw,44px) auto 0}
.internalize h3{font-size:clamp(20px,2.6vw,24px);font-weight:700;color:var(--navy);margin:0 0 10px}
.internalize p{font-size:15.5px;line-height:1.7;color:#4b5563;margin-bottom:20px}
.internalize-btn{display:inline-block;background:#fff;border:2px solid var(--teal);color:#137F97;border-radius:9px;padding:10px 20px;font-weight:700;font-size:15px;text-decoration:none;transition:background .15s,color .15s}
.internalize-btn:hover{background:var(--teal);color:#fff}


`;


/* What exists today, counted from the files rather than typed, so it cannot drift. */
const N_STORIES = storyData.stories.length;
const N_AUDIO = fs.readdirSync('assets/story-audio').filter(f => f.endsWith('.mp3')).length;
const N_BOARDS = fs.readdirSync('assets/story-boards').filter(f => f.endsWith('.webp')).length;
const N_SETS = SETS.length;
const BIB = n => ap(`assets/biblify/${n}.webp`);
const STORY_LINK = `${BIBLIFY}/story/the-samaritan-woman`;
const SHOT_LINK = { 'group-mode': STORY_LINK, 'home-sets': `${BIBLIFY}/`, 'custom-steps': `${BIBLIFY}/create/questions`, 'persecution': `${BIBLIFY}/library`,
  'commands': `${BIBLIFY}/set/commands-of-christ`, 'create-story': `${BIBLIFY}/create/story`, 'notes': STORY_LINK, 'topics': `${BIBLIFY}/search`,
  'privacy': `${BIBLIFY}/settings/security`, 'create-tab': `${BIBLIFY}/create` };
/* every screenshot opens the screen it shows, in Biblify */
const phone = (n, alt, lazy = true) => `<a class="phone" href="${SHOT_LINK[n]}" target="_blank" rel="noopener" aria-label="Open this screen in Biblify"><img src="${BIB(n)}" alt="${alt}" width="640" height="1385"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}></a>`;
const mailrow = (cls = '') => `<div class="mailrow ${cls}"><span class="mailaddr">${HELLO}</span><button type="button" class="copybtn" data-copy="${HELLO}">Copy address</button></div>`;


const board = ap('assets/story-boards/the-samaritan-woman.webp');
const numlist = a => `<ol class="numlist">${a.map(t => `<li>${t}</li>`).join('')}</ol>`;
const ticks = a => `<ul class="ticks">${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
const setLinks = `<ul class="setlinks">${SETS.map(([, name, id]) => `<li><a href="${BIBLIFY}/set/${id}" target="_blank" rel="noopener">${name}</a></li>`).join('')}</ul>`;
const FEATS = [
  { id: 'group-mode', fp: 'Free', title: 'Group Mode (DBS)',
    body: `<p>Turn on Group Mode to turn Biblify into an audio-based DBS app following the &ldquo;Three Thirds&rdquo; meeting format of Look Back, Look Up, Look Ahead.</p>`,
    shot: phone('group-mode', 'Biblify in Group Mode, showing step 11 of 15 and a discussion question') },
  { id: 'custom-steps', fp: 'Paid', title: 'Custom Group Mode Steps',
    body: `<p>Create your own Group Mode steps, then share them with your group or network.</p>${numlist(['Reorder, reword, delete or add steps.', 'Add audio.'])}`,
    shot: phone('custom-steps', 'The Biblify editor for new Group Mode steps, with Worship, Highs and Lows and Accountability under Look Back') },
  { id: 'story-sets', fp: 'Free', title: 'Story sets',
    body: `<p>Biblify has ${N_SETS} prebuilt story sets that you can use as is or customize in your own playlist.</p>${setLinks}`,
    shot: phone('home-sets', 'The Biblify home screen, showing ten featured story sets') },
  { id: 'playlists', fp: 'Free', title: 'Custom Playlists',
    body: `<p>Create custom shareable playlists for:</p>${ticks(['a discipleship path', 'leadership development', 'evangelism', 'Commands of Christ', 'your kids'])}`,
    shot: phone('persecution', 'A Biblify playlist called Persecution, with The Gold Statue, The Apostles Persecuted, Stephen is Martyred, Growth and Persecution, and Paul and Silas Escape from Prison') },
  { id: 'commands', fp: 'Free', title: 'Commands of Christ',
    body: `<p>Stories opened from the Commands of Christ playlist include a command verse before the story. You can also create new stories with a command attached to them.</p>`,
    shot: phone('commands', 'A story opened from the Commands of Christ playlist, showing the command Go and Tell and its verse, Mark 16:15, before the story of the Samaritan woman') },
  { id: 'create', fp: 'Paid', title: 'Craft a new story',
    body: `<p>Biblify can craft a new story from any Bible passage that you choose (e.g. Paul in Malta from Acts 28:1-10). You can edit the crafted text. Once you are happy with it, Biblify will add audio and create a story image.</p>`,
    shot: phone('create-story', 'The Biblify screen for crafting a new story from Luke 15:1-7, with a Craft the story button') },
  { id: 'notes', fp: 'Free', title: 'Notes',
    body: `<p>Write notes or record an audio note to keep track of what you are learning about God and man, how you will apply what you are learning, and who you will tell the story to.</p>`,
    shot: phone('notes', 'A Biblify note being written in answer to the group question about what the story teaches about God or Jesus') },
  { id: 'storyboards', fp: 'Free', title: 'Storyboards', cls: 'board',
    body: `<p>Storyboards help you internalize the scenes of a story to help you remember and retell the story. You can also print them out to keep your audience focused.</p>`,
    shot: `<a class="sbframe" href="${STORY_LINK}" target="_blank" rel="noopener" aria-label="Open this story and its storyboard in Biblify"><img src="${board}" alt="A fifteen-panel storyboard of the story of the Samaritan woman at the well, drawn with stick figures and no words" width="1535" height="1024" loading="lazy"></a>` },
  { id: 'topics', fp: 'Free', title: 'Topics',
    body: `<p>Stories are tagged by topic so that you can do topical studies on:</p>${ticks(['money', 'exorcisms', 'humility', 'leadership', 'spiritual warfare', 'persecution', 'suffering and grief', '...and many more!'])}`,
    shot: phone('topics', 'The Biblify search screen, with story types such as Parables, Teachings, Miracles and Healings') },
  { id: 'privacy', fp: 'Free', title: 'Privacy and Security',
    body: `<p>For users in sensitive contexts:</p>${ticks(['Anonymous accounts', 'Incognito mode', 'Turn off analytics', 'Clear history', 'Clear story progress', 'Delete all notes'])}`,
    shot: phone('privacy', 'The Biblify Privacy and Security settings, with switches for Incognito and Analytics') },
];

const HERO_SUB = 'Biblify is an audio-based, customizable DBS app of over 150 Bible stories.';
const heroSection = (h1, ghost, shot = ['group-mode', 'Biblify playing the story of Creation in Group Mode, with a discussion question on screen']) => `
<section class="sec-hero">
  <div id="hero">
    <div class="tmap" aria-hidden="true"><svg viewBox="0 0 ${W.w} ${W.h}"><path d="${W.world}"/></svg></div>
    <div class="wrap herogrid">
      <div class="herotext">
        <h1 class="bigclaim">${h1}</h1>
        <p class="herosub">${HERO_SUB}</p>
        <div class="herobtns">
          <a class="btn primary" href="${BIBLIFY}" target="_blank" rel="noopener">Open Biblify</a>
          <a class="btn ghost" href="${ghost[0]}">${ghost[1]}</a>
        </div>
      </div>
      <div class="heroshot">${phone(shot[0], shot[1], false)}</div>
    </div>
  </div>
</section>`;

const ctaCard = ({ id, dark = false, h2, p = 'Listening is free. There is nothing to install and no account to make.', second = '', after = '', shot = 'group-mode' }) => `
<section class="sec${dark ? '' : ' paper lt'}" id="${id}">
  <div class="wrap">
    <div class="ctacard">
      <div class="ctatxt">
        <div class="kicker">Try it yourself</div>
        <h2>${h2}</h2>
        ${p ? `<p>${p}</p>` : ''}
        <div class="ctabtns left">
          <a class="btn solid" href="${BIBLIFY}" target="_blank" rel="noopener">${ic('globe', 18, '#12657A')} Open Biblify</a>
          ${second}
        </div>
        ${after}
      </div>
      <a class="ctaphone" href="${BIBLIFY}" target="_blank" rel="noopener" aria-label="Open Biblify"><div class="phone"><img src="${BIB(shot)}" alt="" width="640" height="1385" loading="lazy"></div></a>
    </div>
  </div>
</section>`;

const S = {
  hero: heroSection('Introducing Biblify', ['biblify/', 'Learn more']),
  bhero: heroSection('Biblify', ['biblify/languages/', 'See the languages'], ['home-sets', 'The Biblify home screen, showing the featured story sets']),

  where: `
<section class="sec white lt" id="need">
  <div class="wrap">
    <h2>The Need</h2>
    <p class="sub">Even though the Bible has been translated into hundreds of languages, <b class="cl-pink">739 million</b> people still cannot read it, and <b class="cl-teal">5.7 billion</b> people would rather listen to the Bible than read it.${ref('need')}</p>
    <p class="sub" style="margin-top:28px"><b>More than half of the world's illiterate adults live in the 10 countries below.</b>
      <span class="cl-pink">8 are in the 10/40 Window.${ref('ten')}</span>
      <span class="cl-teal">9 will be covered by Biblify.</span></p>
    <svg class="mapsvg t10map" viewBox="0 0 ${W.w} ${W.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="World map highlighting the ten countries with the most illiterate adults">
      <path class="land" d="${W.world}"/>${t10shapes}<g class="t10labels">${t10labels}</g></svg>
    <ol class="t10list">${W.top10.map(t => `<li><span class="tn">${t.name}</span><span class="tv">${t.m}M</span></li>`).join('')}
      <li class="ttot"><span class="tn">Total</span><span class="tv">${W.top10.reduce((a, b) => a + b.m, 0)}M</span></li></ol>
  </div>
</section>`,

  solution: `
<section class="sec" id="solution">
  <div class="wrap">
    <h2>The Solution</h2>
    <p class="sub"><b>Bible storying.</b> People who learn by listening have always passed on what matters through stories. Bible storying does the same with Scripture: a story is crafted from a Bible passage, told aloud, retold by everyone in a small group, and talked through until it changes how they live.</p>
    <div class="pillars">
      <a class="pil" href="#story-groups"><div class="pico i-lav">${ic('users', 24, '#fff')}</div><div><h4>Story Groups</h4><p>Small groups hear a story, retell it, and talk it through.</p></div></a>
      <a class="pil" href="#for-crafters"><div class="pico i-pink">${ic('pencil-line', 24, '#fff')}</div><div><h4>For Crafters</h4><p>Turn a Bible passage into a story that can be heard once and retold.</p></div></a>
      <a class="pil" href="#digital"><div class="pico i-teal">${ic('headphones', 24, '#fff')}</div><div><h4>Biblify</h4><p>Bible storying on your phone: the stories, the audio and the group questions.</p></div></a>
    </div>
  </div>
</section>

<section class="sec paper lt" id="story-groups">
  <div class="wrap ftr">
    <div class="ftxt">
      <div class="kicker">Story Groups</div>
      <h3>A small group, a story and a few good questions</h3>
      <p>A Story Group is a small gathering of friends, family or believers who hear a Bible story, retell it to each other, and talk it through. Anyone can lead one, and no one needs to read.</p>
      <p>The same simple process works with every story, from the first meeting to the hundredth.</p>
      <div class="ctabtns left"><a class="btn primary" href="story-groups/">How a Story Group works</a></div>
    </div>
    <div class="fshot"><div class="stack3">
      <div class="look"><b>Look back</b><span>How did you obey what you learned? Who did you tell?</span></div>
      <div class="look up"><b>Look up</b><span>What does this story teach us about God? About people?</span></div>
      <div class="look ahead"><b>Look ahead</b><span>What will you do? Who will you tell?</span></div>
    </div></div>
  </div>
</section>

<section class="sec" id="for-crafters">
  <div class="wrap ftr rev">
    <div class="ftxt">
      <div class="kicker">For Crafters</div>
      <h3>Craft stories that people can hear once and retell</h3>
      <p>Crafting turns a Bible passage into a story that can be told aloud. A well-crafted story stays faithful to the text, and it is clear, natural and interesting to listen to.</p>
      <p>It takes practice, and a few simple rules make it much easier.</p>
      <div class="ctabtns left"><a class="btn primary" href="for-crafters/">Learn to craft stories</a></div>
    </div>
    <div class="fshot"><div class="quals">
      <div class="qual"><div class="qico i-teal">${ic('book-open', 22, '#fff')}</div><b>Faithful</b><span>Accurate to Scripture, with nothing added.</span></div>
      <div class="qual"><div class="qico i-lav">${ic('ear', 22, '#fff')}</div><b>Understandable</b><span>Clear the first time it is heard.</span></div>
      <div class="qual"><div class="qico i-pink">${ic('mic', 22, '#fff')}</div><b>Natural</b><span>Sounds like speech, not reading aloud.</span></div>
      <div class="qual"><div class="qico i-teal">${ic('zap', 22, '#fff')}</div><b>Interesting</b><span>Concrete words and scenes you can picture.</span></div>
    </div></div>
  </div>
</section>

<section class="sec paper lt" id="digital">
  <div class="wrap">
    <div class="kicker" style="text-align:center">The Bible Storying app</div>
    <h2>Biblify</h2>
    <p class="sub"><b>Biblify</b> is a customizable Discovery Bible Study (DBS) app of over 150 Bible stories, crafted for illiterate and oral-preference learners.</p>
    <div class="solgrid">
      <div class="solshot">${phone('home-sets', 'The Biblify home screen, showing the featured story sets')}</div>
      <div class="solfeats">
        <div class="fc"><div class="fcico i-teal">${ic('headphones', 26, '#fff')}</div><div><h4>Listen</h4>
          <p>Pick a story set, press play, and listen. Every story is a minute or two, told the way it would be told around a fire.</p></div></div>
        <div class="fc"><div class="fcico i-lav">${ic('users', 26, '#fff')}</div><div><h4>Lead a group</h4>
          <p>Group Mode follows each story with discussion questions, one at a time, in the Look Back, Look Up, Look Ahead pattern of a Discovery Bible Study.</p></div></div>
        <div class="fc"><div class="fcico i-pink">${ic('pencil-line', 26, '#fff')}</div><div><h4>Make your own</h4>
          <p>Write your own stories, group steps and playlists, and share them with a link. That is a Discovery Bible Study app built for your people.</p></div></div>
        <div class="fscta left"><a class="btn primary" href="biblify/">${ic('layout-grid', 18, '#fff', 2.2)} Learn about Biblify</a></div>
      </div>
    </div>
  </div>
</section>`,

  langs: `
<section class="sec" id="languages">
  <div class="wrap">
    <a class="crumb" href="biblify/">&larr; Biblify</a>
    <h2>40 Languages</h2>
    <p class="sub">Biblify will be translated into 40 languages - ${w40} major 10/40 Window languages and ${40 - w40} massive trade languages covering ${fmtWord(totalNative)} people.</p>
    <div class="repcall">
      <div class="rcico">${ic('users', 24, '#fff')}</div>
      <div class="rctxt"><b>Want to be a language rep?</b><span>Email <b>${HELLO}</b> or read more below.</span></div>
      <a class="btn rcbtn" href="#rep">Read more</a>
    </div>
    <div class="lgrid" style="margin-top:clamp(34px,4vw,50px)">${gridCells}</div>
    <div class="legend">
      <span><i style="background:#63CBE0"></i><b>${w40} of 40</b> are 10/40 Window languages</span>
      <span style="color:#F2A7C2"><b style="color:#F2A7C2">French</b> reaches Francophone Africa. <b style="color:#F2A7C2">Korean</b> is spoken in North Korea.</span>
      <span>Silhouette shows the country with the most native speakers</span>
    </div>
  </div>
</section>`,

  map: `
<section class="sec paper lt" id="map">
  <div class="wrap">
    <h3 class="h3s" style="margin-top:0">Biblify's 40 languages on a map</h3>
    <p class="sub">Concentrated where literacy is lowest and unreached population is highest.</p>
    <svg class="mapsvg fortymap" viewBox="0 0 ${W.w} ${W.h}" preserveAspectRatio="xMidYMid meet" style="margin-top:22px" role="img" aria-label="World map showing the 40 languages sized by native speakers">
      <path class="land" d="${W.world}"/>${reach}${dots}</svg>
    <div class="legend">
      <span><i style="background:rgba(26,157,184,.7);border:1px solid #63CBE0"></i>10/40 Window language</span>
      <span><i style="background:rgba(134,129,183,.6);border:1px solid #B0ACD9"></i>Trade language</span>
      <span><i style="background:linear-gradient(90deg,#1A9DB8 50%,#B23F72 50%)"></i>Split circle: reaches far beyond its home country</span>
      <span>Circle area scaled to native speakers</span>
      <span class="ringnote" style="list-style:none">Dashed rings: <b class="pk">French</b> reaches Francophone Africa, <b class="pk">Korean</b> is spoken in North Korea</span>
    </div>
  </div>
</section>`,

  every: `
<section class="sec" id="every">
  <div class="wrap">
    <h3 class="h3s" style="margin-top:0">Not 40 languages. Every language.</h3>
    <p class="sub">A bilingual speaker of one of our 40 languages can easily take our pre-crafted stories and translate them into their minority language. This is far easier than crafting a new story directly from the Bible in that minority language.</p>
    <div class="flow">
      <div class="fnode"><div class="sk">Source</div><div class="st">Scripture</div></div>
      <div class="farrow" aria-hidden="true">${arrow()}</div>
      <div class="fnode"><div class="sk">We craft</div><div class="st">English</div></div>
      <div class="farrow" aria-hidden="true">${arrow()}</div>
      <div class="fnode hi"><div class="sk">We translate</div><div class="st">Nepali <em>(trade language)</em></div></div>
      <svg class="ffan" viewBox="0 0 600 74" preserveAspectRatio="none" aria-hidden="true">
        ${Array.from({ length: 15 }, (_, i) => `<line x1="300" y1="0" x2="${(20 + i * (560 / 14)).toFixed(1)}" y2="66"/>`).join('')}
        <path class="fhead" d="M292 0 h16 l-8 9 Z"/>
      </svg>
      <div class="fnode fan">
        <div class="sk">They translate</div>
        <div class="st"><b>120+</b> minority languages</div>
        <div class="chips">${['Nubri', 'Gurung', 'Tamang', 'Sherpa', 'Magar', 'Newar', 'Limbu', 'Rai', 'Thakali', 'Chepang', 'Rajbanshi', '+109 more']
          .map(n => `<span${n[0] === '+' ? ' class="more"' : ''}>${n}</span>`).join('')}</div>
        <p class="fannote">This same expansion happens behind all 40 languages.</p>
      </div>
    </div>
    <div class="nubri">
      <div class="nstat"><b>4</b>Nubri believers</div>
      <p class="ptext"><b>The Nubri Story</b> - At a recent Storying training, 10 stories were developed in only 5 days in 2 different minority languages using the Nepali trade language. All trainees confidently knew the 10 stories and began sharing them immediately, as well as training other believers to share the stories. In just 2 months, 10 people have believed from 3 different Tibetan Buddhist peoples! 4 are from the <a href="https://joshuaproject.net/people_groups/20782/NP" target="_blank" rel="noopener">Nubri</a> frontier people group.</p>
    </div>
  </div>
</section>`,

  process: `
<section class="sec deep" id="process">
  <div class="wrap">
    <h2>The Process</h2>
    <p class="sub">From start to finish.</p>
    <div class="pwrap">
      <svg class="snake" viewBox="0 0 1128 480" preserveAspectRatio="none" aria-hidden="true">
        <path d="M25 80 H1061 Q1113 80 1113 136 V184 Q1113 240 1061 240 H67 Q15 240 15 296 V344 Q15 400 67 400 H846"/>
        <circle cx="25" cy="80" r="23"/><circle cx="846" cy="400" r="23"/>
      </svg>
      <div class="pgrid">${stepTiles}</div>
    </div>
    <div class="secthead mid" style="margin-top:30px;margin-bottom:9px">Done by</div>
    <div class="legend" style="gap:22px;margin-top:0">
      <span><i style="background:#194957;border:1px solid rgba(255,255,255,.3)"></i>Technology coordinator</span>
      <span><i style="background:#4A452F;border:1px solid rgba(255,255,255,.3)"></i>Designer</span>
      <span><i style="background:#38375B;border:1px solid rgba(255,255,255,.3)"></i>English review team</span>
      <span><i style="background:#4A2440;border:1px solid rgba(255,255,255,.3)"></i>Local language review team</span>
      <span><b class="aidot">AI</b>&nbsp; assisted by AI</span>
    </div>
  </div>
</section>`,

  stack: `
<section class="sec paper lt">
  <div class="wrap">
    <h2>The Tech Stack</h2>
    <p class="sub">We use the following world-class tools for this world-changing project.</p>
    <div class="stack">
      <div class="scol"><div class="scolh">${STACK[0][0]}</div>
        ${STACK[0][1].map(([f, n, d]) => `<div class="stile"><img src="${L(f)}" alt="" loading="lazy"><div><div class="sn">${n}</div><div class="sd">${d}</div></div></div>`).join('')}
      </div>
      <div class="scol"><div class="scolh">${STACK[1][0]}</div>
        ${STACK[1][1].map(([f, n, d]) => `<div class="stile"><img src="${L(f)}" alt="" loading="lazy"><div><div class="sn">${n}</div><div class="sd">${d}</div></div></div>`).join('')}
      </div>
      <div class="scol"><div class="scolh">${STACK[2][0]}</div>
        ${STACK[2][1].map(([f, n, d]) => `<div class="stile"><img src="${L(f)}" alt="" loading="lazy"><div><div class="sn">${n}</div><div class="sd">${d}</div></div></div>`).join('')}
        <div class="scolh later">${STACK[3][0]}</div>
        ${STACK[3][1].map(([f, n, d]) => `<div class="stile"><img src="${L(f)}" alt="" loading="lazy"><div><div class="sn">${n}</div><div class="sd">${d}</div></div></div>`).join('')}
      </div>
    </div>
  </div>
</section>`,

  team: `
<section class="sec" id="team">
  <div class="wrap">
    <h2>The Team</h2>
    <p class="sub">Biblify is being built by <a class="inl" href="https://vmx.media" target="_blank" rel="noopener">VMX Media</a> in partnership with <a class="inl" href="https://e3storying.com" target="_blank" rel="noopener">e3 Storying</a>.</p>
    <div class="teamgrid">
      <div class="tcard"><div class="orgrow"><a class="tico logo" href="https://vmx.media" target="_blank" rel="noopener" aria-label="VMX Media"><img src="${L('vmx-media-logo')}" alt="" loading="lazy"></a><a class="orgname" href="https://vmx.media" target="_blank" rel="noopener">VMX Media</a></div><div class="tr">Technology coordinator</div>
        <div class="tw">Content pipeline, build, hosting and version tracking.</div><span class="tag t-have">filled</span></div>
      <div class="tcard"><div class="orgrow"><a class="tico logo" href="https://e3storying.com" target="_blank" rel="noopener" aria-label="e3 Storying"><img src="${L('e3-storying-logo')}" alt="" loading="lazy"></a><a class="orgname" href="https://e3storying.com" target="_blank" rel="noopener">e3 Storying</a></div><div class="tr">Storying Specialist</div>
        <div class="tw">Crafting, review, and theology.</div><span class="tag t-have">filled</span></div>
      <div class="tcard needed"><div class="tico">${ic('palette', 20)}</div><div class="tr">Graphic designer</div>
        <div class="tw">Vector storyboards and a reusable symbol library. Drawn once, used by all forty languages.</div><span class="tag t-need">needed</span></div>
      <div class="tcard needed"><div class="tico">${ic('users', 20)}</div><div class="tr">Language coordinator</div>
        <div class="tw">Keeps forty parallel review tracks moving. The role that decides whether this works.</div><span class="tag t-need">needed</span></div>
      <div class="tcard needed wide"><div class="tico">${ic('headphones', 20)}</div>
        <div><div class="tr">40+ local language reviewers</div>
        <div class="tw">Native speakers who read the story and the questions in their own language and say where they are wrong, wooden, or say something the Bible does not.</div>
        <span class="tag t-need">needed</span></div></div>
    </div>
    <h3 class="h3s">Wanted as advisors or team members</h3>
    <div class="advgrid">
      ${[['storytelling', 'Storying practitioners'], ['movement', 'Movement practitioners'],
         ['ai', 'Technology professionals'], ['translation', 'Translation experts']]
        .map(([f, n]) => `<div class="acard"><img src="${AV(f)}" alt="" loading="lazy"><div class="an">${n}</div></div>`).join('')}
    </div>
  </div>
</section>`,

  build: `
<section class="sec paper lt" id="build">
  <div class="wrap">
    <h2>Build your own DBS app</h2>
    <p class="sub">With Biblify you can create custom playlists of stories, add your own custom DBS steps, and create new stories, giving you a custom DBS app that you can share with the lost, your disciples, and leaders in your network.</p>
    <div class="eq">
      <div class="eqc"><div class="eqi i-teal">${ic('book-open', 22, '#fff')}</div><b>Bible Stories</b><span>Use our library or craft your own from any Bible passage.</span></div>
      <div class="eqo" aria-hidden="true">+</div>
      <div class="eqc"><div class="eqi i-lav">${ic('users', 22, '#fff')}</div><b>Group Mode (DBS Mode)</b><span>Use our built in DBS questions or add your own.</span></div>
      <div class="eqo" aria-hidden="true">+</div>
      <div class="eqc"><div class="eqi i-pink">${ic('list', 22, '#fff')}</div><b>Playlists</b><span>Put them in order and share them with one link.</span></div>
      <div class="eqo" aria-hidden="true">=</div>
      <div class="eqc res"><b>Your own DBS app</b></div>
    </div>
  </div>
</section>`,

  features: `
<section class="sec" id="features">
  <div class="wrap">
    <h2>Features</h2>
    <div class="ftiles">
${['group-mode', 'custom-steps', 'story-sets', 'playlists', 'commands', 'create', 'storyboards', 'notes', 'topics', 'privacy'].map(id => FEATS.find(f => f.id === id)).map(f => `      <article class="ftile${f.cls ? ' ' + f.cls : ''}" id="${f.id}">
        <div class="ftxt">
          <div class="kicker"><span class="fp ${f.fp.toLowerCase()}">${f.fp}</span></div>
          <h3>${f.title}</h3>
          ${f.body}
        </div>
        <div class="fshot${f.cls ? ' ' + f.cls : ''}">${f.shot}</div>
      </article>`).join('\n')}
    </div>
  </div>
</section>`,

  pricing: `
<section class="sec paper lt" id="pricing">
  <div class="wrap">
    <div class="kicker" style="text-align:center">Pricing</div>
    <h2>Biblify is free! (mostly)</h2>
    <p class="sub">Biblify is free for most users. The only things that cost money are crafting a new story, generating audio, or generating a story image.</p>
    <div class="ptablebox" style="margin-top:clamp(28px,4vw,44px)">
    <table class="ptable big">
      <thead><tr><th>Paid features</th><th>Cost</th></tr></thead>
      <tbody>
        <tr><td>Craft a new story</td><td>1 credit</td></tr>
        <tr><td>Generate new story image</td><td>2 credits</td></tr>
        <tr><td>Generate new story audio</td><td>3 credits</td></tr>
        <tr><td>Create new Group Mode steps</td><td>3 credits</td></tr>
      </tbody>
    </table>
    </div>
    <p class="ptnote">For example, creating a new story is 6 credits or $6 - 1 for the crafted story text, 3 for generating the audio, and 2 for the story image.</p>
    <h3 class="credh">Credits are sold in packs of 10 for $10 per pack</h3>
    <div class="packrow">
      <div class="pack"><b>10</b><span>credits</span></div>
      <div class="packeq" aria-hidden="true">=</div>
      <div class="pack"><b>$10</b><span>per pack</span></div>
    </div>
  </div>
</section>`,

  cta: ctaCard({ id: 'also', dark: true, h2: 'Open Biblify to build your own DBS app', p: '' }),

  groupsPage: `
<section class="sec" id="sg-top">
  <div class="wrap">
    <div class="kicker" style="text-align:center">Story Groups</div>
    <h2>How a Story Group Works</h2>
    <p class="sub">A simple process that anyone can lead.</p>
    <div class="sgwheel"><img src="${ap('assets/story-group-wheel.webp')}" alt="The Story Group process wheel: pray, then I tell twice, we tell, we act out, pair up and tell part, pair up and tell full, and I retell, with the words Tell, Like, God, Man and Obey around the edge" width="510" height="512" loading="lazy"></div>
  </div>
</section>

<section class="sec paper lt" id="sg-process">
  <div class="wrap">
    <ol class="sgsteps">
      <li><b>Pray</b><span>Open the gathering with prayer.</span></li>
      <li><b>Worship</b><span>Sing or worship together.</span></li>
      <li><b>Review</b><span>Reconnect with the last story. What did you learn? Can anyone retell it?</span></li>
      <li><b>Celebrate obedience</b><span>Share how you obeyed what you learned, and whether you told the story to anyone.</span></li>
      <li><b>New story</b><span>Hear the new story told or played twice, retell it piece by piece, then act it out.</span></li>
      <li><b>Practice</b><span>Retell half the story to a partner, then the whole story to someone new.</span></li>
      <li><b>Discussion questions</b><span>Talk it through with the same questions every time (below).</span></li>
      <li><b>Commissioning prayer</b><span>Decide who you will tell this story to, and pray for them.</span></li>
    </ol>
  </div>
</section>

<section class="sec" id="sg-questions">
  <div class="wrap qwrap">
    <h3 class="qh">Discussion Questions</h3>
    <p class="qp">These questions are the same for every story. Because they never change, anyone in the group can ask them, and everyone learns to think about a story the same way.</p>
    <ol class="qlist">
      <li>What did you like about that story?</li>
      <li>Is there anything you didn&rsquo;t understand or like about the story?</li>
      <li>What does this story teach us about God or Jesus?</li>
      <li>What does this story teach us about people?</li>
      <li>After hearing this story, is there anything you need to believe?</li>
    </ol>
    <h3 class="qh" style="margin-top:clamp(34px,5vw,52px)">Application Questions</h3>
    <ol class="qlist t">
      <li>After hearing this story, what do you need to do or change in your life?</li>
      <li>Who will you tell this story to? When will you tell them? Let&rsquo;s pray for them.</li>
    </ol>
    <p class="ontheway">Biblify's Group Mode walks a group through these steps, one at a time, with audio.</p>
  </div>
</section>

${ctaCard({ id: 'sg-cta', h2: 'Open Biblify and try out Group Mode.', p: 'You can also create your own custom Group Mode steps and questions on Biblify.' })}`,

  craftersPage: `
<section class="sec" id="cr-top">
  <div class="wrap">
    <div class="kicker" style="text-align:center">For Crafters</div>
    <h2>Craft stories that people can hear once and retell</h2>
    <p class="sub">Crafting turns a Bible passage into a story that can be told aloud. It stays faithful to the text, and it is clear, natural and easy to remember.</p>
  </div>
</section>

<section class="sec paper lt" id="cr-good">
  <div class="wrap">
    <h2>Four things that <em class="mk">make</em> a good story</h2>
    <p class="sub">These four principles guide every well-crafted Bible story.</p>
    <div class="quals q4">
      <div class="qual"><div class="qico i-teal">${ic('book-open', 22, '#fff')}</div><b>Faithful to Scripture</b><span>The story must accurately represent the biblical text. Nothing added. Just simplified.</span></div>
      <div class="qual"><div class="qico i-lav">${ic('ear', 22, '#fff')}</div><b>Understandable to Listeners</b><span>Every word should be immediately clear to someone hearing it for the first time.</span></div>
      <div class="qual"><div class="qico i-pink">${ic('mic', 22, '#fff')}</div><b>Natural Sounding</b><span>The story should sound like something a real person would say out loud, not read aloud.</span></div>
      <div class="qual"><div class="qico i-teal">${ic('zap', 22, '#fff')}</div><b>Interesting to Hear</b><span>Use vivid, concrete language and strong verbs that engage the listener and make the story memorable.</span></div>
    </div>
  </div>
</section>

<section class="sec" id="cr-killers">
  <div class="wrap">
    <h2>Five things that <em class="mk kill">kill</em> a good story</h2>
    <p class="sub">Avoid these killers if you don't want to lose your audience.</p>
    <ol class="sgsteps k">
      <li><b>Too Long</b><i>Solution</i><span>Shoot for 1-3 minutes per story.<br>4 minutes max.</span></li>
      <li><b>Too Many Names</b><i>Solution</i><span>Use only people and place names that are essential to the story or story set.</span></li>
      <li><b>Speeches and Teachings</b><i>Solution</i><span>Summarize the main point or core teaching.</span></li>
      <li><b>Lists of 3 or more</b><i>Solution</i><span>Reduce to the most important 1 or 2 items.</span></li>
      <li><b>Christianese</b><i>Solution</i><span>Only use words the listener will know the first time they hear it.</span></li>
    </ol>
  </div>
</section>

<section class="sec white lt" id="cr-compare">
  <div class="wrap">
    <div class="kicker" style="text-align:center">Bible Text vs. Crafted Story</div>
    <h2>Jesus Heals the Paralytic</h2>
    <p class="sub">See how we crafted &ldquo;Jesus Heals the Paralytic&rdquo; below.</p>
    <div class="legend-grid">
      <span class="legend-pill hl-faithful"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#92400e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg> Faithful</span><span class="legend-desc">key theology preserved</span>
      <span class="legend-pill hl-understandable"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1e40af" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 0 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/></svg> Understandable</span><span class="legend-desc">simplified or removed terms</span>
      <span class="legend-pill hl-natural"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#166534" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg> Natural</span><span class="legend-desc">storytelling language</span>
      <span class="legend-pill hl-interesting"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Interesting</span><span class="legend-desc">vivid, energetic language</span>
    </div>
    <div class="cmpgrid">
      <div class="cmpcol">
        <div class="cmphead"><b>Bible Text</b><span class="wcount">252 words</span></div>
        <p class="cmpref">Luke 5:17-26 (NIV)</p>
        <div class="cmptext" id="bible-prose">
          <p>One day Jesus was teaching, and <mark class="hl-understandable">Pharisees and teachers of the law</mark> were sitting there. They had come from every village of <mark class="hl-understandable">Galilee and from Judea and Jerusalem</mark>. And the power of the Lord was with Jesus to heal the sick. Some men came carrying a paralyzed man on a mat and tried to take him into the house to lay him before Jesus. When they could not find a way to do this because of the crowd, they went up on the roof and lowered him on his mat through the tiles into the middle of the crowd, right in front of Jesus.</p>
          <p>When Jesus saw their faith, he said, <mark class="hl-faithful">&ldquo;Friend, your sins are forgiven.&rdquo;</mark></p>
          <p>The <mark class="hl-understandable">Pharisees and the teachers of the law</mark> began thinking to themselves, &ldquo;Who is this fellow who speaks blasphemy? Who can forgive sins but God alone?&rdquo;</p>
          <p>Jesus knew what they were thinking and asked, &ldquo;Why are you thinking these things in your hearts? Which is easier: to say, &lsquo;Your sins are forgiven,&rsquo; or to say, &lsquo;Get up and walk&rsquo;? But I want you to know that <mark class="hl-faithful">the Son of Man has authority on earth to forgive sins.</mark>&rdquo; So he said to the paralyzed man, &ldquo;I tell you, get up, take your mat and go home.&rdquo; Immediately he stood up in front of them, took what he had been lying on and went home praising God. Everyone was amazed and gave praise to God. They were filled with awe and said, &ldquo;We have seen remarkable things today.&rdquo;</p>
        </div>
        <div class="cmpmore"><button type="button" class="read-more-btn" data-target="bible-prose">Read more &darr;</button></div>
      </div>
      <div class="cmpcol">
        <div class="cmphead"><b>Crafted Story</b><span class="wcount">208 words</span></div>
        <p class="cmpref">Adapted for oral retelling</p>
        <div class="cmptext" id="crafted-prose">
          <p>One day Jesus was in a house teaching about God, and there were lots of people who came to listen to him, <mark class="hl-interesting">so much so that people were spilling out of the house</mark>.</p>
          <p>While he was teaching, some people brought a paralyzed man on a stretcher to be healed by Jesus. But since the house was so full, they couldn&rsquo;t get to Jesus, so they went on the roof and <mark class="hl-natural">somehow</mark> made a hole in it and lowered the paralyzed man right in front of Jesus.</p>
          <p>When Jesus saw their faith, he looked at the paralyzed man and said, <mark class="hl-faithful">&ldquo;Your sins are forgiven.&rdquo;</mark></p>
          <p>Now there were some <mark class="hl-understandable">religious leaders</mark> in the crowd. When they heard Jesus say this, they were thinking to themselves, <mark class="hl-natural">&ldquo;What? He can&rsquo;t say that.</mark> Only God can forgive sins.&rdquo;</p>
          <p><mark class="hl-natural">Well,</mark> Jesus knew what they were thinking and he turned to them and said, &ldquo;What&rsquo;s easier? To say your sins are forgiven, or get up and walk? <mark class="hl-faithful">I&rsquo;ll show you I can forgive sins.</mark>&rdquo;</p>
          <p>And Jesus turned to the paralyzed man and said, &ldquo;Get up and go home.&rdquo; <mark class="hl-interesting">Immediately, the man jumped up</mark>, grabbed his mat and walked out praising God. And everyone was amazed and said, <mark class="hl-interesting">&ldquo;We have never seen anything like this before.&rdquo;</mark></p>
        </div>
        <div class="cmpmore"><button type="button" class="read-more-btn" data-target="crafted-prose">Read more &darr;</button></div>
      </div>
    </div>
    <div class="internalize">
      <h3>Don't Memorize. Internalize!</h3>
      <p>The goal isn't to memorize a perfectly adapted script. The goal is to internalize the story so that it becomes a part of you and you retell it easily and naturally in your own words. That's what makes it travel.</p>
      <a class="internalize-btn" href="story-groups/">Learn the Story Group Process &rarr;</a>
    </div>
  </div>
</section>

${ctaCard({ id: 'cr-cta', h2: 'Open Biblify and craft your first story!', p: 'Choose a passage, such as Paul in Malta from Acts 28:1-10, and Biblify crafts a story for you. You can edit it, then Biblify adds audio and a story image.', shot: 'create-story' })}`,

  rep: `
<section class="sec paper lt" id="rep">
  <div class="wrap">
    <h2>Become a language rep</h2>
    <p class="sub">Get Biblify into your language sooner by becoming a language rep! We need native speakers to verify the story text translations and app text for every language.</p>
    <p class="sub">If that could be you, send an email to <b>${HELLO}</b> and include your background in ministry and any experience you want to include with storying, evangelism, discipleship.</p>
    ${mailrow('lt')}
  </div>
</section>`,

  contact: `
<section class="sec" id="contact">
  <div class="wrap">
    <h2>Listen to a story now</h2>
    <p>Open Biblify in your browser and press play. There is nothing to install and no account to make.</p>
    <div class="ctabtns">
      <a class="btn solid" href="${BIBLIFY}" target="_blank" rel="noopener">${ic('globe', 18, '#12657A')} Open Biblify</a>
      <a class="btn line" href="biblify/">${ic('layout-grid', 18, '#fff')} Learn about Biblify</a>
    </div>
    <p class="smallhelp">Want to help? Email <b>${HELLO}</b></p>
  </div>
</section>`,

  contactAbout: `
<section class="sec" id="contact">
  <div class="wrap">
    <h2>Wanna help? Let's talk.</h2>
    <p>Whether you want to draw, coordinate a language, review stories in your own tongue, advise the plan, or use the content in your own work, there is a place for you here.</p>
    ${mailrow()}
    <div class="ctabtns">
      <a class="btn solid" href="${BIBLIFY}" target="_blank" rel="noopener">${ic('globe', 18, '#12657A')} Open Biblify</a>
      <a class="btn line" href="biblify/languages/#rep">${ic('languages', 18, '#fff')} Be a language rep</a>
    </div>
  </div>
</section>`,
};

const OG_URL = 'https://biblestorying.com/';
const GA_ID = 'G-QVHW91KSL2';

/* Every page shares one head, header, footer and script. depth is how many folders down the
   page lives (0 for the home page), so asset and page links can be made relative. */
const PAGES = {
  home: { file: 'index.html', path: '', title: `biblestorying.com &middot; ${TAGLINE}`,
    desc: 'Resources for Bible storying: Biblify, an audio-based DBS app, a library of crafted stories, and guides for Story Groups and crafters.',
    body: () => [S.hero, S.where, S.solution, S.contact].join('\n'), notes: true, hero: true, preload: true },
  biblify: { file: 'biblify/index.html', path: 'biblify/', title: 'Biblify &middot; An audio-based DBS app of Bible stories &middot; biblestorying.com',
    desc: 'Biblify is an audio-based, customizable DBS app of over 150 Bible stories. Group Mode, custom group steps, shareable playlists, your own stories, and what is free or paid.',
    body: () => [S.bhero, S.build, S.features, S.pricing, S.cta].join('\n'), preload: true },
  languages: { file: 'biblify/languages/index.html', path: 'biblify/languages/', title: 'Languages &middot; 40 major languages &middot; Biblify &middot; biblestorying.com',
    desc: 'The 40 major languages of Biblify, how a story reaches each one, and how to be a language rep.',
    body: () => [S.langs, S.map, S.every, S.process, S.rep].join('\n') },
  groups: { file: 'story-groups/index.html', path: 'story-groups/', title: 'Story Groups &middot; How a Story Group works &middot; biblestorying.com',
    desc: 'A Story Group is a small gathering where people hear a Bible story, retell it and talk it through. The eight steps and the six questions.',
    body: () => S.groupsPage },
  crafters: { file: 'for-crafters/index.html', path: 'for-crafters/', title: 'For Crafters &middot; How to craft a Bible story &middot; biblestorying.com',
    desc: 'How to turn a Bible passage into a story people can hear once and retell: what makes a good crafted story and what spoils one.',
    body: () => S.craftersPage },
  about: { file: 'about/index.html', path: 'about/', title: 'About &middot; The team and the tech stack &middot; biblestorying.com',
    desc: 'Who is building Biblify, who is still needed, and the tools it is built with.',
    body: () => [S.team, S.stack, S.contactAbout].join('\n') },
};

function pageHtml(key) {
  const pg = PAGES[key], pre = '../'.repeat(pg.file.split('/').length - 1);
  const canon = OG_URL + pg.path;
  const navLinks = NAV.map(([p, label]) => `<a href="${pre}${p}"${pg.path.startsWith(p) ? ' class="cur"' : ''}>${label}</a>`).join('');
  const out = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${GA_ID}');
</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
${pg.hero ? `<script>
/* The site used to be one page. Addresses like /#process that were shared before the split go to the page that holds that section now. */
(function(){var m={'#languages':'biblify/languages/','#process':'biblify/languages/#process','#features':'biblify/','#team':'about/#team','#stack':'about/'};var t=m[location.hash];if(t)location.replace(t)})();
</script>` : ''}
<title>${pg.title}</title>
<meta name="description" content="${pg.desc}">
<meta name="theme-color" content="#1C3144">
<link rel="canonical" href="${canon}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="${LOGOSQ}">
${pg.preload ? `<link rel="preload" as="image" href="${BIB('group-mode')}" fetchpriority="high">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="biblestorying.com">
<meta property="og:url" content="${canon}">
<meta property="og:title" content="${pg.title}">
<meta property="og:description" content="${pg.desc}">
<meta property="og:image" content="${OG_URL}og_image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="biblestorying.com: resources for Bible storying">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${pg.title}">
<meta name="twitter:description" content="${pg.desc}">
<meta name="twitter:image" content="${OG_URL}og_image.png">
<style>${CSS}</style>
</head>
<body>
<header id="top">
  <div class="wrap bar">
    <a class="mk" href="${pre || './'}">
      <img src="${LOGO}" alt="">
      <span class="mktext"><b>biblestorying<span>.com</span></b><em>${TAGLINE}</em></span>
    </a>
    <nav>${navLinks}</nav>
    <a class="navcta" href="${BIBLIFY}" target="_blank" rel="noopener">Open Biblify</a>
    <button class="navburger" id="navBurger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="navMobile">
      <span></span><span></span><span></span>
    </button>
  </div>
  <div class="navmobile" id="navMobile">
    <div class="wrap">
      <nav>${navLinks}
        <a class="navcta" href="${BIBLIFY}" target="_blank" rel="noopener">Open Biblify</a></nav>
    </div>
  </div>
</header>
<main>
${pg.body()}
</main>
<footer>
  <div class="wrap fbar">
    <div class="fm"><img src="${LOGOSQ}" alt="" loading="lazy"><b>biblestorying<span>.com</span></b></div>
    <div>Crafted Bible stories, the Biblify app, and guides for Story Groups and crafters.</div>
    <div>${HELLO}</div>
  </div>
  <div class="wrap"><nav class="flinks" aria-label="Footer"><a href="${pre || './'}">Home</a>${navLinks}<a href="${BIBLIFY}" target="_blank" rel="noopener">Open Biblify</a></nav></div>
  ${pg.notes ? footNotes : ''}
</footer>
<script>
/* On narrow screens the ten-country map crops to the band that holds all ten,
   roughly Brazil across to China, so it fits the width without scrolling. */
(function(){
  var m=document.querySelector('.t10map');if(!m)return;
  var full='0 0 ${W.w} ${W.h}',crop='${W.crop10.join(' ')}';
  function fit(){m.setAttribute('viewBox',innerWidth<=900?crop:full)}
  fit();
  var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,120)},{passive:true});
})();
/* Collapses the nav into a hamburger once the mark, links and CTA no longer fit one row,
   measured directly rather than at a fixed viewport width, so it still works correctly if
   nav items are ever added or removed. */
(function(){
  var top=document.getElementById('top'),bar=top.querySelector('.bar');
  var burger=document.getElementById('navBurger'),mobile=document.getElementById('navMobile');
  function close(){top.classList.remove('open');burger.setAttribute('aria-expanded','false')}
  function fit(){
    top.classList.remove('collapsed');
    var overflow=bar.scrollWidth>bar.clientWidth+1;
    top.classList.toggle('collapsed',overflow);
    if(!overflow)close();
  }
  fit();
  var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,120)},{passive:true});
  burger.addEventListener('click',function(){
    var open=top.classList.toggle('open');
    burger.setAttribute('aria-expanded',open?'true':'false');
  });
  mobile.addEventListener('click',function(e){if(e.target.tagName==='A')close()});
  addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();
/* Read more on the Bible text vs crafted story columns (phones only; on wider screens the text is all shown). */
(function(){
  [].forEach.call(document.querySelectorAll('.read-more-btn'),function(b){
    b.addEventListener('click',function(){
      var t=document.getElementById(b.getAttribute('data-target'));
      var open=t.classList.toggle('expanded');
      b.innerHTML=open?'Show less &uarr;':'Read more &darr;';
    });
  });
})();
/* Copy buttons: a mailto link opens whatever mail program the device has set, which is
   often not the one the person uses, so the address is shown and copied instead. */
(function(){
  [].forEach.call(document.querySelectorAll('.copybtn'),function(b){
    b.addEventListener('click',function(){
      var v=b.getAttribute('data-copy'),done=function(){var o=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=o},1800)};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(done,function(){sel(b)})}
      else sel(b);
    });
  });
  function sel(b){var a=b.parentNode.querySelector('.mailaddr'),r=document.createRange();r.selectNodeContents(a);var s=getSelection();s.removeAllRanges();s.addRange(r)}
})();
</script>
</body></html>`;
  // Pages in a folder reach the shared assets one level up.
  return pre ? out.replace(/(src|href)="(assets|biblify|story-groups|for-crafters|stories|about)\//g, `$1="${pre}$2/`) : out;
}

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
for (const key of Object.keys(PAGES)) {
  const html = pageHtml(key), f = 'dist/' + PAGES[key].file;
  fs.mkdirSync(f.replace(/\/[^/]*$/, ''), { recursive: true });
  fs.writeFileSync(f, html);
  console.log(key + ':', (html.length / 1024).toFixed(0) + 'KB · sections:', (html.match(/<section/g) || []).length);
}
// og_image.png is the Open Graph / Twitter card, a hand-designed asset (not a hero
// screenshot). It is a committed file rather than a build step so a normal build needs
// no browser.
/* Addresses from before the 15 December 2026 restructure. Each old page becomes a small redirect, so a link that was shared keeps working. */
for (const [from, to] of [['features/', 'biblify/'], ['pricing/', 'biblify/#pricing'], ['languages/', 'biblify/languages/']]) {
  const dest = '/' + to, base = '/' + to.split('#')[0], dflt = to.includes('#') ? '#' + to.split('#')[1] : '';
  fs.mkdirSync('dist/' + from, { recursive: true });
  fs.writeFileSync('dist/' + from + 'index.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>This page has moved &middot; biblestorying.com</title><meta name="robots" content="noindex"><link rel="canonical" href="${OG_URL}${to.split('#')[0]}"><meta http-equiv="refresh" content="0; url=${dest}"><script>location.replace('${base}'+(location.hash||'${dflt}'))</script></head><body><p>This page has moved to <a href="${dest}">biblestorying.com${dest}</a>.</p></body></html>`);
}
fs.copyFileSync('assets/og_image.png', 'dist/og_image.png');
// favicon.ico is served from the root so tools like Google's favicon fetcher, which look
// for it directly rather than reading <link rel="icon">, can find it.
fs.copyFileSync('assets/favicon.ico', 'dist/favicon.ico');
// Every other image is referenced by path (see ap() above) rather than inlined, so the
// browser can paint text immediately and fetch these afterward instead of blocking on one
// giant document. Copy the whole tree so dist/assets/<path> matches every ap() reference.
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    const s = `${src}/${entry.name}`, d = `${dest}/${entry.name}`;
    // Some masters are read-only (hero.jpg), and copyFileSync cannot overwrite a
    // read-only destination, so a second build would fail. Clear the target first.
    if (entry.isDirectory()) copyDir(s, d);
    else { fs.rmSync(d, { force: true }); fs.copyFileSync(s, d); }
  }
}
copyDir('assets', 'dist/assets');

/* The library browse page at /stories. It shares this file's CSS and nav so the two pages
   cannot drift apart; its own markup and behaviour live in build-stories.mjs. */
/* Names only: the library page has no use for the other language fields, and some of them
   (the 10/40 flag, StoryRunners coverage) must not leave the data file. */
const stories = storiesPage({ CSS, LOGO, LOGOSQ, OG_URL, NAV, data: storyData, text: storyText,
  langNames: langs.map(l => l.name), ic, ap });
fs.mkdirSync('dist/stories', { recursive: true });
fs.writeFileSync('dist/stories/index.html', stories);
console.log('stories:', (stories.length / 1024).toFixed(0) + 'KB ·',
  storyData.stories.filter(s => !s.som).length, 'stories +',
  storyData.stories.filter(s => s.som).length, 'Sermon on the Mount ·',
  storyData.dups.length, 'parallel references');
