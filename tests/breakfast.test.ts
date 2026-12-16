import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mealSlots,isMealSlot,familyOf,slotFamily,missingCatalogueIds,recipesForFamily} from '../src/mealFamilies.ts';
import {initialBackup,BREAKFAST_MARKER,EXPANSION_MARKER} from '../src/resetMath.ts';
import type {SeedRecipe} from '../src/resetMath.ts';
import {validateBackup,parseBackup} from '../src/backupMath.ts';
import {batchChanges,defaultProfiles} from '../src/labMath.ts';
import {scaledQuantity} from '../src/recipeMath.ts';
import {confirmPlan,reversePlan,movePlan,mealId} from '../src/mealMath.ts';
import {inventory} from '../src/stockMath.ts';
import {generateList,validateCompletion} from '../src/prepMath.ts';
import type {Meal,Batch,Movement,PrepItem,RecipeIngredient,Recipe} from '../src/model.ts';
const load=(name:string)=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url),'utf8')) as SeedRecipe[];
const main=[...load('recipes'),...load('recipes21to25')],cs=load('breakfastRecipes'),all=[...main,...cs];
const now='2026-12-16T12:00:00Z',today='2026-12-16';
test('15 schede, 6 porzioni, 10 dolci 5 salate, ingredienti e macro originali',()=>{
 assert.equal(cs.length,15);assert.deepEqual(cs.map(r=>r.id),Array.from({length:15},(_,i)=>'CS-'+String(i+1).padStart(2,'0')));
 assert.equal(cs.filter(r=>r.category==='Dolce').length,10);assert.equal(cs.filter(r=>r.category==='Salato').length,5);
 assert.deepEqual(cs.map(r=>r.macros.kcal),[260,287,290,230,234,222,254,247,241,266,231,240,249,240,242]);
 assert.deepEqual(cs.map(r=>r.items.length),[8,9,9,7,6,8,10,9,7,9,8,7,10,6,8]);
 for(const r of cs){assert.equal(r.basePortions,6);assert.equal(familyOf(r),'breakfast');assert.ok(r.portionLabel&&r.procedure.length>=3&&r.storage&&r.reheat);assert.ok(r.items.every(i=>i.quantity===null?i.unit==='q.b.':i.quantity>0));}
 assert.equal(cs[0].portionLabel,'2 pancake');assert.equal(cs[14].portionLabel,'3 frittelle');
});
test('T0 40 ricette senza dati operativi; vecchi T0 20 e 25 validi',()=>{
 const b=initialBackup(all,now);assert.equal(b.data.recipes.length,40);assert.ok(b.data.settings.some(x=>x.id===BREAKFAST_MARKER));assert.ok(b.data.settings.some(x=>x.id===EXPANSION_MARKER));
 for(const k of ['freezer_batches','stock_movements','meal_plan','prep_sessions','prep_items','shopping_lists','measurements'] as const)assert.equal(b.data[k].length,0);
 assert.equal(initialBackup(main,now).data.recipes.length,25);
 assert.equal(initialBackup(main.slice(0,20),now).data.recipes.length,20);
});
test('append-only: ricette già installate o personalizzate non reinserite',()=>{
 const existing=[...main.map(r=>r.id),'CS-03','U-personale'];
 const added=missingCatalogueIds(cs,existing);
 assert.equal(added.length,14);assert.ok(!added.some(r=>r.id==='CS-03'));assert.deepEqual(missingCatalogueIds(cs,[...existing,...added.map(r=>r.id)]),[]);
});
test('famiglie retrocompatibili, comprese le ricette personali',()=>{
 assert.equal(familyOf({id:'U-old'}),'main');assert.equal(familyOf({id:'U-new',family:'breakfast'}),'breakfast');
 assert.equal(recipesForFamily(all,'main').length,25);assert.equal(recipesForFamily(all,'breakfast').length,15);
});
test('cinque slot in ordine cronologico, due spuntini distinti',()=>{
 assert.deepEqual(mealSlots,['Colazione','Spuntino mattutino','Pranzo','Spuntino pomeridiano','Cena']);assert.equal(new Set(mealSlots.map(s=>mealId(today,s))).size,5);
 assert.ok(mealSlots.every(isMealSlot));assert.equal(isMealSlot('Spuntino'),false);
 assert.deepEqual(mealSlots.map(slotFamily),['breakfast','breakfast','main','breakfast','main']);
});
test('backup precedente e nuovo: cinque slot, duplicati e valori non validi respinti',()=>{
 const old=initialBackup(main,now);old.appVersion='1.2.3';old.data.meal_plan=[{id:'p',date:today,slot:'Pranzo',source:'free',portions:1,state:'planned'}];assert.deepEqual(parseBackup(JSON.stringify(old)),old);
 const b=initialBackup(all,now);b.data.meal_plan=mealSlots.map((slot,i)=>({id:'s'+i,date:today,slot,source:'fresh',portions:1,state:'planned'}));assert.deepEqual(parseBackup(JSON.stringify(b)),b);
 assert.throws(()=>validateBackup({...b,data:{...b.data,meal_plan:[...b.data.meal_plan,{...b.data.meal_plan[0],id:'dup'}]}}));
 assert.throws(()=>validateBackup({...b,data:{...b.data,meal_plan:[{...b.data.meal_plan[0],slot:'Spuntino'}]}}));
});
test('calibrazione massiva esclude CS e nuove personali anche con riso riconosciuto',()=>{
 const r=main.find(r=>r.id==='R09')!;const synthetic={...r,id:'U-breakfast',family:'breakfast' as const};
 const csWithRice={...synthetic,id:'CS-01'};
 assert.equal(batchChanges([synthetic,csWithRice],{rice:93,pasta:93,cous:93},defaultProfiles()).length,0);
 assert.deepEqual(batchChanges(all,{rice:93,pasta:93,cous:93},defaultProfiles()),batchChanges(main,{rice:93,pasta:93,cous:93},defaultProfiles()));
 assert.equal(scaledQuantity(cs[0].items[0].quantity,6,12),360);
});
test('consumo colazione e spuntini: una busta, FIFO, annullamento, spostamento',()=>{
 const batch:Batch={id:'b',recipeId:'CS-01',recipeVersion:1,preparedOn:today}, load:Movement={id:'l',batchId:'b',quantity:6,reason:'Carico',createdAt:now,operationId:'l'};
 const m:Meal={id:'m',date:today,slot:'Colazione',source:'freezer',recipeId:'CS-01',recipeVersion:1,portions:1,state:'planned'};
 assert.deepEqual(inventory([batch],[load],[m])[0],{recipeId:'CS-01',ready:6,planned:1,free:5,missing:0});
 for(const slot of ['Spuntino mattutino','Spuntino pomeridiano'] as const){const moved=movePlan(m,today,slot,false);assert.equal(moved.slot,slot);assert.throws(()=>movePlan(m,today,slot,true));}
 const c=confirmPlan(m,[batch],[load],today,'c',now);assert.equal(c.movement?.quantity,-1);assert.throws(()=>confirmPlan(c.meal,[batch],[load],today,'c2',now));
 const reverse=reversePlan(c.meal,[load,c.movement!],'u',now);assert.equal(reverse.movement?.quantity,1);
 assert.equal(inventory([batch],[load,c.movement!,reverse.movement!],[reverse.meal])[0].ready,6);
});
test('cucina mista: lista aggregata, 5 + 6 porzioni e carico reale',()=>{
 const b=initialBackup(all,now),recipes=b.data.recipes as unknown as Recipe[],links=b.data.recipe_ingredients as unknown as RecipeIngredient[];
 const meal=main.find(r=>r.items.some(i=>i.name.toLowerCase().includes('olio')))!, snack=cs.find(r=>r.id==='CS-04')!;
 const items:PrepItem[]=[meal,snack].map((r,i)=>({id:String(i),sessionId:'s',recipeId:r.id,recipeVersion:1,planned:r.basePortions,state:'planned'}));
 assert.equal(items.reduce((a,i)=>a+i.planned,0),11);
 const list=generateList(items,recipes,links);assert.ok(list.some(r=>r.name==='Farina tipo 0'&&r.quantity===250));assert.ok(list.some(r=>r.ingredientId==='olio extravergine'&&r.quantity!>=10));
 validateCompletion(6,5);assert.throws(()=>validateCompletion(6,7));
});
