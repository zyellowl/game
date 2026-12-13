// Run from the project root. Only entry points in the public catalogue are in scope.
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
const get=p=>readFileSync(p,'utf8');
const home=get('index.html');
const {games}=JSON.parse(get('games.json'));
const slugs = new Set();
assert.equal((home.match(/class="tile"/g)||[]).length,games.length,'Rebuild the arcade after editing games.json');
for(const {slug,title,href,thumb} of games){
  assert(!slugs.has(slug));
  slugs.add(slug);
  assert.match(slug,/^[a-z0-9-]+$/);
  assert(href===slug+'/'||href===slug+'.html');
  assert(home.includes('data-id="'+slug+'"')&&home.includes('href="'+href+'"')&&home.includes('src="'+thumb+'"')&&home.includes(title),slug);
  assert(existsSync(thumb),thumb);
  const pages=[href.endsWith('/')?href+'index.html':href];
  if(slug==='cars')pages.push('cars/lite.html');
  if(slug==='mole-city'){
    pages.push('mole-city/city.html','mole-city/street.html','mole-city/spread.html');
    assert(get(pages[0]).includes('href="street.html"'));
    assert(get(pages[0]).includes('href="city.html"'));
    assert(get(pages[1]).includes('href="index.html"'));
  }
  for(const file of pages){
    const html=get(file);
    assert(html.includes('<link rel="icon"'),file);
    assert(html.includes('<canvas')&&html.includes('</html>')&&html.includes(title),file);
    assert(!/<(?:script|img|audio|video)\b[^>]+\bsrc=["'](?:https?:)?\/\//i.test(html),file);
    assert(!/\/Users\/|file:\/\/|localhost:|127\.0\.0\.1:/.test(html),file);
    assert(html.includes('href="'+(file.includes('/')?'../':'./')+'"'),'Back link: '+file);
    const scripts=Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/ig));
    assert(scripts.length>0,file);
    for(const [tag,code] of scripts){
      if(tag.slice(0,tag.indexOf('>')).includes('application/json')) JSON.parse(code);
      else new Script(code,{filename:file,displayErrors:false});
    }
  }
}
for(const [,path] of home.matchAll(/(?:href|src)="(art\/[^"]+|arcade\.[^"]+)"/g))assert(existsSync(path.split("?")[0]),path);
new Script(get('arcade.js'));
console.log('Catalogue, images, navigation and JS OK for '+games.length+' games.');

const classic=get('classic/index.html');
const original=JSON.parse(get('classic/games.json')).games;
assert(home.includes('href="classic/"') && classic.includes('class="return" href="../"'));
assert.equal(original.length,12);
assert.equal((classic.match(/class="play"/g)||[]).length,original.length);
const alternate=JSON.parse(get('astra-63/games.json')).games;
for (const {slug,href,thumb} of original) {
  const path='classic/'+href+(href.endsWith('/')?'index.html':'');
  const text=get(path);
  assert(classic.includes('class="play" href="'+href+'"'),path);
  assert(existsSync('classic/'+thumb) && classic.includes('src="'+thumb+'"'),thumb);
  assert(text.includes('<canvas') && !/\/Users\/|file:\/\/|localhost:|127\.0\.0\.1:/.test(text),path);
  if (!href.endsWith('/')) assert(text.includes('<base href="../">'),path);
  if (['tow-truck','cliff-jump','crash-lab','cars'].includes(slug)) {
    assert(text.includes('archiveSaveData.getItem') && !text.includes('localStorage.setItem'),path);
  }
  const target='../classic/'+href;
  assert.equal(alternate.find(g=>g.slug===slug).original_href,target);
  assert(get('astra-63/index.html').includes('href="'+target+'"'));
}
console.log('Classic game links, covers, save isolation and comparison links OK for '+original.length+' games.');
