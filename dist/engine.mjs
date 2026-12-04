import {resolveWalls,collectTimeCapsule,tickCapsule,updateEncounterHazard,updateBossPhases} from './encounter-rules.mjs?v=4';
export const PHYSICS={speed:285,acceleration:2100,gravity:1650,jump:625,doubleJump:565,bounce:880,width:25,height:37};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export class Game{
 constructor(level,callbacks={}){this.callbacks=callbacks;this.load(level);}
 load(level){
  this.level=level;this.mode=level.mode||'classic';this.platforms=level.platforms.map(p=>({...p,baseX:p.x,baseY:p.y,previousX:p.x,crumble:0,restore:0}));this.stars=level.stars.map(s=>({...s,collected:false}));this.objects=(level.objects||[]).map(o=>({...o,collected:false}));this.hazards=(level.hazards||[]).map(o=>({...o,dead:false}));this.portals=level.portals||[];this.anchors=level.anchors||[];this.plates=level.plates||[];this.boss=level.boss?{...level.boss,baseY:level.boss.y,hit:0,shot:1.6}:null;
  this.phase=1;this.gravity=1;this.elapsed=0;this.worldTime=0;this.deaths=0;this.finished=false;this.particles=[];this.projectiles=[];this.history=[];this.visitedPortals=new Set();this.usedAnchors=new Set();this.builtZones=new Set();this.solvedPairs=new Set();this.iceBuilt=0;this.guardHits=0;this.cooldown=0;this.phaseFlash=0;this.freeze=0;this.rhythmHeld=0;this.rhythmBeat=0;this.echo=null;this.hook=null;this.lastPortal=null;this.checkpoint=level.spawn?{...level.spawn}:{x:level.platforms[0].x+65,y:level.platforms[0].y};this.spawn();
 }
 spawn(){this.player={x:this.checkpoint.x,y:this.checkpoint.y-PHYSICS.height,vx:0,vy:0,w:25,h:37,grounded:true,jumps:0,coyote:.12,buffer:0,face:1,squash:0,standing:0};this.deathFade=.8;this.invulnerable=.9;this.cooldown=0;this.dash=0;this.cloak=0;this.flare=0;this.glide=false;this.magnetic=false;this.alarm=0;this.oxygen=this.level.oxygenLimit||32;this.iceCharges=4;this.storm=this.checkpoint.x-470;this.lava=this.checkpoint.y+420;this.rewind=0;this.portalCooldown=0;this.hook=null;this.lastHook=null;this.gravity=1;this.history=[];this.projectiles=[];this.pendingCapsule=null;for(const o of this.objects)o.carried=false;this.resetRift();}
 get activeAbility(){if(this.level.abilityStages)return this.level.abilityStages[this.section.index];if(this.mode==='finale'){const r=this.player.x/this.level.width;return r<.34?'dash':r<.69?'grapple':'blaster';}return this.mode;}
 get riftSpeed(){const c=this.level.gravityChallenge;return c?c.speed+this.section.index*c.acceleration:0;}
 get riftSeconds(){return this.level.gravityChallenge?Math.max(0,(this.player.x-this.rift)/this.riftSpeed)+this.riftGrace:0;}
 resetRift(){const c=this.level.gravityChallenge;if(!c)return;this.rift=this.checkpoint.x-c.spawnGap;this.riftGrace=c.grace;this.riftWarned=false;}
 get abilityLabel(){return this.mode==='finale'?({dash:'Sternen-Dash',grapple:'Sternenhaken',blaster:'Schneeball werfen',glide:'Schirm öffnen / schließen',ice:'Eisbrücke erschaffen'})[this.activeAbility]:this.level.ability||'Lichtwechsel';}
 get section(){const sections=this.level.sections;if(!sections?.length)return {index:0,total:1,name:this.level.title,biome:this.level.biome};let index=0;if(this.mode==='boss'&&this.level.bossPhases)return sections[Math.min(2,Math.floor((1-this.boss.hp/this.boss.maxHp)*3))];if(this.level.exploration){const p=this.platforms.reduce((a,b)=>Math.hypot(a.x+a.w/2-this.player.x,a.y-this.player.y)<Math.hypot(b.x+b.w/2-this.player.x,b.y-this.player.y)?a:b);return sections[p.section]||sections[0];}if(this.mode==='descent')index=Math.floor((this.player.y+37-this.level.platforms[0].y)/(this.level.routeVersion===4?9*160:12*165));else if(this.mode==='tower')index=Math.floor((this.level.platforms[0].y-this.player.y-37)/(this.level.routeVersion===4?9*160:12*160));else for(const s of sections)if(this.player.x>=s.startX)index=s.index;return sections[clamp(index,0,sections.length-1)];}
 sectionStatus(index=this.section.index){if(this.mode==='grapple')return {count:this.anchors.filter(a=>a.section===index&&this.usedAnchors.has(a.id)).length,total:this.level.requiredPerSection||3};if(this.level.buildZones?.length&&(this.mode==='ice'||this.level.abilityStages?.[index]==='ice')){const zones=this.level.buildZones.filter(z=>z.section===index),items=this.objects.filter(o=>o.section===index);return {count:zones.filter(z=>this.builtZones.has(z.id)).length+items.filter(o=>o.collected).length,total:zones.length+items.length};}if(this.mode==='ice')return {count:clamp(this.iceBuilt-index*2,0,2),total:2};if(this.mode==='pogo'){const guards=this.hazards.filter(a=>a.kind==='guard'&&a.section===index);return {count:guards.filter(a=>a.dead).length,total:guards.length};}const items=this.objects.filter(o=>o.section===index),boss=this.boss&&index===this.level.sections?.length-1;return {count:items.filter(o=>o.collected).length+(boss?this.boss.maxHp-this.boss.hp:0),total:items.length+(boss?this.boss.maxHp:0)};}
 sectionComplete(index){const s=this.sectionStatus(index);return s.count>=s.total;}
 checkpointState(){return {version:3,routeVersion:this.level.routeVersion||1,kind:'platformer',checkpoint:{...this.checkpoint},elapsed:this.elapsed,deaths:this.deaths,objects:this.objects.filter(o=>o.collected).map(o=>o.id),stars:this.stars.filter(o=>o.collected).map(o=>o.id),hazards:this.hazards.filter(o=>o.dead).map(o=>o.id),anchors:[...this.usedAnchors],builtZones:[...this.builtZones],iceBuilt:this.iceBuilt,guardHits:this.guardHits,bossHP:this.boss?.hp};}
 restoreCheckpoint(s){if(this.level.routeVersion&&s?.routeVersion!==this.level.routeVersion)return false;if(s?.version!==3||s.kind!=='platformer'||!s.checkpoint||!Number.isFinite(s.checkpoint.x)||!Number.isFinite(s.checkpoint.y)||s.checkpoint.x<0||s.checkpoint.x>this.level.width||s.checkpoint.y<0||s.checkpoint.y>this.level.height)return false;this.checkpoint={...s.checkpoint};this.spawn();for(const o of this.objects)o.collected=s.objects?.includes(o.id)||false;for(const o of this.stars)o.collected=s.stars?.includes(o.id)||false;for(const o of this.hazards)o.dead=s.hazards?.includes(o.id)||false;this.usedAnchors=new Set((s.anchors||[]).filter(id=>this.anchors.some(a=>a.id===id)));this.builtZones=new Set((s.builtZones||[]).filter(id=>this.level.buildZones?.some(z=>z.id===id)));this.iceBuilt=Math.max(0,Number(s.iceBuilt)||0);this.guardHits=Math.max(0,Number(s.guardHits)||0);if(this.boss&&Number.isFinite(s.bossHP))this.boss.hp=clamp(s.bossHP,0,this.boss.maxHp);this.elapsed=Math.max(0,Number(s.elapsed)||0);this.deaths=Math.max(0,Number(s.deaths)||0);return true;}
 jump(){if(this.finished)return;this.player.buffer=.13;}
 switchPhase(){if(this.finished)return;this.phase=3-this.phase;this.phaseFlash=1;this.burst(this.player.x+12,this.player.y+18,this.phase===1?'#9ae8ee':'#f4cb7c',18);this.callbacks.phase?.(this.phase);}
 useAbility(){
  if(this.finished)return false;const p=this.player,m=this.activeAbility;
  if(['grapple','tower'].includes(m)&&this.hook){this.hook=null;p.vy=-430;this.cooldown=.15;return true;}
  if(this.cooldown>0)return false;const center={x:p.x+12,y:p.y+18};
  if(['dash','chase'].includes(m)){this.dash=.19;this.cooldown=.75;p.vx=p.face*780;p.vy=0;this.burst(center.x,center.y,'#9de9ef',18);}
  else if(m==='gravity'){this.gravity*=-1;p.vy=this.gravity*160;p.grounded=false;p.jumps=0;this.cooldown=.25;this.phaseFlash=1;}
  else if(m==='portal'){if(!this.lastPortal){this.callbacks.message?.('Laufe zuerst in ein Portal.');return false;}p.x=this.lastPortal.x;p.y=this.lastPortal.y-20;p.vy=-180;this.portalCooldown=1;this.cooldown=1;}
  else if(m==='sled'){this.brake=1.1;this.cooldown=2.2;}
  else if(m==='rewind'){if(this.history.length<15)return false;this.rewind=Math.min(3,this.history.length/120);this.cooldown=5;this.hook=null;}
  else if(['pogo','descent'].includes(m)){p.vy=1050;p.grounded=false;this.cooldown=.35;}
  else if(['blaster','boss'].includes(m)){this.projectiles.push({x:p.x+12+p.face*22,y:p.y+17,vx:p.face*650,vy:0,life:2,friendly:true,r:7});this.cooldown=.25;}
  else if(m==='glide'){this.glide=!this.glide;this.cooldown=.15;}
  else if(m==='rhythm'){this.rhythmHeld=1.2;this.cooldown=3;}
  else if(m==='keys'){this.flare=2;this.cooldown=1;}
  else if(['grapple','tower'].includes(m)){
   const candidates=this.anchors.filter(a=>distance(center,a)<460&&(m==='tower'?a.y<center.y-50&&a.id!==this.lastHook:(a.x-center.x)*p.face>15));const target=candidates.sort((a,b)=>distance(center,a)-distance(center,b))[0];if(!target){this.callbacks.message?.('Komm einem Sternanker etwas näher.');return false;}this.hook=target;this.lastHook=target.id;this.usedAnchors.add(target.id);p.grounded=false;p.jumps=1;p.vy=-250;this.cooldown=.15;
  }
  else if(m==='stealth'){this.cloak=2.7;this.cooldown=5;this.alarm=0;}
  else if(m==='magnet'){this.magnetic=!this.magnetic;this.cooldown=.15;}
  else if(m==='ice'){if(this.iceCharges<=0){this.callbacks.message?.('Eine Laterne füllt deine Eisladungen auf.');return false;}this.platforms.push({x:p.x-55,y:p.y+p.h+9,w:135,h:18,phase:0,special:'ice',id:this.platforms.length,baseX:p.x-55,baseY:p.y+p.h+9,previousX:p.x-55,crumble:0,restore:0,temporary:this.level.iceLifetime||6});for(const zone of this.level.buildZones||[])if(!p.grounded&&p.x>=zone.x&&p.x<=zone.end)this.builtZones.add(zone.id);this.iceCharges--;this.iceBuilt++;this.cooldown=.45;p.vy=Math.min(p.vy,0);p.jumps=0;}
  else if(m==='echo'){this.echo={x:p.x+12,y:p.y+p.h,face:p.face};this.cooldown=.3;this.burst(p.x,p.y,'#c7bdff',15);}
  else if(m==='firefly'){let n=0;for(const o of this.objects)if(!o.collected&&distance(center,o)<180){o.collected=true;n++;this.burst(o.x,o.y,'#e6dd8e',12);}this.cooldown=.5;if(n)this.callbacks.pickup?.(n);}
  else if(m==='swim'){p.vy=-430;this.cooldown=1.2;this.oxygen=Math.min(this.level.oxygenLimit||32,this.oxygen+(this.level.oxygenLimit?0:1));}
  else if(m==='lasers'){this.freeze=2;this.cooldown=5;}
  else if(m==='dark'){this.flare=3.5;this.cooldown=4;for(const o of this.objects)if(!o.collected&&distance(center,o)<185){o.collected=true;this.burst(o.x,o.y,'#f8ce79',25);this.callbacks.pickup?.(1);}}
  else {this.switchPhase();return true;}
  this.callbacks.ability?.(m);return true;
 }
 burst(x,y,color,n=12){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;this.particles.push({x,y,vx:Math.cos(a)*(40+(i*31%100)),vy:Math.sin(a)*(40+(i*17%100)),life:.7,max:.7,color,size:2+i%3});}}
 die(){this.deaths++;this.burst(this.player.x,this.player.y,'#f3d9a1',20);this.spawn();this.callbacks.death?.();}
 status(){
  const collected=this.objects.filter(o=>o.collected).length;
  if(this.mode==='portal')return {count:this.visitedPortals.size,total:2,label:'PORTALPAARE'};
  if(this.mode==='grapple')return {count:this.usedAnchors.size,total:this.level.requiredAnchors||3,label:'STERNANKER'};
  if(this.mode==='ice'&&this.level.buildZones?.length)return {count:this.builtZones.size,total:this.level.buildZones.length,label:'ÜBERBRÜCKTE SCHLUCHTEN'};if(this.mode==='ice')return {count:this.iceBuilt,total:this.level.requiredIce||2,label:'EISBRÜCKEN'};
  if(this.mode==='pogo')return {count:this.guardHits,total:this.level.requiredGuards||3,label:'SCHNEEWÄCHTER'};
  if(this.mode==='echo')return {count:this.solvedPairs.size,total:3,label:'PLATTENPAARE'};
  if(this.mode==='boss')return {count:collected+this.boss.maxHp-this.boss.hp,total:this.objects.length+this.boss.maxHp,label:this.objects.length?'FROSTSIEGEL + KRONE':'BOSSTREFFER'};
  if(this.mode==='finale')return {count:collected+(this.boss.hp<=0?1:0),total:this.objects.length+1,label:'FESTGLOCKEN + WÄCHTER'};
  if(this.objects.length)return {count:collected,total:this.objects.length,label:({dash:'KRISTALLSIEGEL',gravity:'HIMMELSRUNEN',rewind:'UHRFEDERN',blaster:'KRISTALLZIELE',keys:'SCHLÜSSEL',stealth:'MONDMÜNZEN',magnet:'MAGNETKERNE',glide:'WINDGLOCKEN',firefly:'GLÜHWÜRMCHEN',swim:'PERLEN',lasers:'REAKTORKERNE',dark:'LEUCHTFEUER'})[this.mode]||'FUNDSTÜCKE'};
  return {count:0,total:0,label:({chase:'ENTKOMME DER LAWINE',sled:'ERREICHE DAS ZIEL',descent:'FINDE DEN GRUND',tower:'ENTKOMME DER STERNENFLUT',rhythm:'FOLGE DEM TAKT'})[this.mode]||'ERREICHE DIE LATERNE'};
 }
 get objectiveComplete(){const s=this.status();return s.total===0||s.count>=s.total;}
 platformActive(a){return a.restore<=0&&(!a.phase||a.phase===this.phase)&&(a.special!=='r'||((Math.floor(this.rhythmBeat/(this.level.beatPeriods?.[this.section.index]||.65))+a.rhythm)%2===0));}
 advanceParticles(dt){for(const a of this.particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=130*dt;a.life-=dt;}this.particles=this.particles.filter(a=>a.life>0);}
 step(dt,input={}){
  this.advanceParticles(dt);if(this.finished)return;this.elapsed+=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.phaseFlash=Math.max(0,this.phaseFlash-dt*3);this.deathFade=Math.max(0,this.deathFade-dt);this.invulnerable=Math.max(0,this.invulnerable-dt);this.portalCooldown=Math.max(0,this.portalCooldown-dt);this.cloak=Math.max(0,this.cloak-dt);this.flare=Math.max(0,this.flare-dt);this.freeze=Math.max(0,this.freeze-dt);this.rhythmHeld=Math.max(0,this.rhythmHeld-dt);this.brake=Math.max(0,(this.brake||0)-dt);
  const wdt=this.freeze>0?0:dt;this.worldTime+=wdt;if(this.rhythmHeld<=0)this.rhythmBeat+=dt;
  if(tickCapsule(this,dt))return;if(this.rewind>0){for(let i=0;i<3;i++){const snap=this.history.pop();if(snap){Object.assign(this.player,snap);this.gravity=snap.gravity;}}if(tickCapsule(this,0))return;this.rewind-=dt*3;this.burst(this.player.x,this.player.y,'#c7b7f5',1);return;}
  let p=this.player;p.squash=Math.max(0,p.squash-dt*4);this.history.push({x:p.x,y:p.y,vx:p.vx,vy:p.vy,gravity:this.gravity,jumps:p.jumps,grounded:p.grounded});if(this.history.length>360)this.history.shift();
  for(const a of this.platforms){a.previousX=a.x;if(a.special==='m'){a.x=a.baseX+Math.sin(this.worldTime*1.35+a.id)*24;a.y=a.baseY+Math.sin(this.worldTime*1.05+a.id)*12;}if(a.temporary){a.temporary-=dt;if(a.temporary<=0)a.restore=999;}if(a.crumble>0){a.crumble-=dt;if(a.crumble<=0){a.restore=2.2;a.crumble=0;this.burst(a.x+a.w/2,a.y,'#b3cdd0',8);}}else if(a.restore>0)a.restore=Math.max(0,a.restore-dt);}
  const support=this.platforms[p.standing];if(p.grounded&&support?.special==='m')p.x+=support.x-support.previousX;
  const dir=(input.right?1:0)-(input.left?1:0),slippery=['ice','sled'].includes(this.mode),speed=this.mode==='swim'?225:PHYSICS.speed;
  const desired=this.mode==='sled'?(this.brake>0?150:380):dir*speed;const amount=PHYSICS.acceleration*dt*(slippery?.18:p.grounded?1:.7);
  if(this.dash>0){this.dash-=dt;p.vx=p.face*780;p.vy=0;this.burst(p.x+12,p.y+18,'#99e4ed',1);}else p.vx+=clamp(desired-p.vx,-amount,amount);
  if(dir&&this.mode!=='sled')p.face=dir;if(this.mode==='sled')p.face=1;
  if(p.grounded)p.coyote=.11;else p.coyote=Math.max(0,p.coyote-dt);p.buffer=Math.max(0,p.buffer-dt);
  if(p.buffer>0&&(this.mode==='swim'||p.coyote>0||p.jumps<2)){
   p.vy=-(this.mode==='swim'?260:p.coyote>0?PHYSICS.jump:PHYSICS.doubleJump)*this.gravity;p.jumps=p.coyote>0?1:p.jumps+1;p.buffer=0;p.coyote=0;p.grounded=false;p.squash=.7;this.callbacks.jump?.(p.jumps);
  }
  const oldBottom=p.y+p.h,oldTop=p.y,oldX=p.x;const gravity=this.mode==='swim'?260:PHYSICS.gravity;
  if(this.dash<=0)p.vy=clamp(p.vy+gravity*this.gravity*dt,-1000,this.mode==='swim'?180:1000);
  if(this.glide&&p.vy>80)p.vy=80;
  if(this.level.updrafts&&this.glide)for(const u of this.level.updrafts)if(p.x+25>u.x&&p.x<u.x+u.w&&p.y>u.y&&p.y<u.y+u.h)p.vy=Math.max(-260,p.vy-2400*dt);
  if(this.hook){const dx=this.hook.x-(p.x+12),dy=this.hook.y-(p.y+18),d=Math.hypot(dx,dy);p.vx+=dx/Math.max(1,d)*2800*dt;p.vy+=dy/Math.max(1,d)*3100*dt;p.vx=clamp(p.vx,-650,650);p.vy=clamp(p.vy,-760,760);if(d<43){this.hook=null;p.vy=-420;p.jumps=0;}}
  if(this.magnetic){const near=this.anchors.map(a=>({a,d:distance(a,{x:p.x+12,y:p.y+18})})).filter(a=>a.d<230).sort((a,b)=>a.d-b.d)[0];if(near){p.vx+=(near.a.x-(p.x+12))*dt*14;p.vy+=((near.a.y-(p.y+18))*22-PHYSICS.gravity*.85)*dt;p.vy=clamp(p.vy,-500,500);}}
  for(const zone of this.level.currents||[])if(p.x+25>zone.x&&p.x<zone.x+zone.w&&p.y+37>zone.y&&p.y<zone.y+zone.h){p.vx+=zone.vx*dt*2;p.vy+=zone.vy*dt*2;}p.x+=p.vx*dt+(p.grounded?0:(this.level.wind||0)*dt);p.x=clamp(p.x,-20,this.level.width-25);p.y+=p.vy*dt;p.grounded=false;p.standing=-1;resolveWalls(this,oldX,oldTop);
  for(const barrier of this.level.barriers||[]){if(this.sectionComplete(barrier.section))continue;let blocked=false;if(barrier.axis==='wall'&&p.x+25>barrier.x&&p.x<barrier.x+barrier.w){p.x=oldX+25<=barrier.x?barrier.x-25:barrier.x+barrier.w;p.vx=0;blocked=true;}if(barrier.axis==='floor'&&p.vy>=0&&oldBottom<=barrier.y+4&&p.y+37>=barrier.y){p.y=barrier.y-37;p.vy=0;p.grounded=true;p.jumps=0;blocked=true;}if(barrier.axis==='ceiling'&&p.vy<0&&oldTop>=barrier.y-4&&p.y<=barrier.y){p.y=barrier.y;p.vy=0;blocked=true;}if(blocked&&(!this.gateMessage||this.elapsed-this.gateMessage>4)){this.gateMessage=this.elapsed;this.callbacks.message?.('Das Kontrolltor öffnet, wenn das Zwischenziel dieser Etappe erfüllt ist.');}}
  if(p.vy>=0&&this.gravity===1)for(const a of this.platforms){if(!this.platformActive(a))continue;if(p.x+p.w>a.x+1&&p.x<a.x+a.w-1&&oldBottom<=a.y+4&&p.y+p.h>=a.y){p.y=a.y-p.h;p.vy=0;p.grounded=true;p.jumps=0;p.standing=a.id;
    if(a.special==='b'){p.vy=-PHYSICS.bounce;p.grounded=false;p.jumps=1;p.squash=1;this.burst(p.x,p.y+p.h,'#efabc6',14);this.callbacks.bounce?.();}if(a.special==='c'&&!a.crumble)a.crumble=.65;
    if(a.checkpoint&&(!a.checkpointRequiresMission||this.sectionComplete(a.section))&&this.checkpoint.x!==a.baseX+(a.checkpointOffset??a.w/2)){this.checkpoint={x:a.baseX+(a.checkpointOffset??a.w/2),y:a.baseY};this.iceCharges=4;this.history=[];if(this.level.gravityChallenge){this.rift=Math.max(this.rift,this.checkpoint.x-this.level.gravityChallenge.checkpointGap);this.riftGrace=Math.max(this.riftGrace,.65);this.riftWarned=false;}this.callbacks.checkpoint?.();this.burst(p.x,p.y,'#edc77c',15);}break;
  }}
  if(this.gravity<0&&p.vy<=0)for(const a of this.level.ceilings||[])if(p.x+25>a.x&&p.x<a.x+a.w&&oldTop>=a.y-4&&p.y<=a.y){p.y=a.y;p.vy=0;p.grounded=true;p.jumps=0;break;}
  if(this.level.gravityChallenge){if(this.riftGrace>0)this.riftGrace=Math.max(0,this.riftGrace-dt);else this.rift+=wdt*this.riftSpeed;if(this.rift>p.x&&this.invulnerable<=0){this.die();return;}if(this.riftSeconds<1.6&&!this.riftWarned){this.riftWarned=true;this.callbacks.message?.('Der Raumriss ist direkt hinter dir. Weiter!');}}
  if(this.mode==='chase'){if(this.level.routeVersion===4)this.storm=Math.max(this.storm,p.x-1050);this.storm+=dt*(p.x>this.level.width*.5?245:218);if(this.storm>p.x&&this.invulnerable<=0){this.die();return;}}
  if(this.mode==='tower'){if(this.level.towerPressure)this.lava=Math.min(this.lava,p.y+600);this.lava-=dt*(this.level.towerPressure?42+this.section.index*5:28);if(p.y+p.h>this.lava&&this.invulnerable<=0){this.die();return;}}
  if(this.mode==='swim'){this.oxygen-=dt;for(const a of this.level.air||[])if(distance({x:p.x+12,y:p.y+18},a)<55){this.oxygen=Math.min(this.level.oxygenLimit||32,this.oxygen+dt*14);if(a.checkpoint&&this.checkpoint.x!==a.x-12){this.checkpoint={x:a.x-12,y:a.y+18};this.callbacks.checkpoint?.();}}if(this.oxygen<=0){this.die();return;}}
  if(this.mode==='swim'&&p.y<70){p.y=70;p.vy=Math.max(0,p.vy);}if(p.y>(this.level.height||720)+100||p.y< -260){this.die();return;}
  const center={x:p.x+12,y:p.y+18};
  for(const portal of this.portals)if(this.portalCooldown<=0&&distance(center,portal)<45){const dest=this.portals.find(q=>q.id===portal.to);this.visitedPortals.add(portal.pair);p.x=dest.x;p.y=dest.y-35;p.vy=-190;this.lastPortal=dest;this.portalCooldown=1.3;this.burst(dest.x,dest.y,'#cbb1fa',30);this.callbacks.ability?.('portal');break;}
  for(const pair of [0,1,2]){if(this.solvedPairs.has(pair)||!this.echo)continue;const plates=this.plates.filter(a=>a.pair===pair);if(plates.length===2&&plates.every(a=>Math.abs(center.x-a.x)<45&&Math.abs(p.y+p.h-(a.y+32))<20||Math.abs(this.echo.x-a.x)<45&&Math.abs(this.echo.y-(a.y+32))<20)){this.solvedPairs.add(pair);this.burst(plates[1].x,plates[1].y,'#cfbefc',25);this.callbacks.pickup?.(1);}}
  for(const o of this.objects){if(o.collected||o.carried||o.polarity&&o.polarity!==this.gravity||o.flight&&!this.glide)continue;const d=distance(center,o);if(o.temporal&&d<40){collectTimeCapsule(this,o);continue;}if(o.kind==='seal'){if(this.dash>0&&d<68){o.collected=true;this.burst(o.x,o.y,'#9fe7ee',30);this.callbacks.pickup?.(1);}}else if(!['target','beacon','firefly'].includes(o.kind)&&d<40){o.collected=true;this.burst(o.x,o.y,this.level.accent||'#f4d18c',20);this.callbacks.pickup?.(1);}}
  for(const s of this.stars)if(!s.collected&&distance(center,s)<36){s.collected=true;this.burst(s.x,s.y,'#ffdb85',20);this.callbacks.star?.(this.stars.filter(a=>a.collected).length);}
  let seen=false,alarmRate=1;
  for(const h of this.hazards){if(h.dead)continue;const handled=updateEncounterHazard(this,h,dt);if(handled==='dead')return;if(handled)continue;if(h.kind==='spikes'){if(p.x+p.w>h.x+3&&p.x<h.x+h.w-3&&p.y+p.h>h.y+3&&p.y<h.y+h.h-3&&this.invulnerable<=0){this.die();return;}continue;}if(['orb','guard'].includes(h.kind))h.x=h.baseX+Math.sin(this.worldTime*1.6+h.id)*37;
   if(h.kind==='sentry'){h.facing=Math.sin(this.worldTime*.7+h.id)>0?1:-1;const dx=center.x-h.x,dy=center.y-h.y;const covered=(this.level.covers||[]).some(r=>center.x>=r.x&&center.x<=r.x+r.w&&center.y>=r.y&&center.y<=r.y+r.h);if(!covered&&this.cloak<=0&&dx*h.facing>0&&Math.abs(dx)<(h.range||195)&&dy> -20&&dy<150){seen=true;alarmRate=h.alarmRate||1;}continue;}
   if(h.kind==='laser'){h.active=(this.worldTime+h.id*.6)%3.1<1.6;if(h.active&&Math.abs(center.x-h.x)<19&&p.y+p.h>h.y-65&&p.y<h.y+65&&this.invulnerable<=0){this.die();return;}continue;}
   const d=distance(center,h);if(h.kind==='guard'&&d<43&&p.vy>60&&oldBottom<h.y+8){h.dead=true;this.guardHits++;p.vy=-800;p.jumps=1;this.burst(h.x,h.y,'#f2c8a9',25);this.callbacks.bounce?.();continue;}
   if(d<(h.kind==='crate'?32:31)&&this.invulnerable<=0&&!(this.mode==='dark'&&this.flare>0)&&this.dash<=0){this.die();return;}
  }
  this.alarm=clamp(this.alarm+(seen?dt*alarmRate: -dt*1.5),0,1);if(this.alarm>=1){this.die();return;}
  if(!updateBossPhases(this,wdt)&&this.boss&&this.boss.hp>0){const b=this.boss;b.y=b.baseY+Math.sin(this.worldTime*1.7)*16;b.hit=Math.max(0,b.hit-dt);b.shot-=wdt;if(b.shot<=0&&Math.abs(p.x-b.x)<1100){const a=Math.atan2(center.y-b.y,center.x-b.x);for(const off of b.hp<=b.maxHp/2?[-.19,0,.19]:[0])this.projectiles.push({x:b.x-30,y:b.y,vx:Math.cos(a+off)*230,vy:Math.sin(a+off)*230,life:5,r:13,friendly:false});b.shot=b.hp<=b.maxHp/2?1.05:1.4;}}
  for(const b of this.projectiles){if(b.warmup>0){b.warmup-=dt;continue;}b.x+=b.vx*(b.friendly?dt:wdt);b.y+=b.vy*(b.friendly?dt:wdt);b.life-=dt;if(b.friendly){for(const o of this.objects)if(o.kind==='target'&&!o.collected&&distance(b,o)<28){o.collected=true;b.life=0;this.burst(o.x,o.y,'#f8a18e',22);this.callbacks.pickup?.(1);}for(const h of this.hazards)if(!h.dead&&['orb','crate','turret'].includes(h.kind)&&distance(b,h)<27){if(h.kind==='turret')h.hp--;h.dead=h.kind!=='turret'||h.hp<=0;b.life=0;this.burst(h.x,h.y,'#d7e8e4',15);}if(this.boss?.hp>0&&!this.boss.armored&&this.boss.hit<=0&&distance(b,this.boss)<68){this.boss.hp--;this.boss.hit=this.level.edition===3?.65:.32;b.life=0;this.burst(this.boss.x,this.boss.y,'#f9c4a0',22);if(this.boss.hp<=0)this.callbacks.pickup?.(1);}}else if(distance(b,center)<26&&this.invulnerable<=0){this.die();return;}}
  this.projectiles=this.projectiles.filter(b=>b.life>0);
  const goal=this.level.goal;
  if(Math.abs(p.x+12-goal.x)<40&&p.y+p.h>goal.y-85&&p.y+p.h<goal.y+15){if(this.objectiveComplete){this.finished=true;this.burst(goal.x,goal.y-70,'#ffe9a8',60);this.callbacks.win?.({time:this.elapsed,stars:this.stars.filter(s=>s.collected).length,deaths:this.deaths});}else if(!this.blockedMessage||this.elapsed-this.blockedMessage>4){this.blockedMessage=this.elapsed;this.callbacks.message?.(this.level.objective||'Deine Aufgabe ist noch nicht erfüllt.');}}
 }
}
