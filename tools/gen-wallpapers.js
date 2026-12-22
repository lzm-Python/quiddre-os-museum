// 生成缺失的系统桌面壁纸（纯 SVG，无版权素材）
// 用法：node tools/gen-wallpapers.js

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data', 'systems');
const outDir = path.join(root, 'assets', 'wallpapers');
fs.mkdirSync(outDir, { recursive: true });

const W = 1600, H = 1000;

function hex2rgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgb2hex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
function mix(a, b, t) {
  const x = hex2rgb(a), y = hex2rgb(b);
  return rgb2hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}
function shade(a, t) { return mix(a, '#000000', t); }
function tint(a, t) { return mix(a, '#ffffff', t); }

function wrap(defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${defs}</defs>
<rect width="${W}" height="${H}" fill="#000"/>${body}
</svg>`;
}

function vignette() {
  return `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
}
const VIG_DEF = `<radialGradient id="vig" cx="50%" cy="45%" r="75%">
<stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.30"/></radialGradient>`;

/* ---------- 模板 ---------- */

function tDither(accent, cell) {
  cell = cell || 4;
  const d = shade(accent, 0.10);
  const defs = `<pattern id="dt" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse">
<rect width="${cell}" height="${cell}" fill="${accent}"/>
<rect width="${cell / 2}" height="${cell / 2}" fill="${d}"/>
<rect x="${cell / 2}" y="${cell / 2}" width="${cell / 2}" height="${cell / 2}" fill="${d}"/></pattern>
<linearGradient id="dv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="1" stop-color="#000" stop-opacity="0.06"/></linearGradient>
${VIG_DEF}`;
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#dt)"/><rect width="${W}" height="${H}" fill="url(#dv)"/>${vignette()}`);
}

function tTeal(accent) {
  const d = shade(accent, 0.22);
  const defs = `<pattern id="tp" width="16" height="16" patternUnits="userSpaceOnUse">
<rect width="16" height="16" fill="${accent}"/>
<rect width="8" height="8" fill="${d}"/><rect x="8" y="8" width="8" height="8" fill="${d}"/></pattern>
${VIG_DEF}`;
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#tp)"/>${vignette()}`);
}

function tScan(accent, prompt) {
  const defs = `<pattern id="sl" width="4" height="4" patternUnits="userSpaceOnUse">
<rect width="4" height="4" fill="#04070a"/><rect y="0" width="4" height="1.2" fill="#ffffff" opacity="0.05"/></pattern>
<radialGradient id="cg" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="${accent}" stop-opacity="0.16"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient>
${VIG_DEF}`;
  const p = (prompt || 'C:\\> _').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#sl)"/><rect width="${W}" height="${H}" fill="url(#cg)"/>
<text x="${W / 2}" y="${H / 2 + 20}" text-anchor="middle" font-family="Consolas,Menlo,monospace" font-size="92" fill="${accent}" opacity="0.42">${p}</text>
<rect x="${W / 2 - 44}" y="${H / 2 + 52}" width="22" height="78" fill="${accent}" opacity="0.26"/>${vignette()}`);
}

function tXp() {
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#1552b8"/><stop offset="40%" stop-color="#3f86d8"/><stop offset="72%" stop-color="#9ecdee"/></linearGradient>
<radialGradient id="sun" cx="74%" cy="56%" r="40%"><stop offset="0" stop-color="#fffbe0" stop-opacity="0.75"/><stop offset="100%" stop-color="#fffbe0" stop-opacity="0"/></radialGradient>
<linearGradient id="h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8d14a"/><stop offset="100%" stop-color="#4f8a22"/></linearGradient>
<linearGradient id="h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f9130"/><stop offset="100%" stop-color="#2d5a17"/></linearGradient>
<filter id="cb" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="26"/></filter>
${VIG_DEF}`;
  const clouds = [[330, 260, 230, 56], [700, 200, 150, 40], [1010, 300, 270, 62], [1290, 230, 160, 38]]
    .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ffffff" opacity="0.30" filter="url(#cb)"/>`).join('');
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#sky)"/>
<rect width="${W}" height="${H}" fill="url(#sun)"/>${clouds}
<path d="M0,672 C250,596 520,648 780,684 C1050,722 1330,650 1600,688 L1600,1000 L0,1000 Z" fill="url(#h1)"/>
<path d="M0,806 C320,748 620,812 900,818 C1180,824 1420,782 1600,800 L1600,1000 L0,1000 Z" fill="url(#h2)"/>
<path d="M0,684 C250,608 520,660 780,696" stroke="#e8f4c4" stroke-width="8" opacity="0.6" fill="none"/>${vignette()}`);
}

function tAero(accent) {
  const deep = shade(accent, 0.62), mid = shade(accent, 0.28);
  const defs = `<radialGradient id="ag" cx="32%" cy="40%" r="85%">
<stop offset="0" stop-color="${tint(accent, 0.25)}"/><stop offset="42%" stop-color="${mid}"/><stop offset="100%" stop-color="${deep}"/></radialGradient>
<linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="50%" stop-color="#fff" stop-opacity="0.24"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
${VIG_DEF}`;
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#ag)"/>
<g transform="rotate(-18 800 500)"><rect x="-400" y="330" width="2400" height="120" fill="url(#st)"/><rect x="-400" y="560" width="2400" height="52" fill="url(#st)" opacity="0.7"/></g>${vignette()}`);
}

function tMetro(accent) {
  const defs = `${VIG_DEF}`;
  const tiles = [[140, 150, 300, 0.10, 0], [520, 90, 420, 0.07, 12], [1080, 210, 360, 0.09, -8], [300, 560, 520, 0.06, 0], [980, 640, 460, 0.08, 6], [1350, 430, 260, 0.10, 0]]
    .map(([x, y, s, o, r]) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#fff" opacity="${o}" transform="rotate(${r} ${x + s / 2} ${y + s / 2})"/>`).join('');
  return wrap(defs, `<rect width="${W}" height="${H}" fill="${accent}"/><rect width="${W}" height="${H}" fill="${shade(accent, 0.18)}" opacity="0.55"/>${tiles}${vignette()}`);
}

function tBloom(accent, colors, base) {
  base = base || shade(accent, 0.72);
  const defs = `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${base}"/><stop offset="100%" stop-color="${shade(base, 0.45)}"/></linearGradient>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="150"/></filter>
${VIG_DEF}`;
  const blobs = colors.map((c, i) => {
    const cx = [330, 1240, 760, 1080][i % 4], cy = [300, 240, 760, 700][i % 4];
    const r = [430, 400, 470, 330][i % 4];
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="0.75" filter="url(#soft)"/>`;
  }).join('');
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#bg)"/>${blobs}<rect width="${W}" height="${H}" fill="${base}" opacity="0.10"/>${vignette()}`);
}

function tAqua(accent) {
  const top = tint(accent, 0.55), bot = shade(accent, 0.62);
  const defs = `<linearGradient id="aq" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${top}"/><stop offset="52%" stop-color="${accent}"/><stop offset="100%" stop-color="${bot}"/></linearGradient>
<radialGradient id="glow" cx="50%" cy="46%" r="52%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="60%" stop-color="#ffffff" stop-opacity="0.10"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<linearGradient id="band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="45%" stop-color="#fff" stop-opacity="0.28"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="sb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="46"/></filter>
${VIG_DEF}`;
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#aq)"/>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<ellipse cx="800" cy="520" rx="600" ry="150" fill="#fff" opacity="0.30" filter="url(#sb)"/>
<g transform="rotate(-12 800 500)"><rect x="120" y="430" width="1360" height="110" fill="url(#band)"/></g>
<path d="M0,880 C320,830 620,930 900,900 C1180,870 1400,910 1600,880 L1600,1000 L0,1000 Z" fill="${shade(accent, 0.42)}" opacity="0.6"/>${vignette()}`);
}

function tIosWater(accent) {
  const defs = `<linearGradient id="iw" x1="0" y1="0" x2="0.1" y2="1">
<stop offset="0" stop-color="${tint(accent, 0.55)}"/><stop offset="50%" stop-color="${accent}"/><stop offset="100%" stop-color="${shade(accent, 0.55)}"/></linearGradient>
<radialGradient id="dr" cx="35%" cy="30%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
${VIG_DEF}`;
  const drops = [[280, 210, 90], [430, 150, 54], [640, 250, 70], [1180, 190, 110], [1330, 320, 62], [980, 420, 46], [300, 560, 40]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#dr)"/>`).join('');
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#iw)"/>
<ellipse cx="800" cy="60" rx="760" ry="180" fill="#fff" opacity="0.22"/>${drops}${vignette()}`);
}

function tLinux(accent) {
  const defs = `<linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1117"/><stop offset="100%" stop-color="${shade(accent, 0.80)}"/></linearGradient>
<pattern id="gr" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80,0 H0 V80" stroke="#ffffff" stroke-opacity="0.04" stroke-width="1"/></pattern>
<filter id="gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="90"/></filter>
${VIG_DEF}`;
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#lg)"/><rect width="${W}" height="${H}" fill="url(#gr)"/>
<circle cx="1180" cy="760" r="300" fill="${accent}" opacity="0.30" filter="url(#gl)"/>
<text x="96" y="878" font-family="Consolas,Menlo,monospace" font-size="34" fill="${accent}" opacity="0.42">$ _</text>
<rect x="96" y="250" width="6" height="520" fill="${accent}" opacity="0.22"/>${vignette()}`);
}

function tNokia(accent) {
  const top = tint(accent, 0.42), bot = shade(accent, 0.30);
  const defs = `<linearGradient id="nk" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="55%" stop-color="${accent}"/><stop offset="100%" stop-color="${bot}"/></linearGradient>
<pattern id="dia" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M60,0 L120,60 L60,120 L0,60 Z" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2" fill="none"/></pattern>
<radialGradient id="nsh" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
${VIG_DEF}`;
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#nk)"/><rect width="${W}" height="${H}" fill="url(#dia)"/><rect width="${W}" height="${H}" fill="url(#nsh)"/>
<rect y="730" width="${W}" height="270" fill="${shade(accent, 0.55)}" opacity="0.25"/>${vignette()}`);
}

function tVintage(accent) {
  const defs = `<linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint(accent, 0.18)}"/><stop offset="100%" stop-color="${shade(accent, 0.45)}"/></linearGradient>
<pattern id="stripe" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="24" height="48" fill="#ffffff" opacity="0.07"/></pattern>
${VIG_DEF}`;
  return wrap(defs, `<rect width="${W}" height="${H}" fill="url(#vg)"/><rect width="${W}" height="${H}" fill="url(#stripe)"/>
<circle cx="800" cy="500" r="330" fill="none" stroke="#fff" stroke-opacity="0.18" stroke-width="10"/>
<circle cx="800" cy="500" r="250" fill="none" stroke="#fff" stroke-opacity="0.10" stroke-width="4"/>${vignette()}`);
}

/* ---------- 每个展品用哪套 ---------- */
function styleFor(s) {
  const a = s.skin && s.skin.accent ? s.skin.accent : '#3b6ea5';
  switch (s.id) {
    case 'system1': case 'system6': case 'classicmac':
      return () => tDither('#d9d9d9', 4);
    case 'macos8': case 'macos9':
      return () => tDither('#9aa6b2', 4);
    case 'osx100': case 'osx104': case 'osx109':
      return () => tAqua(a);
    case 'bigsur': case 'macos':
      return () => tBloom(a, ['#ff9f0a', '#0a84ff', '#ff375f'], '#1b1a2f');
    case 'iphoneos1': case 'iphoneos3': case 'ios6':
      return () => tIosWater('#1f6fb2');
    case 'ios7': case 'ios17':
      return () => tBloom(a, ['#0a84ff', '#5ac8fa', '#ff2d55'], '#0b1b33');

    case 'harmony1': case 'harmony2': case 'harmony4': case 'harmonynext':
      return () => tBloom('#0a59f7', ['#0a59f7', '#5ac8fa', '#8e7cff'], '#07152c');
    case 'deepin15': case 'deepin': case 'uos':
      return () => tBloom(a, [a, '#00c2c7', '#7aa7ff'], '#0a1a2a');
    case 'kylin':
      return () => tBloom('#1a5fb4', ['#1a5fb4', '#e05a47', '#ffd166'], '#0b1626');
    case 'yunos':
      return () => tBloom('#ff6a00', ['#ff6a00', '#ffb347', '#ff3c6e'], '#2a1206');
    case 'redflag':
      return () => tVintage('#b32017');

    case 'miuiv5': case 'miui9': case 'miui': case 'hyperos': case 'hyperos2':
      return () => tBloom('#ff6900', ['#ff6900', '#ffb547', '#ff4d94'], '#241205');
    case 'oneui1': case 'oneui':
      return () => tBloom(a, [a, '#8ab4f8', '#b39ddb'], '#0a1730');
    case 'coloros13': case 'coloros15':
      return () => tBloom('#00a86b', ['#00a86b', '#7ad9c3', '#00c2ff'], '#04180f');

    case 'android15': case 'android23': case 'android30': case 'android44':
      return () => tLinux(a);
    case 'android50': case 'android70': case 'android10':
      return () => tBloom(a, [a, '#0f9d58', '#f4b400'], '#0b1220');
    case 'android12': case 'android14':
      return () => tBloom(a, [a, '#ffb4a9', '#9a82db', '#9fd8ff'], '#12101a');
    case 'chromeos':
      return () => tBloom('#1a73e8', ['#1a73e8', '#34a853', '#fbbc04'], '#0c1424');

    case 'kde1': return () => tTeal('#3b6ea5');
    case 'kde3': return () => tAqua('#1f6fb2');
    case 'plasma6': return () => tBloom('#3daee9', ['#3daee9', '#9b59b6', '#2ecc71'], '#0a1420');
    case 'ubuntu410': return () => tVintage('#772953');
    case 'ubuntu1010': return () => tBloom('#5e2750', ['#5e2750', '#e95420', '#a06d9c'], '#170b14');
    case 'ubuntu': return () => tBloom('#e95420', ['#e95420', '#772953', '#f5c518'], '#1a0d08');
    case 'debian': return () => tBloom('#d70a53', ['#d70a53', '#a80036', '#ff7a9c'], '#1a0710');
    case 'arch': return () => tLinux('#1793d1');
    case 'kali': return () => tLinux('#00b8d4');
    case 'redhat': return () => tVintage('#cc0000');
    case 'fedora': return () => tBloom('#3c6eb4', ['#3c6eb4', '#294172', '#7fb2e5'], '#0a1220');
    case 'mint': return () => tBloom('#87c33d', ['#87c33d', '#3aa657', '#cfe98a'], '#0d1a0a');
    case 'steamdeck': return () => tBloom('#1a9fff', ['#1a9fff', '#0b3d6b', '#66d1ff'], '#040d18');

    case 'msdos': return () => tScan('#33ff66', 'C:\\> _');
    case 'win2000': case 'winme': return () => tAero('#0a246a');
    case 'winxp': return () => tXp();
    case 'winvista': return () => tAero('#4a90c2');
    case 'win7': return () => tAero('#2f7ed8');
    case 'win8': case 'win81': return () => tMetro('#00a4ef');
    case 'win10': return () => tMetro('#0078d4');
    case 'win11': return () => tBloom('#4cc2ff', ['#4cc2ff', '#7a5cff', '#ff8ac6'], '#0a1226');
    case 'winphone7': case 'winphone': return () => tMetro('#0078d4');

    case 'n3310': return () => tNokia('#4a6d3a');
    case 's40': return () => tNokia('#5b8f2c');
    case 's60v2': case 's60': case 'symbian3': case 'belle': return () => tNokia('#2f6fbe');
    case 'maemo5': case 'meego': return () => tBloom('#00a0b0', ['#00a0b0', '#0f6e8c', '#7fd8e0'], '#04191c');
    case 'asha': return () => tBloom('#e2001a', ['#e2001a', '#ff7a7a', '#ffb4a2'], '#1c0407');

    case 'alto': return () => tDither('#cfcfcf', 4);
    case 'cpm': return () => tScan('#66ff99', 'A> _');
    case 'amiga': return () => tVintage('#ff8a00');
    case 'riscos': return () => tVintage('#6b8e23');
    case 'os2v12': case 'os2': return () => tDither('#8fa7bd', 4);
    case 'nextstep': case 'openstep': return () => tDither('#b9b9b9', 3);
    case 'beos': case 'haiku': return () => tVintage('#ffd000');
    case 'irix': case 'solaris': return () => tBloom('#3f5f8f', ['#3f5f8f', '#1d3557', '#8fb3d9'], '#060b14');
    case 'qnx': return () => tVintage('#0f6e8c');
    case 'minix': return () => tDither('#e6e6e6', 4);
    case 'plan9': return () => tDither('#9fb6c4', 4);
    default: return () => tAero(a);
  }
}

/* ---------- 生成并写回数据 ---------- */
let created = 0, updated = 0;
for (const file of fs.readdirSync(dataDir).filter(f => f.endsWith('.json'))) {
  const p = path.join(dataDir, file);
  const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const s of arr) {
    if (s.solid) continue;
    const want = path.join(root, 'assets', 'wallpapers', s.id + '.svg');
    if (!fs.existsSync(want)) {
      fs.writeFileSync(want, styleFor(s)(), 'utf8');
      created++;
    }
    const rel = 'assets/wallpapers/' + s.id + '.svg';
    if (s.wallpaper !== rel) { s.wallpaper = rel; updated++; }
  }
  fs.writeFileSync(p, JSON.stringify(arr, null, 2) + '\n', 'utf8');
}
console.log('新生成壁纸 ' + created + ' 张，更新数据条目 ' + updated + ' 条');
