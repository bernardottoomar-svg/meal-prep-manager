import {equivalentIngredient} from './shoppingDepartment';
import {openDatabase} from './db';
import {dateKey} from './calendar';
import {checkMealDate} from './mealMath';
import {checkDate,checkQuantity} from './stockMath';
import {generateList,validateCompletion,deriveSession,setShoppingChecked} from './prepMath';
import type {ShoppingRow} from './prepMath';
import type {PrepSession,PrepItem,ShoppingList,Recipe,RecipeIngredient,Batch,Movement,Settings} from './model';
const stores=['prep_sessions','prep_items','shopping_lists','recipes','recipe_ingredients','settings','freezer_batches','stock_movements'];
type Data={sessions:PrepSession[];items:PrepItem[];lists:ShoppingList[];recipes:Recipe[];links:RecipeIngredient[];settings:Settings[]};
export type PrepData=Data;
async function transact<T>(write:boolean,fn:(d:Data,tx:IDBTransaction)=>T):Promise<T>{
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(stores,write?'readwrite':'readonly');
  const reqs=stores.slice(0,6).map(s=>tx.objectStore(s).getAll());let result:T,error:unknown;
  tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(error||tx.error||new Error('Operazione annullata.'));
  reqs[5].onsuccess=()=>{try{const [sessions,items,lists,recipes,links,settings]=reqs.map(r=>r.result);result=fn({sessions,items,lists,recipes,links,settings},tx);}catch(e){error=e;tx.abort();}};
 });
}
export const loadPrep=()=>transact(false,d=>d);
function session(d:Data,id:string){const s=d.sessions.find(s=>s.id===id);if(!s)throw new Error('Sessione non trovata.');return s;}
function openSession(d:Data,id:string){const s=session(d,id);if(s.state==='completed'||s.state==='cancelled')throw new Error('Sessione chiusa.');return s;}
function updateList(d:Data,tx:IDBTransaction,id:string,items:PrepItem[]){
 const old=d.lists.find(l=>l.sessionId===id);
 const pref=d.settings.find(s=>s.id==='preferences');
 const list:ShoppingList={id,sessionId:id,items:generateList(items,d.recipes,d.links,old?.items,pref?.excludedIngredients)};
 tx.objectStore('shopping_lists').put(list);
}
export async function createSession(id:string,date:string,choices:{recipeId:string;recipeVersion:number;planned:number}[]){
 checkMealDate(date);if(!choices.length)throw new Error('Seleziona almeno una ricetta.');
 return transact(true,(d,tx)=>{
  if(d.sessions.some(s=>s.id===id))return;
  const keys=new Set<string>();
  const items:PrepItem[]=choices.map(c=>{checkQuantity(c.planned);const key=c.recipeId+':'+c.recipeVersion;if(keys.has(key))throw new Error('Ricetta duplicata.');keys.add(key);
   const recipe=d.recipes.find(r=>r.id===c.recipeId&&r.version===c.recipeVersion);if(!recipe||recipe.archived)throw new Error('Ricetta non disponibile.');
   return {...c,id:crypto.randomUUID(),sessionId:id,state:'planned'};
  });
  tx.objectStore('prep_sessions').add({id,date,state:'planned'} satisfies PrepSession);
  for(const item of items)tx.objectStore('prep_items').add(item);
  updateList(d,tx,id,items);
 });
}
export const startSession=(id:string)=>transact(true,(d,tx)=>{const s=openSession(d,id);tx.objectStore('prep_sessions').put({...s,state:'cooking'});});
export const editSession=(id:string,date:string,choices:{recipeId:string;recipeVersion:number;planned:number}[])=>transact(true,(d,tx)=>{
 const s=openSession(d,id);checkMealDate(date);
 const before=d.items.filter(i=>i.sessionId===id);
 if(s.state!=='planned'||before.some(i=>i.state!=='planned'))throw new Error('Modifica disponibile prima di iniziare la cucina.');
 if(!choices.length)throw new Error('Seleziona almeno una ricetta.');
 const keys=new Set<string>();
 const items:PrepItem[]=choices.map(c=>{checkQuantity(c.planned);const key=c.recipeId+':'+c.recipeVersion;if(keys.has(key))throw new Error('Ricetta duplicata.');keys.add(key);const old=before.find(i=>i.recipeId===c.recipeId&&i.recipeVersion===c.recipeVersion);
 const r=d.recipes.find(r=>r.id===c.recipeId&&r.version===c.recipeVersion);if(!r||(!old&&r.archived))throw new Error('Ricetta non disponibile.');return {...c,id:old?.id||crypto.randomUUID(),sessionId:id,state:'planned'};});
 for(const i of before)if(!items.some(x=>x.id===i.id))tx.objectStore('prep_items').delete(i.id);
 for(const i of items)tx.objectStore('prep_items').put(i);
 tx.objectStore('prep_sessions').put({...s,date});updateList(d,tx,id,items);
});
export const cancelItem=(id:string)=>transact(true,(d,tx)=>{
 const item=d.items.find(i=>i.id===id);if(!item||item.state!=='planned')throw new Error('Preparazione non annullabile.');
 const s=openSession(d,item.sessionId),next:PrepItem={...item,state:'cancelled'},items=d.items.filter(i=>i.sessionId===s.id).map(i=>i.id===id?next:i);
 tx.objectStore('prep_items').put(next);tx.objectStore('prep_sessions').put({...s,state:deriveSession(items,s.state==='cooking')});updateList(d,tx,s.id,items);
});
export const cancelSession=(id:string)=>transact(true,(d,tx)=>{
 const s=openSession(d,id);const items=d.items.filter(i=>i.sessionId===id).map(i=>i.state==='planned'?{...i,state:'cancelled' as const}:i);
 for(const i of items)tx.objectStore('prep_items').put(i);
 tx.objectStore('prep_sessions').put({...s,state:deriveSession(items,false)});updateList(d,tx,id,items);
});
export const completeItem=(id:string,produced:number,frozen:number,date:string)=>transact(true,(d,tx)=>{
 validateCompletion(produced,frozen);checkDate(date,dateKey(new Date()));
 const item=d.items.find(i=>i.id===id);if(!item)throw new Error('Preparazione non trovata.');
 if(item.state==='completed')throw new Error('Preparazione già completata.');if(item.state!=='planned')throw new Error('Preparazione annullata.');
 const s=openSession(d,item.sessionId);
 const next:PrepItem={...item,produced,frozen,preparedOn:date,state:'completed'};
 if(frozen>0){const batch:Batch={id:'prep-'+id,recipeId:item.recipeId,recipeVersion:item.recipeVersion,preparedOn:date};
 const movement:Movement={id:'prep-'+id,batchId:batch.id,quantity:frozen,reason:'Preparazione cucina',createdAt:new Date().toISOString(),operationId:'prep-'+id};
 tx.objectStore('freezer_batches').add(batch);tx.objectStore('stock_movements').add(movement);}
 tx.objectStore('prep_items').put(next);
 tx.objectStore('prep_sessions').put({...s,state:deriveSession(d.items.filter(i=>i.sessionId===s.id).map(i=>i.id===id?next:i),true)});
});
export const patchRow=(id:string,key:string,patch:{checked?:boolean;excluded?:boolean})=>transact(true,(d,tx)=>{
 openSession(d,id);const l=d.lists.find(l=>l.sessionId===id);if(!l||!l.items.some(i=>i.key===key))throw new Error('Voce non trovata.');
 tx.objectStore('shopping_lists').put({...l,items:l.items.map(i=>i.key===key?{...i,...patch,changed:patch.checked===true?false:i.changed}:i)});
});
export const setRowsChecked=(id:string,checked:boolean,dep?:string)=>transact(true,(d,tx)=>{
 openSession(d,id);const l=d.lists.find(l=>l.sessionId===id);if(!l)throw new Error('Lista non trovata.');
 tx.objectStore('shopping_lists').put({...l,items:setShoppingChecked(l.items,checked,dep)});
});
export const addManual=(id:string,name:string,quantity:number|null,unit:string)=>transact(true,(d,tx)=>{
 openSession(d,id);if(!name.trim()||!unit.trim()||(quantity!==null&&(!Number.isFinite(quantity)||quantity<=0)))throw new Error('Voce non valida.');
 const l=d.lists.find(l=>l.sessionId===id);if(!l)throw new Error('Lista non trovata.');
 const row:ShoppingRow={key:crypto.randomUUID(),manual:true,name:name.trim(),quantity,unit:unit.trim(),checked:false,excluded:false};
 tx.objectStore('shopping_lists').put({...l,items:[...l.items,row]});
});
export const removeManual=(id:string,key:string)=>transact(true,(d,tx)=>{
 openSession(d,id);const l=d.lists.find(l=>l.sessionId===id);if(!l)throw new Error('Lista non trovata.');
 tx.objectStore('shopping_lists').put({...l,items:l.items.filter(i=>!(i.manual&&i.key===key))});
});
export const setExcluded=(ingredientId:string,excluded:boolean)=>transact(true,(d,tx)=>{
 const p=d.settings.find(s=>s.id==='preferences')||{id:'preferences' as const,theme:'dark' as const,schemaVersion:1 as const,excludedIngredients:[]};
 const canonical=equivalentIngredient(ingredientId);const set=new Set(p.excludedIngredients.filter(i=>equivalentIngredient(i)!==canonical));if(excluded)set.add(canonical);
 tx.objectStore('settings').put({...p,excludedIngredients:[...set]});
});
