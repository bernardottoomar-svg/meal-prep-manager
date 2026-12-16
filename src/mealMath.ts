import {isMealSlot} from './mealFamilies.ts';
import type {Meal,Slot,Batch,Movement} from './model.ts';
import {checkQuantity,balance} from './stockMath.ts';
export function mealId(date:string,slot:Slot){return date+'|'+slot;}
export function checkMealDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('Data non valida.');const d=new Date(s+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw new Error('Data non valida.');}
export function checkRevision(current:Meal|undefined,expected:number|null){if((current?current.revision??0:null)!==expected)throw new Error('Pasto modificato altrove: aggiorna la schermata.');}
type Transition={meal:Meal;movement?:Movement;movements?:Movement[]};
const movementKey=(op:string,i:number)=>i===0?op:op+':'+i;
export function confirmPlan(meal:Meal,batches:Batch[],movements:Movement[],today:string,operationId:string,now:string):Transition{
 if(meal.state!=='planned')throw new Error('Pasto già consumato.');
 if(meal.date>today)throw new Error('Non puoi confermare un pasto futuro.');
 checkQuantity(meal.portions);
 const next:Meal={...meal,state:'consumed',consumedAt:now,revision:(meal.revision??0)+1};
 if(meal.source!=='freezer')return {meal:next};
 const lots=batches.filter(b=>b.recipeId===meal.recipeId&&balance(b.id,movements)>0).sort((a,b)=>a.preparedOn.localeCompare(b.preparedOn)||a.id.localeCompare(b.id));
 let remaining=meal.portions;const entries:Movement[]=[];
 for(const batch of lots){if(!remaining)break;const quantity=Math.min(remaining,balance(batch.id,movements));entries.push({id:movementKey(operationId,entries.length),batchId:batch.id,quantity:-quantity,reason:'Consumo '+meal.date+' '+meal.slot,createdAt:now,operationId});remaining-=quantity;}
 if(remaining>0)throw new Error('Scorta insufficiente. Carica un lotto oppure modifica il pasto.');
 const first=entries[0];
 return {meal:{...next,movementId:first.id,...(entries.length>1?{movementIds:entries.map(m=>m.id)}:{}),actualRecipeVersion:lots[0].recipeVersion},movement:first,movements:entries};
}
export function reversePlan(meal:Meal,movements:Movement[],operationId:string,now:string):Transition{
 if(meal.state!=='consumed')throw new Error('Pasto non ancora consumato.');
 const next:Meal={...meal,state:'planned',revision:(meal.revision??0)+1};delete next.consumedAt;delete next.movementId;delete next.movementIds;delete next.actualRecipeVersion;
 if(meal.source!=='freezer')return {meal:next};
 const ids=meal.movementIds??[meal.movementId];
 if(!ids.length||ids[0]!==meal.movementId||new Set(ids).size!==ids.length)throw new Error('Movimento originale assente o già annullato.');
 const entries:Movement[]=[];
 for(const id of ids){const previous=movements.find(m=>m.id===id);
  if(!previous||previous.quantity>=0||!Number.isSafeInteger(previous.quantity)||movements.some(m=>m.reverses===previous.id))throw new Error('Movimento originale assente o già annullato.');
  entries.push({id:movementKey(operationId,entries.length),batchId:previous.batchId,quantity:-previous.quantity,reason:'Annullamento consumo '+meal.date+' '+meal.slot,createdAt:now,operationId,reverses:previous.id});
 }
 if(entries.reduce((n,m)=>n+m.quantity,0)!==meal.portions)throw new Error('Quantità del consumo incoerente.');
 return {meal:next,movement:entries[0],movements:entries};
}
export function movePlan(meal:Meal,date:string,slot:Slot,occupied:boolean):Meal{
 checkMealDate(date);if(!isMealSlot(slot))throw new Error('Slot non valido.');
 if(meal.state!=='planned')throw new Error('Annulla prima il consumo.');
 if(occupied)throw new Error('Destinazione occupata: scegli uno slot libero.');
 return {...meal,date,slot,revision:(meal.revision??0)+1};
}
