// hud.js — top bar, chips, bars, buttons. RULE: no text under 30px, ever.
// Density comes from big numbers and icons, never micro-labels.
import { icon, rr } from './art.js';
export function text(g,str,x,y,size=32,color='#fff',align='left',weight=800){
  g.font=`${weight} ${size}px system-ui, sans-serif`; g.textAlign=align; g.textBaseline='middle';
  g.fillStyle='rgba(0,0,0,.55)'; g.fillText(str,x+2,y+2);
  g.fillStyle=color; g.fillText(str,x,y);
}
export function panel(g,x,y,w,h,fill='rgba(13,18,34,.88)',stroke='rgba(255,210,63,.55)'){
  g.fillStyle=fill; rr(g,x,y,w,h,14); g.fill();
  g.strokeStyle=stroke; g.lineWidth=3; rr(g,x,y,w,h,14); g.stroke();
}
export function chip(g,ic,val,x,y,color='#ffd23f',w=104){
  panel(g,x,y,w,52,'rgba(13,18,34,.9)','rgba(255,255,255,.35)');
  icon(g,ic,x+27,y+26,36,color);
  text(g,String(val),x+52,y+27,34,'#fff','left',900);
  return w;
}
export function hpBar(g,x,y,w,hp,max,color='#7CFC98'){
  g.fillStyle='rgba(0,0,0,.65)'; rr(g,x,y,w,40,10); g.fill();
  g.fillStyle=color; const fw=Math.max(0,Math.min(1,hp/max))*(w-6);
  if(fw>4){ rr(g,x+3,y+3,fw,34,8); g.fill(); }
  text(g,`${hp}/${max}`,x+w/2,y+21,34,'#fff','center',900);
}
export function button(s,g,label,x,y,w,h,fn,color='#e07b39',size=34){
  g.fillStyle=color; rr(g,x,y,w,h,14); g.fill();
  g.strokeStyle='#fff'; g.lineWidth=3; rr(g,x,y,w,h,14); g.stroke();
  text(g,label,x+w/2,y+h/2+1,size,'#fff','center',900);
  s.hits.push({x,y,w,h,fn,id:label});
}
export function topBar(s,g,W){
  g.fillStyle='rgba(9,12,24,.94)'; g.fillRect(0,0,W,60);
  g.fillStyle='#f2b134'; g.fillRect(0,60,W,4);
  icon(g,'heart',34,30,40,'#ff6b6b'); text(g,`${s.hp}/${s.maxHp}`,62,31,36,'#fff','left',900);
  icon(g,'coin',232,30,40,'#ffd23f'); text(g,String(s.gold),262,31,36,'#ffd23f','left',900);
  icon(g,'crown',372,30,40,'#6ee7ff'); text(g,`${Math.max(1,s.floor)}/9`,402,31,36,'#fff','left',900);
  // mini map dots: 9 floors, done = green, current = gold ring
  for(let i=0;i<9;i++){ const x=512+i*30;
    g.fillStyle=i<s.floor-1?'#7CFC98':i===s.floor-1?'#ffd23f':'#3a4666';
    g.beginPath(); g.arc(x,30,i===s.floor-1?12:9,0,7); g.fill();
    if(i===s.floor-1){ g.strokeStyle='#fff'; g.lineWidth=3; g.beginPath(); g.arc(x,30,15,0,7); g.stroke(); } }
  // deck count + relics with their numbers
  g.fillStyle='#4da3ff'; rr(g,768,10,34,42,5); g.fill();
  g.strokeStyle='#fff'; g.lineWidth=3; rr(g,768,10,34,42,5); g.stroke();
  text(g,String(s.deck.length),812,31,36,'#fff','left',900);
  s.relics.slice(0,4).forEach((r,i)=>{ const x=848+i*104;
    panel(g,x,7,98,47,'rgba(42,28,64,.95)','rgba(242,177,52,.8)');
    icon(g,r.icon,x+20,30,36,'#ffd23f');
    text(g,'+'+r.val,x+38,31,32,'#fff','left',900); });
}
export function floaters(s,g){
  const now=performance.now();
  s.floaters=s.floaters.filter(f=>now-f.born<1700);
  for(const f of s.floaters){ const t=(now-f.born)/1700;
    g.globalAlpha=1-t*0.55;
    text(g,f.text,f.x,f.y-t*54,f.big,f.color,'center',900);
    g.globalAlpha=1; }
}
