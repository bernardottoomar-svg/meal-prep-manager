import type {Recipe} from './model.ts';
import {normalizedName,validQuantity} from './recipeMath.ts';
import type {FullRecipe,Item} from './recipeStore.ts';
export const keys=['kcal','protein','carbs','fat'] as const;
export type Profile={name:string;unit:string;basis:number;kcal:number;protein:number;carbs:number;fat:number;source:string};
export type Profiles=Record<string,Profile>;
export const profileKey=(name:string,unit:string)=>JSON.stringify([normalizedName(name),unit.trim().toLowerCase()]);
export const PROFILE_ID='recipe-lab-nutrition-v1';
export function validProfile(p:unknown):p is Profile{if(!p||typeof p!=='object')return false;const v=p as Profile;return typeof v.name==='string'&&!!v.name.trim()&&typeof v.unit==='string'&&!!v.unit.trim()&&typeof v.source==='string'&&!!v.source.trim()&&Number.isFinite(v.basis)&&v.basis>0&&keys.every(k=>typeof v[k]==='number'&&Number.isFinite(v[k])&&v[k]>=0);}
export function validateProfiles(value:unknown):Profiles{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Database nutrizionale non valido.');const p=value as Profiles;for(const [k,v] of Object.entries(p))if(!validProfile(v)||k!==profileKey(v.name,v.unit))throw Error('Profilo nutrizionale non valido: '+k);return p;}
export function carbGroup(i:Item):'pasta'|'rice'|'cous'|undefined{if(i.unit.toLowerCase()!=='g'||i.quantity===null||i.quantityMax!==undefined)return;const n=normalizedName(i.name);if(['pasta corta secca','pasta corta secca (fusilli)','pasta corta integrale secca','mezze maniche secche','fusilli secchi','rigatoni secchi'].includes(n))return 'pasta';if(['riso basmati secco','riso tipo roma secco'].includes(n))return 'rice';if(['cous cous di semola secco','cous cous secco'].includes(n))return 'cous';}
export const round=(n:number)=>Math.round(n*100)/100;
export function defaultProfiles():Profiles{const out:Profiles={};const add=(names:string[],a:number[],code:string,detail:string)=>{for(const name of names){const p:Profile={name,unit:'g',basis:100,kcal:a[0],protein:a[1],carbs:a[2],fat:a[3],source:'CREA '+detail+' https://www.alimentinutrizione.it/tabelle-nutrizionali/'+code};out[profileKey(name,'g')]=p;}};
add(['Pasta corta secca','Pasta corta secca (fusilli)','Mezze maniche secche','Fusilli secchi','Rigatoni secchi'],[341,13.5,72.7,1.2],'000800','pasta di semola cruda (riferimento generico)');
add(['Pasta corta integrale secca'],[330,13.3,64.8,2.2],'000850','pasta integrale cruda');
add(['Riso basmati secco','Riso tipo Roma secco'],[334,6.7,80.4,.4],'000100','riso brillato crudo (riferimento generico, non specifico varietà)');
add(['Cous cous di semola secco','Cous cous secco'],[361,13.7,76.5,1.1],'000045','couscous crudo');
add(['Olio extravergine'],[899,0,0,99.9],'009210','olio EVO');
return out;}
export function nutritionProfile(profiles:Profiles,name:string,unit:string){
 const key=profileKey(name,unit);
 return profiles[key]??(key===profileKey('Rigatoni secchi','g')?defaultProfiles()[key]:undefined);
}
export function portionQuantity(i:Item,base:number){return i.quantity===null?null:i.quantity/base;}
export function changeQuantity(i:Item,base:number,value:number,max?:number):Item{const quantity=round(value*base),quantityMax=max===undefined?undefined:round(max*base);if(!validQuantity(quantity,quantityMax))throw Error('Quantità non valida.');const {quantityMax:_old,...rest}=i;return {...rest,quantity,...(quantityMax!==undefined?{quantityMax}:{})};}
const equal=(a:Item,b:Item)=>a.name===b.name&&a.unit===b.unit&&a.quantity===b.quantity&&a.quantityMax===b.quantityMax&&a.optional===b.optional;
const midpoint=(i:Item)=>i.quantity===null?null:(i.quantity+(i.quantityMax??i.quantity))/2;
export function recalculate(base:FullRecipe,items:Item[],profiles:Profiles):{macros:Recipe['macros'];missing:string[];changed:boolean;range:boolean}{
 if(items.length!==base.items.length)throw Error('Usa Modifica ricetta per aggiungere o rimuovere ingredienti.');
 const macros={...base.macros},missing:string[]=[];let changed=false,range=false;
 for(let j=0;j<items.length;j++){const a=base.items[j],b=items[j];if(equal(a,b))continue;changed=true;
 if(a.name!==b.name||a.unit!==b.unit||a.optional!==b.optional||!validQuantity(b.quantity,b.quantityMax))throw Error('Nel Lab puoi modificare solo le quantità.');
 const x=midpoint(a),y=midpoint(b),p=nutritionProfile(profiles,b.name,b.unit);
 if(x===null||y===null||!validProfile(p)){missing.push(b.name);continue;}
 if(a.quantityMax!==undefined||b.quantityMax!==undefined)range=true;
 const factor=(y-x)/base.basePortions/p.basis;
 for(const k of keys)if(macros[k]!==null)macros[k]=macros[k]!+factor*p[k];
 }
 for(const k of keys)macros[k]=missing.length||macros[k]===null||!Number.isFinite(macros[k])||macros[k]!<0?null:round(macros[k]!);
 return {macros,missing,changed,range};
}
import {familyOf} from './mealFamilies.ts';
export function batchChanges(recipes:FullRecipe[],targets:Partial<Record<'pasta'|'rice'|'cous',number>>,profiles:Profiles){return recipes.filter(r=>!r.archived&&familyOf(r)==='main').flatMap(r=>{const items=r.items.map(i=>{const g=carbGroup(i),v=g&&targets[g];return typeof v==='number'?changeQuantity(i,r.basePortions,v):i;});const result=recalculate(r,items,profiles);return result.changed?[{base:r,draft:{...r,items,macros:result.macros},result}]:[];});}

