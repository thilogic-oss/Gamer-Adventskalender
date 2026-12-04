import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PUZZLE_ROOMS} from '../dist/puzzles-data.mjs';
import {PuzzleBoard,PuzzleGame} from '../dist/puzzle-engine.mjs';
import {LEVELS} from '../dist/levels.mjs';
const solutions=JSON.parse(readFileSync(new URL('./fixtures/puzzle-solutions.json',import.meta.url),'utf8'));
for(const [kind,rooms] of Object.entries(PUZZLE_ROOMS))for(const [i,room] of rooms.entries())test(`complete playable solution: ${kind} room ${i+1}`,()=>{
 const b=new PuzzleBoard(room,kind);assert.ok(room.map.every(row=>row.length===b.w));assert.equal(b.won,false);assert.ok(solutions[`${kind}-${i}`]?.length>=15);for(const action of solutions[`${kind}-${i}`])b.apply(action);assert.equal(b.isSolved,true);assert.equal(b.won,true);
});
for(const kind of Object.keys(PUZZLE_ROOMS))test(`all four ${kind} rooms can be completed through the live game API`,()=>{
 let wins=0,saves=0;const level=LEVELS.find(l=>l.puzzleKind===kind),g=new PuzzleGame(level,{win:()=>wins++,checkpoint:()=>saves++});
 for(let i=0;i<level.rooms.length;i++){assert.equal(g.roomIndex,i);for(const action of solutions[`${kind}-${i}`]){assert.equal(g.finished,false);g.perform(action);for(let n=0;n<18;n++)g.step(1/120);}}
 assert.equal(wins,1);assert.equal(saves,level.rooms.length-1);assert.equal(g.finished,true);assert.ok(g.elapsed>12);g.step(1);assert.equal(wins,1);
});
test('undo restores the exact board; reset keeps previously completed rooms',()=>{
 const g=new PuzzleGame(LEVELS[1]);const state=g.board.snapshot();g.perform('R');assert.notDeepEqual(g.board.snapshot(),state);g.undo();assert.deepEqual(g.board.snapshot(),state);
 for(const action of solutions['portal-0']){g.perform(action);for(let n=0;n<18;n++)g.step(1/120);}assert.equal(g.roomIndex,1);g.perform('D');g.restartRoom();assert.equal(g.roomIndex,1);assert.deepEqual(g.board.snapshot(),new PuzzleBoard(g.room,'portal').snapshot());
});
test('a puzzle checkpoint restores its room, boxes, moves and elapsed time',()=>{
 const level=LEVELS[10],g=new PuzzleGame(level);for(const a of solutions['keys-0']){g.perform(a);for(let n=0;n<18;n++)g.step(1/120);}g.perform('R');g.step(.2);const save=g.checkpointState(),restored=new PuzzleGame(level);assert.equal(restored.restoreCheckpoint(save),true);assert.equal(restored.roomIndex,1);assert.equal(restored.moves,g.moves);assert.equal(restored.elapsed,g.elapsed);assert.deepEqual(restored.board.snapshot(),g.board.snapshot());assert.equal(restored.restoreCheckpoint({...save,roomIndex:90}),false);
});
test('magnet pulls metal through grates which Lumi cannot cross',()=>{
 const b=new PuzzleBoard(PUZZLE_ROOMS.magnet[0],'magnet');Object.assign(b.player,{x:8,y:6,dx:0,dy:-1});assert.equal(b.walkable(8,4),false);assert.equal(b.walkable(8,4,true),true);b.apply('E');assert.ok(b.crateAt(8,4));b.apply('E');assert.ok(b.crateAt(8,5));b.apply('E');assert.ok(b.crateAt(8,6));assert.equal(b.player.y,7);
});
test('an occupied portal exit blocks movement without overwriting a box',()=>{
 const b=new PuzzleBoard(PUZZLE_ROOMS.portal[0],'portal');Object.assign(b.player,{x:3,y:3,dx:1,dy:0});Object.assign(b.crates[0],{x:6,y:5});const snapshot=b.snapshot();const result=b.apply('R');assert.equal(result.moved,false);assert.deepEqual(b.crates,snapshot.crates);assert.equal(b.player.x,3);
});
test('matching laser colors and both mirror orientations are necessary',()=>{
 const b=new PuzzleBoard(PUZZLE_ROOMS.lasers[0],'lasers');assert.equal(b.isSolved,false);for(const k of Object.keys(b.mirrors))b.mirrors[k]='/';b.recompute();assert.equal(b.beams.lit.size,2);assert.equal(b.isSolved,true);b.mirrors['5,3']='\\';b.recompute();assert.equal(b.isSolved,false);
});
test('echo plates latch only when both avatars are present, then remain open',()=>{
 const b=new PuzzleBoard(PUZZLE_ROOMS.echo[0],'echo');Object.assign(b.avatars[0],{x:4,y:6});b.recompute();assert.equal(b.gateOpen,false);Object.assign(b.avatars[1],{x:8,y:2});b.recompute();assert.equal(b.gateOpen,true);Object.assign(b.avatars[1],{x:9,y:2});b.recompute();assert.equal(b.gateOpen,true);assert.equal(b.isSolved,true);
});
test('hints reveal gradually and never change or solve the puzzle',()=>{
 const hints=[],g=new PuzzleGame(LEVELS[20],{message:s=>hints.push(s)}),before=g.board.snapshot();g.hint();g.hint();g.hint();assert.equal(new Set(hints).size,3);assert.deepEqual(g.board.snapshot(),before);assert.equal(g.finished,false);
});
