import {openDatabase,readAll} from './db';
import {dateKey} from './calendar';
import {validateMeasurement} from './measurementMath';
import type {Measurement} from './model';
export const loadMeasurements=()=>readAll<Measurement>('measurements');
export async function saveMeasurement(m:Measurement,expected:Measurement|null){
 validateMeasurement(m,dateKey(new Date()));
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{
  const tx=db.transaction('measurements','readwrite'),s=tx.objectStore('measurements');let error:unknown;
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Salvataggio annullato.'));
  const req=s.getAll();
  req.onsuccess=()=>{try{const all=req.result as Measurement[],current=all.find(r=>r.id===m.id);
   if(JSON.stringify(current??null)!==JSON.stringify(expected))throw new Error('Rilevazione modificata altrove: riapri la schermata.');
   if(all.some(r=>r.id!==m.id&&r.date===m.date))throw new Error('Esiste già una rilevazione per questa data. Modificala dallo storico.');
   s.put({...m,notes:m.notes?.trim()||undefined});
  }catch(e){error=e;tx.abort();}};
 });
}
export async function deleteMeasurement(m:Measurement){
 const db=await openDatabase();
 return new Promise<void>((resolve,reject)=>{
  const tx=db.transaction('measurements','readwrite'),s=tx.objectStore('measurements');let error:unknown;
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(error||tx.error||new Error('Eliminazione annullata.'));
  const req=s.get(m.id);req.onsuccess=()=>{if(JSON.stringify(req.result)!==JSON.stringify(m)){error=new Error('Rilevazione modificata altrove.');tx.abort();return;}s.delete(m.id);};
 });
}
