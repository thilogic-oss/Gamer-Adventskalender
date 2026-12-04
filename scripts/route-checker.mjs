import {Game} from '../dist/engine.mjs';
export function crossing(level,from,to,ability=level.mode){
 const a=level.platforms[from],b=level.platforms[to],sign=Math.sign(b.x+b.w/2-a.x-a.w/2)||1;
 const isolated={...level,mode:ability,boss:null,bossPhases:false,goal:{x:-9999,y:-9999},objects:[],hazards:[],anchors:level.anchors||[],stars:[],barriers:[],solidWalls:[],gravityChallenge:null,temporalTrial:false,exploration:false,abilityStages:null,platforms:level.platforms.map(p=>({...p,special:p.special==='r'?'':p.special}))};
 for(const delay of [.16,.32,.48,.62,-1])for(const fraction of [.85,.6,.35]){
  const g=new Game(isolated),start=a.x+a.w*(sign>0?fraction:1-fraction)-12;g.checkpoint={x:start,y:a.y};g.spawn();Object.assign(g.player,{x:start,y:a.y-37,vx:sign*180,vy:0,grounded:true,standing:from});g.invulnerable=100;g.player.face=sign;g.jump();let second=false,lastIce=-1;const trace=[];
  for(let n=0;n<840;n++){
   const p=g.player;let target=b.x+b.w*.48-12;if(b.y>a.y+40&&b.x<a.x+a.w&&b.x+b.w>a.x)target=sign<0?Math.min(target,a.x-32):Math.max(target,a.x+a.w+7);const dx=target-p.x,time=n/120;
   if(delay>=0&&!second&&time>=delay){g.jump();second=true;}
   if(['dash','chase'].includes(ability)&&time>.35&&Math.abs(dx)>160&&g.cooldown<=0)g.useAbility();
   if(ability==='glide'){
    const shouldOpen=Math.abs(dx)>75&&p.y>90;
    if(shouldOpen!==g.glide&&g.cooldown<=0)g.useAbility();
   }
   if(['grapple','tower'].includes(ability)&&!g.hook&&g.cooldown<=0){const center={x:p.x+12,y:p.y+18},target=isolated.anchors.reduce((a,c)=>Math.hypot(a.x-b.x-b.w*.45,a.y-b.y+145)<Math.hypot(c.x-b.x-b.w*.45,c.y-b.y+145)?a:c),available=isolated.anchors.filter(a=>Math.hypot(a.x-center.x,a.y-center.y)<460&&(ability==='tower'?a.y<center.y-50&&a.id!==g.lastHook:(a.x-center.x)*p.face>15)).sort((a,b)=>Math.hypot(a.x-center.x,a.y-center.y)-Math.hypot(b.x-center.x,b.y-center.y));if(available[0]?.id===target.id&&!g.usedAnchors.has(target.id))g.useAbility();}
   if(ability==='ice'){
    if(p.grounded&&p.standing>=level.platforms.length)g.jump();
    if(!p.grounded&&p.vy>110&&Math.abs(dx)>70&&time-lastIce>.65&&g.useAbility())lastIce=time;
   }
   g.step(1/120,{right:dx>6,left:dx< -6});
   if(g.player.standing===to)return {seconds:time,trace};if(g.deaths)break;
  }
 }
 return null;
}
