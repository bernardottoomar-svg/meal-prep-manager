import type {Measurement} from './model.ts';
export type Metric=keyof Measurement['values'];
export const fields:{key:Metric;label:string;unit:string;group:string}[]=[
 {key:'weight',label:'Peso',unit:'kg',group:'Composizione'},
 {key:'bodyFat',label:'Massa grassa',unit:'%',group:'Composizione'},
 {key:'chest',label:'Petto',unit:'cm',group:'Busto'},
 {key:'waist',label:'Vita',unit:'cm',group:'Busto'},
 {key:'abdomen',label:'Addome',unit:'cm',group:'Busto'},
 {key:'hips',label:'Fianchi',unit:'cm',group:'Busto'},
 {key:'bicepsLeft',label:'Bicipite sinistro',unit:'cm',group:'Braccia'},
 {key:'bicepsRight',label:'Bicipite destro',unit:'cm',group:'Braccia'},
 {key:'thighLeft',label:'Coscia sinistra',unit:'cm',group:'Gambe'},
 {key:'thighRight',label:'Coscia destra',unit:'cm',group:'Gambe'},
 {key:'calfLeft',label:'Polpaccio sinistro',unit:'cm',group:'Gambe'},
 {key:'calfRight',label:'Polpaccio destro',unit:'cm',group:'Gambe'}
];
export function parseMetric(raw:string,key:Metric):number|undefined{
 const s=raw.trim();if(!s)return undefined;
 if(!/^\d+(?:[.,]\d+)?$/.test(s))throw new Error('Inserisci un numero valido per '+fields.find(f=>f.key===key)?.label+'.');
 const n=Number(s.replace(',','.'));
 if(!Number.isFinite(n)||n<=0||(key==='bodyFat'&&n>100))throw new Error('Valore non valido per '+fields.find(f=>f.key===key)?.label+'.');
 return n;
}
export function validateMeasurement(m:Measurement,today:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(m.date)||m.date>today)throw new Error('Inserisci una data valida, non futura.');
 const d=new Date(m.date+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==m.date)throw new Error('Data non valida.');
 const entries=Object.entries(m.values);
 if(!entries.length)throw new Error('Inserisci almeno una misurazione.');
 for(const [key,value] of entries){if(!fields.some(f=>f.key===key)||typeof value!=='number'||!Number.isFinite(value)||value<=0||(key==='bodyFat'&&value>100))throw new Error('Misurazione non valida: '+key);}
}
export type Point={date:string;value:number;id:string};
export function series(rows:Measurement[],key:Metric):Point[]{
 return rows.flatMap(r=>{const value=r.values[key];return typeof value==='number'&&Number.isFinite(value)?[{date:r.date,value,id:r.id}]:[];}).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
export function trend(points:Point[]){
 const last=points.at(-1),first=points[0],prev=points.at(-2);
 return {last,first,prev,fromStart:last&&first&&points.length>1?last.value-first.value:undefined,fromPrevious:last&&prev?last.value-prev.value:undefined};
}
export function filterPeriod(points:Point[],today:string,days:number|null):Point[]{
 if(days===null)return points;
 const d=new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-(days-1));
 const start=d.toISOString().slice(0,10);return points.filter(p=>p.date>=start&&p.date<=today);
}
export function chartGeometry(points:Point[],width=320,height=180){
 if(!points.length)return null;
 const min=Math.min(...points.map(p=>p.value)),max=Math.max(...points.map(p=>p.value));
 const pad=Math.max((max-min)*.15,Math.abs(min)*.002,.1);
 const low=min-pad,high=max+pad;
 const start=Date.parse(points[0].date+'T12:00:00Z'),end=Date.parse(points[points.length-1].date+'T12:00:00Z');
 const left=48,right=12,top=14,bottom=28;
 const coords=points.map(p=>({x:start===end?(left+width-right)/2:left+(Date.parse(p.date+'T12:00:00Z')-start)/(end-start)*(width-left-right),y:top+(high-p.value)/(high-low)*(height-top-bottom),...p}));
 return {coords,low,high,left,right,top,bottom,width,height};
}

export function thirtyDayChange(points:Point[]){
 const last=points.at(-1);if(!last)return undefined;
 const target=new Date(last.date+'T12:00:00Z');target.setUTCDate(target.getUTCDate()-30);
 const cutoff=target.toISOString().slice(0,10),previous=points.filter(p=>p.date<=cutoff).at(-1);
 return previous?{delta:last.value-previous.value,date:previous.date}:undefined;
}
