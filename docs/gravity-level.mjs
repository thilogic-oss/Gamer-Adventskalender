export function createGravityCampaign(original) {
 const level = {...original, title:'Der Himmel zerbricht', genre:'Gravitationsflucht', routeVersion:2,
  intro:'Der Himmel bricht in Inseln auseinander. Wechsle zwischen Boden und Decke, sammle ihre Runen und bleib dem violetten Raumriss voraus. Laternen sichern deinen Weg; im Pausenmenü steht die Welt still.',
  objective:'Sammle 32 Runen abwechselnd an Decke und Boden und entkomme dem Raumriss.',
  tip:'E kippt die Schwerkraft. Überbrücke Bodenlücken an der Decke und wechsle vor deren Ende zurück. Rote Dornen meiden! Der Raumriss kommt von links.',
  durationHint:'4 Etappen · 16 Gravitationskammern · Verfolgender Raumriss · Checkpoints',
  sections:[], platforms:[], ceilings:[], objects:[], hazards:[], stars:[], barriers:[], flipMarkers:[],
  anchors:[], portals:[], plates:[], updrafts:[], air:[], boss:null, wind:0, height:720, edition:3,
  gravityChallenge:{speed:175, acceleration:12, spawnGap:720, checkpointGap:620, grace:2.5}};
 const names=['Der erste Riss','Zähne am Himmel','Kein sicherer Boden','Der letzte Polsprung'];
 for(let stage=0;stage<4;stage++) {
  const first=level.platforms.length;
  for(let room=0;room<4;room++) {
   const cell=stage*4+room, x=cell*1200, ceilingY=[180,145,225,165][(room+stage)%4];
   const floor=(offset,width,checkpoint=false)=>level.platforms.push({x:x+offset,y:550,w:width,h:26,phase:0,special:'',checkpoint,id:level.platforms.length,section:stage});
   floor(0,260,cell>0);floor(720,210);floor(930,180);floor(1130,cell===15?220:70);
   level.ceilings.push({x:x+170+(room%2)*30,y:ceilingY,w:650-(room%2)*30,section:stage});
   for(const [offset,y,polarity] of [[440+(room%3)*25,ceilingY+28,-1],[960,518,1]])
    level.objects.push({id:level.objects.length,kind:'rune',x:x+offset,y,section:stage,polarity});
   if(stage===1||stage===3)level.hazards.push({id:level.hazards.length,kind:'spikes',x:x+700,y:ceilingY,w:95,h:32,side:'ceiling',section:stage});
   if(stage>=2)level.hazards.push({id:level.hazards.length,kind:'spikes',x:x+1045,y:518,w:65,h:32,side:'floor',section:stage});
   level.flipMarkers.push({x:x+160,y:350,polarity:-1,label:cell<2?'E · ZUR DECKE':''},{x:x+610,y:ceilingY+85,polarity:1,label:cell<2?'E · ZUM BODEN':''});
  }
  const last=level.platforms.length-1;
  level.sections.push({index:stage,name:names[stage],total:4,first,last,startX:stage*4800,endX:(stage+1)*4800,startY:550,endY:550,biome:stage<2?1:3});
  if(stage<3)level.barriers.push({axis:'wall',x:(stage+1)*4800-28,y:-260,w:18,h:1100,section:stage});
 }
 for(const [id,cell] of [2,7,13].entries()) {
  const ceiling=level.ceilings[cell];
  level.stars.push({id,x:cell*1200+555,y:ceiling.y+58});
 }
 const end=level.platforms.at(-1);
 level.width=end.x+end.w+160;level.goal={x:end.x+end.w-75,y:end.y};
 return level;
}
