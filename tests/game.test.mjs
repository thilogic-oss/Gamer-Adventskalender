import test from 'node:test';
import assert from 'node:assert/strict';
import {BASE_LEVELS as LEVELS,adventState} from '../dist/levels.mjs';
import {Game,PHYSICS} from '../dist/engine.mjs';
const dt=1/120;
function step(g,seconds,input={}){for(let i=0;i<seconds/dt;i++)g.step(dt,input);}

test('Berlin midnight unlocks one new door, including UTC date boundaries',()=>{
 assert.equal(adventState(new Date('2026-11-30T22:59:59Z')).unlocked,1);
 assert.equal(adventState(new Date('2026-12-01T22:59:59Z')).unlocked,1);
 assert.equal(adventState(new Date('2026-12-01T23:00:00Z')).unlocked,2);
 assert.equal(adventState(new Date('2026-12-03T11:00:00Z')).unlocked,3);
 assert.equal(adventState(new Date('2026-12-23T23:00:00Z')).unlocked,24);
 assert.equal(adventState(new Date('2026-12-30T23:00:00Z')).unlocked,24);
 assert.equal(adventState(new Date('2026-12-31T23:00:00Z')).year,2027);
 assert.equal(adventState(new Date('2026-12-31T23:00:00Z')).unlocked,1);
});
test('24 distinct levels have 72 stars and safe neutral checkpoints',()=>{
 assert.equal(LEVELS.length,24);assert.equal(new Set(LEVELS.map(l=>l.title)).size,24);
 assert.equal(new Set(LEVELS.map(l=>JSON.stringify(l.platforms))).size,24);
 assert.equal(LEVELS.flatMap(l=>l.stars).length,72);
 for(const l of LEVELS){assert.equal(l.platforms[0].phase,0);assert.equal(l.platforms.at(-1).phase,0);for(const p of l.platforms)if(p.checkpoint)assert.equal(p.phase,0);assert.ok(l.goal.x>l.platforms.at(-1).x);}
});
test('jump and double jump are available, a third jump is rejected',()=>{
 const g=new Game(LEVELS[0]);g.jump();g.step(dt);assert.ok(g.player.vy<0);assert.equal(g.player.jumps,1);
 step(g,.12);g.jump();g.step(dt);assert.equal(g.player.jumps,2);const vy=g.player.vy;g.jump();g.step(dt);assert.equal(g.player.jumps,2);assert.ok(g.player.vy>vy);
});
test('landing depends on the selected light world',()=>{
 const level=LEVELS[0];const p=level.platforms[2];
 const g=new Game(level);g.player.x=p.x+20;g.player.y=p.y-80;g.player.vy=100;g.player.grounded=false;g.phase=2;step(g,.3);assert.ok(g.player.y+g.player.h>p.y+5);
 g.player.x=p.x+20;g.player.y=p.y-80;g.player.vy=100;g.player.grounded=false;g.switchPhase();step(g,.3);assert.equal(g.player.y+g.player.h,p.y);
});
test('checkpoints survive falls and collected stars stay collected',()=>{
 const g=new Game(LEVELS[0]);const a=g.platforms[4];g.player.x=a.x+20;g.player.y=a.y-g.player.h-1;g.player.vy=100;step(g,.025);assert.equal(g.checkpoint.x,a.x+a.w/2);
 const s=g.stars[0];g.player.x=s.x-12;g.player.y=s.y-18;g.step(dt);assert.equal(s.collected,true);g.player.y=900;g.step(dt);assert.equal(g.deaths,1);assert.equal(g.player.x,g.checkpoint.x);assert.equal(g.stars[0].collected,true);
});
test('bounce pads launch Lumi and crumbling clouds restore',()=>{
 const bounce=new Game(LEVELS[8]);const b=bounce.platforms.find(p=>p.special==='b');bounce.player.x=b.x+20;bounce.player.y=b.y-bounce.player.h-.5;bounce.player.vy=100;bounce.step(dt);assert.equal(bounce.player.vy,-PHYSICS.bounce);
 const crumble=new Game(LEVELS[12]);const c=crumble.platforms.find(p=>p.special==='c');crumble.phase=c.phase||1;crumble.player.x=c.x+20;crumble.player.y=c.y-crumble.player.h-.5;crumble.player.vy=100;crumble.step(dt);assert.ok(c.crumble>0);step(crumble,.7);assert.ok(c.restore>0);step(crumble,2.4);assert.equal(c.restore,0);
});
test('the goal reports a win exactly once; reload resets the run',()=>{
 let wins=0;const g=new Game(LEVELS[0],{win:()=>wins++});g.player.x=g.level.goal.x;g.player.y=g.level.goal.y-g.player.h;g.step(dt);step(g,.5);assert.equal(wins,1);assert.equal(g.finished,true);g.load(LEVELS[1]);assert.equal(g.finished,false);assert.equal(g.level.id,2);assert.equal(g.elapsed,0);
});

// Simulate actual collision/physics for every successive route segment.
// Multiple launch and double-jump timings cover moving islands and bounce pads.
function canReach(level,index){
 for(const delay of [.16,.25,.34,.43,.52,-1])for(const offset of [28,48,70]){
  const g=new Game(level),a=g.platforms[index],b=g.platforms[index+1];
  Object.assign(g.player,{x:a.x+a.w-offset,y:a.y-PHYSICS.height,vx:PHYSICS.speed,vy:0,grounded:true,standing:index});g.phase=a.phase||1;
  if(a.special==='b')g.step(dt);else {g.jump();g.step(dt,{right:true});}
  let double=false;
  for(let n=0;n<360;n++){
   const p=g.player;
   if(b.phase&&g.phase!==b.phase&&n>1)g.switchPhase();
   if(!double&&delay>=0&&n*dt>=delay){g.jump();double=true;}
   const target=b.x+b.w*.45-12;const dx=target-p.x;
   g.step(dt,{right:dx>8,left:dx< -8});
   if(g.player.standing===index+1)return true;
   if(g.deaths||p.y>820)break;
  }
 }
 return false;
}
for(const level of LEVELS)test(`all jumps are reachable in door ${level.id}: ${level.title}`,()=>{
 for(let i=0;i<level.platforms.length-1;i++)assert.ok(canReach(level,i),`Unreachable transition ${i} → ${i+1}`);
});
