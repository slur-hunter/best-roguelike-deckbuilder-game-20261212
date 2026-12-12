// art.js — original code-drawn art: flooded clockwork archive, keeper, tenants.
export function rr(g,x,y,w,h,r){ g.beginPath(); g.roundRect(x,y,w,h,r); }
export function icon(g,name,x,y,s,color){
  g.save(); g.translate(x,y); g.fillStyle=color; g.strokeStyle=color; g.lineWidth=s*0.14; g.lineCap='round';
  const P=(pts,fill=true)=>{ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0]*s,p[1]*s):g.moveTo(p[0]*s,p[1]*s)); g.closePath(); fill?g.fill():g.stroke(); };
  if(name==='flame'){ P([[0,-0.55],[0.34,-0.05],[0.4,0.28],[0.18,0.52],[-0.2,0.52],[-0.42,0.24],[-0.3,-0.12],[-0.08,-0.3]]); }
  else if(name==='sword'){ g.rotate(-0.7); P([[0,-0.6],[0.13,-0.28],[0.07,0.25],[-0.07,0.25],[-0.13,-0.28]]); g.fillRect(-0.3*s,0.28*s,0.6*s,0.12*s); g.fillRect(-0.06*s,0.4*s,0.12*s,0.24*s); }
  else if(name==='shield'){ P([[0,-0.55],[0.45,-0.4],[0.45,0.05],[0,0.58],[-0.45,0.05],[-0.45,-0.4]]); }
  else if(name==='eye'){ g.beginPath(); g.ellipse(0,0,0.52*s,0.32*s,0,0,7); g.stroke(); g.beginPath(); g.arc(0,0,0.17*s,0,7); g.fill(); }
  else if(name==='burst'||name==='meteor'){ for(let i=0;i<8;i++){ const a=i*Math.PI/4; g.beginPath(); g.moveTo(Math.cos(a)*0.18*s,Math.sin(a)*0.18*s); g.lineTo(Math.cos(a)*0.55*s,Math.sin(a)*0.55*s); g.stroke(); } g.beginPath(); g.arc(0,0,0.2*s,0,7); g.fill(); }
  else if(name==='wall'){ g.strokeRect(-0.5*s,-0.38*s,s,0.76*s); g.beginPath(); g.moveTo(-0.5*s,-0.12*s); g.lineTo(0.5*s,-0.12*s); g.moveTo(-0.5*s,0.14*s); g.lineTo(0.5*s,0.14*s); g.moveTo(0,-0.38*s); g.lineTo(0,-0.12*s); g.moveTo(-0.25*s,-0.12*s); g.lineTo(-0.25*s,0.14*s); g.moveTo(0.25*s,-0.12*s); g.lineTo(0.25*s,0.14*s); g.stroke(); }
  else if(name==='hammer'){ g.rotate(0.6); g.fillRect(-0.07*s,-0.1*s,0.14*s,0.65*s); g.fillRect(-0.42*s,-0.5*s,0.84*s,0.34*s); }
  else if(name==='bolt'){ P([[0.16,-0.58],[-0.3,0.08],[-0.02,0.08],[-0.18,0.58],[0.34,-0.12],[0.04,-0.12]]); }
  else if(name==='drop'){ P([[0,-0.58],[0.36,0.12],[0.3,0.42],[0,0.56],[-0.3,0.42],[-0.36,0.12]]); }
  else if(name==='flag'){ g.fillRect(-0.4*s,-0.55*s,0.11*s,1.1*s); P([[-0.28,-0.55],[0.5,-0.34],[-0.28,-0.1]]); }
  else if(name==='heart'){ g.beginPath(); g.moveTo(0,0.52*s); g.bezierCurveTo(-0.7*s,0.05*s,-0.42*s,-0.55*s,0,-0.2*s); g.bezierCurveTo(0.42*s,-0.55*s,0.7*s,0.05*s,0,0.52*s); g.fill(); }
  else if(name==='twin'){ g.save(); g.translate(-0.2*s,0); icon(g,'sword',0,0,s*0.85,color); g.restore(); g.save(); g.translate(0.24*s,0); g.scale(-1,1); icon(g,'sword',0,0,s*0.85,color); g.restore(); }
  else if(name==='anchor'){ g.beginPath(); g.arc(0,-0.4*s,0.16*s,0,7); g.stroke(); g.beginPath(); g.moveTo(0,-0.24*s); g.lineTo(0,0.5*s); g.moveTo(-0.4*s,-0.05*s); g.lineTo(0.4*s,-0.05*s); g.moveTo(-0.48*s,0.12*s); g.quadraticCurveTo(-0.45*s,0.55*s,0,0.55*s); g.quadraticCurveTo(0.45*s,0.55*s,0.48*s,0.12*s); g.stroke(); }
  else if(name==='key'){ g.beginPath(); g.arc(-0.25*s,-0.2*s,0.28*s,0,7); g.stroke(); g.beginPath(); g.moveTo(-0.05*s,0); g.lineTo(0.48*s,0.48*s); g.moveTo(0.3*s,0.3*s); g.lineTo(0.5*s,0.18*s); g.moveTo(0.42*s,0.42*s); g.lineTo(0.6*s,0.3*s); g.stroke(); }
  else if(name==='coin'){ g.beginPath(); g.arc(0,0,0.48*s,0,7); g.fill(); g.fillStyle='rgba(0,0,0,.45)'; g.font=`900 ${Math.max(30,s*0.8)}px system-ui`; g.textAlign='center'; g.textBaseline='middle'; g.fillText('$',0,2); }
  else if(name==='skull'){ g.beginPath(); g.arc(0,-0.08*s,0.42*s,0,7); g.fill(); g.fillRect(-0.24*s,0.22*s,0.48*s,0.3*s); g.fillStyle='#141824'; g.beginPath(); g.arc(-0.17*s,-0.1*s,0.11*s,0,7); g.arc(0.17*s,-0.1*s,0.11*s,0,7); g.fill(); }
  else if(name==='crown'){ P([[-0.52,0.4],[-0.52,-0.3],[-0.24,0.02],[0,-0.48],[0.24,0.02],[0.52,-0.3],[0.52,0.4]]); }
  else { g.beginPath(); g.arc(0,0,0.4*s,0,7); g.fill(); }
  g.restore();
}
export function background(g,W,H,mood=0){
  const grad=g.createLinearGradient(0,0,0,H);
  grad.addColorStop(0, mood?'#2a1030':'#10233f'); grad.addColorStop(0.62,'#173a4d'); grad.addColorStop(1,'#0b2e2a');
  g.fillStyle=grad; g.fillRect(0,0,W,H);
  // archive shelves with glowing book spines
  const cols=['#e07b39','#2fbfa5','#f2b134','#d6455a','#7c4dff','#4da3ff','#7CFC98'];
  for(let side=0;side<2;side++) for(let shelf=0;shelf<3;shelf++){
    const x=side?W-190:14, y=86+shelf*112;
    g.fillStyle='rgba(10,14,26,.72)'; rr(g,x,y,176,102,10); g.fill();
    for(let i=0;i<9;i++){ g.fillStyle=cols[(i+shelf*3+side)%cols.length];
      g.globalAlpha=0.82; rr(g,x+12+i*18,y+14+((i*7)%9),13,72-((i*5)%14),3); g.fill(); }
    g.globalAlpha=1; g.fillStyle='#5b3a22'; g.fillRect(x,y+92,176,10);
  }
  // great clock arch centre
  g.strokeStyle='rgba(242,177,52,.75)'; g.lineWidth=10;
  g.beginPath(); g.arc(W/2,238,168,Math.PI,0); g.stroke();
  g.strokeStyle='rgba(110,231,255,.4)'; g.lineWidth=4;
  g.beginPath(); g.arc(W/2,238,140,Math.PI,0); g.stroke();
  for(let i=0;i<=12;i++){ const a=Math.PI+i*Math.PI/12;
    g.fillStyle='#ffd23f'; g.beginPath();
    g.arc(W/2+Math.cos(a)*168,238+Math.sin(a)*168,i%3?5:9,0,7); g.fill(); }
  // flooded floor with reflections
  g.fillStyle='#0d3b3a'; g.fillRect(0,442,W,H-442);
  g.strokeStyle='rgba(110,231,255,.35)'; g.lineWidth=3;
  for(let i=0;i<9;i++){ g.beginPath(); g.moveTo(60+i*140,462+(i%3)*16);
    g.quadraticCurveTo(120+i*140,452+(i%3)*16,190+i*140,462+(i%3)*16); g.stroke(); }
  // hanging lanterns
  for(const [x,y] of [[330,96],[950,96],[640,74]]){
    g.strokeStyle='#0a0e1a'; g.lineWidth=4; g.beginPath(); g.moveTo(x,58); g.lineTo(x,y); g.stroke();
    const rg=g.createRadialGradient(x,y+22,4,x,y+22,64);
    rg.addColorStop(0,'rgba(255,210,63,.9)'); rg.addColorStop(1,'rgba(255,210,63,0)');
    g.fillStyle=rg; g.beginPath(); g.arc(x,y+22,64,0,7); g.fill();
    g.fillStyle='#ffd23f'; rr(g,x-15,y,30,42,9); g.fill();
    g.strokeStyle='#5b3a22'; g.lineWidth=4; rr(g,x-15,y,30,42,9); g.stroke();
  }
}
export function keeper(g,x,y,s=1){
  g.save(); g.translate(x,y); g.scale(s,s);
  g.fillStyle='rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0,118,86,18,0,0,7); g.fill();
  g.fillStyle='#155e63'; g.beginPath(); g.moveTo(-62,116); g.quadraticCurveTo(-70,-30,-26,-86);
  g.quadraticCurveTo(0,-108,30,-86); g.quadraticCurveTo(72,-26,62,116); g.closePath(); g.fill();
  g.fillStyle='#1d8a8f'; g.beginPath(); g.moveTo(-62,116); g.quadraticCurveTo(-40,10,-12,-70);
  g.lineTo(8,116); g.closePath(); g.fill();
  g.fillStyle='#f2c79b'; g.beginPath(); g.arc(2,-66,30,0,7); g.fill();
  g.fillStyle='#0e3a44'; g.beginPath(); g.arc(2,-78,36,Math.PI*0.95,Math.PI*2.05); g.lineTo(38,-58); g.lineTo(-34,-58); g.closePath(); g.fill();
  g.fillStyle='#14202e'; g.beginPath(); g.arc(-9,-64,4.5,0,7); g.arc(14,-64,4.5,0,7); g.fill();
  g.strokeStyle='#14202e'; g.lineWidth=4; g.beginPath(); g.arc(2,-52,10,0.25,Math.PI-0.25); g.stroke();
  g.fillStyle='#f2b134'; g.fillRect(-40,-6,86,15);
  // lantern arm
  g.strokeStyle='#155e63'; g.lineWidth=20; g.lineCap='round';
  g.beginPath(); g.moveTo(48,-24); g.quadraticCurveTo(92,-8,96,26); g.stroke();
  const rg=g.createRadialGradient(98,58,4,98,58,74);
  rg.addColorStop(0,'rgba(255,210,63,.95)'); rg.addColorStop(1,'rgba(255,210,63,0)');
  g.fillStyle=rg; g.beginPath(); g.arc(98,58,74,0,7); g.fill();
  g.fillStyle='#ffd23f'; rr(g,80,32,36,52,10); g.fill();
  g.strokeStyle='#5b3a22'; g.lineWidth=5; rr(g,80,32,36,52,10); g.stroke();
  icon(g,'flame',98,58,30,'#e07b39');
  g.restore();
}
export function creature(g,e,x,y,s=1){
  g.save(); g.translate(x,y); g.scale(s,s);
  g.fillStyle='rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(0,112,92,18,0,0,7); g.fill();
  const c=e.hue;
  if(e.shape==='hound'){
    g.fillStyle=c; rr(g,-86,-38,158,84,38); g.fill();
    g.beginPath(); g.arc(78,-52,44,0,7); g.fill();
    g.beginPath(); g.moveTo(48,-88); g.lineTo(66,-128); g.lineTo(84,-86); g.closePath(); g.fill();
    g.fillStyle='#8a4a1f'; rr(g,96,-44,52,30,14); g.fill();
    g.fillStyle='#fff'; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(104+i*12,-16); g.lineTo(110+i*12,2); g.lineTo(116+i*12,-16); g.fill(); }
    g.fillStyle=c; for(const lx of [-62,-24,30,62]){ rr(g,lx,34,24,80,10); g.fill(); }
    g.strokeStyle=c; g.lineWidth=16; g.lineCap='round';
    g.beginPath(); g.moveTo(-84,-24); g.quadraticCurveTo(-128,-64,-112,-104); g.stroke();
    g.fillStyle='#141824'; g.beginPath(); g.arc(88,-62,7,0,7); g.fill();
    g.fillStyle='#ffd23f'; g.fillRect(-6,-46,18,58);
  } else if(e.shape==='index'){
    g.fillStyle='#5b3a22'; rr(g,-104,-118,208,232,16); g.fill();
    g.fillStyle='#f4e3bb'; rr(g,-88,-102,176,200,10); g.fill();
    g.strokeStyle='#b08d57'; g.lineWidth=4;
    for(let i=0;i<6;i++){ g.beginPath(); g.moveTo(-70,-72+i*30); g.lineTo(70,-72+i*30); g.stroke(); }
    g.fillStyle='#fff'; g.beginPath(); g.ellipse(0,-8,58,38,0,0,7); g.fill();
    g.fillStyle='#d6455a'; g.beginPath(); g.arc(0,-8,24,0,7); g.fill();
    g.fillStyle='#141824'; g.beginPath(); g.arc(0,-8,11,0,7); g.fill();
    icon(g,'crown',0,-140,64,'#ffd23f');
    g.strokeStyle='#5b3a22'; g.lineWidth=22; g.lineCap='round';
    g.beginPath(); g.moveTo(-104,-30); g.quadraticCurveTo(-150,20,-128,72); g.stroke();
    g.beginPath(); g.moveTo(104,-30); g.quadraticCurveTo(150,20,128,72); g.stroke();
  } else {
    // imp / scribe / warden: robed body, distinct headgear
    g.fillStyle=c; g.beginPath(); g.moveTo(-66,114); g.quadraticCurveTo(-74,-44,-28,-84);
    g.quadraticCurveTo(0,-104,30,-84); g.quadraticCurveTo(74,-40,66,114); g.closePath(); g.fill();
    g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(0,-96); g.quadraticCurveTo(66,-40,66,114);
    g.lineTo(6,114); g.closePath(); g.fill();
    g.fillStyle='#f2c79b'; g.beginPath(); g.arc(0,-66,32,0,7); g.fill();
    if(e.shape==='imp'){
      g.fillStyle=c;
      g.beginPath(); g.moveTo(-30,-88); g.lineTo(-58,-134); g.lineTo(-8,-104); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(30,-88); g.lineTo(58,-134); g.lineTo(8,-104); g.closePath(); g.fill();
      g.fillStyle='#ffd23f'; g.beginPath(); g.arc(-12,-66,6,0,7); g.arc(12,-66,6,0,7); g.fill();
      g.strokeStyle='#141824'; g.lineWidth=5; g.beginPath(); g.arc(0,-46,15,0.2,Math.PI-0.2); g.stroke();
    } else if(e.shape==='scribe'){
      g.fillStyle='#0e3a44'; g.beginPath(); g.arc(0,-80,38,Math.PI,0); g.lineTo(38,-62); g.lineTo(-38,-62); g.closePath(); g.fill();
      g.fillStyle='#141824'; g.beginPath(); g.arc(-11,-64,5,0,7); g.arc(11,-64,5,0,7); g.fill();
      g.fillStyle='#f4e3bb'; rr(g,-52,-8,104,72,8); g.fill();
      g.strokeStyle='#b08d57'; g.lineWidth=4;
      for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(-38,12+i*20); g.lineTo(38,12+i*20); g.stroke(); }
    } else { // warden
      g.fillStyle='#39415e'; rr(g,-40,-118,80,66,14); g.fill();
      g.fillStyle='#ffd23f'; g.fillRect(-40,-70,80,10);
      g.fillStyle='#ff6b6b'; g.fillRect(-26,-94,18,9); g.fillRect(9,-94,18,9);
      icon(g,'shield',0,22,84,'rgba(255,255,255,.85)');
    }
    g.strokeStyle=c; g.lineWidth=19; g.lineCap='round';
    g.beginPath(); g.moveTo(-56,-20); g.quadraticCurveTo(-96,16,-88,58); g.stroke();
    g.beginPath(); g.moveTo(56,-20); g.quadraticCurveTo(96,16,88,58); g.stroke();
  }
  g.restore();
}
