import {catalogue as seed} from './data/catalogue';
import {CATALOGUE_MARKER} from './resetMath';
import {department} from './shoppingDepartment';
import {openDatabase,readAll} from './db';
import type {Recipe,Ingredient,RecipeIngredient} from './model';
import {latestRecipes,normalizedName,validQuantity} from './recipeMath';
export interface Item {name:string;quantity:number|null;quantityMax?:number;unit:string;optional:boolean;}
export interface FullRecipe extends Recipe {items:Item[];}
const clean=(r:FullRecipe):FullRecipe=>{
 const name=r.name.trim(),category=r.category.trim();
 if(r.rating!==undefined&&(!Number.isInteger(r.rating)||r.rating<1||r.rating>5))throw new Error('Valutazione da 1 a 5.');
 if(!name||!category||!Number.isInteger(r.basePortions)||r.basePortions<1)throw new Error('Nome, categoria e porzioni base validi sono obbligatori.');
 if(!r.items.length||r.items.some(i=>!i.name.trim()||!i.unit.trim()||!validQuantity(i.quantity,i.quantityMax)))throw new Error('Controlla ingredienti, quantità e unità.');
 if(Object.values(r.macros).some(v=>v!==null&&(!Number.isFinite(v)||v<0)))throw new Error('Controlla i valori nutrizionali.');
 return {...r,name,category,items:r.items.map(i=>({...i,name:i.name.trim(),unit:i.unit.trim()}))};
};
function writeRecipe(tx:IDBTransaction,r:FullRecipe){
 const {items,...recipe}=clean(r);
 tx.objectStore('recipes').add(recipe);
 items.forEach((i,n)=>{
  const ingredientId=normalizedName(i.name);
  const ingredient:Ingredient={id:ingredientId,name:i.name,department:department(i.name)};
  tx.objectStore('ingredients').put(ingredient);
  const link:RecipeIngredient={id:r.id+':'+r.version+':'+n,recipeId:r.id,recipeVersion:r.version,ingredientId,quantity:i.quantity,...(i.quantityMax!==undefined?{quantityMax:i.quantityMax}:{}),unit:i.unit,optional:i.optional,note:i.name};
  tx.objectStore('recipe_ingredients').add(link);
 });
}
export async function initializeRecipes():Promise<void>{
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['recipes','ingredients','recipe_ingredients','settings'],'readwrite');
  const settings=tx.objectStore('settings');
  const req=settings.get('seed-recipes-v1');
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||new Error('Importazione annullata'));tx.onerror=()=>{};
  req.onsuccess=()=>{if(req.result)return;try{for(const r of seed)writeRecipe(tx,r);settings.put({id:'seed-recipes-v1',count:seed.length});settings.put({id:CATALOGUE_MARKER,count:seed.length});}catch(e){tx.abort();reject(e);}};
 });
}
export async function listRecipes():Promise<FullRecipe[]>{
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['recipes','ingredients','recipe_ingredients'],'readonly');
  const a=tx.objectStore('recipes').getAll(),b=tx.objectStore('ingredients').getAll(),c=tx.objectStore('recipe_ingredients').getAll();
  tx.onabort=()=>reject(tx.error);tx.onerror=()=>{};
  tx.oncomplete=()=>{
   const names=new Map((b.result as Ingredient[]).map(i=>[i.id,i.name]));
   resolve(latestRecipes(a.result as Recipe[]).map(r=>({...r,items:(c.result as RecipeIngredient[]).filter(i=>i.recipeId===r.id&&i.recipeVersion===r.version).map(i=>({name:i.note||names.get(i.ingredientId)||i.ingredientId,quantity:i.quantity,...(i.quantityMax!==undefined?{quantityMax:i.quantityMax}:{}),unit:i.unit,optional:i.optional}))})).sort((a,b)=>a.id.localeCompare(b.id)));
  };
 });
}
export async function saveRecipe(draft:FullRecipe,mode:'new'|'edit'|'duplicate'):Promise<string>{
 const db=await openDatabase();
 const id=mode==='edit'?draft.id:'U-'+crypto.randomUUID();
 const version=mode==='edit'?draft.version+1:1;
 const r=clean({...draft,id,version});
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['recipes','ingredients','recipe_ingredients'],'readwrite');
  tx.oncomplete=()=>resolve(id);tx.onabort=()=>reject(tx.error||new Error('Salvataggio annullato; ricarica la ricetta e riprova.'));tx.onerror=()=>{};
  try{writeRecipe(tx,r);}catch(e){tx.abort();reject(e);}
 });
}
export function emptyRecipe():FullRecipe{return {id:'',version:0,name:'',category:'Altro',basePortions:5,macros:{kcal:null,protein:null,carbs:null,fat:null},archived:false,procedure:[],storage:'',reheat:'',notes:'',items:[{name:'',quantity:null,unit:'g',optional:false}]};}
