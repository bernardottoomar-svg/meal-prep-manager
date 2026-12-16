import {isMealSlot} from './mealFamilies';
import {openDatabase} from './db';
import {dateKey} from './calendar';
import {checkMealDate,checkRevision,mealId,confirmPlan,reversePlan,movePlan} from './mealMath';
import type {Meal,Slot,Source,Recipe,Batch,Movement} from './model';
type Draft={date:string;slot:Slot;source:Source;recipeId?:string;recipeVersion?:number;notes:string};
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
   const next:Meal={id:current?.id||id,date:draft.date,slot:draft.slot,source:draft.source,portions:1,state:'planned',notes:draft.notes.trim(),revision:(current?.revision??0)+1};
   if(draft.source!=='free'&&draft.recipeId){next.recipeId=draft.recipeId;next.recipeVersion=draft.recipeVersion;
    const r=tx.objectStore('recipes').get([draft.recipeId,draft.recipeVersion!]);r.onsuccess=()=>{const recipe=r.result as Recipe|undefined;if(!recipe||(recipe.archived&&current?.recipeId!==recipe.id)){error=new Error('Ricetta non disponibile.');tx.abort();return;}store.put(next);};
   }else store.put(next);
  }catch(e){error=e;tx.abort();}};
 });
}
export async function deleteMeal(id:string,expected:number){
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{const tx=db.transaction('meal_plan','readwrite'),s=tx.objectStore('meal_plan');let error:unknown;tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error);const req=s.get(id);req.onsuccess=()=>{try{const m=req.result as Meal|undefined;checkRevision(m,expected);if(!m||m.state!=='planned')throw new Error('Annulla prima il consumo.');s.delete(id);}catch(e){error=e;tx.abort();}};});
}
export async function transitionMeal(id:string,expected:number,kind:'confirm'|'reverse',operationId:string){
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(['meal_plan','freezer_batches','stock_movements'],'readwrite'),p=tx.objectStore('meal_plan'),s=tx.objectStore('stock_movements');
  let error:unknown;tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Operazione annullata'));
  const a=p.get(id),b=tx.objectStore('freezer_batches').getAll(),c=s.getAll();
  c.onsuccess=()=>{try{
   const meal=a.result as Meal|undefined;const movements=c.result as Movement[];
   if(movements.some(m=>m.id===operationId))return;
   checkRevision(meal,expected);if(!meal)throw new Error('Pasto non trovato.');
   const now=new Date(),result=kind==='confirm'?confirmPlan(meal,b.result as Batch[],movements,dateKey(now),operationId,now.toISOString()):reversePlan(meal,movements,operationId,now.toISOString());
   if(result.movement)s.add(result.movement);p.put(result.meal);
  }catch(e){error=e;tx.abort();}};
 });
}

export async function moveMeal(id:string,expected:number,date:string,slot:Slot){
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{
 const tx=db.transaction('meal_plan','readwrite'),s=tx.objectStore('meal_plan');let error:unknown;
 tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Spostamento annullato.'));
 const req=s.get(id);req.onsuccess=()=>{try{const m=req.result as Meal|undefined;checkRevision(m,expected);if(!m)throw new Error('Pasto non trovato.');const dest=s.index('date_slot').get([date,slot]);dest.onsuccess=()=>{try{const other=dest.result as Meal|undefined;s.put(movePlan(m,date,slot,!!other&&other.id!==id));}catch(e){error=e;tx.abort();}};}catch(e){error=e;tx.abort();}};
 });
}

