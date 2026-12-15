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
 assert.match(assets['/mobile/sw.js'][1],/v309-15/);
});

test('UX2 maps each of the 39 topics to one category and keeps AI setup separate',()=>{
 const map=JSON.parse(app.match(/const categoryTopics=(.*);/)[1]);
 const mapped=Object.values(map).flatMap(group=>group.slice(1));
 assert.equal(Object.keys(map).length,6);assert.equal(mapped.length,39);assert.equal(new Set(mapped).size,39);
 for(const id of Object.keys(map))assert.ok(html.includes('id="cat-'+id+'"'));
 assert.match(html,/<div id="assistant-view">/);
 assert.match(html,/<section id="sources" hidden>/);
 assert.match(html,/<section id="ai-access" hidden>/);
 assert.match(html,/<section id="contextual-ai" hidden>/);
 assert.match(css,/\.bottom-nav\{position:fixed/);
 assert.match(app,/showView\('documents'\);doc.settings.open=true/);
});

test('UX3 distinguishes provenance and exposes local reader progress',()=>{
 for(const id of ['reader-scope','reader-progress','reader-count','page-error'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(html,/ПРОВЕРЕН ЛОКАЛЕН ОДГОВОР/);assert.match(html,/ОРИГИНАЛНИ ИЗВАДОЦИ/);
 assert.match(html,/AI прераскажување на проверени факти/);
 assert.match(app,/reader-progress'\)\.value=n/);
 assert.match(app,/if\(active&&active\.position>1\)/);
 assert.match(app,/if\(active&&active\.position<active\.pages\.length\)/);
 assert.match(css,/\.evidence-card/);
});

test('UX4 private library controls and separate local database',()=>{
 for(const id of ['library-view','nav-library','favorite-topic','history-enable','library-filter','favorite-list','history-list','clear-history','clear-favorites'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.match(app,/tucson-private-library-v1/);
 assert.match(app,/historyEnabled:false/);
 assert.match(app,/if\(record&&selected&&libraryReady&&libraryState.historyEnabled\)/);
 assert.match(css,/\.bottom-nav\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)\}/);
});
