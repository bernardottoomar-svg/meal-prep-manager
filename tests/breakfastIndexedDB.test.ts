import {test} from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {createServer} from 'vite';
import {initialBackup,BREAKFAST_MARKER} from '../src/resetMath.ts';
import {validateBackup} from '../src/backupMath.ts';
import type {Backup} from '../src/backupMath.ts';
import type {FullRecipe} from '../src/recipeStore.ts';
test('IndexedDB: aggiornamento append-only da 1.2.3, cucina mista, 5 slot, export e restore',async()=>{
 const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
 try{
  const catalog=await server.ssrLoadModule('/src/data/catalogue.ts');
  const dbModule=await server.ssrLoadModule('/src/db.ts'),recipes=await server.ssrLoadModule('/src/recipeStore.ts');
  const backup=await server.ssrLoadModule('/src/backupStore.ts'),meals=await server.ssrLoadModule('/src/mealStore.ts');
  const prep=await server.ssrLoadModule('/src/prepStore.ts'),stock=await server.ssrLoadModule('/src/stockStore.ts');
  const measurements=await server.ssrLoadModule('/src/measurementStore.ts'),lab=await server.ssrLoadModule('/src/labStore.ts');
  const now=new Date().toISOString(),today=now.slice(0,10),past='2026-01-01';
  // Snapshot of the old application format, including all 11 stores.
  const legacy=initialBackup([...catalog.originalCatalogue,...catalog.catalogueAdditions],now);
  legacy.appVersion='1.2.3';
  const db:IDBDatabase=await dbModule.openDatabase();
  async function seed(b:Backup){await new Promise<void>((resolve,reject)=>{const tx=db.transaction([...db.objectStoreNames],'readwrite');tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);for(const n of dbModule.STORES){const s=tx.objectStore(n);s.clear();for(const r of b.data[n as keyof Backup['data']])s.add(r);}});}
  await seed(legacy);
  const oldRecipe:FullRecipe=(await recipes.listRecipes()).find((r:FullRecipe)=>r.id==='R01');
  await recipes.saveRecipe({...oldRecipe,name:oldRecipe.name+' personalizzata',rating:5},'edit');
  await stock.addBatch('R01',2,past,5,'old-load');
  await meals.saveMeal({date:past,slot:'Pranzo',source:'freezer',recipeId:'R01',recipeVersion:2,notes:'vecchio piano'},null);
  await prep.createSession('old-session',past,[{recipeId:'R01',recipeVersion:2,planned:5}]);
  await measurements.saveMeasurement({id:'m-old',date:past,values:{weight:74},notes:'storico'},null);
  const before=await backup.exportBackup() as Backup;
  await recipes.initializeRecipes();
  const after=await backup.exportBackup() as Backup;
  assert.equal(after.data.recipes.length,before.data.recipes.length+15);
  for(const name of dbModule.STORES as (keyof Backup['data'])[]){
   const prev=before.data[name],next=after.data[name];
   if(['recipes','ingredients','recipe_ingredients','settings'].includes(name)){
    for(const row of prev)assert.deepEqual(next.find(r=>r.id===row.id&&(name!=='recipes'||r.version===row.version)),row);
   }else assert.deepEqual(next,prev);
  }
  assert.ok(after.data.settings.some(x=>x.id===BREAKFAST_MARKER));
  await recipes.initializeRecipes();assert.deepEqual((await backup.exportBackup()).data,after.data);
  assert.equal((await recipes.listRecipes()).length,40);
  // One cooking session with main and breakfast, positive production only.
  await prep.createSession('mixed',past,[{recipeId:'R01',recipeVersion:2,planned:5},{recipeId:'CS-01',recipeVersion:1,planned:6}]);
  const beforeShopping=await prep.loadPrep();
  assert.equal(beforeShopping.sessions.find((x:any)=>x.id==='mixed').state,'planned');
  const first=beforeShopping.lists.find((l:any)=>l.sessionId==='mixed').items[0];
  await prep.patchRow('mixed',first.key,{excluded:true});
  await prep.setRowsChecked('mixed',true,'Dispensa');
  await prep.setRowsChecked('mixed',true);
  const bulk=await prep.loadPrep();
  const checked=bulk.lists.find((l:any)=>l.sessionId==='mixed').items;
  assert.ok(checked.filter((r:any)=>!r.excluded).every((r:any)=>r.checked));
  assert.equal(checked.find((r:any)=>r.key===first.key).checked,first.checked);
  assert.equal(checked.find((r:any)=>r.key===first.key).excluded,true);
  await prep.setRowsChecked('mixed',false);
  const unchecked=(await prep.loadPrep()).lists.find((l:any)=>l.sessionId==='mixed').items;
  assert.ok(unchecked.filter((r:any)=>!r.excluded).every((r:any)=>!r.checked));
  assert.deepEqual(unchecked.map((r:any)=>r.quantity),checked.map((r:any)=>r.quantity));
  // Direct completion without pre-start: automatic session transition, one stock movement.
  const prepData=await prep.loadPrep(),item=prepData.items.find((i:any)=>i.sessionId==='mixed'&&i.recipeId==='CS-01');
  assert.ok(item);assert.ok(prepData.lists.find((l:any)=>l.sessionId==='mixed').items.length>0);
  await prep.completeItem(item.id,6,5,past);
  const loaded=await backup.exportBackup();
  assert.equal(loaded.data.stock_movements.find((r:any)=>r.id==='prep-'+item.id).quantity,5);
  assert.equal(loaded.data.prep_sessions.find((r:any)=>r.id==='mixed').state,'cooking');
  await assert.rejects(()=>prep.completeItem(item.id,6,5,past));
  const remaining=prepData.items.find((i:any)=>i.sessionId==='mixed'&&i.recipeId==='R01');
  await assert.rejects(()=>prep.completeItem(remaining.id,2,3,past));
  await prep.completeItem(remaining.id,2,0,past);
  const completed=await backup.exportBackup();
  assert.equal(completed.data.prep_sessions.find((r:any)=>r.id==='mixed').state,'completed');
  assert.deepEqual(completed.data.stock_movements,loaded.data.stock_movements);
  await assert.rejects(()=>prep.setRowsChecked('mixed',false));
  await prep.startSession('old-session');
  const started=await backup.exportBackup();
  assert.equal(started.data.prep_sessions.find((r:any)=>r.id==='old-session').state,'cooking');
  assert.deepEqual(started.data.stock_movements,loaded.data.stock_movements);
  // Three new slots, distinct from existing main meals.
  for(const slot of ['Colazione','Spuntino mattutino','Spuntino pomeridiano']){
   await meals.saveMeal({date:past,slot,source:'freezer',recipeId:'CS-01',recipeVersion:1,notes:''},null);
  }
  await meals.saveMeal({date:past,slot:'Cena',source:'free',notes:'fuori'},null);
  const planned=await backup.exportBackup();assert.equal(planned.data.meal_plan.length,5);
  assert.deepEqual(planned.data.stock_movements,loaded.data.stock_movements);
  const breakfast=planned.data.meal_plan.find((r:any)=>r.slot==='Colazione');
  await meals.transitionMeal(breakfast.id,breakfast.revision,'confirm','cs-consume');
  const consumed=await backup.exportBackup();assert.equal(consumed.data.stock_movements.find((r:any)=>r.id==='cs-consume').quantity,-1);
  await assert.rejects(()=>meals.transitionMeal(breakfast.id,breakfast.revision,'confirm','duplicate'));
  await meals.transitionMeal(breakfast.id,breakfast.revision+1,'reverse','cs-reverse');
  await meals.moveMeal(breakfast.id,breakfast.revision+2,today,'Spuntino pomeridiano');
  const moved=await backup.exportBackup() as Backup;
  assert.equal(moved.data.meal_plan.find(r=>r.id===breakfast.id)?.slot,'Spuntino pomeridiano');
  assert.equal(moved.data.stock_movements.find(r=>r.id==='cs-reverse')?.quantity,1);
  // Separate Excel roundtrip using real workbook writer and importer.
  const excel=await server.ssrLoadModule('/src/labExcel.ts'),snap=await lab.labSnapshot();
  const csHistory=snap.history.filter((r:FullRecipe)=>r.id.startsWith('CS-'));
  const rHistory=snap.history.filter((r:FullRecipe)=>!r.id.startsWith('CS-'));
  const file=new File([await excel.makeWorkbook(csHistory,snap.profiles)],'Colazioni.xlsx');
  const unchanged=await excel.readWorkbook(file,csHistory,snap.profiles);assert.equal(unchanged.changes.length,0);
  await assert.rejects(()=>excel.readWorkbook(file,rHistory,snap.profiles));
  // JSON export/import including all new slots and lot links.
  validateBackup(JSON.parse(JSON.stringify(moved)));
  await backup.restoreBackup(moved,moved);
  assert.deepEqual((await backup.exportBackup()).data,moved.data);
 }finally{await server.close();}
});
