import {isMealSlot,checkMealPortions} from './mealFamilies';
import {openDatabase} from './db';
import {dateKey} from './calendar';
import {checkMealDate,checkRevision,mealId,confirmPlan,reversePlan,movePlan} from './mealMath';
import type {Meal,Slot,Source,Recipe,Batch,Movement} from './model';
type Draft={date:string;slot:Slot;source:Source;recipeId?:string;recipeVersion?:number;notes:string;portions?:number};
export async function saveMeal(draft:Draft,expected:number|null){
 checkMealDate(draft.date);
 if(!isMealSlot(draft.slot)||!['freezer','fresh','free'].includes(draft.source))throw new Error('Pasto non valido.');
 if(draft.source==='free'&&!draft.notes.trim())throw new Error('Descrivi il pasto libero.');
 if(draft.source==='freezer'&&!draft.recipeId)throw new Error('Seleziona una ricetta.');
 if(draft.source==='fresh'&&!draft.recipeId&&!draft.notes.trim())throw new Error('Seleziona una ricetta o descrivi il pasto.');
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(['meal_plan','recipes'],'readwrite'),store=tx.objectStore('meal_plan');
  let error:unknown;tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Salvataggio annullato'));
  const id=crypto.randomUUID(),req=store.index('date_slot').get([draft.date,draft.slot]);
  req.onsuccess=()=>{try{const current=req.result as Meal|undefined;checkRevision(current,expected);if(current?.state==='consumed')throw new Error('Annulla prima il consumo.');
   const next:Meal={id:current?.id||id,date:draft.date,slot:draft.slot,source:draft.source,portions:draft.portions??1,state:'planned',notes:draft.notes.trim(),revision:(current?.revision??0)+1};
   if(draft.source!=='free'&&draft.recipeId){next.recipeId=draft.recipeId;next.recipeVersion=draft.recipeVersion;
    const r=tx.objectStore('recipes').get([draft.recipeId,draft.recipeVersion!]);r.onsuccess=()=>{const recipe=r.result as Recipe|undefined;if(!recipe||(recipe.archived&&current?.recipeId!==recipe.id)){error=new Error('Ricetta non disponibile.');tx.abort();return;}try{checkMealPortions(next.portions,next.slot,recipe);store.put(next);}catch(e){error=e;tx.abort();}};
   }else {checkMealPortions(next.portions,next.slot);store.put(next);}
  }catch(e){error=e;tx.abort();}};
 });
}
export async function deleteMeal(id:string,expected:number){
 const db=await openDatabase();
 return new Promise<Meal>((resolve,reject)=>{const tx=db.transaction('meal_plan','readwrite'),s=tx.objectStore('meal_plan');let error:unknown,removed:Meal;tx.oncomplete=()=>resolve(removed);tx.onabort=()=>reject(error||tx.error);const req=s.get(id);req.onsuccess=()=>{try{const m=req.result as Meal|undefined;checkRevision(m,expected);if(!m||m.state!=='planned')throw new Error('Annulla prima il consumo.');removed=m;s.delete(id);}catch(e){error=e;tx.abort();}};});
}
// Restore only the exact planned record just removed, never overwrite a new meal.
export async function restoreRemovedMeal(meal:Meal){
 checkMealDate(meal.date);if(meal.state!=='planned'||!isMealSlot(meal.slot)||meal.movementId||meal.movementIds||meal.consumedAt)throw new Error('Pasto non ripristinabile.');
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{const tx=db.transaction(['meal_plan','recipes'],'readwrite'),s=tx.objectStore('meal_plan');let error:unknown;tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Ripristino annullato.'));
  const existing=s.get(meal.id),slot=s.index('date_slot').get([meal.date,meal.slot]);
  slot.onsuccess=()=>{try{
   if(existing.result||slot.result)throw new Error('Lo slot è occupato: il pasto non è stato ripristinato.');
   const put=(recipe?:Recipe)=>{try{checkMealPortions(meal.portions,meal.slot,recipe);s.add({...meal,revision:(meal.revision??0)+1});}catch(e){error=e;tx.abort();}};
   if(meal.recipeId){const lookup=tx.objectStore('recipes').get([meal.recipeId,meal.recipeVersion!]);lookup.onsuccess=()=>{if(!lookup.result){error=new Error('Versione della ricetta non disponibile.');tx.abort();return;}put(lookup.result);};}else put();
  }catch(e){error=e;tx.abort();}};
 });
}
export async function transitionMeal(id:string,expected:number,kind:'confirm'|'reverse',operationId:string,portions?:number){
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(['meal_plan','freezer_batches','stock_movements','recipes'],'readwrite'),p=tx.objectStore('meal_plan'),s=tx.objectStore('stock_movements');
  let error:unknown;tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Operazione annullata'));
  const a=p.get(id),b=tx.objectStore('freezer_batches').getAll(),c=s.getAll();
  c.onsuccess=()=>{try{
   const meal=a.result as Meal|undefined;const movements=c.result as Movement[];
   if(movements.some(m=>m.id===operationId))return;
   checkRevision(meal,expected);if(!meal)throw new Error('Pasto non trovato.');
   const process=(recipe?:Recipe)=>{try{
    const adjusted=kind==='confirm'?{...meal,portions:portions??meal.portions}:meal;
    checkMealPortions(adjusted.portions,adjusted.slot,recipe);
    const now=new Date(),result=kind==='confirm'?confirmPlan(adjusted,b.result as Batch[],movements,dateKey(now),operationId,now.toISOString()):reversePlan(adjusted,movements,operationId,now.toISOString());
    for(const movement of result.movements??[])s.add(movement);p.put(result.meal);
   }catch(e){error=e;tx.abort();}};
   if(meal.recipeId){const lookup=tx.objectStore('recipes').get([meal.recipeId,meal.recipeVersion!]);lookup.onsuccess=()=>{if(!lookup.result){error=new Error('Ricetta non disponibile.');tx.abort();return;}process(lookup.result);};}else process();
  }catch(e){error=e;tx.abort();}};
 });
}

export async function moveMeal(id:string,expected:number,date:string,slot:Slot){
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{
 const tx=db.transaction(['meal_plan','recipes'],'readwrite'),s=tx.objectStore('meal_plan');let error:unknown;
 tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Spostamento annullato.'));
 const req=s.get(id);req.onsuccess=()=>{try{const m=req.result as Meal|undefined;checkRevision(m,expected);if(!m)throw new Error('Pasto non trovato.');const dest=s.index('date_slot').get([date,slot]);dest.onsuccess=()=>{try{const other=dest.result as Meal|undefined;const next=movePlan(m,date,slot,!!other&&other.id!==id);if(m.recipeId){const lookup=tx.objectStore('recipes').get([m.recipeId,m.recipeVersion!]);lookup.onsuccess=()=>{try{if(!lookup.result)throw new Error('Ricetta non disponibile.');checkMealPortions(next.portions,slot,lookup.result);s.put(next);}catch(e){error=e;tx.abort();}};}else{checkMealPortions(next.portions,slot);s.put(next);}}catch(e){error=e;tx.abort();}};}catch(e){error=e;tx.abort();}};
 });
}

