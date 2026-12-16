import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import 'fake-indexeddb/auto';
import {createServer} from 'vite';
import {initialBackup} from '../src/resetMath.ts';
import {validateBackup} from '../src/backupMath.ts';
import {DB_NAME} from '../src/db.ts';
test('Identità produzione compatibile con v1.2.3: database, cache, manifest e backup',()=>{
 assert.equal(DB_NAME,'meal-prep-manager');
 assert.match(readFileSync('scripts/sw-template.js','utf8'),/meal-prep-manager-shell-/);
 assert.equal(JSON.parse(readFileSync('public/manifest.webmanifest','utf8')).short_name,'Meal Prep');
 assert.match(readFileSync('src/backupStore.ts','utf8'),/a\.download='meal-prep-manager-'/);
 assert.equal(existsSync('public/backup-collaudo-v123.json'),false);
 assert.doesNotMatch(readFileSync('src/main.tsx','utf8'),/COLLAUDO|Meal TEST/);
});
test('Backup fittizio: migrazione append-only, preservazione di tutti gli 11 archivi e riapertura',async()=>{
 const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
 try{
  const backup=await server.ssrLoadModule('/src/backupStore.ts');
  const db=await server.ssrLoadModule("/src/db.ts");
  const recipes=await server.ssrLoadModule('/src/recipeStore.ts');
  const catalog=await server.ssrLoadModule('/src/data/catalogue.ts');
  // Build an entirely synthetic migration fixture at test runtime. No fixture is served publicly.
  const now='2026-12-16T12:00:00.000Z';
  const b=initialBackup([...catalog.originalCatalogue,...catalog.catalogueAdditions],now);b.appVersion='1.2.3';
  const d=b.data;
  const personal={...d.recipes[0],id:'U-TEST',name:'Ricetta personale fittizia',notes:'Dato sintetico',rating:4};delete personal.photo;
  d.recipes.push(personal);d.recipe_ingredients.push(...d.recipe_ingredients.filter(x=>x.recipeId==='R01').map((x,i)=>({...x,id:'U-TEST:1:'+i,recipeId:'U-TEST'})));
  d.freezer_batches.push({id:'lotto-test',recipeId:'R01',recipeVersion:1,preparedOn:'2026-12-15'});
  d.stock_movements.push({id:'carico-test',batchId:'lotto-test',quantity:5,reason:'Test',createdAt:now,operationId:'carico-test'},{id:'consumo-test',batchId:'lotto-test',quantity:-1,reason:'Test',createdAt:now,operationId:'consumo-test'});
  d.meal_plan.push({id:'pasto-pianificato',date:'2026-12-16',slot:'Pranzo',recipeId:'R01',recipeVersion:1,portions:1,source:'freezer',state:'planned'},{id:'pasto-consumato',date:'2026-12-15',slot:'Cena',recipeId:'R01',recipeVersion:1,portions:1,source:'freezer',state:'consumed',movementId:'consumo-test',actualRecipeVersion:1,consumedAt:now});
  d.prep_sessions.push({id:'sessione-test',date:'2026-12-16',state:'planned'});
  d.prep_items.push({id:'prep-test',sessionId:'sessione-test',recipeId:'R02',recipeVersion:1,planned:5,state:'planned'});
  d.shopping_lists.push({id:'lista-test',sessionId:'sessione-test',items:[{name:'Ingrediente fittizio',unit:'g',quantity:100,checked:false,excluded:false,manual:true}]});
  d.measurements.push({id:'misura-test',date:'2026-12-15',values:{weight:71.2},notes:'Dato sintetico'});
  validateBackup(b);assert.equal(b.data.recipes.length,26);
  await recipes.initializeRecipes();
  await backup.restoreBackup(b,await backup.exportBackup());
  await recipes.initializeRecipes();
  const after=await backup.exportBackup();
  assert.equal(after.data.recipes.length,41);
  assert.equal(after.data.recipes.filter((r:any)=>String(r.id).startsWith('CS-')).length,15);
  for(const name of db.STORES as (keyof typeof b.data)[]){
   const prev=b.data[name],next=after.data[name];
   if(['recipes','ingredients','recipe_ingredients','settings'].includes(name)){
    for(const row of prev)assert.deepEqual(next.find((r:any)=>r.id===row.id&&(name!=='recipes'||r.version===row.version)),row);
   }else assert.deepEqual(next.slice().sort((a:any,b:any)=>a.id.localeCompare(b.id)),prev.slice().sort((a:any,b:any)=>String(a.id).localeCompare(String(b.id))));
  }
  await recipes.initializeRecipes();assert.deepEqual((await backup.exportBackup()).data,after.data);
 }finally{await server.close();}
});
