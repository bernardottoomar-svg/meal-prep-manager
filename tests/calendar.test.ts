import {test} from 'node:test';import assert from 'node:assert/strict';import {weekDays,dateKey} from '../src/calendar.ts';
test('Settimana lunedì–domenica',()=>assert.deepEqual(weekDays(new Date(2026,11,1)).map(dateKey),['2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06']));
test('Passaggio anno',()=>assert.equal(dateKey(weekDays(new Date(2026,11,31),1)[0]),'2027-01-04'));
test('Settimana precedente',()=>assert.equal(dateKey(weekDays(new Date(2026,11,1),-1)[0]),'2026-11-23'));
