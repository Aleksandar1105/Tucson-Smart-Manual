import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assets} from '../mobile-assets.mjs';
const html=assets['/mobile/'][1],css=assets['/mobile/style.css'][1],app=assets['/mobile/app.js'][1];
test('UX1 preserves control identities and navigation targets',()=>{
 const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const id of ['assistant','sources','ai-access','question','local','literal','topic','result','hits','ask','activate','clear','token','reader','page','prev','next','close','manual-file','dealer-file','mkus-file'])assert.ok(ids.includes(id),id);
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 for(const m of app.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),m[1]);
 assert.ok(html.indexOf('id="local"')<html.indexOf('id="literal"'));
});
test('UX1 local assets and accessible theme settings',()=>{
 assert.doesNotMatch(html,/(?:src|href)="https?:/);
 assert.doesNotMatch(css,/@import|url\(/);
 assert.match(css,/prefers-color-scheme:dark/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/focus-visible/);
 assert.match(assets['/mobile/sw.js'][1],/v309-6/);
});
