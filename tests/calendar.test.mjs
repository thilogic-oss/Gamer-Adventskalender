import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarDoorState, calendarSummary} from '../dist/calendar.mjs';
import {adventState} from '../dist/levels.mjs';

const december3 = adventState(new Date('2026-12-03T12:00:00Z'));

test('a future door opened in free play closes in Advent mode without losing its adventure', () => {
 const progress = {opened:{2:true,24:true},levels:{24:{complete:true,stars:3}},runs:{24:{section:2}}};
 const saved = structuredClone(progress);
 assert.deepEqual(calendarDoorState(24,progress,december3,true),{locked:false,opened:true,record:progress.levels[24]});
 assert.deepEqual(calendarDoorState(24,progress,december3,false),{locked:true,opened:false,record:undefined});
 assert.deepEqual(calendarDoorState(2,progress,december3,false),{locked:false,opened:true,record:undefined});
 assert.deepEqual(progress,saved);
 assert.equal(calendarDoorState(24,progress,december3,true).opened,true);
});

test('future stars and completions stay out of Advent calendar totals, including old saved games', () => {
 const saved = JSON.stringify({opened:{1:true,3:true,8:true,24:true},levels:{1:{complete:true},24:{complete:true,stars:3}}});
 const progress = JSON.parse(saved);
 assert.deepEqual(calendarSummary(progress,december3),{opened:2,completed:1});
 assert.deepEqual(calendarSummary(progress,december3,true),{opened:4,completed:2});
 assert.equal(calendarDoorState(24,JSON.parse(saved),december3).record,undefined);
});

test('an explored future door becomes available at its Berlin midnight', () => {
 const progress = {opened:{4:true},levels:{4:{complete:true,stars:2}}};
 const before = adventState(new Date('2026-12-03T22:59:59Z'));
 const after = adventState(new Date('2026-12-03T23:00:00Z'));
 assert.equal(calendarDoorState(4,progress,before).opened,false);
 assert.equal(calendarDoorState(4,progress,after).opened,true);
 assert.deepEqual(calendarSummary(progress,after),{opened:1,completed:1});
});

test('today and earlier doors stay open when returning from free play', () => {
 const progress = {opened:{1:true,2:true,3:true,4:true},levels:{3:{complete:true,stars:1}}};
 for (const day of [1,2,3]) {
  assert.equal(calendarDoorState(day,progress,december3).opened,true);
  assert.equal(calendarDoorState(day,progress,december3).locked,false);
 }
 assert.equal(calendarDoorState(4,progress,december3).opened,false);
 assert.deepEqual(calendarSummary(progress,december3),{opened:3,completed:1});
});
