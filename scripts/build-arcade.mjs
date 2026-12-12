import {readFileSync,writeFileSync} from 'node:fs';
const {games}=JSON.parse(readFileSync(new URL('../games.json',import.meta.url)));
const bySlug=new Map(games.map(g=>[g.slug,g]));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons={
 archive:'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10q0 1 1 1h12q1 0 1-1V9m-9 4h4"/>',
 heart:'<path d="M20.8 4.6c-2.6-2.4-6.2-1.8-8.8 1-2.8-2.8-6.2-3.4-8.8-1C-.6 9 2.5 14 12 21 21.5 14 24.6 9 20.8 4.6Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 clock:'<path d="M3 10a9.2 9.2 0 1 1 .75 6.5M2 5v6h5M12 7v5l3 2"/>',
 home:'<path d="M3 10 11 3q1-1 2 0l8 7v9q0 2-2 2h-4v-7H9v7H5q-2 0-2-2z"/>',
 star:'<path d="M10.9 2.7q1.1-2 2.2 0l2.5 5.2 5.6.8q2.2.3.6 2l-4 4 .9 5.7q.3 2-1.6 1l-5.1-2.7-5.1 2.7q-1.9 1-1.6-1l.9-5.7-4-4q-1.6-1.7.6-2l5.6-.8z"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',
 play:'<path d="M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 book:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M4 17h15M8 8h8M8 12h4"/>',
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>';
const featured=[
 ['cars','grand-prix','3D 竞速','啾啾','大奖赛','选好你的赛车，冲向五圈冠军！'],
 ['pirate-story','treasure','互动故事','海盗湾','历险记','跟着小海盗，找出红叉下的秘密。'],
 ['big-bang','orbit','太空探索','啾啾的','宇宙大爆炸','点点星球，放一场宇宙烟花！']
];
const hero=featured.map(([slug,art,tag,a,b,line],i)=>{
 const g=bySlug.get(slug);return `<article class="slide" data-id="${slug}" ${i?'hidden':''}>
 <img src="art/${art}.webp" srcset="art/${art}-sm.webp 890w,art/${art}.webp 1750w" sizes="(max-width:620px) 155vw, (min-width:1360px) 1260px, 93vw" alt="" ${i?'loading="lazy"':'fetchpriority="high"'}>
 <a class="open" href="${g.href}" tabindex="-1" aria-hidden="true"></a>
 <div class="copy"><div class="tag">${icon('star')}${tag}</div>
 <h2 class="${(a+b).length>6?'long':''}" data-title="${a+b}">${a}<span>${b}</span></h2>
 <p>${line}</p><a class="cta" aria-label="开始玩${g.title}" href="${g.href}">${icon('play')}开始玩</a></div></article>`}).join('\n');
const cards=games.map((g,i)=>`<article class="tile" data-id="${g.slug}" data-group="${g.category}">
 <a href="${g.href}" aria-label="玩${esc(g.title)}">
 <div class="cover"><img src="${g.thumb}" alt="" width="800" height="472" ${i>=4?'loading="lazy"':''} decoding="async"></div>
 <div class="cap"><div><h3>${esc(g.title)}</h3><p>${esc(g.caption)}</p></div><span class="play">${icon("play")}</span></div></a>
 <button class="save" aria-label="收藏${esc(g.title)}" aria-pressed="false">${icon('heart')}</button></article>`).join('\n');
const details=games.map(g=>`<section data-id="${g.slug}"><h3><a href="${g.href}">${esc(g.title)} ↗</a></h3><p>${esc(g.summary)}</p><small>初版 ${esc(g.date)}　·　${esc(g.models.join(' / '))}</small></section>`).join('\n');
const html=`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1,viewport-fit=cover">
<title>啾啾游戏厅 · JOJOO</title>
<meta name="description" content="爸爸和啾啾一起做的网页游戏。开赛车、玩拖吊、挖宝箱，和纸车车一起接小鸭！">
<meta name="theme-color" content="#f5f8fe"><link rel="icon" href="art/jojo.svg">
<link rel="stylesheet" href="arcade.css?v=classic1">
</head>
<body><div class="wrap">
<header class="top">
 <a href="./" class="brand" aria-label="啾啾游戏厅首页"><img src="art/jojo.svg" width="60" height="54" alt="">啾啾<span>游戏厅</span></a>
 <nav aria-label="游戏库">${[['all','grid','游戏大厅'],['recent','clock','最近玩过'],['saved','heart','我的收藏']].map(([s,ico,n],i)=>`<button data-view="${s}" title="${n}" aria-pressed="${i===0}">${icon(ico)}<span>${n}</span></button>`).join('')}</nav>
 <a class="home" href="/" aria-label="返回 jojoo.cc 主页" title="返回 jojoo.cc 主页">${icon('home')}</a>
</header>
<main><section class="hero" aria-label="精选游戏" aria-roledescription="轮播图">
 ${hero}
 <div class="dots">${featured.map(([s],i)=>`<button aria-label="展示${bySlug.get(s).title}" aria-current="${i===0}"></button>`).join('')}</div>
 <div class="switch"><button aria-label="上一款">${icon("back")}</button><button aria-label="下一款">${icon("arrow")}</button></div>
</section>
<div class="bar"><div class="library-title"><h1>${icon('star')}<span>全部游戏</span></h1><a class="classic" href="classic/" title="回到改版前的 12 款游戏">${icon('archive')}旧版游戏</a></div><div class="filters" role="group" aria-label="按类型筛选">
${['全部',...new Set(games.map(g=>g.category))].map((s,i)=>`<button aria-pressed="${i===0}">${s}</button>`).join('')}
</div></div>
<div class="grid">${cards}</div>
<div class="empty" hidden><p></p><button>去挑游戏</button></div>
<p class="sr" role="status"></p>
</main>
<footer><span>和啾啾一起做的游戏　© 2026</span><a href="https://github.com/zyellowl/game">GitHub ↗</a><button id="log">${icon('book')}玩法与开发记录</button></footer>
<dialog aria-labelledby="logTitle"><header><h2 id="logTitle">玩法与开发记录</h2><button aria-label="关闭">${icon('close')}</button></header>${details}</dialog>
</div>
<script src="arcade.js" defer></script>
</body></html>\n`;
writeFileSync(new URL('../index.html',import.meta.url),html);
