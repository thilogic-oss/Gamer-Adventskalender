import {PUZZLE_ROOMS,PUZZLE_META} from './puzzles-data.mjs?v=3';
const shapes=[[0,-45,-85,-30,0,-80,-130,-65,-10,-70,-115,-40,0,-60,-100,0],[0,-80,-30,-120,-50,-145,-75,-20,-100,-50,-140,-65,0,-80,-35,0],[0,-60,-125,-70,-135,-50,-110,-25,-90,-145,-70,-10,-75,-120,-55,0],[0,-95,-40,-135,-75,-155,-90,-25,-115,-55,-145,-80,-20,-100,-45,0]];
const names={dash:['Der Funke','Kristallhöhen','Der blaue Grat','Sternenbahnhof'],chase:['Das erste Grollen','Die enge Schlucht','Über den Eisgrat','Die rettende Hütte'],gravity:['Ein anderer Himmel','Die Deckenbibliothek','Die verkehrte Brücke','Zurück zur Erde'],sled:['Die Talstation','Die Kurven von Frostbach','Der lange Sprung','Die letzte Abfahrt'],rewind:['Die erste Minute','Der Uhrmacherpfad','Die gestohlenen Stunden','Das große Pendel'],pogo:['Die Vorhut','Ein hüpfender Umweg','Der Turm der Garde','Die letzte Wachstube'],blaster:['Die Schneeballwiese','Ziele im Zuckerdorf','Die rote Kristallfabrik','Der verschneite Heimweg'],glide:['Der erste Aufwind','Die große Wolkenschlucht','Auf dem Rücken des Windes','Der Hafen der Wale'],rhythm:['Das leise Intro','Die Strophenbrücke','Das wilde Zwischenspiel','Der letzte Refrain'],grapple:['Die ersten Anker','Das schwebende Tal','Die langen Ketten','Ein Griff nach Hause'],stealth:['Der schlafende Garten','Die patrouillierende Brücke','Das Mondmünzenviertel','Der lautlose Ausgang'],ice:['Die dünne Kante','Wege, die es noch nicht gibt','Vier Portionen Winter','Die letzte Eisbrücke'],boss:['Der königliche Vorhof','Die Kristallwache','Der gefrorene Hof','Der Saal der Schneekrone'],firefly:['Sechs verlorene Lichter','Das Funkeln im Wald','Die Glühwürmchenschlucht','Ein ganzes Sternenvolk'],swim:['Unter dem ersten Eis','Die Blasengärten','Das tiefe Perlenriff','Die Winterquelle'],dark:['Die erste Fackel','Der verschluckte Wald','Schatten am alten Weg','Die Nacht wird heller'],finale:['Das letzte Paket','Ein Wunsch im Schnee','Mit Sternen schwingen','Das Fest erwacht','Die letzte Schneekrone']};
names.descent=['Das obere Glockenwerk','Die hängenden Gärten','Die verlorene Tiefe','Der Grund des Winters'];
names.tower=['Die Sternenquelle','Das Wolkengeschoss','Die schmale Krone','Höher als der Winter'];
const objectKinds={dash:'seal',rewind:'spring',blaster:'target',stealth:'coin',swim:'pearl',dark:'beacon',finale:'bell',descent:'bell',tower:'rune'};
const itemNames={seal:'Kristallsiegel',spring:'Uhrfedern',target:'Kristallziele',coin:'Mondmünzen',pearl:'Perlen',beacon:'Leuchtfeuer',bell:'Glocken',rune:'Runen',windbell:'Windglocken',firefly:'Glühwürmchen'};
export function createCampaign(short){return short.map(original=>{
 const kind=original.mode;
 if(PUZZLE_ROOMS[kind])return {...original,...PUZZLE_META[kind],mode:'puzzle',puzzleKind:kind,rooms:PUZZLE_ROOMS[kind],platforms:[],objects:[],hazards:[],anchors:[],portals:[],plates:[],boss:null,sections:[],width:1060,height:720,objective:'Löse drei aufeinander aufbauende Rätselräume und erreiche ihre Ausgänge.',durationHint:'3 Rätselräume · Mit Rückgängig und gestuften Tipps',stars:[0,1,2].map(id=>({id,x:40+id*40,y:40}))};
 const l={...original,sections:[],platforms:[],objects:[],hazards:[],anchors:[],portals:[],plates:[],barriers:[],ceilings:[],updrafts:[],air:[],boss:null,stars:[],wind:0,height:720,edition:3};
 const vertical=['tower','descent'].includes(kind),sectionCount=kind==='finale'?5:4,perSection=vertical?12:16;
 let edge=0,objectId=0,hazardId=0,anchorId=0;
 for(let s=0;s<sectionCount;s++){
  const first=l.platforms.length,sectionStart=edge,sectionName=names[kind]?.[s]||(['Der Eingang','Die zweite Kammer','Die große Prüfung','Der letzte Weg'][s]);
  for(let j=0;j<perSection;j++){
   let x,y,w,gap;
   if(vertical){x=[80,370,650,420,130,390][j%6];y=kind==='descent'?300+(s*perSection+j)*165:8240-(s*perSection+j)*160;w=j===0||j===perSection-1?250:210;}
   else {w=j===0||j===15?260:145+(j%3)*15;gap=j===0?(s?100:0):kind==='glide'?235+(j%3)*15:kind==='grapple'?195+(j%3)*15:kind==='ice'?185+(j%3)*15:85+(j*17+s*13+original.id)%50;x=edge+gap;edge=x+w;y=kind==='gravity'?550:kind==='swim'?605+(j%3)*10:kind==='sled'?515+((j+s)%3)*14:530+shapes[s%4][j];}
   const checkpoint=(s>0&&j===0)||j>0&&j%5===0||j===perSection-1;
   let special='';if(!checkpoint){if(kind==='rhythm')special='r';else if(kind==='pogo'&&j%5===2)special='b';else if(s>=1&&!['sled','swim','gravity','boss','chase'].includes(kind))special=j%6===3?'m':s>=2&&j%6===1?'c':'';if(kind==='finale'&&s===0&&j%6===4)special='b';}
   l.platforms.push({x,y,w,h:26,phase:0,special,checkpoint,id:l.platforms.length,section:s,rhythm:j%2,biome:(original.biome+(s>1?1:0))%6});
  }
  const slice=l.platforms.slice(first),last=slice.at(-1),section={index:s,name:sectionName,total:sectionCount,first,last:last.id,startX:sectionStart,endX:edge,startY:slice[0].y,endY:last.y,biome:slice[0].biome};l.sections.push(section);
  const object=(j,objKind)=>{const p=slice[j];return {x:p.x+p.w*.5,y:p.y-32,kind:objKind,id:objectId++,section:s};};
  if(objectKinds[kind])for(const j of vertical?[3,7,10]:[3,8,12])l.objects.push(object(j,objectKinds[kind]));
  if(kind==='gravity'){l.objects.push({...object(3,'rune'),y:190},object(12,'rune'));l.ceilings.push({x:slice[0].x-10,y:145,w:last.x+last.w-slice[0].x+20,section:s});}
  if(kind==='boss'&&s<sectionCount-1)for(const j of [4,11])l.objects.push(object(j,'target'));
  if(kind==='glide'){l.objects.push(object(6,'windbell'),object(12,'windbell'));for(const p of slice.slice(0,-1))l.updrafts.push({x:p.x+p.w+90,y:100,w:75,h:590});}
  if(kind==='firefly')for(const j of [2,4,6,9,11,13])l.objects.push(object(j,'firefly'));
  if(['grapple','tower','finale'].includes(kind))for(const p of slice.slice(1))l.anchors.push({x:p.x+p.w*.45,y:p.y-150,id:anchorId++,section:s});
  if(kind==='swim')for(const p of slice)l.air.push({x:p.x+p.w*.5,y:360+(p.id%3)*50});
  if(kind==='pogo')for(const j of [3,8,12]){const p=slice[j];l.hazards.push({x:p.x+p.w*.5,y:p.y-27,baseX:p.x+p.w*.5,baseY:p.y-27,kind:'guard',r:21,id:hazardId++,section:s});}
  if(['chase','rewind','stealth','dark','finale','sled','blaster','boss'].includes(kind)||s>0&&['dash','grapple','glide'].includes(kind))for(const j of [4,7,9,13]){const p=slice[j];l.hazards.push({x:p.x+p.w*.55,y:p.y-(kind==='stealth'?80:25),baseX:p.x+p.w*.55,baseY:p.y-25,kind:kind==='stealth'?'sentry':kind==='sled'?'crate':'orb',r:19,id:hazardId++,section:s});}
  if((l.objects.some(o=>o.section===s)||['grapple','ice','pogo'].includes(kind))&&s<sectionCount-1)l.barriers.push(vertical?{axis:kind==='descent'?'floor':'ceiling',x:0,y:last.y+(kind==='descent'?140:-140),w:1060,section:s}:{axis:'wall',x:last.x+last.w-28,y:-260,w:18,h:1100,section:s});
 }
 const end=l.platforms.at(-1);if(['boss','finale'].includes(kind)){end.w=1100;l.boss={x:end.x+760,y:end.y-60,hp:kind==='boss'?12:10,maxHp:kind==='boss'?12:10};l.hazards=l.hazards.filter(h=>h.section<l.sections.length-1||h.x<end.x-150);}
 l.width=vertical?1060:end.x+end.w+160;l.height=vertical?kind==='tower'?8700:l.platforms.at(-1).y+350:720;l.goal={x:end.x+end.w-75,y:end.y};
 l.requiredAnchors=l.sections.length*3;l.requiredIce=l.sections.length*2;l.requiredGuards=l.hazards.filter(h=>h.kind==='guard').length;
 for(const [id,index] of [[0,7],[1,Math.floor(l.platforms.length*.5)+3],[2,l.platforms.length-3]]){const p=l.platforms[index];l.stars.push({id,x:p.x+p.w*.65,y:p.y-67});}
 l.objective=l.objects.length?`Erfülle die Zwischenziele in ${l.sections.length} Etappen: ${l.objects.length} ${itemNames[l.objects[0].kind]}.`:`Erreiche das Ende der ${l.sections.length} langen Etappen.`;
 if(kind==='grapple')l.objective=`Nutze mindestens ${l.requiredAnchors} verschiedene Sternanker in vier Gebieten.`;if(kind==='ice')l.objective=`Baue mindestens ${l.requiredIce} Eisbrücken auf der Reise durch vier Schluchten.`;if(kind==='pogo')l.objective=`Überwinde ${l.requiredGuards} Schneewächter in vier Wachbezirken.`;if(kind==='boss')l.objective='Zerstöre sechs Frostsiegel in den Vorhöfen und triff den Schneekönig zwölfmal.';if(kind==='finale')l.objective=`Sammle ${l.objects.length} Festglocken in fünf Etappen und besiege die letzte Schneekrone.`;
 l.durationHint=`${l.sections.length} Etappen · ${l.platforms.length} Plattformen · Gespeicherte Checkpoints`;
 l.tip=original.tip.replace(/(die|alle) (drei|zwei|sechs) /g,'die ').replace(/drei /g,'mehrere ');if(kind==='grapple')l.tip='E: Sternenhaken. Benutze in jedem Gebiet mindestens drei verschiedene Anker. Kontrolltore öffnen nach erfülltem Zwischenziel.';if(kind==='boss')l.tip='E wirft Schneebälle. Zerstöre erst die Frostsiegel in den Vorhöfen. Am Ende wartet die große Schneekrone.';
 return l;
});}
