import type {PrepItem,Recipe,RecipeIngredient,ShoppingList} from './model.ts';
import {checkQuantity} from './stockMath.ts';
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
   const key=JSON.stringify([link.ingredientId,u.unit,q===null?'text':'numeric',link.optional]);
   const prev=map.get(key);
   if(prev){if(q!==null&&prev.quantity!==null)prev.quantity+=q;}
   else map.set(key,{key,ingredientId:link.ingredientId,name:link.note||link.ingredientId,unit:u.unit,quantity:q,optional:link.optional,excluded:excluded.includes(link.ingredientId),checked:false});
  }
 }
 return [...map.values()].map(row=>{const before=old.find(o=>o.key===row.key&&!o.manual);return before?{...row,excluded:before.excluded,checked:before.quantity===row.quantity&&before.checked}:row;}).sort((a,b)=>a.name.localeCompare(b.name,'it')).concat(old.filter(o=>o.manual));
}
export function validateCompletion(produced:number,frozen:number){checkQuantity(produced,true);checkQuantity(frozen,true);if(frozen>produced)throw new Error('Le porzioni congelate non possono superare quelle prodotte.');}
export function deriveSession(items:PrepItem[],started:boolean):'planned'|'cooking'|'completed'|'cancelled'{
 if(items.length&&items.every(i=>i.state==='cancelled'))return 'cancelled';
 if(items.length&&items.every(i=>i.state!=='planned'))return 'completed';
 return started||items.some(i=>i.state==='completed')?'cooking':'planned';
}
