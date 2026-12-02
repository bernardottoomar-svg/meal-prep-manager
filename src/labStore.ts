import {openDatabase,STORES} from './db';
import type {Backup} from './backupMath';
import type {Recipe,Ingredient,RecipeIngredient} from './model';
import type {FullRecipe} from './recipeStore';
import {normalizedName,latestRecipes,validQuantity} from './recipeMath';
import {department} from './shoppingDepartment';
import {PROFILE_ID,defaultProfiles,validateProfiles} from './labMath';
import type {Profiles} from './labMath';
export async function labSnapshot():Promise<{history:FullRecipe[];profiles:Profiles}>{
 const db=await openDatabase();return new Promise((resolve,reject)=>{
 const tx=db.transaction(['recipes','ingredients','recipe_ingredients','settings'],'readonly'),a=tx.objectStore('recipes').getAll(),b=tx.objectStore('ingredients').getAll(),c=tx.objectStore('recipe_ingredients').getAll(),p=tx.objectStore('settings').get(PROFILE_ID);
 tx.onabort=()=>reject(tx.error||Error('Lettura annullata.'));tx.oncomplete=()=>{try{const names=new Map((b.result as Ingredient[]).map(i=>[i.id,i.name]));const history=(a.result as Recipe[]).map(r=>({...r,items:(c.result as RecipeIngredient[]).filter(i=>i.recipeId===r.id&&i.recipeVersion===r.version).map(i=>({name:i.note||names.get(i.ingredientId)||i.ingredientId,quantity:i.quantity,...(i.quantityMax!==undefined?{quantityMax:i.quantityMax}:{}),unit:i.unit,optional:i.optional}))}));resolve({history,profiles:p.result?validateProfiles(p.result.profiles):defaultProfiles()});}catch(e){reject(e);}};
 });
}
export async function commitLab(changes:{base:FullRecipe;draft:FullRecipe}[],profiles:Profiles,expectedProfiles:Profiles,backup?:Backup):Promise<void>{
 validateProfiles(profiles);validateProfiles(expectedProfiles);if(new Set(changes.map(c=>c.base.id)).size!==changes.length)throw Error('Ricetta duplicata.');
 const db=await openDatabase();return new Promise((resolve,reject)=>{
 const tx=db.transaction(backup?[...STORES]:['recipes','ingredients','recipe_ingredients','settings'],'readwrite'),a=tx.objectStore('recipes').getAll(),p=tx.objectStore('settings').get(PROFILE_ID),checks=backup?STORES.map(name=>tx.objectStore(name).getAll()):[];let err:unknown;
 tx.oncomplete=()=>resolve();tx.onabort=()=>reject(err||tx.error||Error('Operazione annullata.'));
 const apply=()=>{try{if(backup&&checks.some((q,i)=>JSON.stringify(q.result)!==JSON.stringify(backup.data[STORES[i]])))throw Error('I dati sono cambiati dopo il backup. Esporta e verifica un nuovo backup.');const current=p.result?validateProfiles(p.result.profiles):defaultProfiles();if(JSON.stringify(current)!==JSON.stringify(expectedProfiles))throw Error('Database nutrizionale modificato: riapri il Lab.');
 const latest=latestRecipes(a.result as Recipe[]);
 for(const {base,draft} of changes){const actual=latest.find(r=>r.id===base.id);if(!actual||actual.version!==base.version||draft.id!==base.id)throw Error('Ricetta modificata: riapri il Lab.');
 if(!draft.items.length||draft.items.some(i=>!i.name.trim()||!i.unit.trim()||!validQuantity(i.quantity,i.quantityMax))||Object.values(draft.macros).some(v=>v!==null&&(!Number.isFinite(v)||v<0)))throw Error('Dati ricetta non validi.');
 const {items,...recipe}=draft,version=base.version+1;tx.objectStore('recipes').add({...recipe,version});
 items.forEach((i,n)=>{const ingredientId=normalizedName(i.name);tx.objectStore('ingredients').put({id:ingredientId,name:i.name,department:department(i.name)} satisfies Ingredient);tx.objectStore('recipe_ingredients').add({id:recipe.id+':'+version+':'+n,recipeId:recipe.id,recipeVersion:version,ingredientId,quantity:i.quantity,...(i.quantityMax!==undefined?{quantityMax:i.quantityMax}:{}),unit:i.unit,optional:i.optional,note:i.name} satisfies RecipeIngredient);});
 }
 if(JSON.stringify(current)!==JSON.stringify(profiles))tx.objectStore('settings').put({id:PROFILE_ID,profiles});
 }catch(e){err=e;tx.abort();}};
 if(checks.length)checks[checks.length-1].onsuccess=apply;else p.onsuccess=apply;
 });
}
