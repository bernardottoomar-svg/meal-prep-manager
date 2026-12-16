import {validateBackup} from './backupMath.ts';
import type {Backup} from './backupMath.ts';
import {normalizedName} from './recipeMath.ts';
import type {Recipe} from './model.ts';
import {department} from './shoppingDepartment.ts';
export const EXPANSION_MARKER='catalogue-expansion-v122';
export const CATALOGUE_MARKER='catalogue-original-v092';
export type SeedRecipe=Recipe & {items:{name:string;quantity:number|null;quantityMax?:number;unit:string;optional:boolean}[]};
export function initialBackup(seed:SeedRecipe[],now:string):Backup{
 const count=seed.length;
 if((count!==20&&count!==25)||new Set(seed.map(r=>r.id)).size!==count||!Array.from({length:count},(_,i)=>'R'+String(i+1).padStart(2,'0')).every(id=>seed.some(r=>r.id===id))||seed.some(r=>r.version!==1||r.archived||r.rating!==undefined||!r.items.length))throw new Error('Ricettario iniziale non valido.');
 const data:Backup['data']={recipes:[],ingredients:[],recipe_ingredients:[],freezer_batches:[],stock_movements:[],meal_plan:[],prep_sessions:[],prep_items:[],shopping_lists:[],measurements:[],settings:[]};
 const ingredients=new Map<string,Record<string,unknown>>();
 for(const {items,...recipe} of seed){data.recipes.push(recipe);items.forEach((i,n)=>{const ingredientId=normalizedName(i.name);ingredients.set(ingredientId,{id:ingredientId,name:i.name,department:department(i.name)});data.recipe_ingredients.push({id:recipe.id+':1:'+n,recipeId:recipe.id,recipeVersion:1,ingredientId,quantity:i.quantity,...(i.quantityMax!==undefined?{quantityMax:i.quantityMax}:{}),unit:i.unit,optional:i.optional,note:i.name});});}
 data.ingredients=[...ingredients.values()];
 data.settings=[{id:'preferences',theme:'dark',schemaVersion:1,excludedIngredients:[]},{id:'seed-recipes-v1',count}];
 if(seed.every(r=>typeof r.photo==='string'&&r.photo.startsWith('data:image/')))data.settings.push({id:CATALOGUE_MARKER,count:20});
 if(count===25)data.settings.push({id:EXPANSION_MARKER});
 return validateBackup({format:'meal-prep-manager',formatVersion:1,schemaVersion:1,appVersion:'1.2.3',exportedAt:now,data});
}
export function checkResetConfirmation(word:string,verified:boolean){if(word!=='RESET'||!verified)throw new Error('Conferma RESET e verifica il backup di sicurezza.');}
