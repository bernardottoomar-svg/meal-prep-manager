export function scaledQuantity(quantity:number|null,base:number,portions:number):number|null{
 if(!Number.isInteger(base)||base<1||!Number.isInteger(portions)||portions<1)throw new Error('Porzioni non valide');
 return quantity===null?null:quantity*portions/base;
}
export function normalizedName(name:string):string{return name.trim().replace(/\s+/g,' ').toLocaleLowerCase('it-IT');}
export function latestRecipes<T extends {id:string;version:number}>(rows:T[]):T[]{const map=new Map<string,T>();for(const row of rows){const old=map.get(row.id);if(!old||row.version>old.version)map.set(row.id,row);}return [...map.values()];}

/** A missing quantity is textual (q.b.); ranges retain both numeric bounds. */
export function validQuantity(quantity:unknown,quantityMax:unknown):boolean{
 if(quantity===null)return quantityMax===undefined;
 return typeof quantity==='number'&&Number.isFinite(quantity)&&quantity>0&&(quantityMax===undefined||typeof quantityMax==='number'&&Number.isFinite(quantityMax)&&quantityMax>=quantity);
}
export function quantityLabel(quantity:number|null,unit:string,quantityMax?:number){
 if(quantity===null)return unit;
 const fmt=(n:number)=>n.toLocaleString('it-IT',{maximumFractionDigits:2});
 return fmt(quantity)+(quantityMax!==undefined&&quantityMax!==quantity?'–'+fmt(quantityMax):'')+' '+unit;
}
