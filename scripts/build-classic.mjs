// Rebuild the previously public games from the last revision before the redesign.
// All game assets and original screenshots already exist in the parent directory.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../', import.meta.url));
const ref = '01558edc13092a719e7f51277eeead8e26d216cc';
function read(path) {
  return execFileSync('git', ['show', ref + ':' + path], { cwd: root, encoding: 'utf8', maxBuffer: 12*1024*1024 });
}
function write(path, text) {
  const file = root + 'classic/' + path;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text.replace(/[ \t]+$/gm,''));
}
const catalog=JSON.parse(read('games.json'));
const prefixes = {
  'cliff-jump':'alpine-jump.v1.', 'tow-truck':'valley.tow.1.',
  'cars':'max-grid-', 'crash-lab':'juju_crash_'
};
// On first launch, copy only this game's existing settings. Never mutate the originals.
// Storage can be unavailable in private browsing, so maintain a session fallback.
function archiveSave(prefix) {
  const ns='jojoo:classic:', ready=ns+prefix+'migrated';
  const memory=new Map();
  let disk;
  try {
    disk=window.localStorage;
    if (!disk.getItem(ready)) {
      for (const key of Object.keys(disk).filter(k=>k.startsWith(prefix))) {
        if (disk.getItem(ns+key)===null) disk.setItem(ns+key,disk.getItem(key));
      }
      disk.setItem(ready,'1');
    }
  } catch {}
  return {
    getItem(key) {
      if (memory.has(key)) return memory.get(key);
      try { return disk.getItem(ns+key); } catch { return null; }
    },
    setItem(key,value) {
      memory.set(key,String(value));
      try { disk.setItem(ns+key,value); } catch {}
    }
  };
}

for (const game of catalog.games) {
  const path=game.href.endsWith('/') ? game.href+'index.html' : game.href;
  let page=read(path);
  const nested=path.includes('/');
  // The five top-level pages also construct assets/ URLs at runtime in JS.
  // Resolve those against /game/ and keep all inter-game links in /game/classic/.
  if (!nested) {
    page=page.replace(/href="([a-z-]+\.html)"/g,'href="classic/$1"')
      .replace('<head>', '<head>\n<base href="../">');
  }
  if (!page.includes('rel="icon"')) {
    page=page.replace('</head>', '<link rel="icon" href="'+(nested?'../../':'')+'art/jojo.svg">\n</head>');
  }
  if (prefixes[game.slug]) {
    assert(page.includes('localStorage.getItem'));
    page=page.replaceAll('localStorage.', 'archiveSaveData.')
      .replace('</head>', '<script>const archiveSaveData=('+archiveSave.toString()+')('+JSON.stringify(prefixes[game.slug])+');</script>\n</head>');
  }
  write(path,page);
  game.thumb='../'+game.thumb;
}
catalog.note='改版前已上线的 12 款游戏，原始版本 01558ed。';
write('games.json',JSON.stringify(catalog,null,2)+'\n');
let index=read('index.html')
  .replace('<title>Games — 啾啾的游戏</title>', '<title>旧版游戏 · 啾啾游戏厅</title>')
  .replace(/  <link [^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n/g,'')
  .replaceAll('src="thumbs/', 'src="../thumbs/')
  .replace('<h1>Games</h1>', '<div class="heading"><h1>旧版游戏</h1><a class="return" href="../">回到新版游戏厅 →</a></div>')
  .replace('啾啾做的网页小游戏。点一个，直接在浏览器里玩。每个游戏都写了开发日期和用到的模型。','和啾啾一起做的 12 款游戏，保留改版前的画面和玩法。')
  .replace('</style>', `
    .heading { display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; margin:42px 0 18px; }
    .heading h1 { margin:0; }
    .heading .return { padding:10px 14px; background:var(--yellow); color:#111; text-decoration:none; font-size:15px; font-weight:600; }
    .heading .return:hover { background:var(--ink); color:var(--canvas); }
    @media(max-width:440px) { .heading h1 {font-size:26px} .heading .return{font-size:14px; padding:10px} .games-wrap{width:calc(100% - 32px)} }
  </style>`)
  .replace(/<script>\s*\(function[\s\S]*?<\/script>\n/,'');
assert.equal((index.match(/class="play"/g)||[]).length, catalog.games.length);
write('index.html',index);
