// hud.js — top bar, chips, bars, buttons. RULE v4: no glyph under 54px, ever.
// text() enforces the floor; density comes from big numbers and icons.
import { icon, rr } from './art.js';
export function text(g,str,x,y,size=46,color='#fff',align='left',weight=800){
  size=Math.max(54,size);
  g.font=`${weight} ${size}px system-ui, sans-serif`; g.textAlign=align; g.textBaseline='middle';
  g.fillStyle='rgba(0,0,0,.55)'; g.fillText(str,x+2,y+2);
  g.fillStyle=color; g.fillText(str,x,y);
}
export function tw(g,str,size=54,weight=900){
  g.font=`${weight} ${Math.max(54,size)}px system-ui, sans-serif`;
  return g.measureText(str).width;
}
export function textC(g,str,x,y,size,color,align='center',weight=900,cond=0.85){
  g.save(); g.translate(x,y); g.scale(cond,1);
  text(g,str,0,0,size,color,align,weight); g.restore();
}
export function panel(g,x,y,w,h,fill='rgba(13,18,34,.88)',stroke='rgba(255,210,63,.55)'){
  g.fillStyle=fill; rr(g,x,y,w,h,14); g.fill();
  g.strokeStyle=stroke; g.lineWidth=3; rr(g,x,y,w,h,14); g.stroke();
}
export function chip(g,ic,val,x,y,color='#ffd23f',w=148){
  panel(g,x,y,w,70,'rgba(13,18,34,.94)','rgba(255,255,255,.35)');
  icon(g,ic,x+32,y+35,44,color);
  text(g,String(val),x+62,y+36,54,'#fff','left',900);
  return w;
}
export function hpBar(g,x,y,w,hp,max,color='#7CFC98'){
  g.fillStyle='rgba(0,0,0,.65)'; rr(g,x,y,w,58,12); g.fill();
  g.fillStyle=color; const fw=Math.max(0,Math.min(1,hp/max))*(w-6);
  if(fw>4){ rr(g,x+3,y+3,fw,52,10); g.fill(); }
  text(g,`${hp}/${max}`,x+w/2,y+30,54,'#fff','center',900);
}
export function button(s,g,label,x,y,w,h,fn,color='#e07b39',size=46){
  g.fillStyle=color; rr(g,x,y,w,h,14); g.fill();
  g.strokeStyle='#fff'; g.lineWidth=3; rr(g,x,y,w,h,14); g.stroke();
  text(g,label,x+w/2,y+h/2+1,size,'#fff','center',900);
  s.hits.push({x,y,w,h,fn,id:label});
}
export function topBar(s,g,W){
  g.fillStyle='rgba(9,12,24,.94)'; g.fillRect(0,0,W,72);
  g.fillStyle='#f2b134'; g.fillRect(0,72,W,4);
  let x=10;
  const stat=(ic,str,color)=>{ icon(g,ic,x+23,36,46,color);
    text(g,str,x+52,37,54,color==='#ffd23f'?'#ffd23f':'#fff','left',900);
    x+=58+tw(g,str,54)+12; };
  stat('heart',`${s.hp}/${s.maxHp}`,'#ff6b6b');
  stat('coin',String(s.gold),'#ffd23f');
  stat('crown',`${Math.max(1,s.floor)}/9`,'#6ee7ff');
  // mini map dots: 9 floors, done = green, current = gold ring
  for(let i=0;i<9;i++){ const dx=x+10+i*18;
    g.fillStyle=i<s.floor-1?'#7CFC98':i===s.floor-1?'#ffd23f':'#3a4666';
    g.beginPath(); g.arc(dx,36,i===s.floor-1?12:9,0,7); g.fill();
    if(i===s.floor-1){ g.strokeStyle='#fff'; g.lineWidth=3; g.beginPath(); g.arc(dx,36,15,0,7); g.stroke(); } }
  x+=9*18+12;
  // deck count + relics with their numbers (max 3 pills, all glyphs >=44)
  g.fillStyle='#4da3ff'; rr(g,x,13,36,46,6); g.fill();
  g.strokeStyle='#fff'; g.lineWidth=3; rr(g,x,13,36,46,6); g.stroke();
  text(g,String(s.deck.length),x+44,37,54,'#fff','left',900);
  x+=52+tw(g,String(s.deck.length),54)+14;
  s.relics.slice(0,2).forEach((r)=>{
    panel(g,x,6,152,60,'rgba(42,28,64,.95)','rgba(242,177,52,.8)');
    icon(g,r.icon,x+28,36,44,'#ffd23f');
    text(g,'+'+r.val,x+54,37,54,'#fff','left',900);
    x+=160; });
}
export function floaters(s,g){
  const now=performance.now();
  s.floaters=s.floaters.filter(f=>now-f.born<1700);
  for(const f of s.floaters){ const t=(now-f.born)/1700;
    g.globalAlpha=1-t*0.55;
    text(g,f.text,f.x,f.y-t*54,f.big,f.color,'center',900);
    g.globalAlpha=1; }
}
