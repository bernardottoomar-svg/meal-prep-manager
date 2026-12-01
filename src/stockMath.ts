import type {Batch,Movement,Meal} from './model.ts';
export function balance(batchId:string,movements:Movement[]):number{return movements.filter(m=>m.batchId===batchId).reduce((s,m)=>s+m.quantity,0);}
export function inventory(batches:Batch[],movements:Movement[],meals:Meal[]){
 const map=new Map<string,{recipeId:string;ready:number;planned:number;free:number;missing:number}>();
 const row=(id:string)=>{let r=map.get(id);if(!r){r={recipeId:id,ready:0,planned:0,free:0,missing:0};map.set(id,r);}return r;};
 for(const b of batches)row(b.recipeId).ready+=balance(b.id,movements);
 for(const m of meals)if(m.source==='freezer'&&m.state==='planned'&&m.recipeId)row(m.recipeId).planned+=m.portions;
 for(const r of map.values()){r.free=Math.max(0,r.ready-r.planned);r.missing=Math.max(0,r.planned-r.ready);}
 return [...map.values()];
}
export function checkQuantity(q:number,allowZero=false){if(!Number.isSafeInteger(q)||q<(allowZero?0:1))throw new Error('Inserisci un numero intero di porzioni valido.');}
export function checkDate(s:string,today:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s>today)throw new Error('Data di preparazione non valida.');const d=new Date(s+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw new Error('Data di preparazione non valida.');}
export function adjustment(current:number,mode:'add'|'remove'|'set',q:number){checkQuantity(q,mode==='set');const delta=mode==='add'?q:mode==='remove'?-q:q-current;if(!Number.isSafeInteger(current+delta)||current+delta<0)throw new Error('Scorta insufficiente: impossibile ottenere un saldo negativo.');return delta;}
export function oldestAvailable(batches:Batch[],movements:Movement[],recipeId:string){return batches.filter(b=>b.recipeId===recipeId&&balance(b.id,movements)>0).sort((a,b)=>a.preparedOn.localeCompare(b.preparedOn)||a.id.localeCompare(b.id))[0];}
