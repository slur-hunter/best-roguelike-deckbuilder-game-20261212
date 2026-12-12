// render.js — every screen, drawn bg -> scene -> HUD. All text >= 30px.
import { CARDS, cardVal } from './cards.js';
import { ROOM_ICON, ROOM_NAME } from './map.js';
import { background, creature, icon, keeper, rr } from './art.js';
import { button, chip, floaters, hpBar, panel, text, topBar } from './hud.js';
import { score } from './combat.js';

export const W=1280, H=720;
const KIND_COLOR={atk:'#d6455a',def:'#4da3ff',mark:'#2fbfa5',burst:'#f2b134',slam:'#e07b39',
  surge:'#ffd23f',rally:'#ff8fab',mend:'#7CFC98',twin:'#b388ff',all:'#ff6b6b'};
const BONUS_ICON={burn:'flame',combo:'bolt',draw:'eye',vuln:'eye',per:'burst',hit:'sword',
  weak:'drop',str:'flag',dex:'shield',block:'shield',hits:'twin'};

export function drawCard(s,g,c,x,y,w,h,fn){
  const def=CARDS[c.id], col=KIND_COLOR[def.kind];
  g.fillStyle='rgba(0,0,0,.45)'; rr(g,x+5,y+7,w,h,16); g.fill();
  g.fillStyle='#f4e3bb'; rr(g,x,y,w,h,16); g.fill();
  g.fillStyle=col; rr(g,x,y,w,52,16); g.fill(); g.fillRect(x,y+34,w,18);
  g.strokeStyle=col; g.lineWidth=6; rr(g,x,y,w,h,16); g.stroke();
  text(g,def.name+(c.up?'+':''),x+w/2,y+27,31,'#fff','center',900);
  // cost orb
  g.fillStyle='#14202e'; g.beginPath(); g.arc(x+4,y+4,30,0,7); g.fill();
  g.strokeStyle='#ffd23f'; g.lineWidth=5; g.beginPath(); g.arc(x+4,y+4,30,0,7); g.stroke();
  text(g,String(def.cost),x+4,y+5,38,'#ffd23f','center',900);
  // art window
  const grad=g.createLinearGradient(x,y+58,x,y+h-58);
  grad.addColorStop(0,'#173a4d'); grad.addColorStop(1,'#0d3b3a');
  g.fillStyle=grad; rr(g,x+12,y+60,w-24,h-128,12); g.fill();
  icon(g,def.icon,x+w/2,y+60+(h-128)/2,Math.min(84,h*0.34),col);
  // main value + bonus: three numbers per card face with the cost
  text(g,String(cardVal(c)),x+52,y+h-32,54,'#14202e','center',900);
  icon(g,BONUS_ICON[def.bonus[0]]||'bolt',x+w-78,y+h-32,44,col);
  text(g,'+'+def.bonus[1],x+w-34,y+h-32,38,'#14202e','center',900);
  for(let i=0;i<=def.rare;i++){ g.fillStyle='#f2b134';
    g.beginPath(); g.arc(x+w-24-i*26,y+76,9,0,7); g.fill(); }
  if(fn) s.hits.push({x,y,w,h,fn,id:'card:'+def.name});
}
function intentPill(g,e,x,y){
  const it=e.intent; if(!it) return;
  const map={atk:['sword','#d6455a'],def:['shield','#4da3ff'],buff:['flag','#f2b134'],weak:['drop','#2fbfa5']};
  const [ic,col]=map[it.type];
  panel(g,x-72,y,144,58,'rgba(60,10,20,.92)',col);
  icon(g,ic,x-34,y+29,44,col);
  text(g,String(it.val),x+22,y+30,42,'#fff','center',900);
}
function statusChips(g,e,cx,y){
  const list=[['shield',e.block,'#4da3ff']];
  if(e.burn)list.push(['flame',e.burn,'#ff8c42']);
  if(e.weak)list.push(['drop',e.weak,'#2fbfa5']);
  if(e.vuln)list.push(['eye',e.vuln,'#6ee7ff']);
  if(e.mark)list.push(['burst',e.mark,'#ffd23f']);
  if(e.str)list.push(['flag',e.str,'#ff8fab']);
  if(list.length===1)list.push(['crown',e.lv,'#b388ff']);
  const w=100, total=list.length*w+(list.length-1)*8;
  list.forEach((c,i)=>chip(g,c[0],c[1],cx-total/2+i*(w+8),y,c[2],w));
}
function combat(s,g){
  background(g,W,H,s.room&&s.room.type==='boss'?1:0);
  // turn + combo + message
  chip(g,'bolt',s.turn,16,76,'#ffd23f',112);
  panel(g,150,74,400,58);
  const hoverCard=s.hover>=0&&s.hand[s.hover]?CARDS[s.hand[s.hover].id]:null;
  text(g,hoverCard?hoverCard.name+': '+hoverCard.text:s.msg,350,104,34,'#ffd23f','center',900);
  chip(g,'burst','x'+s.combo,1152,76,'#ff8fab',112);
  const incoming=s.enemies.filter(e=>e.hp>0&&e.intent&&e.intent.type==='atk')
    .reduce((a,e)=>a+e.intent.val,0);
  chip(g,'sword',incoming,16,140,'#ff6b6b',112); // incoming damage total: plan block vs it
  // keeper
  keeper(g,205,292,1.02);
  text(g,'KEEPER',205,156,34,'#fff','center',900);
  hpBar(g,85,392,240,s.hp,s.maxHp);
  chip(g,'shield',s.block,44,442,'#4da3ff',108);
  chip(g,'sword',s.str,160,442,'#ff8fab',108);
  chip(g,'flag',s.dex,276,442,'#7CFC98',108);
  // enemies
  s.enemies.forEach((e,i)=>{
    const x=i===0?640:1005, sc=e.shape==='index'?1.12:1.0;
    if(e.hp<=0){ g.globalAlpha=0.25; }
    if(s.target===i&&e.hp>0){ g.strokeStyle='#ffd23f'; g.lineWidth=6;
      g.beginPath(); g.ellipse(x,404,118,26,0,0,7); g.stroke(); }
    creature(g,e,x,292,sc);
    g.globalAlpha=1;
    intentPill(g,e,x,74);
    panel(g,x-118,140,236,52,'rgba(9,12,24,.82)','rgba(255,255,255,.35)');
    text(g,e.name,x,167,34,'#fff','center',900);
    if(e.shape==='index'){ // boss phase pips: one per third of HP
      for(let i=0;i<3;i++){ g.fillStyle=e.hp>e.max*(i+1)/3?'#ffd23f':'#3a4666';
        g.beginPath(); g.arc(x-44+i*44,224,15,0,7); g.fill();
        text(g,String(i+1),x-44+i*44,225,34,'#14202e','center',900); } }
    hpBar(g,x-125,392,250,Math.max(0,e.hp),e.max,'#ff6b6b');
    statusChips(g,e,x,442);
    s.hits.push({x:x-120,y:150,w:240,h:250,fn:()=>{s.target=i;},id:'enemy:'+e.name});
  });
  // energy orb + piles + hand
  g.fillStyle='#14202e'; g.beginPath(); g.arc(66,566,44,0,7); g.fill();
  g.strokeStyle='#ffd23f'; g.lineWidth=6; g.beginPath(); g.arc(66,566,44,0,7); g.stroke();
  icon(g,'bolt',66,540,40,'#ffd23f');
  text(g,`${s.energy}/${s.maxEnergy}`,66,586,36,'#fff','center',900);
  pile(g,s.draw.length,14,622,'#4da3ff');
  pile(g,s.discard.length,1170,622,'#8a93a8');
  chip(g,'skull',s.exhaust.length,1162,540,'#b388ff',104);
  button(s,g,'END ▶',1128,442,140,58,()=>s.onEndTurn&&s.onEndTurn(),'#d6455a',36);
  const cw=190,gap=10,total=s.hand.length*cw+(s.hand.length-1)*gap;
  const x0=Math.max(150,(W-total)/2);
  s.hand.forEach((c,i)=>{
    const lift=s.hover===i?-20:0;
    const afford=s.energy>=CARDS[c.id].cost;
    if(!afford)g.globalAlpha=0.55;
    drawCard(s,g,c,x0+i*(cw+gap),512+lift,cw,200,()=>s.onCard&&s.onCard(i));
    g.globalAlpha=1;
    s.hits[s.hits.length-1].hover=i;
  });
}
function pile(g,n,x,y,color){
  g.fillStyle=color; rr(g,x,y,96,86,10); g.fill();
  g.strokeStyle='#fff'; g.lineWidth=4; rr(g,x,y,96,86,10); g.stroke();
  icon(g,'eye',x+48,y+26,40,'rgba(255,255,255,.9)');
  text(g,String(n),x+48,y+64,40,'#fff','center',900);
}
function mapNodes(s,g,x0,yTop,dx,dy,clickable,R=32){
  // paths first
  g.strokeStyle='rgba(255,210,63,.55)'; g.lineWidth=5;
  s.map.forEach((row,f)=>{ if(f===8)return;
    row.forEach(node=>{ const a=nodePos(node,x0,yTop,dx,dy);
      s.map[f+1].forEach(n2=>{ const b=nodePos(n2,x0,yTop,dx,dy);
        g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke(); }); }); });
  s.map.flat().forEach(node=>{
    const [x,y]=nodePos(node,x0,yTop,dx,dy);
    const next=node.floor===s.floor+1, cur=node.floor===s.floor;
    g.fillStyle=node.done?'#2e7d4f':next?'#f2b134':cur?'#d6455a':'#2a3556';
    g.beginPath(); g.arc(x,y,node.type==='boss'?R+8:R,0,7); g.fill();
    g.strokeStyle=next?'#fff':'rgba(255,255,255,.5)'; g.lineWidth=next?6:3;
    g.beginPath(); g.arc(x,y,node.type==='boss'?R+8:R,0,7); g.stroke();
    icon(g,ROOM_ICON[node.type],x,y,R*1.35,node.done||next?'#14202e':'#ffd23f');
    g.fillStyle='rgba(9,12,24,.92)'; g.beginPath(); g.arc(x+52,y,19,0,7); g.fill();
    text(g,String(node.floor),x+52,y+1,34,'#fff','center',900);
    if(clickable&&next) s.hits.push({x:x-38,y:y-38,w:76,h:76,
      fn:()=>s.onRoom&&s.onRoom(node),id:'room:'+node.type+node.floor});
  });
}
function nodePos(node,x0,yTop,dx,dy){
  const lanes=node.floor===9?1:2;
  const x=lanes===1?x0+dx/2:x0+node.lane*dx;
  return [x, yTop+(9-node.floor)*dy];
}
function deckStrip(s,g,x,y){
  const counts={}; s.deck.forEach(c=>counts[c.id]=(counts[c.id]||0)+1);
  const ids=Object.keys(counts).slice(0,6);
  ids.forEach((id,i)=>{ const cx=x+i*208;
    panel(g,cx,y,200,58,'rgba(13,18,34,.92)','rgba(255,255,255,.4)');
    icon(g,CARDS[id].icon,cx+24,y+29,36,KIND_COLOR[CARDS[id].kind]);
    text(g,CARDS[id].name,cx+46,y+30,30,'#fff','left',900);
    text(g,'x'+counts[id],cx+180,y+30,34,'#ffd23f','center',900); });
}
function mapScreen(s,g){
  background(g,W,H,0);
  panel(g,36,84,520,86); text(g,'EMBERFALL ARCHIVE',296,116,40,'#ffd23f','center',900);
  text(g,s.msg,296,152,32,'#fff','center',900);
  mapNodes(s,g,180,196,300,54,true);
  panel(g,760,84,484,420);
  text(g,'DECK '+s.deck.length,1002,122,38,'#fff','center',900);
  const counts={}; s.deck.forEach(c=>counts[c.id]=(counts[c.id]||0)+1);
  Object.keys(counts).slice(0,6).forEach((id,i)=>{
    const y=168+i*54;
    icon(g,CARDS[id].icon,812,y,42,KIND_COLOR[CARDS[id].kind]);
    text(g,CARDS[id].name,848,y,32,'#fff','left',900);
    text(g,'x'+counts[id],1150,y,36,'#ffd23f','center',900);
    text(g,String(CARDS[id].val),1080,y,36,'#6ee7ff','center',900); });
  text(g,'RELICS '+s.relics.length,1002,512,36,'#ffd23f','center',900);
  s.relics.forEach((r,i)=>{ const x=800+i*150;
    panel(g,x,540,140,64,'rgba(42,28,64,.95)','rgba(242,177,52,.8)');
    icon(g,r.icon,x+34,572,44,'#ffd23f');
    text(g,'+'+r.val,x+92,573,38,'#fff','center',900); });
}
function rewardScreen(s,g){
  background(g,W,H,0);
  panel(g,28,84,470,64); text(g,'VICTORY  +'+(s.lastGold||0)+' GOLD',263,117,36,'#7CFC98','center',900);
  mapNodes(s,g,110,200,240,46,false,26);
  panel(g,560,84,690,64); text(g,'CHOOSE 1 CARD',905,117,40,'#ffd23f','center',900);
  s.rewards.forEach((id,i)=>{
    drawCard(s,g,{id,up:0},580+i*228,168,212,300,()=>s.onReward&&s.onReward(id));
  });
  button(s,g,'SKIP',1010,492,200,60,()=>s.onReward&&s.onReward(null),'#39415e',36);
  const nextRow=s.map[Math.min(8,s.floor)]||[];
  panel(g,560,564,690,64,'rgba(13,18,34,.92)','rgba(242,177,52,.7)');
  text(g,'NEXT '+(s.floor+1)+' '+nextRow.map(n=>ROOM_NAME[n.type]).join('/'),582,597,34,'#6ee7ff','left',900);
  s.relics.slice(0,3).forEach((r,i)=>{ const x=954+i*96;
    panel(g,x,572,90,50,'rgba(42,28,64,.95)','rgba(242,177,52,.8)');
    icon(g,r.icon,x+19,597,36,'#ffd23f'); text(g,'+'+r.val,x+36,598,32,'#fff','left',900); });
  chip(g,'coin',s.gold,580,492,'#ffd23f',140);
  chip(g,'heart',s.hp,740,492,'#ff6b6b',140);
  deckStrip(s,g,20,640);
}
function shopScreen(s,g){
  background(g,W,H,0);
  panel(g,340,84,600,70); text(g,'TIDE SHOP',640,120,44,'#ffd23f','center',900);
  s.shop.forEach((it,i)=>{ const x=170+i*330;
    drawCard(s,g,{id:it.id,up:0},x,180,230,320,()=>s.onBuy&&s.onBuy(i));
    chip(g,'coin',it.price,x+45,516,'#ffd23f',140); });
  button(s,g,'HEAL 20 · 40',170,596,300,64,()=>s.onShopHeal&&s.onShopHeal(),'#2e7d4f',34);
  button(s,g,'LEAVE ▶',810,596,300,64,()=>s.onLeave&&s.onLeave(),'#39415e',36);
}
function restScreen(s,g){
  background(g,W,H,0); keeper(g,340,330,1.5);
  panel(g,560,120,640,80); text(g,'LANTERN REST',880,161,44,'#ffd23f','center',900);
  button(s,g,'HEAL +24 HP',600,260,560,84,()=>s.onRest&&s.onRest('heal'),'#2e7d4f',40);
  button(s,g,'UPGRADE CARD +3',600,380,560,84,()=>s.onRest&&s.onRest('up'),'#e07b39',40);
  chip(g,'heart',s.hp,640,510,'#ff6b6b',150);
  chip(g,'coin',s.gold,820,510,'#ffd23f',150);
  chip(g,'crown',s.floor+'/9',1000,510,'#6ee7ff',150);
}
function eventScreen(s,g){
  background(g,W,H,1); creature(g,{shape:'scribe',hue:'#2fbfa5'},330,330,1.5);
  panel(g,540,110,680,110); text(g,'THE INDEX WHISPERS',880,148,40,'#ffd23f','center',900);
  text(g,'TRADE BLOOD FOR GOLD?',880,192,32,'#fff','center',900);
  button(s,g,'-8 HP  +70 GOLD',580,270,600,84,()=>s.onEvent&&s.onEvent('gold'),'#d6455a',38);
  button(s,g,'+1 RELIC  -30 GOLD',580,390,600,84,()=>s.onEvent&&s.onEvent('relic'),'#7c4dff',38);
  button(s,g,'WALK AWAY',580,510,600,72,()=>s.onEvent&&s.onEvent('leave'),'#39415e',36);
}
function endScreen(s,g){
  background(g,W,H,s.over==='victory'?0:1);
  const win=s.over==='victory';
  panel(g,20,76,776,478,'rgba(10,16,30,.96)','rgba(255,210,63,.35)');
  panel(g,28,84,760,84,win?'rgba(20,60,36,.94)':'rgba(60,14,24,.94)');
  text(g,win?'★ ARCHIVE SAVED ★':'THE FLOOD WINS',408,127,46,win?'#7CFC98':'#ff6b6b','center',900);
  const st=s.stats;
  const cells=[['SCORE',score(s)],['FLOOR',s.floor+'/9'],['KILLS',st.kills],['TURNS',st.turns],
    ['PLAYED',st.played],['DAMAGE',st.dealt],['TAKEN',st.taken],['GOLD +',st.gold],
    ['HP LEFT',s.hp],['DECK',s.deck.length],['ELITES',st.elites],['RELICS',s.relics.length]];
  cells.forEach((c,i)=>{ const x=28+(i%4)*192, y=186+Math.floor(i/4)*118;
    panel(g,x,y,182,106);
    text(g,c[0],x+91,y+28,30,'#9fb4d8','center',900);
    text(g,String(c[1]),x+91,y+72,46,'#ffd23f','center',900); });
  // deck list right
  panel(g,820,84,432,470);
  text(g,'FINAL DECK '+s.deck.length,1036,120,36,'#fff','center',900);
  const counts={}; s.deck.forEach(c=>counts[c.id]=(counts[c.id]||0)+1);
  Object.keys(counts).slice(0,8).forEach((id,i)=>{ const y=168+i*48;
    icon(g,CARDS[id].icon,862,y,40,KIND_COLOR[CARDS[id].kind]);
    text(g,CARDS[id].name,892,y,31,'#fff','left',900);
    text(g,String(CARDS[id].val),1130,y,36,'#6ee7ff','center',900);
    text(g,'x'+counts[id],1204,y,36,'#ffd23f','center',900); });
  for(let i=0;i<9;i++){ const x=54+i*40;
    g.fillStyle=i<s.floor?'#7CFC98':'#3a4666'; g.beginPath(); g.arc(x,628,17,0,7); g.fill();
    text(g,String(i+1),x,629,34,'#14202e','center',900); }
  button(s,g,'PLAY AGAIN',420,592,360,72,()=>s.onRestart&&s.onRestart(),'#e07b39',40);
  chip(g,'coin',s.gold,820,592,'#ffd23f',150);
  chip(g,'heart',s.hp,990,592,'#ff6b6b',150);
}
export function render(s,g){
  s.hits=[];
  g.save();
  if(s.shake>0){ g.translate((Math.random()-0.5)*s.shake,(Math.random()-0.5)*s.shake); s.shake*=0.82; if(s.shake<0.4)s.shake=0; }
  if(s.screen==='combat')combat(s,g);
  else if(s.screen==='reward')rewardScreen(s,g);
  else if(s.screen==='shop')shopScreen(s,g);
  else if(s.screen==='rest')restScreen(s,g);
  else if(s.screen==='event')eventScreen(s,g);
  else if(s.screen==='end')endScreen(s,g);
  else mapScreen(s,g);
  topBar(s,g,W);
  floaters(s,g);
  g.restore();
}
