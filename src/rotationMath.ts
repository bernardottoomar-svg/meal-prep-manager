import type {Batch,Movement,Meal} from './model.ts';
export type RotationLot={batchId:string;preparedOn:string;ready:number;reserved:number;free:number};
export type RotationRow={recipeId:string;ready:number;planned:number;free:number;missing:number;lots:RotationLot[];oldest:RotationLot;oldestFree?:RotationLot};
const byDate=(a:RotationLot,b:RotationLot)=>a.preparedOn.localeCompare(b.preparedOn)||a.batchId.localeCompare(b.batchId);
export function ageDays(preparedOn:string,today:string){return Math.max(0,Math.round((Date.parse(today+'T12:00:00Z')-Date.parse(preparedOn+'T12:00:00Z'))/86400000));}
/** Derived view only: no reservations or movements are persisted. */
export function rotationRows(batches:Batch[],movements:Movement[],meals:Meal[],ignoreMealId?:string):RotationRow[]{
 const balances=new Map<string,number>(),demand=new Map<string,number>(),groups=new Map<string,RotationLot[]>();
 for(const m of movements)balances.set(m.batchId,(balances.get(m.batchId)||0)+m.quantity);
 for(const m of meals)if(m.id!==ignoreMealId&&m.state==='planned'&&m.source==='freezer'&&m.recipeId)demand.set(m.recipeId,(demand.get(m.recipeId)||0)+m.portions);
 for(const b of batches){const ready=balances.get(b.id)||0;if(ready<=0)continue;const list=groups.get(b.recipeId)||[];list.push({batchId:b.id,preparedOn:b.preparedOn,ready,reserved:0,free:ready});groups.set(b.recipeId,list);}
 return [...groups].map(([recipeId,lots])=>{
  lots.sort(byDate);const planned=demand.get(recipeId)||0;let remaining=planned;
  for(const l of lots){l.reserved=Math.min(l.ready,remaining);l.free=l.ready-l.reserved;remaining-=l.reserved;}
  const ready=lots.reduce((s,l)=>s+l.ready,0);
  return {recipeId,ready,planned,free:Math.max(0,ready-planned),missing:Math.max(0,planned-ready),lots,oldest:lots[0],oldestFree:lots.find(l=>l.free>0)};
 }).sort((a,b)=>a.oldest.preparedOn.localeCompare(b.oldest.preparedOn)||a.recipeId.localeCompare(b.recipeId));
}
export function consumptionSuggestions(rows:RotationRow[],eligibleIds:string[]):RotationRow[]{
 const eligible=new Set(eligibleIds);return rows.filter(r=>eligible.has(r.recipeId)&&r.oldestFree!==undefined).sort((a,b)=>a.oldestFree!.preparedOn.localeCompare(b.oldestFree!.preparedOn)||a.recipeId.localeCompare(b.recipeId));
}

/** Compact age label, based on the recorded preparation date. */
export function ageLabel(preparedOn:string,today:string){const days=ageDays(preparedOn,today);return days===0?'Da oggi':days===1?'Da 1 giorno':'Da '+days+' giorni';}
