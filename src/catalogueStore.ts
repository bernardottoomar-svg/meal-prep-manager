import {originalCatalogue} from './data/catalogue';
import legacy from './data/legacyRecipes.json';
import {planCatalogueUpgrade} from './catalogueMath';
import {applyCatalogueBackup,exportBackup} from './backupStore';
import type {CataloguePlan} from './catalogueMath';
import {readAll} from './db';
import {CATALOGUE_MARKER} from './resetMath';
export async function catalogueStatus(){const settings=await readAll<{id:string}>('settings');return settings.some(x=>x.id===CATALOGUE_MARKER);}
export async function prepareCatalogue(){return planCatalogueUpgrade(await exportBackup(),originalCatalogue,legacy,new Date().toISOString());}
export async function installCatalogue(plan:CataloguePlan,verified:boolean){if(!verified)throw new Error('Verifica il backup preventivo.');await applyCatalogueBackup(plan.candidate,plan.before);}
