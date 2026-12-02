import type {Profiles,Profile} from './labMath.ts';
import {keys} from './labMath.ts';
export function profileDifferences(before:Profiles,after:Profiles){return Object.entries(after).filter(([k,p])=>{const b=before[k];return !b||p.name!==b.name||p.unit!==b.unit||p.basis!==b.basis||p.source!==b.source||keys.some(x=>p[x]!==b[x]);}).map(([key,after])=>({key,before:before[key] as Profile|undefined,after}));}
export function importStatus(recipeCount:number,profileCount:number){return recipeCount>0||profileCount>0?'changes':'unchanged';}
export function canApplyImport(recipeCount:number,profileCount:number,backupIssued:boolean,backupConfirmed:boolean,invalid:boolean){return importStatus(recipeCount,profileCount)==='changes'&&backupIssued&&backupConfirmed&&!invalid;}
