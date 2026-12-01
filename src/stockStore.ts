import {openDatabase} from './db';
import type {Batch,Movement,Recipe,Meal} from './model';
import {balance,adjustment,checkQuantity,checkDate} from './stockMath';
import {dateKey} from './calendar';
export interface StockSnapshot{batches:Batch[];movements:Movement[];versions:Recipe[];meals:Meal[];}
export async function loadStock():Promise<StockSnapshot>{
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['freezer_batches','stock_movements','recipes','meal_plan'],'readonly');
  const b=tx.objectStore('freezer_batches').getAll(),m=tx.objectStore('stock_movements').getAll(),r=tx.objectStore('recipes').getAll(),p=tx.objectStore('meal_plan').getAll();
  tx.oncomplete=()=>resolve({batches:b.result,movements:m.result,versions:r.result,meals:p.result});tx.onabort=()=>reject(tx.error||new Error('Lettura annullata'));
 });
}
export async function addBatch(recipeId:string,version:number,date:string,q:number,operationId:string):Promise<void>{
 checkQuantity(q);checkDate(date,dateKey(new Date()));
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['recipes','freezer_batches','stock_movements'],'readwrite');
  const m=tx.objectStore('stock_movements'), b=tx.objectStore('freezer_batches');
  let error:unknown;
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Carico annullato'));
  const check=m.get(operationId);
  check.onsuccess=()=>{if(check.result)return;
   const req=tx.objectStore('recipes').get([recipeId,version]);
   req.onsuccess=()=>{try{const recipe=req.result as Recipe|undefined;if(!recipe||recipe.archived)throw new Error('Ricetta non disponibile.');
    const batch:Batch={id:crypto.randomUUID(),recipeId,recipeVersion:version,preparedOn:date};
    const movement:Movement={id:operationId,batchId:batch.id,quantity:q,reason:'Carico manuale',createdAt:new Date().toISOString(),operationId};
    b.add(batch);m.add(movement);
   }catch(e){error=e;tx.abort();}};
  };
 });
}
export async function changeBatch(batchId:string,mode:'add'|'remove'|'set',q:number,reason:string,operationId:string):Promise<void>{
 checkQuantity(q,mode==='set');if(!reason.trim())throw new Error('Indica il motivo del movimento.');
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['freezer_batches','stock_movements'],'readwrite');
  const m=tx.objectStore('stock_movements');let error:unknown;
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Movimento annullato'));
  const check=m.get(operationId);
  check.onsuccess=()=>{if(check.result)return;
   const b=tx.objectStore('freezer_batches').get(batchId);
   b.onsuccess=()=>{if(!b.result){error=new Error('Lotto non trovato.');tx.abort();return;}
    const req=m.getAll();req.onsuccess=()=>{try{
     const delta=adjustment(balance(batchId,req.result as Movement[]),mode,q);
     if(delta===0)return;
     m.add({id:operationId,batchId,quantity:delta,reason:(mode==='set'?'Rettifica':mode==='add'?'Carico':'Scarico')+': '+reason.trim(),createdAt:new Date().toISOString(),operationId} satisfies Movement);
    }catch(e){error=e;tx.abort();}};
   };
  };
 });
}
