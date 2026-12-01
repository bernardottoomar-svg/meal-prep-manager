export function scaledQuantity(quantity:number|null,base:number,portions:number):number|null{
 if(!Number.isInteger(base)||base<1||!Number.isInteger(portions)||portions<1)throw new Error('Porzioni non valide');
 return quantity===null?null:quantity*portions/base;
}
export function normalizedName(name:string):string{return name.trim().replace(/\s+/g,' ').toLocaleLowerCase('it-IT');}
export function latestRecipes<T extends {id:string;version:number}>(rows:T[]):T[]{const map=new Map<string,T>();for(const row of rows){const old=map.get(row.id);if(!old||row.version>old.version)map.set(row.id,row);}return [...map.values()];}
