// input.js — mouse + keyboard. Hit rects are registered by render.js.
export function attachInput(canvas, getS, act){
  const pos=(ev)=>{ const r=canvas.getBoundingClientRect();
    return [ (ev.clientX-r.left)*1280/r.width, (ev.clientY-r.top)*720/r.height ]; };
  canvas.addEventListener('pointermove',(ev)=>{ const [x,y]=pos(ev);
    const s=getS(); const hit=[...s.hits].reverse().find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);
    s.hover=hit&&hit.hover!==undefined?hit.hover:-1;
    canvas.style.cursor=hit?'pointer':'default'; });
  canvas.addEventListener('pointerdown',(ev)=>{ const [x,y]=pos(ev); const s=getS();
    const hit=[...s.hits].reverse().find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);
    if(hit) hit.fn(); });
  window.addEventListener('keydown',(ev)=>{
    if(ev.key>='1'&&ev.key<='8') act.card(Number(ev.key)-1);
    else if(ev.key==='e'||ev.key==='E'||ev.key===' ') { ev.preventDefault(); act.endTurn(); }
    else if(ev.key==='Tab'){ ev.preventDefault(); act.cycleTarget(); }
    else if(ev.key==='r'||ev.key==='R') act.restart();
  });
}
