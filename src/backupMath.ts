import {isMealSlot,canUseMultiplePortions} from './mealFamilies.ts';
import type {Recipe,Slot} from './model.ts';
import {validQuantity} from './recipeMath.ts';
import {PROFILE_ID,validateProfiles} from './labMath.ts';
export const backupStores=['recipes','ingredients','recipe_ingredients','freezer_batches','stock_movements','meal_plan','prep_sessions','prep_items','shopping_lists','measurements','settings'] as const;
type Store=typeof backupStores[number];
type Row=Record<string,unknown>;
export type Backup={format:'meal-prep-manager';formatVersion:1;schemaVersion:1;appVersion:string;exportedAt:string;data:Record<Store,Row[]>};
const obj=(x:unknown):x is Row=>!!x&&typeof x==='object'&&!Array.isArray(x);
const str=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0;
const int=(x:unknown,min=0):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min;
const num=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x);
const date=(x:unknown)=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const d=new Date(x+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===x;};
const timestamp=(x:unknown)=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const fail=(s:string):never=>{throw new Error('Backup non valido: '+s);};
function require(ok:unknown,s:string){if(!ok)fail(s);}
const rk=(id:unknown,v:unknown)=>JSON.stringify([id,v]);
const oneOf=(x:unknown,values:string[])=>typeof x==='string'&&values.includes(x);
export function validateBackup(input:unknown):Backup{
 if(!obj(input))throw new Error('File JSON non valido.');
 require(input.format==='meal-prep-manager'&&input.formatVersion===1&&input.schemaVersion===1,'formato o versione non supportata');
 require(str(input.appVersion)&&timestamp(input.exportedAt)&&obj(input.data),'intestazione incompleta');
 const data=input.data as Record<Store,Row[]>;
 require(Object.keys(data).length===backupStores.length,'archivi mancanti o sconosciuti');
 const indexes=new Map<Store,Map<string,Row>>();
 for(const s of backupStores){require(Array.isArray(data[s]),'archivio '+s+' assente');const map=new Map<string,Row>();for(const row of data[s]){require(obj(row)&&str(row.id),'record senza ID in '+s);const k=s==='recipes'?rk(row.id,row.version):String(row.id);require(!map.has(k),'ID duplicato in '+s);map.set(k,row);}indexes.set(s,map);}
 const has=(s:Store,id:unknown)=>str(id)&&indexes.get(s)!.has(id);
 const recipe=(id:unknown,v:unknown)=>indexes.get('recipes')!.has(rk(id,v));
 for(const x of data.recipes){require(int(x.version,1)&&str(x.name)&&str(x.category)&&int(x.basePortions,1)&&typeof x.archived==='boolean'&&obj(x.macros)&&['kcal','protein','carbs','fat'].every(k=>{const v=(x.macros as Row)[k];return v===null||(num(v)&&v>=0);})&&Array.isArray(x.procedure)&&x.procedure.every(p=>typeof p==='string')&&typeof x.storage==='string'&&typeof x.reheat==='string','ricetta incompleta');require(x.family===undefined||oneOf(x.family,['main','breakfast']),'famiglia ricetta non valida');require(x.portionLabel===undefined||str(x.portionLabel),'porzione non valida');require(x.photo===undefined||typeof x.photo==='string'&&/^data:image\/(?:png|jpeg|jpg|webp|gif|heic|heif|avif);base64,/i.test(x.photo),'foto non supportata');}
 for(const x of data.recipes)require(x.rating===undefined||int(x.rating,1)&&x.rating<=5,'valutazione non valida');
 for(const x of data.ingredients)require(str(x.name)&&typeof x.department==='string','ingrediente non valido');
 for(const x of data.recipe_ingredients)require(recipe(x.recipeId,x.recipeVersion)&&has('ingredients',x.ingredientId)&&str(x.unit)&&validQuantity(x.quantity,x.quantityMax)&&typeof x.optional==='boolean','ingrediente ricetta non valido');
 for(const x of data.freezer_batches)require(recipe(x.recipeId,x.recipeVersion)&&date(x.preparedOn),'lotto non valido');
 const balances=new Map<string,number>(),reversed=new Set<unknown>();
 for(const x of data.stock_movements){require(has('freezer_batches',x.batchId)&&typeof x.quantity==='number'&&Number.isSafeInteger(x.quantity)&&x.quantity!==0&&str(x.reason)&&timestamp(x.createdAt)&&str(x.operationId),'movimento non valido');const k=String(x.batchId);balances.set(k,(balances.get(k)||0)+Number(x.quantity));if(x.reverses!==undefined){const prev=indexes.get('stock_movements')!.get(String(x.reverses));require(prev&&prev.batchId===x.batchId&&Number(prev.quantity)===-Number(x.quantity)&&!reversed.has(x.reverses),'annullamento movimento non valido');reversed.add(x.reverses);}}
 for(const v of balances.values())require(Number.isSafeInteger(v)&&v>=0,'saldo scorte negativo');
 const slots=new Set<string>(),used=new Set<unknown>();
 for(const x of data.meal_plan){
  const k=JSON.stringify([x.date,x.slot]);
  require(date(x.date)&&isMealSlot(x.slot)&&!slots.has(k)&&int(x.portions,1)&&oneOf(x.source,['freezer','fresh','free'])&&oneOf(x.state,['planned','consumed']),'pasto non valido o duplicato');slots.add(k);
  require(x.recipeId===undefined?x.source!=='freezer':recipe(x.recipeId,x.recipeVersion),'ricetta pasto assente');
  const r=x.recipeId===undefined?undefined:indexes.get('recipes')!.get(rk(x.recipeId,x.recipeVersion)) as unknown as Recipe;
  require(x.portions===1||canUseMultiplePortions(x.slot as Slot,r),'quantità pasto non valida');
  if(x.source==='freezer'&&x.state==='consumed'){
   const ids=x.movementIds===undefined?[x.movementId]:x.movementIds;
   require(Array.isArray(ids)&&ids.length>0&&ids[0]===x.movementId&&new Set(ids).size===ids.length,'movimenti consumo non validi');
   let consumed=0;
   for(const id of ids as unknown[]){
    const m=indexes.get('stock_movements')!.get(String(id)),b=m&&indexes.get('freezer_batches')!.get(String(m.batchId));
    require(str(id)&&m&&b&&b.recipeId===x.recipeId&&Number(m.quantity)<0&&!reversed.has(id)&&!used.has(id),'consumo freezer incoerente');
    consumed-=Number(m!.quantity);used.add(id);
   }
   require(consumed===x.portions,'quantità consumo incoerente');
  }
 }
 for(const x of data.prep_sessions)require(date(x.date)&&oneOf(x.state,['planned','cooking','completed','cancelled']),'sessione non valida');
 for(const x of data.prep_items){require(has('prep_sessions',x.sessionId)&&recipe(x.recipeId,x.recipeVersion)&&int(x.planned,1)&&oneOf(x.state,['planned','completed','cancelled']),'preparazione non valida');if(x.state==='completed'){require(int(x.produced)&&int(x.frozen)&&Number(x.frozen)<=Number(x.produced)&&date(x.preparedOn),'quantità prodotte non valide');if(Number(x.frozen)>0){const b=indexes.get('freezer_batches')!.get('prep-'+x.id),m=indexes.get('stock_movements')!.get('prep-'+x.id);require(b&&m&&b.recipeId===x.recipeId&&b.recipeVersion===x.recipeVersion&&m.batchId===b.id&&m.quantity===x.frozen,'carico preparazione assente');}}}
 const lists=new Set<unknown>();for(const x of data.shopping_lists){require(has('prep_sessions',x.sessionId)&&!lists.has(x.sessionId)&&Array.isArray(x.items),'lista spesa non valida');lists.add(x.sessionId);for(const i of x.items as unknown[]){require(obj(i)&&str(i.name)&&str(i.unit)&&validQuantity(i.quantity,i.quantityMax)&&typeof i.checked==='boolean'&&typeof i.excluded==='boolean','voce lista non valida');}}
 const dates=new Set<unknown>();const metrics=['weight','chest','waist','abdomen','hips','bicepsLeft','bicepsRight','thighLeft','thighRight','calfLeft','calfRight','bodyFat'];
 for(const x of data.measurements){require(date(x.date)&&!dates.has(x.date)&&obj(x.values)&&Object.keys(x.values).length>0,'rilevazione non valida o duplicata');dates.add(x.date);for(const [k,v] of Object.entries(x.values as Row))require(metrics.includes(k)&&num(v)&&v>0&&(k!=='bodyFat'||v<=100),'misurazione non valida');}
 const pref=indexes.get('settings')!.get('preferences'),seed=indexes.get('settings')!.get('seed-recipes-v1');
 require(pref&&pref.theme==='dark'&&pref.schemaVersion===1&&Array.isArray(pref.excludedIngredients)&&pref.excludedIngredients.every(str),'preferenze mancanti');
 require(seed&&int(seed.count,1),'marcatore ricettario mancante');
 const nutrition=indexes.get('settings')!.get(PROFILE_ID);if(nutrition)validateProfiles(nutrition.profiles);
 return input as unknown as Backup;
}
export function parseBackup(text:string){return validateBackup(JSON.parse(text));}

