import {LEVELS} from '../dist/levels.mjs';
import {crossing} from './route-checker.mjs';
let failures=0;
for(const l of LEVELS.filter(l=>['glide','grapple','ice','tower','finale','firefly'].includes(l.mode))){
 const pairs=[];
 if(l.mode==='firefly'){for(const s of l.sections){pairs.push([0,s.first],[s.first,0]);for(let i=s.first;i<s.last;i++)pairs.push([i,i+1],[i+1,i]);}}
 else for(let i=0;i<l.platforms.length-1;i++)pairs.push([i,i+1]);
 let failed=[];
 for(const [a,b]of pairs){const ability=l.abilityStages?.[l.platforms[b].section]||l.mode;if(!crossing(l,a,b,ability)){failed.push(`${a}->${b}`);failures++;}}
 console.log(l.id,l.mode,failed.length?'UNREACHABLE '+failed.join(', '):`PASS ${pairs.length} crossings`);
}
process.exitCode=failures?1:0;
