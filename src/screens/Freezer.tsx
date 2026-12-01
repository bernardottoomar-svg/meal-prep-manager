import React,{useEffect,useRef,useState} from 'react';
import {Empty} from '../components/ui';
import type {Meal,Recipe} from '../model';
import {dateKey} from '../calendar';
import {balance,inventory} from '../stockMath';
import {loadStock,addBatch,changeBatch} from '../stockStore';
import type {StockSnapshot} from '../stockStore';
const empty:StockSnapshot={batches:[],movements:[],versions:[],meals:[]};
export function Freezer({recipes,meals}:{recipes:Recipe[];meals:Meal[]}){
 const [data,setData]=useState(empty),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[active,setActive]=useState<string|null>(null),[showEmpty,setShowEmpty]=useState(false),[form,setForm]=useState<'new'|'edit'|null>(null),[recipeId,setRecipeId]=useState(''),[date,setDate]=useState(dateKey(new Date())),[qty,setQty]=useState('5'),[batchId,setBatchId]=useState(''),[mode,setMode]=useState<'add'|'remove'|'set'>('remove'),[reason,setReason]=useState('');
 const lock=useRef(false),operation=useRef('');
 async function reload(){setData(await loadStock());}
 useEffect(()=>{let mounted=true;loadStock().then(d=>{if(mounted)setData(d);}).catch(e=>{if(mounted)setError(String(e));}).finally(()=>{if(mounted)setLoading(false);});return()=>{mounted=false;};},[]);
 const rows=inventory(data.batches,data.movements,data.meals.length?data.meals:meals);
 const totals=rows.reduce((s,x)=>({ready:s.ready+x.ready,planned:s.planned+x.planned,free:s.free+x.free,missing:s.missing+x.missing}),{ready:0,planned:0,free:0,missing:0});
 const label=(id:string)=>recipes.find(r=>r.id===id)?.name||data.versions.find(r=>r.id===id)?.name||id;
 const currentRecipe=recipes.find(r=>r.id===recipeId);
 const selectedBatch=data.batches.find(b=>b.id===batchId);
 const batches=data.batches.filter(b=>b.recipeId===active&&(showEmpty||balance(b.id,data.movements)>0)).sort((a,b)=>a.preparedOn.localeCompare(b.preparedOn)||a.id.localeCompare(b.id));
 function startNew(){setForm('new');setRecipeId(active&&recipes.some(r=>r.id===active&&!r.archived)?active:recipes.find(r=>!r.archived)?.id||'');setDate(dateKey(new Date()));setQty('5');setError('');setNotice('');operation.current=crypto.randomUUID();}
 function startEdit(id:string){setBatchId(id);setMode('remove');setQty('1');setReason('');setError('');setNotice('');setForm('edit');operation.current=crypto.randomUUID();}
 async function submit(){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{
  if(form==='new'){if(!currentRecipe)throw new Error('Seleziona una ricetta.');await addBatch(currentRecipe.id,currentRecipe.version,date,Number(qty),operation.current);setActive(currentRecipe.id);}
  else await changeBatch(batchId,mode,qty.trim()===''?NaN:Number(qty),reason,operation.current);
  await reload();setForm(null);setNotice('Movimento salvato nel freezer.');
 }catch(e){setError(e instanceof Error?e.message:String(e));}finally{lock.current=false;setBusy(false);}}
 if(loading)return <p>Caricamento inventario…</p>;
 return <><div className="stats">{[{n:'Pronti',v:totals.ready,c:'green'},{n:'Programmati',v:totals.planned,c:'amber'},{n:'Liberi',v:totals.free,c:'green'},{n:'Da preparare',v:totals.missing,c:'red'}].map(x=><div className="card" key={x.n}><small>{x.n}</small><strong className={x.c}>{x.v}</strong></div>)}</div>
 <small>Pronti = porzioni fisiche. Programmati = impegni del calendario (attivo dalla v0.4). Liberi e carenze calcolati per ricetta.</small>
 {error&&<p role="alert" className="red">{error}</p>}{notice&&<p role="status" className="green">{notice}</p>}
 {form?<form className="recipe-form" onSubmit={e=>{e.preventDefault();void submit();}}><section className="card"><div className="subheading"><h3>{form==='new'?'Nuovo lotto':'Movimento lotto'}</h3><button type="button" disabled={busy} onClick={()=>{setForm(null);setError('');}}>Annulla</button></div>
 {form==='new'?<><label>Ricetta<select required value={recipeId} onChange={e=>setRecipeId(e.target.value)}><option value="">Seleziona</option>{recipes.filter(r=>!r.archived).map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><label>Data preparazione<input required type="date" max={dateKey(new Date())} value={date} onChange={e=>setDate(e.target.value)}/></label></>:<><p>{selectedBatch?label(selectedBatch.recipeId):''} · {selectedBatch?.preparedOn}</p><small>Saldo attuale: {balance(batchId,data.movements)}</small><label>Operazione<select value={mode} onChange={e=>setMode(e.target.value as typeof mode)}><option value="remove">Scarica porzioni</option><option value="add">Aggiungi al lotto</option><option value="set">Rettifica saldo</option></select></label><label>Motivo<input required value={reason} onChange={e=>setReason(e.target.value)} placeholder="Es. consumato, regalato, errore inventario"/></label></>}
 <label>{form==='edit'&&mode==='set'?'Nuovo saldo totale':'Porzioni'}<input required type="number" step="1" min={form==='edit'&&mode==='set'?0:1} value={qty} onChange={e=>setQty(e.target.value)}/></label><button type="submit" className="primary" disabled={busy}>{busy?'Salvataggio…':'Conferma movimento'}</button></section></form>:<button className="primary" onClick={startNew} disabled={!recipes.some(r=>!r.archived)}>＋ Aggiungi lotto</button>}
 {active?<><div className="subheading"><button onClick={()=>{setActive(null);setForm(null);}}>‹ Inventario</button><button onClick={()=>setShowEmpty(x=>!x)}>{showEmpty?'Nascondi esauriti':'Mostra esauriti'}</button></div><h2>{label(active)}</h2>{batches.length?batches.map(b=><section className="card" key={b.id}><div className="subheading"><h3>{balance(b.id,data.movements)} porzioni</h3><small>{b.preparedOn.split('-').reverse().join('/')}</small></div><small>Preparato il {b.preparedOn} · ricetta v{b.recipeVersion}</small><button disabled={busy||!!form} onClick={()=>startEdit(b.id)}>Carico / scarico / rettifica</button></section>):<p>Nessun lotto disponibile.</p>}
 <h3>Storico movimenti</h3>{data.movements.filter(m=>data.batches.some(b=>b.id===m.batchId&&b.recipeId===active)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(m=><div className="card" key={m.id}><div className="subheading"><b className={m.quantity>0?'green':'amber'}>{m.quantity>0?'+':''}{m.quantity} porzioni</b><small>{new Date(m.createdAt).toLocaleString('it-IT')}</small></div><p>{m.reason}</p><small>Lotto del {data.batches.find(b=>b.id===m.batchId)?.preparedOn}</small></div>)}</>:<><div className="subheading"><h2>Scorte per ricetta</h2><button onClick={()=>setShowEmpty(x=>!x)}>{showEmpty?'Solo disponibili':'Mostra esauriti'}</button></div>{rows.filter(x=>showEmpty||x.ready>0||x.planned>0).length?rows.filter(x=>showEmpty||x.ready>0||x.planned>0).map(x=><button className="card recipe-list-item" key={x.recipeId} onClick={()=>{setActive(x.recipeId);setForm(null);}}><h3>{label(x.recipeId)}</h3><div className="subheading"><b className="green">{x.ready} pronti</b><small>{x.planned} programmati</small></div><small>{x.free} liberi{x.missing?' · '+x.missing+' da preparare':''}</small></button>):<Empty icon="snow" title="Freezer vuoto">Aggiungi i lotti realmente presenti nel freezer. Nessuna scorta dimostrativa.</Empty>}</>}
 </>;
}
