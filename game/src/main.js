// main.js — EMBERFALL ARCHIVE: a lantern-keeper deckbuilder. Wires state,
// combat, render and input; exposes window.__game for the play test.
import { newRun, RELICS } from './state.js';
import { enterRoom, endTurn, pickReward, playCard } from './combat.js';
import { render, W, H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas=document.getElementById('game');
canvas.width=W; canvas.height=H;
const g=canvas.getContext('2d');
const params=new URLSearchParams(location.search);
let s=newRun(Number(params.get('seed')||7));

function wire(){
  s.onRoom=(node)=>{ sfx.card(); enterRoom(s,node); };
  s.onCard=(i)=>playCard(s,i);
  s.onEndTurn=()=>endTurn(s);
  s.onReward=(id)=>pickReward(s,id);
  s.onBuy=(i)=>{ const it=s.shop[i];
    if(it&&s.gold>=it.price){ s.gold-=it.price; s.deck.push({id:it.id,uid:++s.uid,up:0});
      s.stats.cards++; s.shop.splice(i,1); sfx.coin(); } else s.msg='NO GOLD'; };
  s.onShopHeal=()=>{ if(s.gold>=40&&s.hp<s.maxHp){ s.gold-=40; s.hp=Math.min(s.maxHp,s.hp+20); sfx.coin(); } };
  s.onLeave=()=>{ if(s.room)s.room.done=true; s.screen='map'; s.msg='PICK A ROOM'; };
  s.onRest=(kind)=>{ if(kind==='heal'){ s.hp=Math.min(s.maxHp,s.hp+24); }
    else { const c=s.deck.find(c=>!c.up); if(c)c.up=1; }
    s.stats.rests++; s.onLeave(); };
  s.onEvent=(kind)=>{
    if(kind==='gold'){ s.hp=Math.max(1,s.hp-8); s.gold+=70; s.stats.gold+=70; }
    else if(kind==='relic'&&s.gold>=30){ s.gold-=30;
      const next=RELICS.find(r=>!s.relics.some(x=>x.id===r.id));
      if(next)s.relics.push(next); }
    s.onLeave(); };
  s.onRestart=()=>{ s=newRun(s.seed+1); wire(); expose(); };
}
function expose(){
  window.__game={ get state(){return s;},
    summary:()=>({screen:s.screen,floor:s.floor,hp:s.hp,gold:s.gold,
      hand:s.hand.length,enemies:s.enemies.map(e=>e.hp),deck:s.deck.length,
      over:s.over,turn:s.turn,energy:s.energy}) };
}
wire(); expose();
if(params.get('shot')) applyShot(s,params.get('shot'));
attachInput(canvas,()=>s,{
  card:(i)=>{ if(s.screen==='combat') playCard(s,i); },
  endTurn:()=>endTurn(s),
  cycleTarget:()=>{ if(s.enemies.length) s.target=(s.target+1)%s.enemies.length; },
  restart:()=>s.onRestart(),
});
const status=document.getElementById('status');
function frame(){
  render(s,g);
  status.textContent=`${s.screen} floor ${s.floor} hp ${s.hp} gold ${s.gold}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
