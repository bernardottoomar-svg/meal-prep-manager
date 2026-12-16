import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(path:string)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('Recipe Lab dopo lista e filtri, tutte le azioni mantenute',()=>{
 const s=read('src/screens/Recipes.tsx');
 assert.ok(s.indexOf('className="card lab-menu"')>s.indexOf('title="Nessuna ricetta"'));
 for(const action of ['batch','profiles','excel'])assert.ok(s.includes("setLab('"+action+"')"));
});
test('intestazione pulita, errori e aggiornamento ancora visibili',()=>{
 const s=read('src/main.tsx');
 assert.doesNotMatch(s,/Database locale pronto|className="release"/);
 assert.match(s,/db==='error'&&<p[^>]+role="alert"/);
 assert.match(s,/Aggiorna app/);
 assert.match(s,/Versione <span>1\.3\.0<\/span>/);
 assert.match(s,/Revisione <span>RC2<\/span>/);
});
test('Scorte: etichette aggiornate, identità interne invariate',()=>{
 const main=read('src/main.tsx'),calendar=read('src/screens/Calendar.tsx'),stock=read('src/screens/Freezer.tsx');
 assert.match(main,/id: 'freezer', label: 'Scorte', title: 'Scorte'/);
 assert.match(calendar,/freezer:'Dalle scorte'/);
 assert.doesNotMatch(stock,/Pronti = porzioni fisiche/);
 assert.match(read('src/db.ts'),/freezer_batches/);
});
test('misure senza didascalia, filtro cucina anche su sessione aperta',()=>{
 assert.doesNotMatch(read('src/screens/Measurements.tsx'),/Misurazioni salvate solo/);
 const s=read('src/screens/Prep.tsx');
 assert.match(s,/visibleSessions=visiblePrepSessions/);
 assert.match(s,/visibleSessions\.find/);
 assert.match(s,/visibleSessions\.length\?visibleSessions\.sort/);
});
test('versione applicativa coerente nei metadati dei backup',()=>{
 assert.equal(JSON.parse(read('package.json')).version,'1.3.0');
 for(const p of ['src/backupStore.ts','src/catalogueMath.ts','src/resetMath.ts'])assert.match(read(p),/appVersion:'1\.3\.0'/);
});


test('Piano: editor e annullamento consumo sono nella scheda dello slot, senza dialogo nativo',()=>{
 const s=read('src/screens/Calendar.tsx');
 const slots=s.indexOf('mealSlots.map(slot=>{const m=meals.find');
 assert.ok(slots>=0);
 assert.ok(s.indexOf('draft?.slot===slot?<form')>slots);
 assert.ok(s.indexOf('moving?.meal.slot===slot&&<form')>slots);
 assert.match(s,/feedbackSlot===slot&&error/);
 assert.match(s,/reversing\?\.id===m\.id/);
 assert.match(s,/Conferma annullamento/);
 assert.match(s,/Mantieni consumo/);
 assert.doesNotMatch(s,/window\.confirm\('Annullare il consumo/);
 assert.match(s,/transitionMeal\(reversing\.id,reversing\.revision\?\?0,'reverse'/);
});
