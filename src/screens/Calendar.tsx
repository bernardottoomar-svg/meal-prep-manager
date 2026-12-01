import React,{useEffect,useRef,useState} from 'react';
import {Icon} from '../components/ui';
import {dateKey,weekDays} from '../calendar';
import type {Meal,Recipe,Slot,Source} from '../model';
import {saveMeal,deleteMeal,transitionMeal} from '../mealStore';
import {loadStock} from '../stockStore';
import {inventory} from '../stockMath';
import type {StockSnapshot} from '../stockStore';
const sources:Record<Source,string>={freezer:'Dal freezer',fresh:'Preparato fresco',free:'Pasto libero'};
type Draft={date:string;slot:Slot;source:Source;recipeId:string;recipeVersion?:number;notes:string;expected:number|null};
export function Calendar({meals,recipes,onChange}:{meals:Meal[];recipes:Recipe[];onChange:()=>Promise<void>}){
 const [offset,setOffset]=useState(0),[selected,setSelected]=useState(dateKey(new Date())),[draft,setDraft]=useState<Draft|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[stock,setStock]=useState<StockSnapshot|null>(null),[overview,setOverview]=useState(false);
 const lock=useRef(false);const today=dateKey(new Date()),days=weekDays(new Date(),offset),active=days.find(d=>dateKey(d)===selected)||days[0],key=dateKey(active);
 const weekly=meals.filter(m=>days.some(d=>dateKey(d)===m.date)),fmt=(d:Date)=>d.toLocaleDateString('it-IT',{day:'numeric',month:'short'});
 async function reload(){await onChange();setStock(await loadStock());}
 useEffect(()=>{let mounted=true;loadStock().then(s=>{if(mounted)setStock(s);}).catch(e=>{if(mounted)setError(String(e));});return()=>{mounted=false;};},[]);
 const rows=stock?inventory(stock.batches,stock.movements,meals):[];
 const name=(m:Meal)=>stock?.versions.find(r=>r.id===m.recipeId&&r.version===(m.actualRecipeVersion??m.recipeVersion))?.name||recipes.find(r=>r.id===m.recipeId)?.name||m.notes||'Pasto libero';
 const start=(slot:Slot,m?:Meal)=>{setError('');setNotice('');setDraft({date:key,slot,source:m?.source||'freezer',recipeId:m?.recipeId||'',recipeVersion:m?.recipeVersion,notes:m?.notes||'',expected:m?m.revision??0:null});};
 async function run(action:()=>Promise<void>,message:string){if(lock.current)return;lock.current=true;setBusy(true);setError('');setNotice('');try{await action();await reload();setDraft(null);setNotice(message);}catch(e){setError(e instanceof Error?e.message:String(e));}finally{lock.current=false;setBusy(false);}}
 function changeWeek(n:number){setOffset(o=>o+n);setDraft(null);setError('');setNotice('');}
 const choices=recipes.filter(r=>!r.archived||r.id===draft?.recipeId);
 return <><div className="week"><button disabled={busy} aria-label="Settimana precedente" onClick={()=>changeWeek(-1)}>‹</button><strong>{fmt(days[0])} – {fmt(days[6])} {days[6].getFullYear()}</strong><button disabled={busy} aria-label="Settimana successiva" onClick={()=>changeWeek(1)}>›</button></div>
 <div className="days">{days.map(d=><button disabled={busy} key={dateKey(d)} className={dateKey(d)===key?'active':''} aria-pressed={dateKey(d)===key} onClick={()=>{setSelected(dateKey(d));setDraft(null);setError('');setNotice('');}}><small>{d.toLocaleDateString('it-IT',{weekday:'short'})}</small><b>{d.getDate()}</b><span className="day-count">{weekly.filter(m=>m.date===dateKey(d)).length}/2</span></button>)}</div>
 <div className="subheading"><h2>{active.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})}</h2><button disabled={busy} className="text-button" onClick={()=>{setOffset(0);setSelected(today);setDraft(null);setError('');}}>Oggi</button></div>
 {error&&<p role="alert" className="red">{error}</p>}{notice&&<p role="status" className="green">{notice}</p>}
 {draft?<form className="recipe-form" onSubmit={e=>{e.preventDefault();void run(()=>saveMeal({...draft,recipeId:draft.recipeId||undefined},draft.expected),'Pasto salvato.');}}>
 <section className="card"><div className="subheading"><h3>{draft.slot} · {draft.date}</h3><button type="button" disabled={busy} onClick={()=>setDraft(null)}>Annulla</button></div>
 <label>Tipo di pasto<select value={draft.source} onChange={e=>setDraft({...draft,source:e.target.value as Source,recipeId:'',recipeVersion:undefined})}>{Object.entries(sources).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
 {draft.source!=='free'&&<label>Ricetta<select required={draft.source==='freezer'} value={draft.recipeId} onChange={e=>{const r=recipes.find(r=>r.id===e.target.value);setDraft({...draft,recipeId:e.target.value,recipeVersion:r?.version});}}><option value="">{draft.source==='fresh'?'Nessuna ricetta (descrivi sotto)':'Seleziona ricetta'}</option>{choices.map(r=><option key={r.id} value={r.id}>{r.name}{draft.source==='freezer'?' · '+(rows.find(x=>x.recipeId===r.id)?.ready??0)+' pronti':''}</option>)}</select></label>}
 {draft.source==='freezer'&&draft.recipeId&&<small>Disponibilità fisica: {rows.find(x=>x.recipeId===draft.recipeId)?.ready??0}. Puoi programmare anche senza scorte: verrà segnalata la carenza.</small>}
 <label>{draft.source==='free'||(draft.source==='fresh'&&!draft.recipeId)?'Descrizione del pasto':'Note (facoltative)'}<textarea rows={3} required={draft.source==='free'||(draft.source==='fresh'&&!draft.recipeId)} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
 <small>1 porzione · nessun consumo automatico</small><button className="primary" type="submit" disabled={busy}>{busy?'Salvataggio…':'Salva pasto'}</button></section></form>:null}
 {(['Pranzo','Cena'] as const).map(slot=>{const m=meals.find(m=>m.date===key&&m.slot===slot);const row=rows.find(x=>x.recipeId===m?.recipeId);return <section className="card" key={slot}><div className="subheading"><h3><span className="amber"><Icon name={slot==='Pranzo'?'sun':'moon'}/></span>{slot}</h3>{m&&<small className={m.state==='consumed'?'green':m.date<today?'amber':''}>{m.state==='consumed'?'Consumato':m.date<today?'Da confermare':'Programmato'}</small>}</div>
 {!m?<><p>Nessun pasto programmato</p><button disabled={busy||!!draft} className="outline" onClick={()=>start(slot)}>＋ Aggiungi pasto</button></>:<><h3>{name(m)}</h3><small>{sources[m.source]} · 1 porzione</small>{m.recipeId&&m.notes&&<p>{m.notes}</p>}
 {m.source==='freezer'&&m.state==='planned'&&<small className={row?.missing?'amber':'green'}>{row?.ready??0} pronti · {row?.planned??0} programmati{row?.missing?' · '+row.missing+' da preparare':''}</small>}
 {m.state==='planned'?<><button className="primary" disabled={busy||!!draft||key>today} onClick={()=>void run(()=>transitionMeal(m.id,m.revision??0,'confirm',crypto.randomUUID()),'Consumo confermato.')}>Conferma consumo</button>{key>today&&<small>Conferma disponibile dal giorno del pasto.</small>}<div className="meal-actions"><button disabled={busy||!!draft} onClick={()=>start(slot,m)}>Modifica</button><button disabled={busy||!!draft} onClick={()=>{if(window.confirm('Rimuovere il pasto programmato?'))void run(()=>deleteMeal(m.id,m.revision??0),'Pasto rimosso.');}}>Rimuovi</button></div></>:<button disabled={busy||!!draft} onClick={()=>{if(window.confirm('Annullare il consumo e ripristinare la porzione del freezer, se applicabile?'))void run(()=>transitionMeal(m.id,m.revision??0,'reverse',crypto.randomUUID()),'Consumo annullato.');}}>Annulla consumo</button>}</>}
 </section>;})}
 <section className="card summary"><Icon name="calendar"/><div><strong>{weekly.length} / 14</strong><small>Pasti inseriti · {weekly.filter(m=>m.state==='consumed').length} consumati</small></div></section>
 <button onClick={()=>setOverview(x=>!x)}>{overview?'Nascondi panoramica':'Mostra tutta la settimana'}</button>{overview&&<section className="card">{days.map(d=><div key={dateKey(d)} className="week-overview"><b>{d.toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'short'})}</b>{(['Pranzo','Cena'] as const).map(slot=>{const m=weekly.find(m=>m.date===dateKey(d)&&m.slot===slot);return <button key={slot} disabled={busy} onClick={()=>{setSelected(dateKey(d));setDraft(null);setError('');}}>{slot}: {m?name(m)+(m.state==='consumed'?' ✓':''):'—'}</button>;})}</div>)}</section>}
 </>;
}
