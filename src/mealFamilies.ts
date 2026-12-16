import type {Recipe,RecipeFamily,Slot} from './model.ts';
export const mealSlots=['Colazione','Spuntino mattutino','Pranzo','Spuntino pomeridiano','Cena'] as const satisfies readonly Slot[];
export const recipeFamilies=['main','breakfast'] as const;
export const familyLabels:Record<RecipeFamily,string>={main:'Pasti principali',breakfast:'Colazioni e spuntini'};
export function isMealSlot(value:unknown):value is Slot{return typeof value==='string'&&(mealSlots as readonly string[]).includes(value);}
export function familyOf(recipe:Pick<Recipe,'id'|'family'>):RecipeFamily{
 return recipe.family==='breakfast'||/^CS-\d{2}$/.test(recipe.id)?'breakfast':'main';
}
export function slotFamily(slot:Slot):RecipeFamily{return slot==='Pranzo'||slot==='Cena'?'main':'breakfast';}
export function recipesForFamily<T extends Pick<Recipe,'id'|'family'>>(recipes:T[],family:RecipeFamily):T[]{return recipes.filter(r=>familyOf(r)===family);}
export function missingCatalogueIds<T extends {id:string}>(catalogue:T[],existing:Iterable<string>):T[]{const ids=new Set(existing);return catalogue.filter(r=>!ids.has(r.id));}
