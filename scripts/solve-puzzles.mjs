import {PuzzleBoard} from '../dist/puzzle-engine.mjs';
import {PUZZLE_ROOMS} from '../dist/puzzles-data.mjs';
import {writeFileSync,mkdirSync,existsSync,readFileSync} from 'node:fs';
const output=new URL('../tests/fixtures/puzzle-solutions.json',import.meta.url);mkdirSync(new URL('../tests/fixtures/',import.meta.url),{recursive:true});
const results=existsSync(output)?JSON.parse(readFileSync(output,'utf8')):{};
class Heap{constructor(){this.a=[];}push(v){const a=this.a;a.push(v);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p].priority<=v.priority)break;a[i]=a[p];i=p;}a[i]=v;}pop(){const a=this.a,root=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let child=i*2+1;if(child+1<a.length&&a[child+1].priority<a[child].priority)child++;if(a[child].priority>=last.priority)break;a[i]=a[child];i=child;}a[i]=last;}return root;}}
function estimate(b){let h=0;for(const t of b.targets){const d=Math.min(...b.crates.map(c=>Math.abs(c.x-t.x)+Math.abs(c.y-t.y)));h+=d*1.6+(d?9:0);}for(const k of b.keys)if(!b.pickedKeys.includes(`${k.x},${k.y}`))h+=8+Math.hypot(b.player.x-k.x,b.player.y-k.y)*.15;if(b.room.code)b.room.code.forEach((v,i)=>{if(b.runes[i]!==v){const t=b.terminals.find(t=>t.index===i);h+=7+(Math.abs(b.player.x-t.x)+Math.abs(b.player.y-t.y))*.2;}});h+=(b.room.receivers?.length||0)*14-b.beams.lit.size*14;for(const pair of new Set(b.plates.map(p=>p.pair)))if(!b.latched.includes(pair)){h+=15;const plates=b.plates.filter(p=>p.pair===pair);if(plates.length===2)h+=Math.min(...[[0,1],[1,0]].map(order=>plates.reduce((sum,p,i)=>sum+Math.abs(b.avatars[order[i]].x-p.x)+Math.abs(b.avatars[order[i]].y-p.y),0)))*.5;}if(b.isSolved){for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++)if(b.tile(x,y)==='X')h+=Math.abs(x-b.player.x)+Math.abs(y-b.player.y);}return h;}
const filter=process.argv[2];
for(const [kind,rooms] of Object.entries(PUZZLE_ROOMS))for(const [i,room] of rooms.entries()){
 const name=`${kind}-${i}`;if(filter&&!name.startsWith(filter))continue;
 const check=new PuzzleBoard(room,kind);let valid=!!results[name];if(valid){for(const action of results[name])check.apply(action);valid=check.won;}if(valid){console.log(name,'retained',results[name].length);continue;}
 const b=new PuzzleBoard(room,kind),heap=new Heap(),seen=new Map();heap.push({state:b.snapshot(),path:'',priority:estimate(b)});let count=0,solution=null;const start=Date.now();
 while(heap.a.length&&count<180000&&Date.now()-start<18000){const node=heap.pop();b.restore(node.state);if(b.won){solution=node.path;break;}const hash=b.hash();if((seen.get(hash)??Infinity)<=node.path.length)continue;seen.set(hash,node.path.length);count++;
  for(const action of ['U','D','L','R','E']){b.restore(node.state);const r=b.apply(action);if(!r.changed)continue;const path=node.path+action,hash=b.hash();if((seen.get(hash)??Infinity)<=path.length)continue;heap.push({state:b.snapshot(),path,priority:path.length*.48+estimate(b)});}
 }
 if(solution){results[name]=solution;writeFileSync(output,JSON.stringify(results,null,2)+'\n');console.log(name,'SOLVED',solution.length,'actions',count,'states',Date.now()-start,'ms');}else console.log(name,'UNSOLVED',count,'states',heap.a.length,'queued',Date.now()-start,'ms');
}
