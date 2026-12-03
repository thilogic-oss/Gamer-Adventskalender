import test from 'node:test';
import assert from 'node:assert/strict';
import {SHORT_LEVELS as LEVELS} from '../dist/levels.mjs';
import {shuffledDays,validOrder} from '../dist/adventures.mjs';
import {Game,PHYSICS} from '../dist/engine.mjs';
const dt=1/120;
function tick(g,t,input={}){for(let i=0;i<Math.ceil(t/dt);i++)g.step(dt,input);}
function game(n){return new Game(LEVELS[n-1]);}
function place(g,x,y,extra={}){Object.assign(g.player,{x,y,vx:0,vy:0,grounded:false,jumps:0,...extra});}
function atObject(g,o){place(g,o.x-12,o.y-18);}

test('calendar shuffle is a permutation, never chronological, and accepts a stable saved order',()=>{
 const a=shuffledDays(()=>.4),b=shuffledDays(()=>.4);assert.deepEqual(a,b);assert.ok(validOrder(a));assert.notDeepEqual(a,Array.from({length:24},(_,i)=>i+1));assert.equal(validOrder(Array(24).fill(1)),false);assert.equal(validOrder([...a.slice(0,23),25]),false);
});
test('every day has distinct gameplay, mission and keepsake; all stars occupy different locations',()=>{
 assert.equal(new Set(LEVELS.map(l=>l.mode)).size,24);assert.equal(new Set(LEVELS.map(l=>l.reward)).size,24);
 for(const l of LEVELS){assert.ok(l.objective&&l.ability&&l.intro);assert.equal(l.stars.length,3);assert.equal(new Set(l.stars.map(s=>`${s.x},${s.y}`)).size,3,`duplicate stars in ${l.id}`);for(const s of l.stars){assert.ok(s.x>=0&&s.x<l.width);assert.ok(s.y>=0&&s.y<l.height);}for(const p of l.platforms)if(p.checkpoint){assert.equal(p.phase,0);assert.equal(p.special,'');}}
 for(const pair of [0,1,2]){const plates=LEVELS[16].plates.filter(p=>p.pair===pair);assert.equal(plates.length,2);assert.ok(Math.abs(plates[0].x-plates[1].x)>90);}
});
test('dash seals resist ordinary contact and break during a real dash',()=>{
 const g=game(1),o=g.objects[0];atObject(g,o);g.step(dt);assert.equal(o.collected,false);place(g,o.x-85,o.y-18,{face:1});assert.equal(g.useAbility(),true);assert.equal(g.useAbility(),false);tick(g,.15,{right:true});assert.equal(o.collected,true);assert.equal(g.status().count,1);
});
test('portal pairs preserve the player and count both distinct routes',()=>{
 const g=game(2);for(const id of [0,2]){const p=g.portals.find(p=>p.id===id);g.portalCooldown=0;atObject(g,p);g.step(dt);const dest=g.portals.find(a=>a.id===p.to);assert.equal(g.player.x,dest.x);assert.ok(g.portalCooldown>0);}assert.equal(g.status().count,2);assert.equal(g.objectiveComplete,true);
});
test('the avalanche advances and respawns fairly behind the current checkpoint',()=>{
 const g=game(3);const x=g.storm;tick(g,.5);assert.ok(g.storm>x);g.invulnerable=0;g.storm=g.player.x+1;g.step(dt);assert.equal(g.deaths,1);assert.ok(g.storm<g.player.x-300);
});
test('gravity flip reaches the ceiling rune, then restores floor walking',()=>{
 const g=game(4);place(g,478,300);g.useAbility();tick(g,1);assert.equal(g.gravity,-1);assert.equal(g.player.y,145);assert.equal(g.objects[0].collected,true);place(g,1188,300);g.useAbility();tick(g,1);assert.equal(g.gravity,1);assert.equal(g.player.y+37,550);assert.equal(g.objects[1].collected,true);
});
test('the sled accelerates without movement input and the brake reduces speed',()=>{
 const g=game(5);tick(g,.5);assert.ok(g.player.x>100);const speed=g.player.vx;g.useAbility();tick(g,.3);assert.ok(g.player.vx<speed);
});
test('rewind moves through recorded history instead of restarting the whole level',()=>{
 const g=game(6);tick(g,.4,{right:true});const x=g.player.x,elapsed=g.elapsed;assert.ok(g.history.length>30);g.useAbility();tick(g,.08);assert.ok(g.player.x<x-15);assert.ok(g.elapsed>elapsed);assert.equal(g.deaths,0);
});
test('pogo guard collision produces a bounce and removes that guard',()=>{
 const g=game(7),h=g.hazards[0];place(g,h.x-12,h.y-65,{vy:200});tick(g,.13);assert.equal(h.dead,true);assert.equal(g.guardHits,1);assert.ok(g.player.vy<0);
});
test('snowballs hit a target from the side; contact alone does not collect it',()=>{
 const g=game(8),o=g.objects[0];atObject(g,o);g.step(dt);assert.equal(o.collected,false);place(g,o.x-140,o.y-17,{face:1});g.useAbility();tick(g,.4);assert.equal(o.collected,true);
});
test('opening the glider slows the fall and updrafts provide lift',()=>{
 const g=game(9),u=g.level.updrafts[0];place(g,u.x+10,250,{vy:400});g.useAbility();tick(g,.35);assert.ok(g.player.vy<0);g.useAbility();assert.equal(g.glide,false);
});
test('rhythm hold freezes platform state while the player can still move',()=>{
 const g=game(10),p=g.platforms.find(p=>p.special==='r');const beat=g.rhythmBeat,active=g.platformActive(p),x=g.player.x;g.useAbility();tick(g,.5,{right:true});assert.equal(g.rhythmBeat,beat);assert.equal(g.platformActive(p),active);assert.ok(g.player.x>x);tick(g,1);assert.ok(g.rhythmBeat>beat);
});
test('the key mission stays locked until all three keys are actually collected',()=>{
 const g=game(11);assert.equal(g.objectiveComplete,false);for(const o of g.objects){atObject(g,o);g.step(dt);}assert.equal(g.status().count,3);assert.equal(g.objectiveComplete,true);
});
test('grappling attaches to an anchor and pulls the player toward it',()=>{
 const g=game(12),a=g.anchors[0];place(g,a.x-150,a.y+120);const before=Math.hypot(g.player.x-a.x,g.player.y-a.y);g.useAbility();assert.equal(g.hook.id,a.id);tick(g,.2);assert.ok(Math.hypot(g.player.x-a.x,g.player.y-a.y)<before);assert.equal(g.usedAnchors.size,1);
});
test('cloaking clears the stealth alarm and prevents detection',()=>{
 const g=game(13),h=g.hazards[0];g.step(dt);place(g,h.x+(h.facing||1)*90-12,h.y+35);tick(g,.2);assert.ok(g.alarm>0);g.useAbility();tick(g,.2);assert.equal(g.alarm,0);assert.ok(g.cloak>0);
});
test('a magnetic field lifts Lumi toward a magnet and can be turned off',()=>{
 const g=game(14),a=g.anchors[0];place(g,a.x-100,a.y+100);g.useAbility();tick(g,.2);assert.equal(g.magnetic,true);assert.ok(g.player.vy<0);g.useAbility();assert.equal(g.magnetic,false);
});
test('ice bridges are collidable, limited to four charges and reset jumps',()=>{
 const g=game(15),count=g.platforms.length;place(g,300,250,{vy:200,jumps:2});g.useAbility();tick(g,.15);assert.equal(g.platforms.length,count+1);assert.equal(g.iceCharges,3);assert.equal(g.iceBuilt,1);assert.equal(g.player.jumps,0);assert.equal(g.player.grounded,true);
});
test('boss damage is caused by projectiles and the exit requires victory',()=>{
 const g=game(16);g.invulnerable=100;place(g,440,528,{grounded:true,face:1});assert.equal(g.objectiveComplete,false);for(let n=0;n<18&&g.boss.hp>0;n++){g.useAbility();tick(g,.38);}assert.equal(g.boss.hp,0);assert.equal(g.objectiveComplete,true);
});
test('a stationary echo solves three distinct two-plate puzzles',()=>{
 const g=game(17);for(const pair of [0,1,2]){const [a,b]=g.plates.filter(a=>a.pair===pair);place(g,a.x-12,a.y-5,{grounded:true});g.cooldown=0;g.useAbility();place(g,b.x-12,b.y-5,{grounded:true});g.step(dt);assert.ok(g.solvedPairs.has(pair));}assert.equal(g.objectiveComplete,true);
});
test('fireflies join only when called and remain rescued after a fall',()=>{
 const g=game(18);atObject(g,g.objects[0]);g.step(dt);assert.equal(g.objects[0].collected,false);g.useAbility();assert.equal(g.objects[0].collected,true);g.die();assert.equal(g.objects[0].collected,true);
});
test('underwater swimming can repeat; air bubbles restore oxygen',()=>{
 const g=game(19);place(g,100,200);for(let n=0;n<4;n++){g.jump();tick(g,.08);}assert.ok(g.player.vy<0);assert.ok(g.player.jumps>=4);const a=g.level.air[0];place(g,a.x-12,a.y-18);g.oxygen=4;tick(g,.35);assert.ok(g.oxygen>7);
});
test('the descent uses a tall world and a mid-air stomp accelerates the fall',()=>{
 const g=game(20);assert.ok(g.level.height>3000);place(g,500,900);g.useAbility();g.step(dt);assert.ok(g.player.vy>900);assert.equal(g.deaths,0);
});
test('time stop freezes the laser clock while Lumi keeps moving',()=>{
 const g=game(21),t=g.worldTime,x=g.player.x;g.useAbility();tick(g,.3,{right:true});assert.equal(g.worldTime,t);assert.ok(g.player.x>x);assert.ok(g.freeze>0);assert.ok(g.cooldown>g.freeze);
});
test('the vertical tower has rising lava and reachable anchors above Lumi',()=>{
 const g=game(22),lava=g.lava;tick(g,.3);assert.ok(g.lava<lava);g.useAbility();assert.ok(g.hook);assert.ok(g.hook.y<g.player.y);
});
test('a dark-world flare lights a nearby beacon and remains on for several seconds',()=>{
 const g=game(23),o=g.objects[0];atObject(g,o);g.step(dt);assert.equal(o.collected,false);g.useAbility();assert.equal(o.collected,true);assert.ok(g.flare>3);assert.equal(g.status().count,1);
});
test('the finale changes abilities by chapter and needs all bells plus the boss',()=>{
 const g=game(24);assert.equal(g.activeAbility,'dash');g.player.x=g.level.width*.5;assert.equal(g.activeAbility,'grapple');g.player.x=g.level.width*.8;assert.equal(g.activeAbility,'blaster');for(const o of g.objects){atObject(g,o);g.step(dt);}assert.equal(g.status().count,3);assert.equal(g.objectiveComplete,false);g.invulnerable=100;place(g,g.boss.x-250,g.level.goal.y-37,{face:1,grounded:true});for(let n=0;n<20&&g.boss.hp>0;n++){g.useAbility();tick(g,.4);}assert.equal(g.boss.hp,0);assert.equal(g.objectiveComplete,true);
});
test('mission completion is enforced at the lantern, and victory fires only once',()=>{
 let wins=0;const g=new Game(LEVELS[0],{win:()=>wins++});place(g,g.level.goal.x,g.level.goal.y-37);g.step(dt);assert.equal(wins,0);for(const o of g.objects){place(g,o.x-85,o.y-18,{face:1});g.cooldown=0;g.useAbility();tick(g,.15,{right:true});}place(g,g.level.goal.x,g.level.goal.y-37);g.step(dt);tick(g,.5);assert.equal(wins,1);
});

// Test route geometry separately from enemies, mission gates and timed states.
// This validates jump trajectories on the actual remixed routes in both directions.
function reachable(level,index){const a=level.platforms[index],b=level.platforms[index+1];
 for(const delay of [-2,-1,.12,.25,.38,.5,.62])for(const fraction of [.15,.4,.7,.9]){
  const l={...level,mode:'geometry',boss:null,objects:[],hazards:[],portals:[],plates:[],stars:[],platforms:level.platforms.map(p=>({...p,special:p.special==='r'?'':p.special}))};
  const g=new Game(l);place(g,a.x+a.w*fraction-12,a.y-37,{grounded:true,standing:index});g.invulnerable=100;if(delay!==-2)g.jump();let second=false;
  for(let n=0;n<400;n++){const target=b.x+b.w*.5-12,dx=target-g.player.x;if(delay>=0&&!second&&n*dt>=delay){g.jump();second=true;}g.step(dt,{right:dx>8,left:dx< -8});if(g.player.standing===index+1)return true;if(g.deaths)break;}
 }return false;
}
for(const l of LEVELS)test(`remixed route geometry is traversable: ${l.id} ${l.mode}`,()=>{for(let i=0;i<l.platforms.length-1;i++)assert.ok(reachable(l,i),`${l.id}: ${i} → ${i+1}`);});
