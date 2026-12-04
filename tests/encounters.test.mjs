import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS} from '../dist/levels.mjs';
import {Game} from '../dist/engine.mjs';
import {crossing} from '../scripts/route-checker.mjs';
const dt=1/120;
const tick=(g,t,input={})=>{for(let i=0;i<Math.ceil(t/dt);i++)g.step(dt,input);};
test('a chapter exit cannot strand a missed mission object behind a new checkpoint',()=>{
 const g=new Game(LEVELS[0]),end=g.level.platforms[g.level.sections[0].last],start={...g.checkpoint};Object.assign(g.player,{x:end.x+end.w/2,y:end.y-37,vy:1,vx:0});g.step(dt);assert.deepEqual(g.checkpoint,start);
 for(const o of g.objects.filter(o=>o.section===0))o.collected=true;g.step(dt);assert.equal(g.checkpoint.x,end.x+end.w/2);
});
for(const l of LEVELS.filter(l=>['glide','grapple','ice','tower','finale','firefly'].includes(l.mode)))test(`capability-aware route and return paths: ${l.id} ${l.mode}`,()=>{
 const pairs=[];if(l.mode==='firefly'){for(const s of l.sections){pairs.push([0,s.first],[s.first,0]);for(let i=s.first;i<s.last;i++)pairs.push([i,i+1],[i+1,i]);}}else for(let i=0;i<l.platforms.length-1;i++)pairs.push([i,i+1]);
 for(const [a,b]of pairs)assert.ok(crossing(l,a,b,l.abilityStages?.[l.platforms[b].section]||l.mode),`${a} -> ${b}`);
});
test('flight, hooks and bridge building are necessary to cross their first canyon',()=>{for(const day of [9,12,15])assert.equal(crossing(LEVELS[day-1],0,1,'geometry'),null,`day ${day}`);});
test('time capsules must actually return to their anchor through recorded movement',()=>{
 const g=new Game(LEVELS[5]);for(let i=0;i<600&&!g.pendingCapsule;i++)g.step(dt,{right:true});assert.ok(g.pendingCapsule);assert.equal(g.objects[0].collected,false);assert.equal(g.useAbility(),true);
 for(let i=0;i<160&&!g.objects[0].collected&&!g.deaths;i++)g.step(dt);
 assert.equal(g.deaths,0);assert.equal(g.objects[0].collected,true);assert.ok(g.player.x<=g.objects[0].returnX+35);
 const slow=new Game(LEVELS[5]);for(let i=0;i<600&&!slow.pendingCapsule;i++)slow.step(dt,{right:true});tick(slow,1.5);assert.equal(slow.deaths,1);assert.equal(slow.objects[0].collected,false);
});
test('ice built on safe ground cannot satisfy a canyon mission; real bridges survive checkpoints',()=>{
 const g=new Game(LEVELS[14]);g.useAbility();assert.equal(g.iceBuilt,1);assert.equal(g.status().count,0);const zone=g.level.buildZones[0];g.cooldown=0;Object.assign(g.player,{x:(zone.x+zone.end)/2,y:300,grounded:false});g.useAbility();assert.equal(g.status().count,1);const restored=new Game(g.level);assert.equal(restored.restoreCheckpoint(g.checkpointState()),true);assert.equal(restored.status().count,1);
});
test('patrols catch an exposed fox, while cover and timed cloaking protect it',()=>{
 const base=LEVELS[12],h=base.hazards.find(h=>h.kind==='sentry');
 function setup(){const g=new Game(base);g.hazards=[{...h,id:0}];g.worldTime=Math.PI*1.5/.7;g.invulnerable=0;Object.assign(g.player,{x:h.x-85,y:h.y+43,vx:0,vy:0});return g;}
 const exposed=setup();tick(exposed,.4);assert.equal(exposed.deaths,1);
 const cloaked=setup();cloaked.useAbility();tick(cloaked,.4);assert.equal(cloaked.deaths,0);
 const covered=setup(),r=base.covers[0];Object.assign(covered.player,{x:r.x+30,y:r.y+83});tick(covered,.4);assert.equal(covered.deaths,0);assert.equal(covered.alarm,0);
});
test('a pulse telegraphs before firing, and holding the beat delays it',()=>{
 const l=LEVELS[9],source=l.hazards.find(h=>h.kind==='pulse');
 function setup(){const g=new Game(l);g.hazards=[{...source,offset:0}];g.rhythmBeat=source.period-.25;g.invulnerable=0;Object.assign(g.player,{x:source.x+5,y:source.y+20,vx:0,vy:0});return g;}
 const held=setup();held.useAbility();tick(held,.35);assert.equal(held.deaths,0);assert.equal(held.hazards[0].warning,true);
 const ordinary=setup();tick(ordinary,.35);assert.equal(ordinary.deaths,1);
});
test('dash walls demand a dash, while speed gates demand braking in advance',()=>{
 const dash=new Game(LEVELS[0]),wall=dash.hazards.find(h=>h.kind==='dashwall');dash.invulnerable=0;Object.assign(dash.player,{x:wall.x+4,y:wall.y+wall.h-70});dash.step(dt);assert.equal(dash.deaths,1);
 const pass=new Game(LEVELS[0]);pass.invulnerable=0;Object.assign(pass.player,{x:wall.x+4,y:wall.y+wall.h-70});pass.useAbility();pass.step(dt);assert.equal(pass.deaths,0);
 const sled=new Game(LEVELS[4]),gate=sled.hazards.find(h=>h.kind==='speedgate');sled.invulnerable=0;Object.assign(sled.player,{x:gate.x+5,y:gate.y+40,vx:380});sled.step(dt);assert.equal(sled.deaths,1);
 const slow=new Game(LEVELS[4]);slow.invulnerable=0;Object.assign(slow.player,{x:gate.x+5,y:gate.y+40,vx:150});slow.brake=1;slow.step(dt);assert.equal(slow.deaths,0);
});
test('boss armor, vulnerability windows and late-phase attacks are real gameplay states',()=>{
 const g=new Game(LEVELS[15]);g.invulnerable=100;g.step(dt);assert.equal(g.boss.armored,true);let hp=g.boss.hp;
 g.projectiles.push({x:g.boss.x,y:g.boss.y,vx:0,vy:0,life:1,friendly:true});g.step(dt);assert.equal(g.boss.hp,hp);
 g.worldTime=2.5;g.projectiles=[];g.projectiles.push({x:g.boss.x,y:g.boss.y,vx:0,vy:0,life:1,friendly:true});g.step(dt);assert.equal(g.boss.hp,hp-1);
 g.boss.hp=9;g.step(dt);assert.equal(g.section.index,1);g.boss.hp=3;g.boss.shot=0;g.step(dt);assert.equal(g.section.index,2);assert.ok(g.projectiles.some(p=>p.wave));assert.ok(g.projectiles.some(p=>p.icicle&&p.warmup>0));
});
test('the finale changes between five abilities by encounter, not by arbitrary horizontal fractions',()=>{const g=new Game(LEVELS[23]);for(const [i,mode]of ['dash','glide','grapple','ice','blaster'].entries()){g.player.x=g.level.sections[i].startX+10;assert.equal(g.activeAbility,mode);}assert.ok(g.level.buildZones.length);assert.ok(g.level.updrafts.length);assert.ok(g.level.anchors.length);});
test('solid sluices block swimming through rock and fresh air restores a limited oxygen supply',()=>{
 const g=new Game(LEVELS[18]),wall=g.level.solidWalls[0];Object.assign(g.player,{x:wall.x-26,y:200,vx:225});g.step(dt,{right:true});assert.ok(g.player.x+25<=wall.x+.01);assert.equal(g.oxygen<15,true);g.oxygen=2;const air=g.level.air[0];Object.assign(g.player,{x:air.x-12,y:air.y-18,vx:0,vy:0});tick(g,.5);assert.ok(g.oxygen>2);
});
test('all four swimming basins can be completed through their actual sluices, currents and air pockets',()=>{
 const g=new Game(LEVELS[18]),waypoints=[];for(let s=0;s<4;s++){const x=s*2000;waypoints.push([x+510,505],[x+780,505],[x+1020,450],[x+1190,220],[x+1500,190],[x+1630,180],[x+1680,210]);}waypoints.push([g.level.goal.x-12,615]);let index=0;
 for(let frame=0;frame<120*180&&!g.finished&&!g.deaths;frame++){
  const [x,y]=waypoints[index],p=g.player,dy=y-(p.y+18),dx=x-p.x;
  if(dy< -12&&frame%26===0)g.jump();if(dy< -90&&g.cooldown<=0)g.useAbility();
  const waitForDepth=Math.abs(dy)>130&&Math.abs(dx)<160;
  g.step(dt,{right:!waitForDepth&&dx>12,left:!waitForDepth&&dx< -12});
  const airStop=[2,5].includes(index%7),pearlStop=index%7===6;if(Math.abs(g.player.x-x)<(airStop||pearlStop?20:48)&&Math.abs(g.player.y+18-y)<(airStop||pearlStop?24:55)&&(!airStop||g.oxygen>=13)&&(!pearlStop||g.objects[Math.floor(index/7)].collected)&&index<waypoints.length-1)index++;
 }
 assert.equal(g.deaths,0,`failed at basin waypoint ${index}: ${g.player.x}, ${g.player.y}`);assert.equal(g.finished,true,`stuck at waypoint ${index}: ${g.player.x}, ${g.player.y}`);assert.equal(g.objects.filter(o=>o.collected).length,4);
});
