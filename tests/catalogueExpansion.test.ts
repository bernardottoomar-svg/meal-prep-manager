import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {batchChanges,defaultProfiles} from '../src/labMath.ts';
import {EXPANSION_MARKER,initialBackup} from '../src/resetMath.ts';
import type {SeedRecipe} from '../src/resetMath.ts';

const load = (name:string) => JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url),'utf8')) as SeedRecipe[];
const original = load('recipes');
const additions = load('recipes21to25');
const profiles = defaultProfiles();
const now = '2026-12-15T10:00:00Z';

test('le cinque schede e le loro foto fanno parte del ripristino iniziale', () => {
    const catalogue = [...original,...additions].map(recipe => {
        const photo = readFileSync(new URL('../src/data/photos/'+recipe.id+'.jpg',import.meta.url));
        assert.equal(photo.readUInt16BE(0),0xffd8);
        return {...recipe,photo:'data:image/jpeg;base64,'+photo.toString('base64')};
    });
    const data = initialBackup(catalogue,now).data;
    assert.equal(data.recipes.length,25);
    assert.ok(data.settings.some(row => row.id === EXPANSION_MARKER));
    assert.deepEqual(additions.map(recipe => recipe.items[0].quantity),[400,400,800,5,400]);
    assert.deepEqual(additions.map(recipe => recipe.macros.kcal),[505,540,515,495,605]);
});

test('i rigatoni sono calibrabili anche con il database nutrizionale precedente', () => {
    const oldProfiles = Object.fromEntries(Object.entries(profiles).filter(([,p])=>p.name!=='Rigatoni secchi'));
    const [change] = batchChanges([additions[1]],{pasta:90},oldProfiles);
    assert.equal(change.draft.items[0].quantity,450);
    assert.deepEqual(change.result.missing,[]);
    assert.ok(change.draft.macros.kcal!>additions[1].macros.kcal!);
});
