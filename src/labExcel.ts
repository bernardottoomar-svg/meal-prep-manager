import ExcelJS from 'exceljs';
import type {RecipeFamily} from './model';
import type {FullRecipe,Item} from './recipeStore';
import {keys,profileKey,validateProfiles,recalculate} from './labMath';
import type {Profiles,Profile} from './labMath';
import {latestRecipes,validQuantity} from './recipeMath';
const headers={Ricette:['ID','Versione','Nome','Categoria','Porzioni base','kcal','Proteine g','Carboidrati g','Grassi g','Archiviata'],Ingredienti:['Nome','Unità','Base riferimento','kcal','Proteine g','Carboidrati g','Grassi g','Fonte'],Composizione:['ID','Versione','Riga','Ingrediente','Unità','Quantità base','Quantità massima','Facoltativo'],Versioni:['ID','Versione','Nome','Porzioni base','kcal','Proteine g','Carboidrati g','Grassi g']};
const names=Object.keys(headers) as (keyof typeof headers)[];
export async function makeWorkbook(history:FullRecipe[],profiles:Profiles){
 const wb=new ExcelJS.Workbook();wb.creator='Meal Prep Manager';const sheets=Object.fromEntries(names.map(n=>[n,wb.addWorksheet(n)])) as Record<keyof typeof headers,ExcelJS.Worksheet>;
 for(const n of names){const s=sheets[n];s.addRow(headers[n]);s.views=[{state:'frozen',ySplit:1}];s.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};s.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF7928FF'}};s.columns=headers[n].map(h=>({width:['Nome','Ingrediente','Fonte'].includes(h)?40:18}));s.autoFilter={from:{row:1,column:1},to:{row:1,column:headers[n].length}};}
 const latest=latestRecipes(history).sort((a,b)=>a.id.localeCompare(b.id));
 for(const r of latest){sheets.Ricette.addRow([r.id,r.version,r.name,r.category,r.basePortions,...keys.map(k=>r.macros[k]),r.archived?'Sì':'No']);r.items.forEach((i,j)=>sheets.Composizione.addRow([r.id,r.version,j+1,i.name,i.unit,i.quantity,i.quantityMax??null,i.optional?'Sì':'No']));}
 const ingredients=new Map<string,{name:string;unit:string}>();for(const r of latest)for(const i of r.items)ingredients.set(profileKey(i.name,i.unit),i);for(const [k,p] of Object.entries(profiles))ingredients.set(k,p);
 for(const [k,i] of [...ingredients].sort(([a],[b])=>a.localeCompare(b))){const p=profiles[k];sheets.Ingredienti.addRow([i.name,i.unit,p?.basis??null,...keys.map(key=>p?.[key]??null),p?.source??null]);}
 for(const r of history.slice().sort((a,b)=>a.id.localeCompare(b.id)||a.version-b.version))sheets.Versioni.addRow([r.id,r.version,r.name,r.basePortions,...keys.map(k=>r.macros[k])]);
 return wb.xlsx.writeBuffer();
}
const numeric=(v:unknown)=>typeof v==='number'&&Number.isFinite(v);
export async function readWorkbook(file:File,history:FullRecipe[],current:Profiles){
 if(!/\.xlsx$/i.test(file.name))throw Error('Seleziona un file Excel .xlsx.');if(file.size===0)throw Error('Il file è vuoto.');if(file.size>5*1024*1024)throw Error('File troppo grande (massimo 5 MB).');const wb=new ExcelJS.Workbook();try{await wb.xlsx.load(await file.arrayBuffer());}catch{throw Error('File Excel non leggibile o danneggiato. Esporta un nuovo Master .xlsx.');}
 const rows=(n:keyof typeof headers)=>{const s=wb.getWorksheet(n);if(!s||s.rowCount>10000||s.columnCount>40)throw Error('Foglio non valido: '+n);const cell=(row:ExcelJS.Row,c:number)=>{const v=row.getCell(c).value;if(v!==null&&typeof v!=='number'&&typeof v!=='string')throw Error('Usa solo valori, non formule o collegamenti.');return v;};if(headers[n].some((h,j)=>cell(s.getRow(1),j+1)!==h))throw Error('Intestazioni non valide: '+n);const out:(string|number|null)[][]=[];for(let i=2;i<=s.rowCount;i++){const row=s.getRow(i);const a=headers[n].map((_,j)=>cell(row,j+1) as string|number|null);if(a.some(v=>v!==null&&v!==''))out.push(a);}return out;};
 rows('Ricette');rows('Versioni');
 const latest=latestRecipes(history),profiles:Profiles={...current},seen=new Set<string>();
 const allowed=new Set(latest.flatMap(r=>r.items.map(i=>profileKey(i.name,i.unit))).concat(Object.keys(current)));
 for(const a of rows('Ingredienti')){const [name,unit,basis,kcal,protein,carbs,fat,source]=a;if(typeof name!=='string'||typeof unit!=='string')throw Error('Nome/unità ingrediente non validi.');const k=profileKey(name,unit);if(!allowed.has(k)||seen.has(k))throw Error('Ingrediente sconosciuto o duplicato: '+name);seen.add(k);if(a.slice(2).every(v=>v===null||v===''))continue;if(![basis,kcal,protein,carbs,fat].every(numeric)||typeof source!=='string')throw Error('Completa tutti i valori e la fonte: '+name);profiles[k]={name,unit,basis:Number(basis),kcal:Number(kcal),protein:Number(protein),carbs:Number(carbs),fat:Number(fat),source};}
 validateProfiles(profiles);
 const changes=new Map<string,Item[]>(),seenRows=new Set<string>();
 for(const a of rows('Composizione')){const [id,version,index,name,unit,q,max,optional]=a;const r=latest.find(x=>x.id===id);if(!r||r.version!==version||typeof index!=='number'||!Number.isInteger(index)||index<1||index>r.items.length)throw Error('Versione obsoleta o riga sconosciuta: '+id);const i=r.items[index-1],key=id+':'+index;if(seenRows.has(key)||name!==i.name||unit!==i.unit||optional!==(i.optional?'Sì':'No'))throw Error('Identità ingrediente modificata o duplicata: '+key);seenRows.add(key);const quantity=q===''?null:q,quantityMax=max===null||max===''?undefined:max;if(!validQuantity(quantity,quantityMax))throw Error('Quantità non valida: '+key);const arr=changes.get(r.id)||r.items.map(x=>({...x}));const {quantityMax:_old,...rest}=i;arr[index-1]={...rest,quantity:quantity as number|null,...(quantityMax!==undefined?{quantityMax:quantityMax as number}:{})};changes.set(r.id,arr);}
 if(seenRows.size!==latest.reduce((n,r)=>n+r.items.length,0))throw Error('Righe mancanti: esporta nuovamente il Master.');
 return {profiles,changes:latest.flatMap(base=>{const items=changes.get(base.id)||base.items;const result=recalculate(base,items,profiles);return result.changed?[{base,draft:{...base,items,macros:result.macros},result}]:[];})};
}
export function downloadWorkbook(buffer:ArrayBuffer,family:RecipeFamily='main'){const blob=new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=family==='breakfast'?'Ricettario-Master-Colazioni-Spuntini.xlsx':'Ricettario-Master-Pasti-Principali.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}

