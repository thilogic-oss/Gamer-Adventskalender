import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,SHORT_LEVELS} from '../dist/levels.mjs';
import {Game,PHYSICS} from '../dist/engine.mjs';
const dt=1/120;
test('24 adventures use distinct routes and deliberate multi-stage challenges',()=>{
 assert.equal(LEVELS.length,24);assert.equal(LEVELS.filter(l=>l.mode==='puzzle').length,5);const layouts=[];
 for(const l of LEVELS){assert.equal(l.stars.length,3);if(l.mode==='puzzle'){assert.equal(l.platforms.length,0);assert.equal(l.rooms.length,4);assert.equal(l.rooms.at(-1).master,true);}else {assert.ok(l.sections.length>=3);assert.ok(l.platforms.length>=4);assert.ok(l.objective&&l.tip&&l.durationHint);assert.ok(l.width>1000);layouts.push(JSON.stringify(l.platforms.map(p=>[p.x,p.y,p.w,p.special])));}}
 assert.equal(new Set(layouts).size,19);
});
test('each mission chapter has a meaningful gate, and checkpoints stay safe',()=>{
 for(const l of LEVELS.filter(l=>l.mode!=='puzzle')){const g=new Game(l);for(const p of l.platforms)if(p.checkpoint)assert.equal(p.special,'');for(const gate of l.barriers){assert.equal(g.sectionComplete(gate.section),false,`${l.id} gate ${gate.section}`);assert.ok(l.objects.some(o=>o.section===gate.section)||['ice','pogo','grapple'].includes(l.mode));}}
});
test('the first crystal gate blocks passage until its three seals are broken',()=>{
 const g=new Game(LEVELS[0]),barrier=g.level.barriers[0],floor=g.level.platforms[g.level.sections[0].last];Object.assign(g.player,{x:barrier.x-26,y:floor.y-37,vx:285,vy:0,grounded:true});g.step(dt,{right:true});assert.ok(g.player.x+25<=barrier.x+.01);for(const o of g.objects.filter(o=>o.section===0))o.collected=true;assert.equal(g.sectionComplete(0),true);g.step(dt,{right:true});assert.ok(g.player.x+25>barrier.x);
});
test('platformer checkpoints persist the route, collectibles and mission progress',()=>{
 const l=LEVELS[0],g=new Game(l),cp=l.platforms[20];g.checkpoint={x:cp.x+cp.w/2,y:cp.y};g.objects[0].collected=true;g.stars[0].collected=true;g.elapsed=75;g.deaths=2;const s=g.checkpointState(),restored=new Game(l);assert.equal(restored.restoreCheckpoint(s),true);assert.equal(restored.player.x,s.checkpoint.x);assert.equal(restored.objects[0].collected,true);assert.equal(restored.stars[0].collected,true);assert.equal(restored.elapsed,75);assert.equal(restored.deaths,2);assert.equal(restored.restoreCheckpoint({...s,version:2}),false);
});
test('the boss is an arena encounter with three phases rather than a repeated approach route',()=>{const l=LEVELS[15],g=new Game(l);assert.equal(l.bossPhases,true);assert.equal(l.sections.length,3);assert.equal(g.objects.length,0);assert.equal(g.boss.maxHp,16);assert.ok(l.width<2000);g.boss.hp=0;assert.equal(g.objectiveComplete,true);});
// Every jump is exercised with the actual long-route collision geometry.
function reachable(level,index){const a=level.platforms[index],b=level.platforms[index+1];const isolated={...level,mode:'geometry',boss:null,objects:[],hazards:[],anchors:[],stars:[],barriers:[],platforms:level.platforms.map(p=>({...p,special:p.special==='r'?'':p.special}))};
 for(const delay of [-2,-1,.12,.25,.38,.5,.62])for(const fraction of [.15,.4,.7,.9]){const g=new Game(isolated);Object.assign(g.player,{x:a.x+a.w*fraction-12,y:a.y-37,vx:0,vy:0,grounded:true,standing:index});g.invulnerable=100;if(delay!==-2)g.jump();let second=false;for(let n=0;n<400;n++){const dx=b.x+b.w*.5-12-g.player.x;if(delay>=0&&!second&&n*dt>=delay){g.jump();second=true;}g.step(dt,{right:dx>8,left:dx< -8});if(g.player.standing===index+1)return true;if(g.deaths)break;}}return false;
}
// Gravity has deliberate floor gaps that require its ceiling route; its full
// playable route, including pressure and hazards, is exercised in gravity.test.
for(const l of LEVELS.filter(l=>!['puzzle','gravity','glide','grapple','ice','firefly','tower','finale'].includes(l.mode)))test(`long expedition jump geometry: ${l.id} ${l.mode}`,()=>{for(let i=0;i<l.platforms.length-1;i++)assert.ok(reachable(l,i),`${l.id}: ${i} → ${i+1}`);});
