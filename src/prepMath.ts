import type {PrepItem,PrepSession,Recipe,RecipeIngredient,ShoppingList} from './model.ts';
import {equivalentIngredient,department} from './shoppingDepartment.ts';
import {checkQuantity} from './stockMath.ts';
export const isExcluded=(id:string,excluded:string[])=>excluded.some(i=>equivalentIngredient(i)===equivalentIngredient(id));
export type ShoppingRow=ShoppingList['items'][number];
export function unitInfo(unit:string):{unit:string;factor:number}{
 const u=unit.trim().toLowerCase();
 if(u==='kg')return {unit:'g',factor:1000};
 if(u==='l')return {unit:'ml',factor:1000};
 if(['g','ml','pz'].includes(u))return {unit:u,factor:1};
 return {unit:unit.trim(),factor:1};
}
export function generateList(items:PrepItem[],recipes:Recipe[],links:RecipeIngredient[],old:ShoppingRow[]=[],excluded:string[]=[]):ShoppingRow[]{
 const map=new Map<string,ShoppingRow>();
 for(const item of items.filter(i=>i.state!=='cancelled')){
  checkQuantity(item.planned);
  const recipe=recipes.find(r=>r.id===item.recipeId&&r.version===item.recipeVersion);
  if(!recipe)throw new Error('Versione ricetta mancante.');
  for(const link of links.filter(l=>l.recipeId===recipe.id&&l.recipeVersion===recipe.version)){
   const u=unitInfo(link.unit),q=link.quantity===null?null:link.quantity*item.planned/recipe.basePortions*u.factor;
   const hi=link.quantityMax===undefined?undefined:link.quantityMax*item.planned/recipe.basePortions*u.factor;
   const canonical=equivalentIngredient(link.ingredientId);
   const key=JSON.stringify([canonical,u.unit,q===null?'text':'numeric',link.optional]);
   const prev=map.get(key);
   if(prev){if(q!==null&&prev.quantity!==null){if(hi!==undefined||prev.quantityMax!==undefined)prev.quantityMax=(prev.quantityMax??prev.quantity)+(hi??q);prev.quantity+=q;}}
   else map.set(key,{key,ingredientId:canonical,name:link.note||canonical,unit:u.unit,quantity:q,...(hi!==undefined?{quantityMax:hi}:{}),optional:link.optional,excluded:isExcluded(canonical,excluded),checked:false});
  }
 }
 return [...map.values()].map(row=>{
  const before=old.filter(o=>!o.manual&&(o.key===row.key||!!o.ingredientId&&equivalentIngredient(o.ingredientId)===row.ingredientId&&o.unit===row.unit&&(o.quantity===null)===(row.quantity===null)&&!!o.optional===!!row.optional));
  if(!before.length)return row;
  const near=(a:number,b:number)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
  const equal=row.quantity===null?before.every(o=>o.quantity===null):before.every(o=>o.quantity!==null)&&near(before.reduce((s,o)=>s+(o.quantity??0),0),row.quantity)&&near(before.reduce((s,o)=>s+(o.quantityMax??o.quantity??0),0),row.quantityMax??row.quantity);
  const allChecked=before.every(o=>o.checked),someChecked=before.some(o=>o.checked);
  const mixedExclusions=before.some(o=>o.excluded)&&before.some(o=>!o.excluded);
  return {...row,excluded:before.every(o=>o.excluded),checked:equal&&allChecked&&!mixedExclusions,changed:before.some(o=>o.changed)||someChecked&&(!equal||!allChecked||mixedExclusions)};
 }).sort((a,b)=>a.name.localeCompare(b.name,'it')).concat(old.filter(o=>o.manual));
}
// Bulk shopping actions affect only included rows, preserving quantities and exclusions.
export function setShoppingChecked(rows:readonly ShoppingRow[],checked:boolean,dep?:string):ShoppingRow[]{
 return rows.map(row=>row.excluded||dep!==undefined&&department(row.name)!==dep?row:{...row,checked,changed:checked?false:row.changed});
}
export function validateCompletion(produced:number,frozen:number){checkQuantity(produced,true);checkQuantity(frozen,true);if(frozen>produced)throw new Error('Le porzioni congelate non possono superare quelle prodotte.');}
export function deriveSession(items:PrepItem[],started:boolean):'planned'|'cooking'|'completed'|'cancelled'{
 if(items.length&&items.every(i=>i.state==='cancelled'))return 'cancelled';
 if(items.length&&items.every(i=>i.state!=='planned'))return 'completed';
 return started||items.some(i=>i.state==='completed')?'cooking':'planned';
}

// Presentation only: keep cancelled records in storage and backups.
export const visiblePrepSessions=(sessions:readonly PrepSession[])=>sessions.filter(s=>s.state!=='cancelled');
