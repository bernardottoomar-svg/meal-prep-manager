import {useEffect,useState} from 'react';
export function usePwa(){
 const [online,setOnline]=useState(navigator.onLine),[ready,setReady]=useState(false),[waiting,setWaiting]=useState<ServiceWorker|null>(null),[error,setError]=useState(''),[installed,setInstalled]=useState(window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true);
 useEffect(()=>{const on=()=>setOnline(navigator.onLine);window.addEventListener('online',on);window.addEventListener('offline',on);const m=window.matchMedia('(display-mode: standalone)');const display=()=>setInstalled(m.matches||(navigator as Navigator&{standalone?:boolean}).standalone===true);m.addEventListener('change',display);
 let alive=true,registration:ServiceWorkerRegistration|undefined;let updating=false;
 const controller=()=>{if(updating)window.location.reload();else setReady(!!navigator.serviceWorker.controller);};
 const check=()=>{if(navigator.onLine&&registration)void registration.update().catch(()=>{});};
 if(import.meta.env.PROD&&'serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',controller);
 navigator.serviceWorker.register(new URL('./sw.js',document.baseURI),{updateViaCache:'none'}).then(reg=>{if(!alive)return;registration=reg;setWaiting(reg.waiting);setReady(!!navigator.serviceWorker.controller);reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(!alive)return;if(worker.state==='installed'&&navigator.serviceWorker.controller)setWaiting(reg.waiting||worker);if(worker.state==='redundant'&&!navigator.serviceWorker.controller)setError('Cache offline non disponibile. Riprova online.');});});void navigator.serviceWorker.ready.then(()=>{if(alive)setReady(!!navigator.serviceWorker.controller);});}).catch(()=>{if(alive)setError('Impossibile preparare la modalità offline.');});
 window.addEventListener('focus',check);window.addEventListener('online',check);
 }
 const apply=(e:Event)=>{updating=true;};window.addEventListener('meal-prep-update',apply);
 return()=>{alive=false;window.removeEventListener('online',on);window.removeEventListener('offline',on);window.removeEventListener('focus',check);window.removeEventListener('online',check);window.removeEventListener('meal-prep-update',apply);m.removeEventListener('change',display);if('serviceWorker' in navigator)navigator.serviceWorker.removeEventListener('controllerchange',controller);};
 },[]);
 return {online,ready,waiting,installed,error,applyUpdate:()=>{if(waiting&&window.confirm('Aggiornare ora? Salva prima eventuali modifiche non confermate.')){window.dispatchEvent(new Event('meal-prep-update'));waiting.postMessage({type:'SKIP_WAITING'});}}};
}
