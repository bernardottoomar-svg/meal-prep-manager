import {openDatabase,STORES,SCHEMA_VERSION} from './db';
import {validateBackup} from './backupMath';
import type {Backup} from './backupMath';
export async function exportBackup():Promise<Backup>{
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction([...STORES],'readonly'),reqs=STORES.map(s=>tx.objectStore(s).getAll());
  tx.onabort=()=>reject(tx.error||new Error('Esportazione annullata.'));
  tx.oncomplete=()=>{try{resolve(validateBackup({format:'meal-prep-manager',formatVersion:1,schemaVersion:SCHEMA_VERSION,appVersion:'1.3.0',exportedAt:new Date().toISOString(),data:Object.fromEntries(STORES.map((s,i)=>[s,reqs[i].result]))}));}catch(e){reject(e);}};
 });
}
export async function restoreBackup(candidate:Backup,expected:Backup):Promise<void>{
 const incoming=validateBackup(candidate);const before=validateBackup(expected);
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction([...STORES],'readwrite'),reqs=STORES.map(s=>tx.objectStore(s).getAll());let error:unknown;
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Ripristino annullato: dati precedenti conservati.'));
  reqs[reqs.length-1].onsuccess=()=>{try{
   for(let i=0;i<STORES.length;i++)if(JSON.stringify(reqs[i].result)!==JSON.stringify(before.data[STORES[i]]))throw new Error('I dati locali sono cambiati dopo il backup di sicurezza. Esportalo nuovamente.');
   for(const name of STORES){const store=tx.objectStore(name);store.clear();for(const row of incoming.data[name])store.add(row);}
  }catch(e){error=e;tx.abort();}};
 });
}
export function downloadBackup(b:Backup){
 const file=new Blob([JSON.stringify(b,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='meal-prep-manager-'+b.exportedAt.replace(/[:.]/g,'-')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}

/** Catalogue upgrades only append records. No existing records or operational stores are rewritten. */
export async function applyCatalogueBackup(candidate:Backup,expected:Backup):Promise<void>{
 const incoming=validateBackup(candidate),before=validateBackup(expected);
 const allowed=new Set(['recipes','ingredients','recipe_ingredients','settings']);
 for(const name of STORES){const a=before.data[name],b=incoming.data[name];if(b.length<a.length||JSON.stringify(b.slice(0,a.length))!==JSON.stringify(a)||(!allowed.has(name)&&b.length!==a.length))throw new Error('Aggiornamento ricettario non valido.');}
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction([...STORES],'readwrite'),reqs=STORES.map(s=>tx.objectStore(s).getAll());let error:unknown;
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Aggiornamento annullato: dati precedenti conservati.'));
  reqs[reqs.length-1].onsuccess=()=>{try{
   for(let i=0;i<STORES.length;i++)if(JSON.stringify(reqs[i].result)!==JSON.stringify(before.data[STORES[i]]))throw new Error('I dati locali sono cambiati dopo il backup. Ripeti la procedura.');
   for(const name of STORES){const store=tx.objectStore(name);for(const row of incoming.data[name].slice(before.data[name].length))store.add(row);}
  }catch(e){error=e;tx.abort();}};
 });
}

