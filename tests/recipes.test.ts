import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scaledQuantity,latestRecipes,normalizedName} from '../src/recipeMath.ts';
const recipes=JSON.parse(readFileSync(new URL('../src/data/recipes.json',import.meta.url),'utf8'));
test('20 ricette originali, ID e macro validi',()=>{assert.equal(recipes.length,20);assert.equal(new Set(recipes.map(r=>r.id)).size,20);for(const r of recipes){assert.equal(r.basePortions,5);assert.equal(r.version,1);assert.ok(r.name&&r.procedure.length&&r.storage&&r.reheat);assert.ok(r.items.length>=5);assert.ok(Object.values(r.macros).every(v=>Number.isFinite(v)&&v>0));assert.ok(r.items.every(i=>i.name&&i.unit&&(i.quantity===null||i.quantity>0)));}});
test('R01 raddoppia le dosi ma non q.b.',()=>{assert.equal(scaledQuantity(recipes[0].items[0].quantity,5,10),1150);assert.equal(scaledQuantity(null,5,10),null);assert.equal(scaledQuantity(75,5,1),15);assert.throws(()=>scaledQuantity(1,0,5));});
test('Versione più recente anche se archiviata',()=>{assert.deepEqual(latestRecipes([{id:'R01',version:2,archived:true},{id:'R01',version:1,archived:false}]),[{id:'R01',version:2,archived:true}]);});
test('Normalizzazione non unisce riso cotto e secco',()=>{assert.equal(normalizedName(' Riso  basmati secco '),'riso basmati secco');assert.notEqual(normalizedName('Riso cotto'),normalizedName('Riso secco'));});
