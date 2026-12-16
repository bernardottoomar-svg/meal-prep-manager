import {test} from 'node:test';import assert from 'node:assert/strict';import {generateList,validateCompletion,deriveSession,unitInfo,visiblePrepSessions,setShoppingChecked} from '../src/prepMath.ts';import type {Recipe,RecipeIngredient,PrepItem,PrepSession} from '../src/model.ts';
const recipe=(id:string):Recipe=>({id,version:1,name:id,category:'Riso',basePortions:5,macros:{kcal:null,protein:null,carbs:null,fat:null},archived:false,procedure:[],storage:'',reheat:''});
const item=(id:string,planned:number):PrepItem=>({id,sessionId:'s',recipeId:id,recipeVersion:1,planned,state:'planned'});
const link=(id:string,quantity:number|null,unit:string,ingredientId='riso'):RecipeIngredient=>({id:id+unit,recipeId:id,recipeVersion:1,ingredientId,quantity,unit,optional:false});
const recipes=[recipe('a'),recipe('b')],items=[item('a',10),item('b',5)],links=[link('a',500,'g'),link('b',.5,'kg')];
test('scala porzioni e somma grammi/kg',()=>{assert.equal(generateList(items,recipes,links)[0].quantity,1500);assert.equal(unitInfo('l').factor,1000);});
test('non unisce unità incompatibili e quantità sconosciute',()=>{const rows=generateList(items,recipes,[...links,link('a',10,'ml'),link('b',null,'g')]);assert.equal(rows.length,3);});
test('esclusioni e spunte persistono, quantità cambiata azzera spunta',()=>{const old=generateList(items,recipes,links,[],['riso']);old[0].checked=true;assert.equal(old[0].excluded,true);assert.equal(generateList(items,recipes,links,old)[0].checked,true);assert.equal(generateList([item('a',5)],recipes,links,old)[0].checked,false);});
test('voci manuali conservate e annullate escluse',()=>{const rows=generateList([{...items[0],state:'cancelled'},items[1]],recipes,links,[{key:'manual',manual:true,name:'sale',quantity:null,unit:'q.b.',checked:false,excluded:false}]);assert.equal(rows[0].quantity,500);assert.equal(rows[1].manual,true);});
test('congelate non superiori a prodotte, interi non negativi',()=>{validateCompletion(7,5);validateCompletion(0,0);assert.throws(()=>validateCompletion(3,4));assert.throws(()=>validateCompletion(3.5,2));assert.throws(()=>validateCompletion(2,-1));});
test('stato sessione da completamenti individuali',()=>{assert.equal(deriveSession(items,false),'planned');assert.equal(deriveSession([{...items[0],state:'completed'},items[1]],false),'cooking');assert.equal(deriveSession(items.map(i=>({...i,state:'cancelled'})),true),'cancelled');assert.equal(deriveSession([{...items[0],state:'completed'},{...items[1],state:'cancelled'}],true),'completed');});

test('sessioni annullate invisibili senza mutare lo storico',()=>{
 const sessions:PrepSession[]=[{id:'a',date:'2026-12-01',state:'cancelled'},{id:'b',date:'2026-12-02',state:'planned'},{id:'c',date:'2026-12-03',state:'cooking'},{id:'d',date:'2026-12-04',state:'completed'}];
 const before=JSON.stringify(sessions);
 assert.deepEqual(visiblePrepSessions(sessions).map(s=>s.id),['b','c','d']);
 assert.deepEqual(visiblePrepSessions([sessions[0]]),[]);
 assert.equal(JSON.stringify(sessions),before);
});


test('Spunta massiva globale e per reparto: escluse, input originale e quantità preservati',()=>{
 const rows=[{name:'Riso',unit:'g',quantity:400,checked:false,changed:true,excluded:false},{name:'Broccoli',unit:'g',quantity:200,checked:false,excluded:false},{name:'Olio',unit:'ml',quantity:20,checked:false,changed:true,excluded:true},{name:'Manzo',unit:'g',quantity:150,checked:true,excluded:false,manual:true}];
 const before=structuredClone(rows);
 const department=setShoppingChecked(rows,true,'Dispensa');
 assert.equal(department[0].checked,true);assert.equal(department[0].changed,false);assert.equal(department[1].checked,false);assert.deepEqual(department[2],rows[2]);
 const all=setShoppingChecked(rows,true);assert.deepEqual(all.map(r=>r.checked),[true,true,false,true]);
 const uncheck=setShoppingChecked(all,false);assert.deepEqual(uncheck.map(r=>r.checked),[false,false,false,false]);assert.deepEqual(uncheck[2],rows[2]);
 assert.deepEqual(uncheck.map(r=>r.quantity),rows.map(r=>r.quantity));assert.deepEqual(rows,before);
});
