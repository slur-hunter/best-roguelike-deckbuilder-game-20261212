// render.js — every screen, drawn bg -> scene -> HUD. v4: ALL glyphs >= 44px.
import { CARDS, cardVal } from './cards.js';
import { ROOM_ICON, ROOM_NAME } from './map.js';
import { background, creature, icon, keeper, rr } from './art.js';
import { button, chip, floaters, hpBar, panel, text, textC, topBar } from './hud.js';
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
  g.fillStyle=c.up?'#8a6d1f':col; rr(g,x,y,w,62,16); g.fill(); g.fillRect(x,y+40,w,18);
  g.strokeStyle=col; g.lineWidth=6; rr(g,x,y,w,h,16); g.stroke();
  textC(g,def.name,x+w/2+6,y+31,54,'#fff','center',900,0.72);
  // cost orb top-left; upgraded cards get a gold name instead of a '+' glyph
  g.fillStyle='#14202e'; g.beginPath(); g.arc(x+4,y+4,30,0,7); g.fill();
  g.strokeStyle='#ffd23f'; g.lineWidth=5; g.beginPath(); g.arc(x+4,y+4,30,0,7); g.stroke();
  text(g,String(def.cost),x+4,y+5,54,'#ffd23f','center',900);
  // art window
  const artY=y+68, artH=Math.max(26,h-132);
  const grad=g.createLinearGradient(x,artY,x,artY+artH);
  grad.addColorStop(0,'#173a4d'); grad.addColorStop(1,'#0d3b3a');
  g.fillStyle=grad; rr(g,x+12,artY,w-24,artH,12); g.fill();
  icon(g,def.icon,x+w/2,artY+artH/2,Math.min(80,artH+2),col);
  for(let i=0;i<=def.rare;i++){ g.fillStyle='#f2b134';
    g.beginPath(); g.arc(x+w-22-i*26,artY+18,9,0,7); g.fill(); }
  // main value + bonus: three numbers per card face with the cost
  text(g,String(cardVal(c)),x+56,y+h-32,60,'#14202e','center',900);
  icon(g,BONUS_ICON[def.bonus[0]]||'bolt',x+w-84,y+h-32,40,col);
  text(g,'+'+def.bonus[1],x+w-38,y+h-32,54,'#14202e','center',900);
  if(fn) s.hits.push({x,y,w,h,fn,id:'card:'+def.name});
}
function intentPill(g,e,x,y){
  const it=e.intent; if(!it) return;
  const map={atk:['sword','#d6455a'],def:['shield','#4da3ff'],buff:['flag','#f2b134'],weak:['drop','#2fbfa5']};
  const [ic,col]=map[it.type];
  panel(g,x-98,y,196,70,'rgba(60,10,20,.94)',col);
  icon(g,ic,x-48,y+35,48,col);
  text(g,String(it.val),x+30,y+36,60,'#fff','center',900);
}
function statusChips(g,e,cx,y){
  const list=[['shield',e.block,'#4da3ff']];
  if(e.burn)list.push(['flame',e.burn,'#ff8c42']);
  if(e.weak)list.push(['drop',e.weak,'#2fbfa5']);
  if(e.vuln)list.push(['eye',e.vuln,'#6ee7ff']);
  if(e.mark)list.push(['burst',e.mark,'#ffd23f']);
  if(e.str)list.push(['flag',e.str,'#ff8fab']);
  if(list.length===1)list.push(['crown',e.lv,'#b388ff']);
  const w=116, total=list.length*w+(list.length-1)*8;
  list.forEach((c,i)=>{
    const x=cx-total/2+i*(w+8);
    panel(g,x,y,w,68,'rgba(13,18,34,.94)','rgba(255,255,255,.4)');
    icon(g,c[0],x+25,y+34,38,c[2]);
    text(g,String(c[1]),x+47,y+35,54,'#fff','left',900);
  });
}
function combat(s,g){
  background(g,W,H,s.room&&s.room.type==='boss'?1:0);
  // row 1: turn, message, enemy names, combo
  chip(g,'bolt',s.turn,14,82,'#ffd23f',148);
  panel(g,170,82,304,70);
  const hoverCard=s.hover>=0&&s.hand[s.hover]?CARDS[s.hand[s.hover].id]:null;
  textC(g,hoverCard?hoverCard.name+' '+hoverCard.val:s.msg,322,118,54,'#ffd23f','center',900,0.88);
  // row 2: incoming total, keeper name, intents, combo
  const incoming=s.enemies.filter(e=>e.hp>0&&e.intent&&e.intent.type==='atk')
    .reduce((a,e)=>a+e.intent.val,0);
  chip(g,'sword',incoming,14,160,'#ff6b6b',148);
  panel(g,170,160,240,70,'rgba(9,12,24,.88)','rgba(255,255,255,.35)');
  text(g,'KEEPER',290,196,54,'#fff','center',900);
  chip(g,'burst','x'+s.combo,1118,160,'#ff8fab',148);
  // keeper
  keeper(g,205,350,0.9);
  // enemies: name pill row 1, intent pill row 2, sprite, status badges, HP bar
  s.enemies.forEach((e,i)=>{
    const x=i===0?640:1010, sc=e.shape==='index'?0.84:0.9;
    panel(g,x-158,82,316,70,'rgba(9,12,24,.88)','rgba(255,255,255,.35)');
    textC(g,e.name,x,118,54,'#fff','center',900,0.88);
    intentPill(g,e,x,160);
    if(e.hp<=0){ g.globalAlpha=0.25; }
    if(s.target===i&&e.hp>0){ g.strokeStyle='#ffd23f'; g.lineWidth=6;
      g.beginPath(); g.ellipse(x,452,118,24,0,0,7); g.stroke(); }
    creature(g,e,x,350,sc);
    g.globalAlpha=1;
    if(e.shape==='index'){ // boss phase pips on the book: one per third of HP
      for(let i=0;i<3;i++){ g.fillStyle=e.hp>e.max*(i+1)/3?'#ffd23f':'#3a4666';
        g.beginPath(); g.arc(x-64+i*64,290,27,0,7); g.fill();
        g.strokeStyle='#14202e'; g.lineWidth=3; g.beginPath(); g.arc(x-64+i*64,290,27,0,7); g.stroke();
        text(g,String(i+1),x-64+i*64,291,54,'#14202e','center',900); } }
    statusChips(g,e,x,432);
    hpBar(g,x-140,506,280,Math.max(0,e.hp),e.max,'#ff6b6b');
    s.hits.push({x:x-120,y:230,w:240,h:230,fn:()=>{s.target=i;},id:'enemy:'+e.name});
  });
  // keeper status badges + HP bar
  const klist=[['shield',s.block,'#4da3ff'],['sword',s.str,'#ff8fab'],['flag',s.dex,'#7CFC98']];
  klist.forEach((c,i)=>{
    const x=10+i*124;
    panel(g,x,432,116,68,'rgba(13,18,34,.94)','rgba(255,255,255,.4)');
    icon(g,c[0],x+25,466,38,c[2]);
    text(g,String(c[1]),x+47,467,54,'#fff','left',900);
  });
  hpBar(g,65,506,280,s.hp,s.maxHp);
  button(s,g,'END',1148,432,124,68,()=>s.onEndTurn&&s.onEndTurn(),'#d6455a',54);
  // energy orb + piles + hand
  g.fillStyle='#14202e'; g.beginPath(); g.arc(48,606,46,0,7); g.fill();
  g.strokeStyle='#ffd23f'; g.lineWidth=6; g.beginPath(); g.arc(48,606,46,0,7); g.stroke();
  icon(g,'bolt',48,584,28,'#ffd23f');
  text(g,`${s.energy}/${s.maxEnergy}`,48,622,54,'#fff','center',900);
  pile(g,s.draw.length,6,662,'#4da3ff');
  pile(g,s.discard.length,1166,662,'#8a93a8');
  chip(g,'skull',s.exhaust.length,1162,584,'#b388ff',112);
  const cw=200,gap=6,total=s.hand.length*cw+(s.hand.length-1)*gap;
  const x0=Math.max(122,(W-total)/2);
  s.hand.forEach((c,i)=>{
    const lift=s.hover===i?-16:0;
    const afford=s.energy>=CARDS[c.id].cost;
    if(!afford)g.globalAlpha=0.55;
    drawCard(s,g,c,x0+i*(cw+gap),570+lift,cw,144,()=>s.onCard&&s.onCard(i));
    g.globalAlpha=1;
    s.hits[s.hits.length-1].hover=i;
  });
}
function pile(g,n,x,y,color){
  g.fillStyle=color; rr(g,x,y,108,52,10); g.fill();
  g.strokeStyle='#fff'; g.lineWidth=4; rr(g,x,y,108,52,10); g.stroke();
  icon(g,'eye',x+26,y+26,36,'rgba(255,255,255,.92)');
  text(g,String(n),x+50,y+27,54,'#fff','left',900);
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
    g.fillStyle='rgba(9,12,24,.94)'; g.beginPath(); g.arc(x+58,y,28,0,7); g.fill();
    g.strokeStyle='rgba(255,255,255,.45)'; g.lineWidth=3;
    g.beginPath(); g.arc(x+58,y,28,0,7); g.stroke();
    text(g,String(node.floor),x+58,y+1,54,'#fff','center',900);
    if(clickable&&next) s.hits.push({x:x-40,y:y-40,w:80,h:80,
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
  const ids=Object.keys(counts).slice(0,3);
  ids.forEach((id,i)=>{ const cx=x+i*416;
    panel(g,cx,y,408,68,'rgba(13,18,34,.94)','rgba(255,255,255,.4)');
    icon(g,CARDS[id].icon,cx+38,y+34,46,KIND_COLOR[CARDS[id].kind]);
    text(g,CARDS[id].name,cx+74,y+35,54,'#fff','left',900);
    text(g,'x'+counts[id],cx+348,y+35,54,'#ffd23f','center',900); });
}
function mapScreen(s,g){
  background(g,W,H,0);
  panel(g,36,84,560,116); textC(g,'EMBERFALL ARCHIVE',316,122,54,'#ffd23f','center',900,0.88);
  text(g,s.msg,316,172,54,'#fff','center',900);
  mapNodes(s,g,170,252,300,52,true);
  panel(g,760,84,484,428);
  text(g,'DECK '+s.deck.length,1002,124,54,'#fff','center',900);
  const counts={}; s.deck.forEach(c=>counts[c.id]=(counts[c.id]||0)+1);
  Object.keys(counts).slice(0,5).forEach((id,i)=>{
    const y=184+i*62;
    icon(g,CARDS[id].icon,812,y,44,KIND_COLOR[CARDS[id].kind]);
    text(g,CARDS[id].name,848,y,54,'#fff','left',900);
    text(g,String(CARDS[id].val),1076,y,54,'#6ee7ff','center',900);
    text(g,'x'+counts[id],1168,y,54,'#ffd23f','center',900); });
  text(g,'RELICS '+s.relics.length,1002,540,54,'#ffd23f','center',900);
  s.relics.slice(0,3).forEach((r,i)=>{ const x=764+i*162;
    panel(g,x,576,154,68,'rgba(42,28,64,.95)','rgba(242,177,52,.8)');
    icon(g,r.icon,x+36,610,46,'#ffd23f');
    text(g,'+'+r.val,x+100,611,54,'#fff','center',900); });
}
function rewardScreen(s,g){
  background(g,W,H,0);
  panel(g,28,82,470,70); text(g,'VICTORY  +'+(s.lastGold||0),263,118,54,'#7CFC98','center',900);
  mapNodes(s,g,104,200,240,52,false,27);
  panel(g,560,82,690,70); text(g,'CHOOSE 1 CARD',905,118,54,'#ffd23f','center',900);
  s.rewards.forEach((id,i)=>{
    drawCard(s,g,{id,up:0},580+i*228,168,212,300,()=>s.onReward&&s.onReward(id));
  });
  chip(g,'coin',s.gold,580,482,'#ffd23f',200);
  chip(g,'heart',s.hp,792,482,'#ff6b6b',200);
  button(s,g,'SKIP',1004,482,246,70,()=>s.onReward&&s.onReward(null),'#39415e',54);
  const nextRow=s.map[Math.min(8,s.floor)]||[];
  panel(g,560,560,690,70,'rgba(13,18,34,.94)','rgba(242,177,52,.7)');
  text(g,'NEXT '+(s.floor+1)+' '+nextRow.map(n=>ROOM_NAME[n.type]).join('/'),596,596,54,'#6ee7ff','left',900);
  deckStrip(s,g,16,642);
}
function shopScreen(s,g){
  background(g,W,H,0);
  panel(g,340,84,600,76); text(g,'TIDE SHOP',640,123,52,'#ffd23f','center',900);
  s.shop.forEach((it,i)=>{ const x=170+i*330;
    drawCard(s,g,{id:it.id,up:0},x,180,230,320,()=>s.onBuy&&s.onBuy(i));
    chip(g,'coin',it.price,x+30,516,'#ffd23f',170); });
  button(s,g,'HEAL 20 · 40',160,600,340,68,()=>s.onShopHeal&&s.onShopHeal(),'#2e7d4f',46);
  button(s,g,'LEAVE ▶',780,600,340,68,()=>s.onLeave&&s.onLeave(),'#39415e',54);
}
function restScreen(s,g){
  background(g,W,H,0); keeper(g,340,340,1.4);
  panel(g,560,110,640,84); text(g,'LANTERN REST',880,153,52,'#ffd23f','center',900);
  button(s,g,'HEAL +24 HP',600,250,560,88,()=>s.onRest&&s.onRest('heal'),'#2e7d4f',48);
  button(s,g,'UPGRADE +3',600,372,560,88,()=>s.onRest&&s.onRest('up'),'#e07b39',48);
  chip(g,'heart',s.hp,600,506,'#ff6b6b',180);
  chip(g,'coin',s.gold,800,506,'#ffd23f',180);
  chip(g,'crown',s.floor+'/9',1000,506,'#6ee7ff',180);
}
function eventScreen(s,g){
  background(g,W,H,1); creature(g,{shape:'scribe',hue:'#2fbfa5'},330,340,1.4);
  panel(g,540,100,680,124); text(g,'INDEX WHISPERS',880,142,48,'#ffd23f','center',900);
  text(g,'BLOOD FOR GOLD?',880,190,44,'#fff','center',900);
  button(s,g,'-8 HP  +70 GOLD',580,262,600,88,()=>s.onEvent&&s.onEvent('gold'),'#d6455a',48);
  button(s,g,'+1 RELIC  -30 GOLD',580,382,600,88,()=>s.onEvent&&s.onEvent('relic'),'#7c4dff',48);
  button(s,g,'WALK AWAY',580,502,600,76,()=>s.onEvent&&s.onEvent('leave'),'#39415e',54);
}
function endScreen(s,g){
  background(g,W,H,s.over==='victory'?0:1);
  const win=s.over==='victory';
  panel(g,20,84,776,452,'rgba(10,16,30,.96)','rgba(255,210,63,.35)');
  panel(g,28,92,760,84,win?'rgba(20,60,36,.94)':'rgba(60,14,24,.94)');
  textC(g,win?'★ ARCHIVE SAVED ★':'THE FLOOD WINS',408,135,54,win?'#7CFC98':'#ff6b6b','center',900,0.9);
  const st=s.stats;
  const cells=[['SCORE',score(s)],['FLOOR',s.floor+'/9'],['KILLS',st.kills],['TURNS',st.turns],
    ['PLAYS',st.played],['DMG',st.dealt],['TAKEN',st.taken],['GOLD +',st.gold],
    ['HP',s.hp],['DECK',s.deck.length],['ELITE',st.elites],['RELIC',s.relics.length]];
  cells.forEach((c,i)=>{ const x=28+(i%4)*192, y=192+Math.floor(i/4)*112;
    panel(g,x,y,182,102);
    text(g,c[0],x+91,y+28,54,'#9fb4d8','center',900);
    text(g,String(c[1]),x+91,y+72,60,'#ffd23f','center',900); });
  // deck list right
  panel(g,820,84,432,452);
  textC(g,'FINAL DECK '+s.deck.length,1036,124,54,'#fff','center',900,0.9);
  const counts={}; s.deck.forEach(c=>counts[c.id]=(counts[c.id]||0)+1);
  Object.keys(counts).slice(0,6).forEach((id,i)=>{ const y=182+i*58;
    icon(g,CARDS[id].icon,862,y,44,KIND_COLOR[CARDS[id].kind]);
    text(g,CARDS[id].name,894,y,54,'#fff','left',900);
    text(g,String(CARDS[id].val),1132,y,54,'#6ee7ff','center',900);
    text(g,'x'+counts[id],1206,y,54,'#ffd23f','center',900); });
  for(let i=0;i<9;i++){ const x=60+i*58;
    g.fillStyle=i<s.floor?'#7CFC98':'#3a4666'; g.beginPath(); g.arc(x,592,28,0,7); g.fill();
    text(g,String(i+1),x,593,54,'#14202e','center',900); }
  button(s,g,'PLAY AGAIN',556,554,348,74,()=>s.onRestart&&s.onRestart(),'#e07b39',54);
  chip(g,'coin',s.gold,916,556,'#ffd23f',170);
  chip(g,'heart',s.hp,1094,556,'#ff6b6b',170);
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
