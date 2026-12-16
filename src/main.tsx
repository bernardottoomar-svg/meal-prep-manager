import { Calendar } from "./screens/Calendar";
import { Recipes } from "./screens/Recipes";
import { Freezer } from "./screens/Freezer";
import { Measurements } from "./screens/Measurements";
import { Prep } from "./screens/Prep";
import { Icon } from "./components/ui";
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { openDatabase, readAll } from './db.ts';
import type { Section, Recipe, Meal } from './model.ts';
import { initializeRecipes, listRecipes } from './recipeStore';
import type { FullRecipe } from './recipeStore';
import { BackupPanel } from './components/BackupPanel';
import {usePwa} from './pwa';
import {catalogueStatus} from './catalogueStore';
import './style.css';
const nav: {
    id: Section;
    label: string;
    title: string;
    icon: string;
}[] = [{ id: 'recipes', label: 'Ricette', title: 'Ricettario', icon: 'book' }, { id: 'freezer', label: 'Scorte', title: 'Scorte', icon: 'snow' }, { id: 'plan', label: 'Piano', title: 'Piano alimentare', icon: 'calendar' }, { id: 'measurements', label: 'Misure', title: 'Misurazioni', icon: 'chart' }, { id: 'prep', label: 'Cucina', title: 'Preparazioni', icon: 'pot' }];
function App() { const pwa=usePwa(); const [section, setSection] = useState<Section>('plan'); const [settings, setSettings] = useState(false); const [catalogueReady,setCatalogueReady]=useState<boolean|null>(null); const [backupBusy,setBackupBusy]=useState(false); const [db, setDb] = useState<'loading'|'ready'|'error'>('loading'); const [recipes, setRecipes] = useState<FullRecipe[]>([]); const [meals, setMeals] = useState<Meal[]>([]); useEffect(() => { let mounted = true; openDatabase().then(async () => { await initializeRecipes(); const [r, m, c] = await Promise.all([listRecipes(), readAll<Meal>('meal_plan'),catalogueStatus()]); if (mounted) {
    setRecipes(r);
    setMeals(m);
    setCatalogueReady(c);
    setDb('ready');
} }).catch(() => { if (mounted)
    setDb('error'); }); return () => { mounted = false; }; }, []); return <div className="app"><header><div><div className="brand">MEAL PREP MANAGER</div><h1>{nav.find(n => n.id === section)?.title}</h1></div><button className="icon-button" aria-label="Impostazioni" onClick={() => setSettings(true)}><Icon name="settings"/></button></header><main>{db==='error'&&<p className="red" role="alert">Database non disponibile</p>}<div className="pwa-status" role="status"><small>{pwa.online?'Online':'Offline'} · {pwa.ready?'Offline pronto':'Cache offline non pronta'}</small>{pwa.waiting&&<button disabled={backupBusy} onClick={pwa.applyUpdate}>Aggiorna app</button>}{pwa.error&&<small>{pwa.error}</small>}</div>{catalogueReady===false&&<button className="outline" onClick={()=>setSettings(true)}>Ricettario originale verificato disponibile · Installa</button>}{section === 'plan' ? <Calendar meals={meals} recipes={recipes} onChange={async()=>setMeals(await readAll<Meal>('meal_plan'))}/> : section === 'recipes' ? <Recipes recipes={recipes} onChange={async () => setRecipes(await listRecipes())}/> : section === 'freezer' ? <Freezer recipes={recipes} meals={meals}/> : section === 'measurements' ? <Measurements /> : <Prep recipes={recipes}/>}</main><nav aria-label="Sezioni">{nav.map(n => <button key={n.id} aria-current={section === n.id ? 'page' : undefined} className={section === n.id ? 'selected' : ''} onClick={() => setSection(n.id)}><Icon name={n.icon}/><span>{n.label}</span></button>)}</nav>{settings && <div className="overlay" onClick={() => {if(!backupBusy)setSettings(false);}}><section role="dialog" aria-modal="true" aria-label="Impostazioni" className="sheet" onClick={e => e.stopPropagation()}><div className="subheading"><h2>Impostazioni</h2><button autoFocus disabled={backupBusy} onClick={() => setSettings(false)}>Chiudi</button></div><div className="metric">Tema <span>Chiaro · Fucsia e viola</span></div><div className="metric">Versione <span>1.3.0</span></div><div className="metric">Revisione <span>RC2</span></div><p>{pwa.installed?'Installata sulla Home':'Apri in Safari, Condividi → Aggiungi alla schermata Home.'} {pwa.ready?'Cache offline pronta.':'Prima apertura online necessaria.'}</p><small>Prima di installare, esporta un backup. Se la Home ha un archivio separato, ripristinalo lì.</small><BackupPanel onBusy={setBackupBusy} onRestored={()=>window.location.reload()}/></section></div>}</div>; }
createRoot(document.getElementById('root')!).render(<App />);

