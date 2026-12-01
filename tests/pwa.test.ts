import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync(new URL('../public/manifest.webmanifest',import.meta.url),'utf8'));
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const sw=readFileSync(new URL('../scripts/sw-template.js',import.meta.url),'utf8');
test('manifest installabile con percorsi relativi e icone PNG',()=>{assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.ok(manifest.icons.some(i=>i.sizes==='192x192'));assert.ok(manifest.icons.some(i=>i.sizes==='512x512'));});
test('metadati Apple e icona Home',()=>{assert.match(html,/apple-touch-icon/);assert.match(html,/apple-mobile-web-app-capable/);assert.match(html,/manifest.webmanifest/);});
test('worker limita cache a GET locali e file di build',()=>{assert.match(sw,/req.method!=='GET'/);assert.match(sw,/url.origin!==self.location.origin/);assert.match(sw,/urls.includes/);assert.match(sw,/cache.addAll/);});
test('worker aggiornamento esplicito, cache navigazione e fallback',()=>{assert.match(sw,/SKIP_WAITING/);assert.match(sw,/cache.match\(index\)/);assert.match(sw,/__BUILD_HASH__/);});
