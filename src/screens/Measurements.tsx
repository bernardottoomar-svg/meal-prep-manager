import React,{useEffect,useRef,useState} from 'react';
import {Empty} from '../components/ui';
import {dateKey} from '../calendar';
import {fields,parseMetric,series,trend,filterPeriod,chartGeometry,thirtyDayChange} from '../measurementMath';
import type {Metric,Point} from '../measurementMath';
import {loadMeasurements,saveMeasurement,deleteMeasurement} from '../measurementStore';
import type {Measurement} from '../model';
const fmt=(n:number)=>n.toLocaleString('it-IT',{maximumFractionDigits:2});
const delta=(n:number|undefined,unit:string)=>n===undefined?'—':(n>0?'+':'')+fmt(Math.abs(n)<1e-9?0:n)+' '+(unit==='%'?'p.p.':unit);
const shortDate=(s:string)=>s.split('-').reverse().join('/');
type Draft={id:string;date:string;values:Partial<Record<Metric,string>>;notes:string;original:Measurement|null};
function Plot({points,unit,label}:{points:Point[];unit:string;label:string}){
 const g=chartGeometry(points);
 if(!g)return <div className="chart-placeholder">Nessun dato nel periodo selezionato</div>;
 const path=g.coords.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ');
 return <><svg className="measure-chart" viewBox="0 0 320 180" role="img" aria-label={'Andamento '+label+', '+points.length+' rilevazioni in '+unit}>
 {[0,.5,1].map(t=>{const y=g.top+t*(g.height-g.top-g.bottom);return <g key={t}><line x1={g.left} x2={g.width-g.right} y1={y} y2={y} stroke="var(--line)"/><text x={g.left-5} y={y+4} textAnchor="end" fill="var(--muted)" fontSize="10">{fmt(g.high-(g.high-g.low)*t)}</text></g>;})}
 <path d={path} fill="none" stroke="#7928FF" strokeWidth="2.5" strokeLinejoin="round"/>
 {g.coords.map(p=><circle key={p.id} cx={p.x} cy={p.y} r="3.5" fill="#7928FF"><title>{shortDate(p.date)}: {fmt(p.value)} {unit}</title></circle>)}
 <text x={g.left} y="172" fontSize="10" fill="var(--muted)">{shortDate(points[0].date)}</text>{points.length>1&&<text x="308" y="172" textAnchor="end" fontSize="10" fill="var(--muted)">{shortDate(points[points.length-1].date)}</text>}
 </svg><small>Scala verticale adattata ai valori registrati. {points.length===1?'Aggiungi una seconda rilevazione per vedere una variazione.':''}</small></>;
}
export function Measurements(){
 const [rows,setRows]=useState<Measurement[]|null>(null),[draft,setDraft]=useState<Draft|null>(null),[metric,setMetric]=useState<Metric>('weight'),[period,setPeriod]=useState('all'),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[expanded,setExpanded]=useState<string|null>(null);
 const lock=useRef(false),today=dateKey(new Date());
 useEffect(()=>{let mounted=true;loadMeasurements().then(r=>{if(mounted)setRows(r);}).catch(e=>{if(mounted)setError(String(e));});return()=>{mounted=false;};},[]);
 async function run(action:()=>Promise<void>,message:string){if(lock.current)return;lock.current=true;setBusy(true);setError('');setNotice('');try{await action();setRows(await loadMeasurements());setDraft(null);setNotice(message);}catch(e){setError(e instanceof Error?e.message:String(e));}finally{lock.current=false;setBusy(false);}}
 function start(m?:Measurement){setError('');setNotice('');setDraft({id:m?.id||crypto.randomUUID(),date:m?.date||today,values:m?Object.fromEntries(Object.entries(m.values).map(([k,v])=>[k,String(v)])):{},notes:m?.notes||'',original:m||null});}
 async function submit(d:Draft){await run(async()=>{const values:Measurement['values']={};for(const f of fields){const n=parseMetric(d.values[f.key]||'',f.key);if(n!==undefined)values[f.key]=n;}await saveMeasurement({id:d.id,date:d.date,values,notes:d.notes},d.original);},'Rilevazione salvata.');}
 const messages=<>{error&&<p role="alert" className="red">{error}</p>}{notice&&<p role="status" className="green">{notice}</p>}</>;
 if(!rows)return <>{messages}<p>Caricamento misurazioni…</p></>;
 if(draft)return <>{messages}<form className="recipe-form" onSubmit={e=>{e.preventDefault();void submit(draft);}}><div className="subheading"><h2>{draft.original?'Modifica rilevazione':'Nuova rilevazione'}</h2><button type="button" disabled={busy} onClick={()=>setDraft(null)}>Annulla</button></div><section className="card"><label>Data<input required type="date" max={today} value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})}/></label><small>Compila solo le misure effettuate. I campi vuoti non saranno registrati.</small></section>
 {[...new Set(fields.map(f=>f.group))].map(group=><section className="card" key={group}><h3>{group}</h3><div className="recipe-macros">{fields.filter(f=>f.group===group).map(f=><label key={f.key}>{f.label} ({f.unit})<input inputMode="decimal" placeholder="—" value={draft.values[f.key]??''} onChange={e=>setDraft({...draft,values:{...draft.values,[f.key]:e.target.value}})}/></label>)}</div></section>)}
 <section className="card"><label>Note facoltative<textarea rows={3} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label></section><button className="primary" type="submit" disabled={busy}>{busy?'Salvataggio…':'Salva rilevazione'}</button></form></>;
 const weights=trend(series(rows,'weight')),field=fields.find(f=>f.key===metric)!,points=series(rows,metric),stats=trend(points),filtered=filterPeriod(points,today,period==='all'?null:Number(period));
 const comparison=thirtyDayChange(points);
 const history=rows.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
 return <>{messages}<button className="primary" onClick={()=>start()}>＋ Nuova rilevazione</button>
 <section className="card"><small>Ultimo peso registrato</small><div className="big">{weights.last?fmt(weights.last.value):'—'} kg</div><small>{weights.last?shortDate(weights.last.date):'Nessuna rilevazione del peso'}</small><div className="recipe-macros"><div><small>Dalla prima rilevazione</small><b>{delta(weights.fromStart,'kg')}</b></div><div><small>Dalla precedente</small><b>{delta(weights.fromPrevious,'kg')}</b></div></div></section>
 <section className="card recipe-form"><h3>Grafici di andamento</h3><label>Parametro<select value={metric} onChange={e=>setMetric(e.target.value as Metric)}>{fields.map(f=><option key={f.key} value={f.key}>{f.label} ({f.unit})</option>)}</select></label><div className="chips">{[['30','30 gg'],['90','90 gg'],['365','1 anno'],['all','Tutto']].map(([v,l])=><button type="button" key={v} className={period===v?'active':''} aria-pressed={period===v} onClick={()=>setPeriod(v)}>{l}</button>)}</div><Plot points={filtered} unit={field.unit} label={field.label}/><div className="metric"><span>Ultima misurazione</span><b>{stats.last?fmt(stats.last.value)+' '+field.unit:'—'}</b></div><div className="metric"><span>Variazione dalla prima</span><b>{delta(stats.fromStart,field.unit)}</b></div><div className="metric"><span>Variazione dalla precedente</span><b>{delta(stats.fromPrevious,field.unit)}</b></div><div className="metric"><span>Confronto a 30 giorni{comparison&&<small className="measure-date">Dal {shortDate(comparison.date)}</small>}</span><b>{delta(comparison?.delta,field.unit)}</b></div><small>Per il confronto a 30 giorni si usa l’ultima misura disponibile almeno 30 giorni prima dell’ultima registrata. Rileva le misure nello stesso punto anatomico e in condizioni simili.</small><small>Le variazioni si riferiscono a tutto lo storico del parametro, indipendentemente dal filtro del grafico.</small></section>
 <section className="card"><h3>Ultime misure per parametro</h3>{fields.filter(f=>f.key!=='weight').map(f=>{const t=trend(series(rows,f.key));return <div className="metric" key={f.key}><span>{f.label}<small className="measure-date">{t.last?shortDate(t.last.date):''}</small></span><b>{t.last?fmt(t.last.value)+' '+f.unit:'—'}</b></div>;})}</section>
 <div className="subheading"><h2>Storico rilevazioni</h2><small>{rows.length} registrate</small></div>
 {history.length?history.map(m=><section className="card" key={m.id}><button className="measure-history-toggle" onClick={()=>setExpanded(expanded===m.id?null:m.id)} aria-expanded={expanded===m.id}><b>{shortDate(m.date)}</b><span>{m.values.weight!==undefined?fmt(m.values.weight)+' kg · ':''}{Object.keys(m.values).length} misure {expanded===m.id?'⌃':'⌄'}</span></button>{expanded===m.id&&<>{fields.filter(f=>m.values[f.key]!==undefined).map(f=><div className="metric" key={f.key}><span>{f.label}</span><b>{fmt(m.values[f.key]!)} {f.unit}</b></div>)}{m.notes&&<p>{m.notes}</p>}<div className="meal-actions"><button disabled={busy} onClick={()=>start(m)}>Modifica</button><button disabled={busy} onClick={()=>{if(window.confirm('Eliminare definitivamente questa rilevazione?'))void run(()=>deleteMeasurement(m),'Rilevazione eliminata.');}}>Elimina</button></div></>}</section>):<Empty icon="chart" title="Nessuna rilevazione">Registra peso o circonferenze per costruire il tuo storico.</Empty>}
 <small>Misurazioni salvate solo su questo dispositivo. Puoi esportare un backup dalle impostazioni.</small></>;
}
