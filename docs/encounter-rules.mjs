export const overlaps=(p,r)=>p.x+p.w>r.x&&p.x<r.x+r.w&&p.y+p.h>r.y&&p.y<r.y+r.h;
export function resolveWalls(g,oldX,oldY){const p=g.player;for(const r of g.level.solidWalls||[]){if(!overlaps(p,r))continue;if(oldX+p.w<=r.x+1){p.x=r.x-p.w;p.vx=0;}else if(oldX>=r.x+r.w-1){p.x=r.x+r.w;p.vx=0;}else if(oldY+p.h<=r.y+1){p.y=r.y-p.h;p.vy=0;p.grounded=true;p.jumps=0;}else if(oldY>=r.y+r.h-1){p.y=r.y+r.h;p.vy=0;}else {const distances=[p.x+p.w-r.x,r.x+r.w-p.x,p.y+p.h-r.y,r.y+r.h-p.y],side=distances.indexOf(Math.min(...distances));if(side===0)p.x=r.x-p.w;if(side===1)p.x=r.x+r.w;if(side===2){p.y=r.y-p.h;p.grounded=true;p.jumps=0;}if(side===3)p.y=r.y+r.h;}}}
export function collectTimeCapsule(g,o){if(o.carried)return;o.carried=true;g.pendingCapsule={id:o.id,remaining:1.35};g.callbacks.message?.('Kapsel instabil! Jetzt E drücken und zum Zeitanker zurückspulen.');}
export function tickCapsule(g,dt){if(!g.pendingCapsule)return false;const pending=g.pendingCapsule,o=g.objects.find(o=>o.id===pending.id);if(g.rewind>0&&g.player.x<=o.returnX+35){o.collected=true;o.carried=false;g.pendingCapsule=null;g.callbacks.pickup?.(1);g.callbacks.message?.('Zeitkapsel gesichert. Das Kontrolltor ist offen.');return false;}pending.remaining-=dt;if(pending.remaining<=0){g.die();return true;}return false;}
export function updateEncounterHazard(g,h,dt){const p=g.player;
 if(h.kind==='turret'){h.shot-=dt;if(h.shot<=0&&Math.abs(p.x-h.x)<1000){const angle=Math.atan2(p.y+18-h.y,p.x+12-h.x);g.projectiles.push({x:h.x,y:h.y,vx:Math.cos(angle)*210,vy:Math.sin(angle)*210,life:5,r:9,friendly:false});h.shot=2.2;}return true;}
 if(!['dashwall','speedgate','shadow','pulse'].includes(h.kind))return false;
 const clock=h.clock==='beat'?g.rhythmBeat:g.worldTime,phase=((clock+(h.offset||0))%(h.period||3)+(h.period||3))%(h.period||3);
 h.active=h.kind!=='pulse'||phase<(h.on||1);h.warning=h.kind==='pulse'&&!h.active&&phase>(h.period||3)-.45;
 const protectedNow=h.kind==='dashwall'&&g.dash>0||h.kind==='speedgate'&&Math.abs(p.vx)<=230||h.kind==='shadow'&&g.flare>0;
 if(h.active&&!protectedNow&&g.invulnerable<=0&&overlaps(p,h)){g.die();return 'dead';}return true;
}
export function updateBossPhases(g,dt){if(!g.level.bossPhases||!g.boss||g.boss.hp<=0)return false;const b=g.boss,p=g.player;
 b.phase=Math.min(2,Math.floor((1-b.hp/b.maxHp)*3));b.armored=g.worldTime%3.6<2.1;b.y=b.baseY+Math.sin(g.worldTime*1.7)*16;b.hit=Math.max(0,b.hit-dt);b.shot-=dt;
 if(b.shot<=0&&Math.abs(p.x-b.x)<1200){const angle=Math.atan2(p.y+18-b.y,p.x+12-b.x);for(const off of b.phase===0?[0]:[-.22,0,.22])g.projectiles.push({x:b.x-30,y:b.y,vx:Math.cos(angle+off)*240,vy:Math.sin(angle+off)*240,life:5,r:13,friendly:false});if(b.phase===2){g.projectiles.push({x:b.x-30,y:g.level.goal.y-18,vx:-310,vy:0,life:5,r:18,friendly:false,wave:true});for(const x of [p.x-70,p.x+85])g.projectiles.push({x,y:100,vx:0,vy:330,life:5,r:14,friendly:false,warmup:.85,icicle:true});}b.shot=2.3-b.phase*.25;}return true;
}
