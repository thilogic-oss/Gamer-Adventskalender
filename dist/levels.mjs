import {remixLevels} from './adventures.mjs?v=3.2';
import {createCampaign} from './campaign.mjs?v=3.2';
export const BIOMES = [
  {name:'Der Dämmerwald',sky:['#0b1c2b','#294d59'],mountain:'#25434f',pine:'#112f3a',accent:'#8ed5d9',ground:'#355565'},
  {name:'Die Glasgärten',sky:['#111e35','#364c70'],mountain:'#344466',pine:'#1c2d4b',accent:'#b5bdf5',ground:'#4c597a'},
  {name:'Das Sternenmeer',sky:['#111d36','#27566a'],mountain:'#24485f',pine:'#163449',accent:'#8fe0dc',ground:'#386376'},
  {name:'Die Wolkenwerkstatt',sky:['#282038','#6c5364'],mountain:'#594354',pine:'#392e44',accent:'#f2bbd4',ground:'#745970'},
  {name:'Der Frostpalast',sky:['#142b3c','#426b79'],mountain:'#355865',pine:'#1c3e4a',accent:'#c3e9ee',ground:'#557c89'},
  {name:'Der Weg zum Morgen',sky:['#29243c','#855c65'],mountain:'#654d61',pine:'#3f354d',accent:'#f1cf9c',ground:'#876877'}
];
// Every route is authored as [height, width, gap, light, special].
// light: 0 = shared, 1 = moon, 2 = starlight. Specials: b bounce, c crumble, m moving.
const routes = [
 [[510,240,0],[475,145,55],[425,130,65,1],[470,150,70,2],[425,140,60],[390,130,70,1],[450,150,65,2],[490,240,60]],
 [[520,220,0],[460,130,65,1],[400,115,70,2],[450,140,80,1],[500,130,75],[425,120,75,2],[365,130,70,1],[420,130,80,2],[475,240,65]],
 [[530,210,0],[455,115,75,1],[390,110,85,2],[445,120,85,1],[495,130,70],[420,110,90,2],[350,115,90,1],[410,110,85,2],[470,130,85,1],[510,240,65]],
 [[520,210,0],[450,110,85,2],[380,105,95,1],[430,110,100,2],[490,150,65],[430,100,95,1],[365,105,90,2],[420,110,95,1],[470,105,90,2],[405,110,85,1],[470,240,65]],
 [[520,230,0],[465,130,80,1],[410,115,85,2],[465,120,90,1],[515,140,70],[450,115,95,2],[385,120,85,1],[440,115,100,2],[490,240,70]],
 [[520,220,0],[440,110,95,2],[370,110,90,1],[425,115,100,2],[480,140,75],[410,100,95,1],[340,110,95,2],[400,110,100,1],[465,110,90,2],[505,240,75]],
 [[525,210,0],[465,115,80,1],[405,110,105,2],[345,105,95,1],[415,145,80],[475,110,100,2],[410,105,105,1],[350,110,95,2],[415,110,100,1],[480,240,80]],
 [[525,210,0],[450,105,100,2],[380,105,105,1],[445,110,110,2],[500,150,85],[430,100,105,1],[360,100,110,2],[425,105,110,1],[480,110,100,2],[410,110,105,1],[475,240,80]],
 [[520,210,0],[475,125,70,0,'b'],[350,130,95,1],[415,115,95,2],[480,145,80],[440,115,80,0,'b'],[310,120,100,2],[380,115,95,1],[450,125,85,2],[500,240,75]],
 [[525,210,0],[465,110,90,1],[410,115,80,0,'b'],[275,110,105,2],[345,145,85],[415,110,90,1],[470,115,90,0,'b'],[330,110,110,2],[400,115,105,1],[465,240,80]],
 [[525,210,0],[475,110,85,0,'b'],[340,105,115,1],[405,110,100,2],[475,145,85],[420,105,95,1],[360,110,85,0,'b'],[220,105,110,2],[300,110,95,1],[380,110,95,2],[470,240,80]],
 [[525,210,0],[455,105,100,2],[395,110,85,0,'b'],[250,105,115,1],[330,145,85],[410,105,105,2],[475,110,80,0,'b'],[330,105,115,1],[400,105,110,2],[335,110,95,1],[450,240,85]],
 [[525,210,0],[460,120,85,1,'c'],[395,115,90,2],[460,115,95,1,'c'],[515,145,80],[445,110,100,2,'c'],[380,110,95,1],[445,110,100,2,'c'],[500,240,80]],
 [[525,210,0],[450,110,90,2,'c'],[380,105,100,1,'c'],[440,110,105,2],[500,145,85],[430,105,100,1,'c'],[360,105,105,2,'c'],[420,110,105,1],[475,110,100,2,'c'],[510,240,80]],
 [[525,210,0],[470,110,85,0,'b'],[330,105,110,1,'c'],[400,110,105,2,'c'],[470,145,80],[410,105,100,1,'c'],[350,110,85,0,'b'],[215,105,115,2,'c'],[300,110,105,1],[390,110,105,2,'c'],[480,240,85]],
 [[525,210,0],[455,105,95,1,'c'],[390,105,105,2,'c'],[450,110,100,1,'c'],[510,150,85],[440,105,105,2,'c'],[370,105,110,1,'c'],[435,105,105,2,'c'],[365,110,95,0,'b'],[230,105,115,1,'c'],[350,115,100,2],[470,240,85]],
 [[525,210,0],[465,130,75,1,'m'],[405,125,85,2],[465,130,80,1,'m'],[515,150,75],[445,125,85,2,'m'],[385,120,90,1],[445,125,80,2,'m'],[500,240,80]],
 [[525,210,0],[450,125,80,2,'m'],[380,120,90,1,'m'],[440,120,90,2],[500,150,80],[430,120,90,1,'m'],[360,120,95,2,'m'],[425,120,90,1],[480,125,85,2,'m'],[520,240,80]],
 [[525,210,0],[465,120,85,1,'m'],[400,115,90,2,'c'],[460,120,85,1,'m'],[515,150,75],[445,120,85,2,'m'],[385,115,95,1,'c'],[445,120,85,2,'m'],[380,120,85,1],[450,240,80]],
 [[525,210,0],[465,120,80,0,'b'],[330,120,100,2,'m'],[400,115,90,1,'c'],[470,150,80],[410,120,90,2,'m'],[350,120,80,0,'b'],[220,120,105,1,'m'],[305,115,95,2,'c'],[390,120,90,1,'m'],[480,240,80]],
 [[525,210,0],[455,110,95,1,'c'],[385,120,90,2,'m'],[450,110,100,1],[510,150,80],[450,115,85,0,'b'],[310,110,110,2,'c'],[385,120,95,1,'m'],[455,110,100,2,'c'],[395,115,95,1],[480,240,80]],
 [[525,210,0],[460,120,80,2,'m'],[395,110,100,1,'c'],[450,115,85,0,'b'],[310,150,105],[385,110,100,2,'c'],[455,120,90,1,'m'],[390,110,100,2,'c'],[325,120,90,1,'m'],[405,110,100,2],[490,240,80]],
 [[525,210,0],[455,110,100,1,'c'],[385,120,90,2,'m'],[445,115,90,0,'b'],[300,150,110],[380,110,105,1,'c'],[455,120,90,2,'m'],[390,110,105,1,'c'],[325,115,90,0,'b'],[190,120,110,2,'m'],[280,110,100,1],[375,115,100,2,'c'],[480,240,80]],
 [[525,230,0],[455,115,90,1,'m'],[385,110,100,2,'c'],[450,120,90,0,'b'],[310,155,105],[390,110,100,1,'c'],[460,120,90,2,'m'],[395,115,95,1,'c'],[330,120,85,0,'b'],[195,155,105],[280,120,95,2,'m'],[365,110,100,1,'c'],[435,120,95,2,'m'],[370,120,85,0,'b'],[240,130,105,1],[350,130,90,2],[470,290,75]]
];
const titles = ['Der erste Funke','Zwischen zwei Welten','Über den Wipfeln','Die stille Lichtung','Ein Hauch von Winter','Gläserne Wege','Tanz der Flocken','Das blaue Wunder','Sternenspringer','Hoch hinaus','Ein Meer aus Licht','Der Mond wartet','Flüchtige Schritte','Keine Zeit verlieren','Wolkenfänger','Die große Werkstatt','Treibende Inseln','Ein frostiger Walzer','Das Spiegelschloss','Über den Wolken','Die längste Nacht','Ein Wunsch im Wind','Dem Morgen entgegen','Das Licht kehrt heim'];
const tips = [
 'Leertaste: Doppelsprung. E: Lichtwelt wechseln. Sammle Sterne und erreiche die Laterne.',
 'E wechselt die Welt: Blau trägt dich im Mondlicht, Gold im Sternenglanz.',
 'Wechsle die Lichtwelt auch mitten im Sprung. Dein roter Schal zeigt dir den Weg.',
 'Leuchtende Laternen sind Checkpoints. Ein Sturz ist nur ein neuer Anlauf.',
 'Ein Winterwind begleitet dich. Achte auf die treibenden Schneeflocken.',
 'Gegenwind? Mit dem Doppelsprung erreichst du auch weite Kanten.',
 'Manche Wege existieren nur in einer Lichtwelt. Schau vor dem Sprung genau hin.',
 'Drei Lichtsterne warten auf dich. Du kannst jedes Türchen erneut spielen.',
 'Rosa Pilze schleudern dich hoch! Halte deine zweite Sprungkraft für später bereit.',
 'Spring vom Pilz und wechsle in der Luft die Welt.',
 'Ein Pilzsprung bringt dich höher als jeder gewöhnliche Sprung.',
 'Sterne sammeln, Welten wechseln, weich landen. Du hast den Dreh raus.',
 'Rissige Wolken zerfallen kurz nach der Landung. Bleib in Bewegung!',
 'Ein kurzes Knistern kündigt den Zerfall an. Die Wolken kommen wieder.',
 'Nutze Pilze als Abkürzung, bevor die Wolken unter dir verschwinden.',
 'Die Werkstatt prüft dein Timing. Die Laternen bleiben sichere Rastplätze.',
 'Diese Inseln schweben. Spring dorthin, wo sie gleich sein werden.',
 'Bewegte Plattformen nehmen dich mit. Warte auf deinen Moment.',
 'Wechsle die Welt, bevor du auf deiner nächsten Insel landest.',
 'Ein letzter Tanz durch den Frostpalast. Nutze den Schwung der Pilze.',
 'Alles, was du gelernt hast, kommt heute zusammen. Trag das Licht weiter.',
 'Wind, Wolken und wandernde Inseln. Ein Sprung nach dem anderen.',
 'Fast zu Hause. Folge den drei Sternen durch die letzte dunkle Nacht.',
 'Heute leuchtet der ganze Winter für dich. Bring die letzte Laterne nach Hause.'
];
export const BASE_LEVELS = routes.map((route,i) => {
 let edge = 0;
 const platforms = route.map(([y,w,gap,phase=0,special=''],j) => {
   const x = edge + gap; edge=x+w;
   return {x,y,w,h:26,phase: j%4===0 ? 0 : phase,special,checkpoint:j>0&&j%4===0,id:j};
 });
 const count=platforms.length;
 const starIndices=[Math.floor(count*.25),Math.floor(count*.53),count-2];
 return {id:i+1,title:titles[i],tip:tips[i],biome:Math.floor(i/4),platforms,
   stars:starIndices.map((j,k)=>({x:platforms[j].x+platforms[j].w*.53,y:platforms[j].y-52,id:k})),
   goal:{x:platforms.at(-1).x+platforms.at(-1).w-80,y:platforms.at(-1).y},
   width:edge+180,wind:i>=4&&i<8?Math.sin(i*2.7)*70:i>=20?Math.sin(i)*45:0};
});
export const SHORT_LEVELS = remixLevels(BASE_LEVELS);
export const LEVELS = createCampaign(SHORT_LEVELS);

export function adventState(date = new Date()) {
 const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
 return {...parts,unlocked:parts.month===12?Math.min(parts.day,24):1,today:parts.month===12?Math.min(parts.day,24):1};
}
export function formatTime(s){return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;}
