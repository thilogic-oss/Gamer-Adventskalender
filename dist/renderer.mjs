import {BIOMES} from './levels.mjs?v=3.2';
import {drawSet,drawEntities} from './adventure-renderer.mjs?v=3.2';
import {drawPuzzle} from './puzzle-renderer.mjs?v=3.2';
import {drawCampaign} from './campaign-renderer.mjs?v=3.2';
const TAU=Math.PI*2;
const noise=n=>{const f=Math.sin(n*127.1+311.7)*43758.5453;return f-Math.floor(f);};
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.w=0;this.h=0;this.time=0;this.camera=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.resize();}
 resize(){this.w=innerWidth;this.h=innerHeight;const d=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(this.w*d);this.canvas.height=Math.round(this.h*d);this.ctx.setTransform(d,0,0,d,0,0);this.dpr=d;}
 glow(x,y,r,color){const c=this.ctx;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#eebc6d00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
 star(x,y,r,color,rot=0){const c=this.ctx;c.save();c.translate(x,y);c.rotate(rot);c.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU-Math.PI/2;const s=i%2?r*.24:r;c.lineTo(Math.cos(a)*s,Math.sin(a)*s);}c.closePath();c.fillStyle=color;c.fill();c.restore();}
 pine(x,y,s,color,snow=false){const c=this.ctx;c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=color;c.fillRect(-3,-90,6,95);for(let i=0;i<4;i++){const py=-142+i*29;const w=18+i*9;c.beginPath();c.moveTo(0,py);c.lineTo(w,py+58);c.quadraticCurveTo(0,py+48,-w,py+58);c.closePath();c.fill();if(snow){c.fillStyle='#bad6d67a';c.beginPath();c.moveTo(0,py);c.lineTo(w*.44,py+27);c.quadraticCurveTo(0,py+21,-w*.44,py+27);c.fill();c.fillStyle=color;}}c.restore();}
 mountain(base,amp,color,seed,parallax){const c=this.ctx,w=this.w,h=this.h;c.fillStyle=color;c.beginPath();c.moveTo(-100,h+20);const offset=(this.camera*parallax)%240;for(let i=-1;i<=Math.ceil(w/160)+2;i++){const x=i*160-offset;const y=base-(.25+noise(i+seed)*.75)*amp;c.lineTo(x,y);}c.lineTo(w+200,h+20);c.closePath();c.fill();}
 backdrop(biome=0,phase=1,menu=false){const c=this.ctx,w=this.w,h=this.h,b=BIOMES[biome];const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,b.sky[0]);sky.addColorStop(1,b.sky[1]);c.fillStyle=sky;c.fillRect(0,0,w,h);
  // Soft ribbons in the sky, painted as long translucent curves.
  c.save();c.globalAlpha=.08;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-80,h*.4+i*15);c.bezierCurveTo(w*.25,h*.04+i*20,w*.6,h*.5+i*25,w+80,h*.12+i*25);c.strokeStyle=phase===1?'#8cd5d3':'#efd18d';c.lineWidth=28-i*4;c.stroke();}c.restore();
  for(let i=0;i<110;i++){const x=noise(i+1)*w,y=noise(i+400)*h*.66;const a=.2+noise(i+200)*.5+(this.reduced?0:Math.sin(this.time*.7+i)*.15);c.fillStyle=`rgba(234,234,211,${a})`;c.beginPath();c.arc(x,y,i%9===0?1.5:.65,0,TAU);c.fill();if(i%23===0)this.star(x,y,3,'#d7dbc999');}
  const mx=menu?w*.79:w*.82,my=menu?h*.23:h*.22,mr=Math.min(w*.038,47);this.glow(mx,my,mr*3,'#e7d8ac14');c.fillStyle='#efe2b3';c.beginPath();c.arc(mx,my,mr,0,TAU);c.fill();c.fillStyle=b.sky[0];c.beginPath();c.arc(mx-mr*.35,my-mr*.26,mr*.89,0,TAU);c.fill();this.star(mx-mr*1.5,my+mr*.8,5,'#ead3a2aa');
  this.mountain(h*.78,h*.32,b.mountain,1,.04);this.mountain(h*.9,h*.31,biome===0?'#284d59':b.pine,9,.09);
  for(let i=-1;i<w/75+3;i++){const px=i*75-(this.camera*.16%75),py=h*.77+noise(i+90)*h*.12;this.pine(px,py,.5+noise(i+23)*.55,b.pine);}
  const fog=c.createLinearGradient(0,h*.65,0,h);fog.addColorStop(0,'#729fa800');fog.addColorStop(1,'#8fb8ba14');c.fillStyle=fog;c.fillRect(0,h*.65,w,h*.35);
  if(menu)this.menuScene();
 }
 house(x,y,s,lit=true,variant=0){const c=this.ctx;c.save();c.translate(x,y);c.scale(s,s);this.glow(0,-25,100,'#efb9570b');c.fillStyle=variant?'#294553':'#263e4d';c.fillRect(-33,-72,66,74);c.fillStyle='#192e3d';c.beginPath();c.moveTo(-47,-69);c.lineTo(0,-115);c.lineTo(47,-69);c.closePath();c.fill();c.strokeStyle='#c0d3d5';c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(-49,-69);c.lineTo(0,-116);c.lineTo(49,-69);c.stroke();c.fillStyle='#1f3643';c.fillRect(20,-110,10,26);c.fillStyle='#b8ced1';c.fillRect(18,-112,14,5);if(lit){for(const px of [-19,9]){this.glow(px+5,-45,23,'#ffd57f24');c.fillStyle='#e7b66c';c.fillRect(px,-55,11,18);c.strokeStyle='#7b6e53';c.lineWidth=2;c.beginPath();c.moveTo(px+5,-55);c.lineTo(px+5,-37);c.moveTo(px,-46);c.lineTo(px+11,-46);c.stroke();}}c.fillStyle='#152e3b';c.fillRect(-7,-28,15,30);c.fillStyle='#ddb16b';c.fillRect(-5,-25,11,27);c.restore();}
 menuScene(){const c=this.ctx,w=this.w,h=this.h;const base=h*.84;
  c.fillStyle='#24434f';c.beginPath();c.moveTo(0,h*.87);c.bezierCurveTo(w*.2,h*.75,w*.31,h*.91,w*.52,h*.87);c.bezierCurveTo(w*.7,h*.77,w*.83,h*.84,w,h*.72);c.lineTo(w,h);c.lineTo(0,h);c.fill();
  // Village is kept on the right, leaving the title in quiet sky.
  this.house(w*.84,base,.86);this.house(w*.915,base-23,.57,true,1);this.house(w*.765,base+20,.59,true,1);
  this.pine(w*.035,h*.92,1.8,'#0e2935',true);this.pine(w*.11,h*.92,1.05,'#153540',true);this.pine(w*.97,h*.9,1.75,'#112d39',true);this.pine(w*.7,h*.89,.82,'#1b3b48',true);
  c.fillStyle='#284a57';c.beginPath();c.moveTo(0,h*.95);c.bezierCurveTo(w*.23,h*.82,w*.42,h*.98,w*.63,h*.91);c.bezierCurveTo(w*.8,h*.87,w*.9,h*.95,w,h*.92);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.strokeStyle='#adc7c563';c.lineWidth=2;c.beginPath();c.moveTo(0,h*.95);c.bezierCurveTo(w*.23,h*.82,w*.42,h*.98,w*.63,h*.91);c.stroke();
  const s=w<600?.8:1;const x=w*.24,y=h*.9;this.lantern(x+58,y-4,1,false);this.character(x,y-38,s,1,0,Math.sin(this.time*1.7)*1.5);for(let i=0;i<6;i++)this.star(w*(.1+i*.019),h*(.924-i*.002),1.2,'#d5e0d350');
  for(let i=0;i<8;i++){const fx=w*(.15+noise(i+87)*.65),fy=h*(.68+noise(i+23)*.2);this.glow(fx,fy,8,'#eec46b0e');c.fillStyle='#e8cc8277';c.beginPath();c.arc(fx,fy+(this.reduced?0:Math.sin(this.time+i)*6),1.5,0,TAU);c.fill();}
 }
 lantern(x,y,s=1,goal=false){const c=this.ctx;c.save();c.translate(x,y);c.scale(s,s);this.glow(0,-55,goal?100:60,goal?'#f9cc7138':'#eec16a24');c.strokeStyle='#899a8d';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-90);c.quadraticCurveTo(0,-105,13,-104);c.stroke();c.fillStyle='#2c3a3b';c.fillRect(6,-97,17,5);c.fillStyle='#e7bb72';c.fillRect(8,-91,13,22);c.strokeStyle='#7b735c';c.lineWidth=2;c.strokeRect(7,-92,15,24);c.beginPath();c.moveTo(14.5,-92);c.lineTo(14.5,-68);c.stroke();c.fillStyle='#314346';c.fillRect(5,-69,20,4);if(goal){this.star(14,-122,10,'#f3d394',this.time*.25);c.strokeStyle='#f0daa466';c.setLineDash([2,5]);c.beginPath();c.arc(14,-122,18,0,TAU);c.stroke();}c.restore();}
 character(x,y,s=1,face=1,squash=0,bob=0,running=0){const c=this.ctx;c.save();c.translate(x+12*s,y+19*s+bob);c.scale(s*face*(1+squash*.1),s*(1-squash*.12));
  this.glow(0,0,75,'#f3cb7c14');
  // A little fox-shaped courier, wrapped in a long vermilion scarf.
  c.fillStyle='#ba5b54';c.beginPath();c.moveTo(-5,0);c.bezierCurveTo(-20,-2+Math.sin(this.time*8)*3,-25,12,-37,6+Math.sin(this.time*7)*4);c.lineTo(-34,13);c.bezierCurveTo(-20,17,-16,5,-4,7);c.fill();
  c.fillStyle='#deac68';c.beginPath();c.moveTo(-9,8);c.quadraticCurveTo(-13,15,-11,19);c.lineTo(-5,19-Math.sin(running)*2);c.lineTo(-3,12);c.lineTo(2,12);c.lineTo(4,19+Math.sin(running)*2);c.lineTo(10,19);c.quadraticCurveTo(12,13,7,5);c.fill();
  c.fillStyle='#edcc8f';c.beginPath();c.moveTo(-12,-7);c.lineTo(-13,-23);c.lineTo(-4,-17);c.quadraticCurveTo(0,-19,5,-16);c.lineTo(13,-23);c.lineTo(13,-6);c.quadraticCurveTo(17,7,0,9);c.quadraticCurveTo(-17,7,-12,-7);c.fill();c.fillStyle='#b8895f';c.beginPath();c.moveTo(-10,-19);c.lineTo(-9,-12);c.lineTo(-5,-15);c.fill();c.beginPath();c.moveTo(10,-19);c.lineTo(6,-15);c.lineTo(10,-12);c.fill();
  c.fillStyle='#1b3540';c.beginPath();c.ellipse(0,-3,11,9,0,0,TAU);c.fill();c.fillStyle='#fdf2c9';for(const px of [-4,5]){c.beginPath();c.ellipse(px,-4,1.5,2.4,0,0,TAU);c.fill();}c.fillStyle='#cb685a';c.beginPath();c.roundRect(-12,5,24,5,2);c.fill();c.fillStyle='#ffd783';c.beginPath();c.roundRect(11,8,7,9,1);c.fill();this.glow(15,12,25,'#fbc97b3a');c.restore();}
 platform(p,phase,biome){if(p.restore>0)return;const c=this.ctx,active=!p.phase||p.phase===phase;const color=p.phase===1?'#a1dce4':p.phase===2?'#e7c585':'#c6d9d4';c.save();c.globalAlpha=active?1:.22;const shake=p.crumble>0?Math.sin(this.time*70)*2:0;c.translate(p.x+shake,p.y);
  c.fillStyle=active?BIOMES[biome].ground:'#42606b';c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(0,-1,8,0);c.lineTo(p.w-7,0);c.quadraticCurveTo(p.w,-1,p.w,6);c.lineTo(p.w-4,22);c.lineTo(p.w*.81,28);c.lineTo(p.w*.67,45);c.lineTo(p.w*.49,30);c.lineTo(p.w*.3,40);c.lineTo(4,23);c.closePath();c.fill();
  if(active){c.globalAlpha=.5;c.fillStyle='#102c3b';c.beginPath();c.moveTo(5,16);c.lineTo(p.w*.35,25);c.lineTo(p.w*.49,30);c.lineTo(p.w*.3,40);c.lineTo(4,23);c.fill();c.globalAlpha=1;}
  c.fillStyle=color;c.beginPath();c.roundRect(-2,-3,p.w+4,7,3);c.fill();c.fillStyle='#ecf5e344';for(let i=13;i<p.w;i+=24)c.fillRect(i,9+noise(i)*8,3,2);
  if(!active){c.setLineDash([5,6]);c.strokeStyle=color;c.lineWidth=1;c.strokeRect(0,0,p.w,22);}
  if(p.special==='c'){c.strokeStyle='#192e3d99';c.lineWidth=1.5;for(let i=22;i<p.w-5;i+=35){c.beginPath();c.moveTo(i,-1);c.lineTo(i-5,9);c.lineTo(i+3,14);c.lineTo(i,23);c.stroke();}}
  if(p.special==='b'){c.fillStyle='#c27d9d';c.fillRect(p.w*.5-5,-14,10,15);c.fillStyle='#e6a9c5';c.beginPath();c.ellipse(p.w*.5,-16,24,10,0,Math.PI,0);c.fill();c.strokeStyle='#ffd7e8';c.lineWidth=2;c.beginPath();c.ellipse(p.w*.5,-16,22,9,0,Math.PI,0);c.stroke();for(const t of [-11,0,11]){c.fillStyle='#fff0e2';c.beginPath();c.arc(p.w*.5+t,-20-Math.abs(t)*-.2,2,0,TAU);c.fill();}}
  if(p.special==='m'){c.strokeStyle='#b8dce44a';c.lineWidth=1;c.beginPath();c.moveTo(p.w*.4,33);c.lineTo(p.w*.6,33);c.stroke();}
  c.restore();
 }
 gameScene(game,dt){const c=this.ctx,w=this.w,h=this.h;this.backdrop(game.section?.biome??game.level.biome,game.phase);const arena=game.mode==='boss'&&game.level.width<1500,scale=Math.min(h/720,w/(arena?1060:w<600?600:900)),vw=w/scale,oy=(h-720*scale)/2;
  const target=arena?0:Math.max(-90,Math.min(game.level.width-vw+20,game.player.x-vw*.34));this.camera+=(target-this.camera)*Math.min(1,dt*5);
  const targetY=game.level.height>720?Math.max(0,Math.min(game.level.height-650,game.player.y-330)):0;this.cameraY=(this.cameraY??targetY)+(targetY-(this.cameraY??targetY))*Math.min(1,dt*7);
  c.save();c.translate(-this.camera*scale,oy-this.cameraY*scale);c.scale(scale,scale);drawSet(this,game,vw);drawCampaign(this,game,vw);
  // Distant suspended villages and little winter trees.
  for(const p of game.platforms){if(p.x+p.w<this.camera-100||p.x>this.camera+vw+100)continue;if(!p.phase&&p.w>135&&p.id>0&&!['swim','boss','sled','gravity','descent','tower'].includes(game.mode)){if(p.id%2===0)this.pine(p.x+p.w*.7,p.y,.48,BIOMES[game.level.biome].pine,true);else this.house(p.x+p.w*.65,p.y,.35);}c.save();if(!game.platformActive(p)&&p.special==='r')c.globalAlpha=.16;this.platform(p,game.phase,game.level.biome);c.restore();if(p.checkpoint)this.lantern(p.x+26,p.y,.65);}
  for(const s of game.stars){if(s.collected)continue;const sy=s.y+(this.reduced?0:Math.sin(this.time*2+s.id)*5);this.glow(s.x,sy,32,'#f5d2761c');this.star(s.x,sy,13,'#f8d78a',Math.sin(this.time+s.id)*.13);this.star(s.x,sy,5,'#fff0c2');}
  c.save();if(!game.objectiveComplete)c.globalAlpha=.4;this.lantern(game.level.goal.x,game.level.goal.y,1.25,true);c.restore();drawEntities(this,game);
  const p=game.player;c.save();if(game.deathFade>0)c.globalAlpha=.5+Math.sin(this.time*32)*.3;if(game.cloak>0)c.globalAlpha=.3;if(game.gravity<0){c.translate(0,p.y*2+p.h);c.scale(1,-1);}this.character(p.x,p.y,1,p.face,p.squash,0,game.elapsed*Math.abs(p.vx)*.04);c.restore();
  if(game.mode==='sled'){c.strokeStyle='#ef9a8b';c.lineWidth=4;c.beginPath();c.moveTo(p.x-16,p.y+42);c.quadraticCurveTo(p.x+45,p.y+49,p.x+48,p.y+33);c.stroke();c.fillStyle='#a86759';c.fillRect(p.x-7,p.y+35,43,6);}
  if(game.glide){c.strokeStyle='#e1ddd1';c.lineWidth=2;c.beginPath();c.moveTo(p.x+12,p.y+3);c.lineTo(p.x+12,p.y-32);c.stroke();c.fillStyle='#d4a9b5';c.beginPath();c.ellipse(p.x+12,p.y-31,37,24,0,Math.PI,0);c.closePath();c.fill();}
  for(const a of game.particles){c.globalAlpha=a.life/a.max;c.fillStyle=a.color;c.beginPath();c.arc(a.x,a.y,a.size,0,TAU);c.fill();}c.globalAlpha=1;c.restore();
  if(game.phaseFlash>0){c.fillStyle=game.phase===1?`rgba(152,224,237,${game.phaseFlash*.07})`:`rgba(244,203,125,${game.phaseFlash*.1})`;c.fillRect(0,0,w,h);}
  if(game.mode==='dark'){const x=(p.x+12-this.camera)*scale,y=oy+(p.y+18-this.cameraY)*scale,rad=(game.flare>0?640:190)*scale;const dark=c.createRadialGradient(x,y,rad*.18,x,y,rad);dark.addColorStop(0,'#02091600');dark.addColorStop(.5,'#02091655');dark.addColorStop(1,'#020916f8');c.fillStyle=dark;c.fillRect(0,0,w,h);}
  if(game.rewind>0||game.freeze>0){c.fillStyle=game.rewind>0?'#b8a5e911':'#b4dce913';c.fillRect(0,0,w,h);}
 }
 snow(wind=0){const c=this.ctx,w=this.w,h=this.h;for(let i=0;i<78;i++){const speed=10+noise(i+700)*30;const t=this.reduced?0:this.time;const x=((noise(i+900)*w+t*(4+wind*.18)+Math.sin(t*.3+i)*8)%(w+30)+w+30)%(w+30)-15;const y=(noise(i+800)*h+t*speed)%(h+20)-10;c.fillStyle=`rgba(211,232,229,${.12+noise(i+500)*.5})`;c.beginPath();c.arc(x,y,.6+noise(i+600)*1.4,0,TAU);c.fill();}}
 draw(game,dt,menu=true){this.time+=Math.min(dt,.1);const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);if(menu){this.camera=0;this.backdrop(0,1,true);}else if(game.mode==='puzzle')drawPuzzle(this,game,dt);else this.gameScene(game,dt);if(menu||!['swim','puzzle'].includes(game.mode))this.snow(menu?0:game.level.wind);}
}
