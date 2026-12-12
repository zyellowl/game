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
for(const [,path] of home.matchAll(/(?:href|src)="(art\/[^"]+|arcade\.[^"]+)"/g))assert(existsSync(path),path);
new Script(get('arcade.js'));
console.log('Catalogue, images, navigation and JS OK for '+games.length+' games.');
