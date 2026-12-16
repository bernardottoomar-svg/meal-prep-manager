import {isMealSlot} from './mealFamilies.ts';
import type {Meal,Slot,Batch,Movement} from './model.ts';
import {oldestAvailable,checkQuantity,balance} from './stockMath.ts';
export function mealId(date:string,slot:Slot){return date+'|'+slot;}
export function checkMealDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new Error('Data non valida.');const d=new Date(s+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw new Error('Data non valida.');}
export function checkRevision(current:Meal|undefined,expected:number|null){if((current?current.revision??0:null)!==expected)throw new Error('Pasto modificato altrove: aggiorna la schermata.');}
export function confirmPlan(meal:Meal,batches:Batch[],movements:Movement[],today:string,operationId:string,now:string):{meal:Meal;movement?:Movement}{
 if(meal.state!=='planned')throw new Error('Pasto già consumato.');
 if(meal.date>today)throw new Error('Non puoi confermare un pasto futuro.');
 const next:Meal={...meal,state:'consumed',consumedAt:now,revision:(meal.revision??0)+1};
 if(meal.source!=='freezer')return {meal:next};
 const batch=oldestAvailable(batches,movements,meal.recipeId||'');
 if(!batch)throw new Error('Nessuna porzione disponibile nelle scorte. Carica un lotto oppure modifica il pasto.');
 checkQuantity(meal.portions);if(meal.portions!==1||balance(batch.id,movements)<1)throw new Error('Scorta insufficiente.');
 const movement:Movement={id:operationId,batchId:batch.id,quantity:-1,reason:'Consumo '+meal.date+' '+meal.slot,createdAt:now,operationId};
 return {meal:{...next,movementId:movement.id,actualRecipeVersion:batch.recipeVersion},movement};
}
export function reversePlan(meal:Meal,movements:Movement[],operationId:string,now:string):{meal:Meal;movement?:Movement}{
 if(meal.state!=='consumed')throw new Error('Pasto non ancora consumato.');
 const next:Meal={...meal,state:'planned',revision:(meal.revision??0)+1};delete next.consumedAt;delete next.movementId;delete next.actualRecipeVersion;
 if(meal.source!=='freezer')return {meal:next};
 const previous=movements.find(m=>m.id===meal.movementId);
 if(!previous||previous.quantity!==-1||movements.some(m=>m.reverses===previous.id))throw new Error('Movimento originale assente o già annullato.');
 return {meal:next,movement:{id:operationId,batchId:previous.batchId,quantity:1,reason:'Annullamento consumo '+meal.date+' '+meal.slot,createdAt:now,operationId,reverses:previous.id}};
}

export function movePlan(meal:Meal,date:string,slot:Slot,occupied:boolean):Meal{
 checkMealDate(date);if(!isMealSlot(slot))throw new Error('Slot non valido.');
 if(meal.state!=='planned')throw new Error('Annulla prima il consumo.');
 if(occupied)throw new Error('Destinazione occupata: scegli uno slot libero.');
 return {...meal,date,slot,revision:(meal.revision??0)+1};
}

