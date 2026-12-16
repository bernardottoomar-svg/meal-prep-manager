import {initialBackup,CATALOGUE_MARKER} from './resetMath.ts';
import type {SeedRecipe} from './resetMath.ts';
import {validateBackup} from './backupMath.ts';
import type {Backup} from './backupMath.ts';
type Row=Record<string,unknown>;
function canonical(x:unknown):unknown{
 if(Array.isArray(x))return x.map(canonical);
 if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x as Row).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,canonical(v)]));
 return x;
}
const same=(a:unknown,b:unknown)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const sorted=(rows:Row[])=>rows.slice().sort((a,b)=>String(a.id).localeCompare(String(b.id)));
export type CataloguePlan={before:Backup;candidate:Backup;added:string[];preserved:string[];already:string[]};
export function planCatalogueUpgrade(before:Backup,verified:SeedRecipe[],legacy:SeedRecipe[],now:string):CataloguePlan{
 validateBackup(before);
 if(before.data.settings.some(x=>x.id===CATALOGUE_MARKER))throw new Error('Il ricettario originale è già aggiornato.');
 if(verified.some(r=>!r.photo||!r.photo.startsWith('data:image/jpeg;base64,')))throw new Error('Fotografie originali mancanti.');
 const baseline=initialBackup(verified,now),old=initialBackup(legacy,now);
 const data:Backup['data']={...before.data,recipes:[...before.data.recipes],ingredients:[...before.data.ingredients],recipe_ingredients:[...before.data.recipe_ingredients],settings:[...before.data.settings]};
 const added:string[]=[],preserved:string[]=[],already:string[]=[];
 for(const source of baseline.data.recipes){
  const id=String(source.id),latest=before.data.recipes.filter(r=>r.id===id).sort((a,b)=>Number(b.version)-Number(a.version))[0];
  const newLinks=baseline.data.recipe_ingredients.filter(l=>l.recipeId===id);
  if(latest){
   const links=before.data.recipe_ingredients.filter(l=>l.recipeId===id&&l.recipeVersion===latest.version);
   if(latest.version===1&&same(latest,source)&&same(sorted(links),sorted(newLinks))){already.push(id);continue;}
   const previous=old.data.recipes.find(r=>r.id===id),oldLinks=old.data.recipe_ingredients.filter(l=>l.recipeId===id);
   if(latest.version!==1||!same(latest,previous)||!same(sorted(links),sorted(oldLinks))){preserved.push(id);continue;}
  }
  const version=latest?Number(latest.version)+1:1;
  data.recipes.push({...source,version});
  for(const [n,link] of newLinks.entries()){
   if(!data.ingredients.some(i=>i.id===link.ingredientId)){
    const ingredient=baseline.data.ingredients.find(i=>i.id===link.ingredientId);if(!ingredient)throw new Error('Ingrediente originale mancante.');data.ingredients.push(ingredient);
   }
   data.recipe_ingredients.push({...link,id:id+':'+version+':'+n,recipeVersion:version});
  }
  added.push(id);
 }
 data.settings.push({id:CATALOGUE_MARKER,count:20,added,preserved,already});
 return {before,candidate:validateBackup({...before,appVersion:'1.3.0',exportedAt:now,data}),added,preserved,already};
}

