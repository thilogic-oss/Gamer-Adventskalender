const key=(x,y)=>`${x},${y}`;
const same=(a,b)=>a.x===b.x&&a.y===b.y;
const directions={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const copy=v=>JSON.parse(JSON.stringify(v));

export class PuzzleBoard{
 constructor(room,kind){this.room=room;this.kind=kind;this.cells=room.map;this.w=this.cells[0].length;this.h=this.cells.length;this.avatars=[];this.crates=[];this.targets=[];this.portals=[];this.keys=[];this.plates=[];this.terminals=[];this.mirrors={};this.active=0;this.pickedKeys=[];this.latched=[];this.star=false;this.gateOpen=false;this.noteRead=false;
  for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const ch=this.cells[y][x],p={x,y};if(ch==='@')this.avatars.unshift({...p,dx:1,dy:0});if(ch==='&')this.avatars.push({...p,dx:-1,dy:0});if(ch==='C')this.crates.push(p);if(ch==='o')this.targets.push(p);if(/[a-f]/.test(ch))this.portals.push({...p,pair:Math.floor((ch.charCodeAt(0)-97)/2),letter:ch});if(ch==='k')this.keys.push(p);if(/[1-4]/.test(ch))this.plates.push({...p,pair:Math.floor((Number(ch)-1)/2)});if(ch==='7'||ch==='8')this.plates.push({...p,pair:2});if(['0','5','6'].includes(ch))this.terminals.push({...p,index:['0','5','6'].indexOf(ch)});if(ch==='/'||ch==='\\')this.mirrors[key(x,y)]=ch;}
  this.runes=room.initialCode?[...room.initialCode]:[];this.recompute();
 }
 get player(){return this.avatars[this.active];}
 tile(x,y){return this.cells[y]?.[x]??'#';}
 crateAt(x,y){return this.crates.find(c=>c.x===x&&c.y===y);}
 avatarAt(x,y,except=-1){return this.avatars.some((a,i)=>i!==except&&a.x===x&&a.y===y);}
 walkable(x,y,crate=false){const ch=this.tile(x,y);return ch!=='#'&&(crate||ch!=='g')&&!['0','5','6','R','/','\\'].includes(ch)&&(ch!=='D'||this.gateOpen);}
 destination(x,y,crate=false,except=this.active){
  if(!this.walkable(x,y,crate)||this.crateAt(x,y)||this.avatarAt(x,y,except))return null;
  const portal=this.portals.find(p=>p.x===x&&p.y===y);if(!portal)return {x,y};
  const exit=this.portals.find(p=>p.pair===portal.pair&&p.letter!==portal.letter);if(!exit||this.crateAt(exit.x,exit.y)||this.avatarAt(exit.x,exit.y,except))return null;return {x:exit.x,y:exit.y};
 }
 beamPaths(){const paths=[],lit=new Set();for(const source of this.room.sources||[]){let {x,y,dx,dy}=source;const points=[{x,y}],visited=new Set();for(let n=0;n<this.w*this.h*5;n++){
    x+=dx;y+=dy;const ch=this.tile(x,y);if(ch==='#'||this.crateAt(x,y)||(ch==='D'&&!this.gateOpen))break;const state=`${x},${y},${dx},${dy}`;if(visited.has(state))break;visited.add(state);points.push({x,y});for(const receiver of this.room.receivers||[])if(receiver.x===x&&receiver.y===y&&receiver.color===source.color)lit.add(key(x,y));
    const mirror=this.mirrors[key(x,y)];if(mirror==='/')[dx,dy]=[-dy,-dx];if(mirror==='\\')[dx,dy]=[dy,dx];
   }paths.push({color:source.color,points});}return {paths,lit};}
 recompute(){
  for(const pair of [...new Set(this.plates.map(p=>p.pair))])if(!this.latched.includes(pair)&&this.plates.filter(p=>p.pair===pair).every(p=>this.avatars.some(a=>same(a,p))||this.crates.some(a=>same(a,p))))this.latched.push(pair);
  this.beams=this.beamPaths();this.isSolved=this.targets.every(t=>this.crates.some(c=>same(c,t)))&&this.keys.every(k=>this.pickedKeys.includes(key(k.x,k.y)))&&(!this.room.code||this.room.code.every((v,i)=>this.runes[i]===v))&&(this.room.receivers||[]).every(r=>this.beams.lit.has(key(r.x,r.y)))&&[...new Set(this.plates.map(p=>p.pair))].every(p=>this.latched.includes(p));
  this.gateOpen=this.kind==='echo'?this.latched.includes(0):this.isSolved;this.won=this.tile(this.player.x,this.player.y)==='X'&&this.isSolved;
 }
 move(dx,dy){const p=this.player;const turned=p.dx!==dx||p.dy!==dy;p.dx=dx;p.dy=dy;const x=p.x+dx,y=p.y+dy;let dest;
  const crate=this.crateAt(x,y);if(crate){dest=this.destination(x+dx,y+dy,true,-1);if(!dest)return {changed:turned,moved:false};Object.assign(crate,dest);p.x=x;p.y=y;}else {dest=this.destination(x,y,false,this.active);if(!dest)return {changed:turned,moved:false};p.x=dest.x;p.y=dest.y;}
  const ch=this.tile(p.x,p.y);if(ch==='k'&&!this.pickedKeys.includes(key(p.x,p.y)))this.pickedKeys.push(key(p.x,p.y));if(ch==='*')this.star=true;if(ch==='?')this.noteRead=true;this.recompute();return {changed:true,moved:true,message:ch==='?'?this.room.clue:null};
 }
 interact(){const p=this.player;if(this.kind==='echo'){this.active=1-this.active;this.recompute();return {changed:true};}
  const near=points=>points.filter(a=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)<=1).sort((a,b)=>(a.x===p.x+p.dx&&a.y===p.y+p.dy?-1:0)-(b.x===p.x+p.dx&&b.y===p.y+p.dy?-1:0));
  const mirror=near(Object.keys(this.mirrors).map(k=>{const [x,y]=k.split(',').map(Number);return {x,y};}))[0];if(mirror){const k=key(mirror.x,mirror.y);this.mirrors[k]=this.mirrors[k]==='/'?'\\':'/';this.recompute();return {changed:true};}
  const terminal=near(this.terminals)[0];if(terminal){this.runes[terminal.index]=(this.runes[terminal.index]+1)%3;this.recompute();return {changed:true};}
  for(let yy=p.y-1;yy<=p.y+1;yy++)for(let xx=p.x-1;xx<=p.x+1;xx++)if(Math.abs(xx-p.x)+Math.abs(yy-p.y)<=1&&this.tile(xx,yy)==='?'){this.noteRead=true;return {changed:false,message:this.room.clue};}
  const range=this.kind==='magnet'?4:1;for(let i=1;i<=range;i++){const x=p.x+p.dx*i,y=p.y+p.dy*i;if(this.tile(x,y)==='#')break;const c=this.crateAt(x,y);if(!c)continue;
   if(i===1){const back=this.destination(p.x-p.dx,p.y-p.dy,false,this.active);if(!back)return {changed:false};const old={x:p.x,y:p.y};p.x=back.x;p.y=back.y;Object.assign(c,old);}else {const dest=this.destination(x-p.dx,y-p.dy,true,-1);if(!dest)return {changed:false};Object.assign(c,dest);}this.recompute();return {changed:true};
  }return {changed:false,message:this.kind==='lasers'?'Stell dich direkt neben einen Spiegel.':this.kind==='keys'?'Stell dich neben eine Runensäule oder Tafel.':'Blicke zu einer Kiste und drücke E.'};
 }
 apply(action){if(this.won)return {changed:false};return action==='E'?this.interact():directions[action]?this.move(...directions[action]):{changed:false};}
 snapshot(){return copy({avatars:this.avatars,crates:this.crates,active:this.active,pickedKeys:this.pickedKeys,latched:this.latched,star:this.star,runes:this.runes,mirrors:this.mirrors,noteRead:this.noteRead});}
 restore(s){const valid=s&&Array.isArray(s.avatars)&&s.avatars.length===this.avatars.length&&Array.isArray(s.crates)&&s.crates.length===this.crates.length&&[...s.avatars,...s.crates].every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>0&&p.x<this.w-1&&p.y>0&&p.y<this.h-1&&this.tile(p.x,p.y)!=='#');if(!valid)return false;Object.assign(this,copy(s));this.recompute();return true;}
 hash(){return JSON.stringify([this.avatars,this.active,this.crates.map(c=>key(c.x,c.y)).sort(),this.pickedKeys.slice().sort(),this.latched.slice().sort(),this.runes,this.mirrors]);}
}

export class PuzzleGame{
 constructor(level,callbacks={}){this.level=level;this.callbacks=callbacks;this.mode='puzzle';this.kind=level.puzzleKind;this.roomIndex=0;this.elapsed=0;this.moves=0;this.deaths=0;this.finished=false;this.cooldown=0;this.moveCooldown=0;this.stars=[0,1,2].map(id=>({id,collected:false}));this.loadRoom();}
 loadRoom(){this.board=new PuzzleBoard(this.level.rooms[this.roomIndex],this.kind);this.history=[];this.hintIndex=0;this.moveCooldown=0;this.roomFlash=1;}
 get starSlot(){return Object.hasOwn(this.room,'starSlot')?this.room.starSlot:this.roomIndex;}
 get player(){return this.board.player;}
 get room(){return this.level.rooms[this.roomIndex];}
 get abilityLabel(){return this.level.ability;}
 get objectiveComplete(){return this.board.isSolved;}
 get section(){return {index:this.roomIndex,name:this.room.title,total:this.level.rooms.length};}
 status(){const b=this.board;let total=b.targets.length+b.keys.length+(b.room.code?1:0)+(b.room.receivers?.length||0)+new Set(b.plates.map(a=>a.pair)).size;let count=b.targets.filter(t=>b.crates.some(c=>same(c,t))).length+b.pickedKeys.length+(b.room.code&&b.room.code.every((v,i)=>b.runes[i]===v)?1:0)+b.beams.lit.size+b.latched.length;return {count,total,label:`RAUM ${this.roomIndex+1} / ${this.level.rooms.length} · ${this.room.title.toUpperCase()}`};}
 perform(action){if(this.finished||this.moveCooldown>0)return false;const before=this.board.snapshot(),result=this.board.apply(action);if(result.message)this.callbacks.message?.(result.message);if(!result.changed)return false;this.history.push(before);if(this.history.length>500)this.history.shift();this.moves++;this.moveCooldown=.135;this.callbacks.ability?.('puzzle');if(this.starSlot!==null&&this.board.star&&!this.stars[this.starSlot].collected){this.stars[this.starSlot].collected=true;this.callbacks.star?.(this.stars.filter(a=>a.collected).length);}if(this.board.won)this.nextRoom();this.callbacks.changed?.();return true;}
 move(dx,dy){return this.perform(Object.keys(directions).find(k=>directions[k][0]===dx&&directions[k][1]===dy));}
 useAbility(){return this.perform('E');}
 jump(){return this.useAbility();}
 undo(){if(this.finished||!this.history.length)return false;this.board.restore(this.history.pop());if(this.starSlot!==null)this.stars[this.starSlot].collected=this.board.star;this.callbacks.star?.(this.stars.filter(a=>a.collected).length);this.moveCooldown=0;this.callbacks.changed?.();return true;}
 restartRoom(){if(this.starSlot!==null)this.stars[this.starSlot].collected=false;this.loadRoom();this.callbacks.star?.(this.stars.filter(a=>a.collected).length);this.callbacks.message?.('Dieser Raum ist zurückgesetzt. Die vorherigen bleiben geschafft.');}
 hint(){const hints=this.room.hints;this.callbacks.message?.(hints[Math.min(this.hintIndex++,hints.length-1)]);}
 nextRoom(){if(this.roomIndex===this.level.rooms.length-1){this.finished=true;this.callbacks.win?.({time:this.elapsed,stars:this.stars.filter(a=>a.collected).length,deaths:0,moves:this.moves});return;}this.roomIndex++;this.loadRoom();this.callbacks.message?.(`Raum geschafft. Nächster Raum: ${this.room.title}`);this.callbacks.checkpoint?.();}
 step(dt,input={}){if(this.finished)return;this.elapsed+=dt;this.moveCooldown=Math.max(0,this.moveCooldown-dt);this.roomFlash=Math.max(0,this.roomFlash-dt*1.6);if(this.moveCooldown<=0){if(input.left)this.move(-1,0);else if(input.right)this.move(1,0);else if(input.up)this.move(0,-1);else if(input.down)this.move(0,1);}}
 checkpointState(){return {version:3,routeVersion:this.level.routeVersion||1,kind:'puzzle',roomIndex:this.roomIndex,board:this.board.snapshot(),stars:this.stars.map(s=>s.collected),elapsed:this.elapsed,moves:this.moves};}
 restoreCheckpoint(s){if(this.level.routeVersion&&s?.routeVersion!==this.level.routeVersion)return false;if(s?.version!==3||s.kind!=='puzzle'||!Number.isInteger(s.roomIndex)||s.roomIndex<0||s.roomIndex>=this.level.rooms.length)return false;this.roomIndex=s.roomIndex;this.loadRoom();if(!this.board.restore(s.board)){this.roomIndex=0;this.loadRoom();return false;}this.stars.forEach((star,i)=>star.collected=!!s.stars?.[i]);this.elapsed=Math.max(0,Number(s.elapsed)||0);this.moves=Math.max(0,Number(s.moves)||0);return true;}
}
