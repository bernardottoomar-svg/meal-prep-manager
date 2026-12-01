import {catalogue as seed} from './data/catalogue';
import {initialBackup,checkResetConfirmation} from './resetMath';
import {restoreBackup} from './backupStore';
import type {Backup} from './backupMath';
export async function resetT0(safety:Backup,word:string,verified:boolean){
 checkResetConfirmation(word,verified);
 await restoreBackup(initialBackup(seed,new Date().toISOString()),safety);
}
