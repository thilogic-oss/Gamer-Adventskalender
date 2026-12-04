import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS} from '../dist/levels.mjs';
import {Game} from '../dist/engine.mjs';

const level=LEVELS[3], dt=1/120;
function tick(game,seconds,input={}){for(let i=0;i<Math.ceil(seconds/dt);i++)game.step(dt,input);}

test('the gravity adventure is completable with flips and jumps, under live pressure and spikes',()=>{
 const g=new Game(level),up=new Set(),down=new Set(),jumped=new Set();let flips=0,checkpoints=0,minGap=Infinity;
 g.callbacks.checkpoint=()=>checkpoints++;
 for(let frame=0;frame<120*100&&!g.finished&&!g.deaths;frame++){
  const cell=Math.floor(g.player.x/1200),local=g.player.x-cell*1200;
  if(cell<16){
   if(local>=160&&!up.has(cell)&&g.useAbility()){up.add(cell);flips++;}
   if(local>=620&&up.has(cell)&&!down.has(cell)&&g.useAbility()){down.add(cell);flips++;}
   if(cell>=8&&local>=995&&local<1100&&g.player.grounded&&!jumped.has(cell)){g.jump();jumped.add(cell);}
  }
  g.step(dt,{right:true});minGap=Math.min(minGap,g.player.x-g.rift);
 }
 assert.equal(g.deaths,0,`died at ${g.player.x}, ${g.player.y}; runes ${g.status().count}`);
 assert.equal(g.finished,true,`stuck at ${g.player.x}, ${g.player.y}; runes ${g.status().count}`);
 assert.equal(g.status().count,32);assert.equal(flips,32);assert.equal(jumped.size,8);
 assert.ok(checkpoints>=15);assert.ok(minGap>200);assert.ok(g.elapsed>60&&g.elapsed<85);
});

test('the rift catches an idle player and respawns behind a safe checkpoint',()=>{
 const g=new Game(level);tick(g,8);assert.ok(g.deaths>=1);assert.ok(g.rift<g.player.x-400);
 assert.equal(g.gravity,1);assert.equal(g.player.y,513);assert.ok(g.riftGrace>0);
 const advanced=new Game(level),floor=level.platforms.find(p=>p.checkpoint&&p.section===2);
 advanced.checkpoint={x:floor.x+floor.w/2,y:floor.y};advanced.spawn();
 tick(advanced,7);assert.equal(advanced.deaths,1);assert.equal(advanced.player.x,advanced.checkpoint.x);assert.ok(advanced.rift<advanced.checkpoint.x-400);
});

test('neither the ceiling nor the floor can be traversed by just holding right',()=>{
 const floor=new Game(level);tick(floor,4,{right:true});assert.ok(floor.deaths>0);
 const ceiling=new Game(level);tick(ceiling,.4,{right:true});ceiling.useAbility();tick(ceiling,4,{right:true});assert.ok(ceiling.deaths>0);
 for(let i=1;i<level.ceilings.length;i++)assert.ok(level.ceilings[i].x-(level.ceilings[i-1].x+level.ceilings[i-1].w)>=500);
});

test('floor and ceiling spikes kill on contact but can be crossed through the other lane',()=>{
 for(const side of ['floor','ceiling']){
  const g=new Game(level),spike=g.hazards.find(h=>h.kind==='spikes'&&h.side===side);
  g.invulnerable=0;g.player.x=spike.x+10;g.player.y=spike.y;g.step(dt);assert.equal(g.deaths,1,side);
  const safe=new Game(level);safe.invulnerable=0;safe.player.x=spike.x+10;safe.player.y=side==='floor'?250:400;safe.step(dt);assert.equal(safe.deaths,0,side);
 }
});

test('new gravity checkpoints resume fairly and reject the obsolete continuous-ceiling route',()=>{
 const g=new Game(level),floor=level.platforms.find(p=>p.checkpoint&&p.section===1);
 g.checkpoint={x:floor.x+floor.w/2,y:floor.y};g.objects[0].collected=true;g.elapsed=25;
 const save=g.checkpointState(),restored=new Game(level);
 assert.equal(restored.restoreCheckpoint(save),true);assert.equal(restored.objects[0].collected,true);assert.equal(restored.elapsed,25);
 assert.equal(restored.gravity,1);assert.ok(restored.rift<restored.player.x-600);
 assert.equal(restored.restoreCheckpoint({...save,routeVersion:undefined}),false);
});
