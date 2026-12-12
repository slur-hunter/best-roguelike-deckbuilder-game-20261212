// combat.js — turns, energy, combos: MARK feeds BURST, BLOCK feeds SLAM,
// SURGE turns draw into energy. Enemy intents resolve after END TURN.
import { CARDS, REWARD_POOL, cardVal } from './cards.js';
import { spawn, nextIntent } from './enemies.js';
import { shuffle } from './state.js';
import { sfx } from './audio.js';

export function floater(s,x,y,text,color,big=44){ s.floaters.push({x,y,text,color,big,born:performance.now()}); }
export function enterRoom(s, room){
  s.room = room; s.floor = room.floor;
  if(room.type==='shop'){ s.screen='shop'; s.stats.shops++;
    s.shop = shuffle([...REWARD_POOL], s.rng).slice(0,3).map(id=>({id,price:45+Math.floor(s.rng()*40)}));
    s.msg='SHOP'; return; }
  if(room.type==='rest'){ s.screen='rest'; s.msg='REST'; return; }
  if(room.type==='event'){ s.screen='event'; s.msg='EVENT'; return; }
  startCombat(s, room);
}
export function startCombat(s, room){
  s.screen='combat'; s.turn=1; s.combo=0; s.block=6; s.str=0; s.dex=0;
  s.maxEnergy = s.relics.some(r=>r.id==='key') ? 4 : 3;
  s.energy = s.maxEnergy;
  const f = room.floor;
  if(room.type==='boss') s.enemies=[spawn('index'), spawn('imp',1.2)];
  else if(room.type==='elite') s.enemies=[spawn('warden',0.8+f*0.05), spawn('scribe')];
  else if(f<=2) s.enemies=[spawn('imp'), spawn('hound',0.85)];
  else s.enemies=[spawn('scribe'), spawn('hound',1+f*0.04)];
  s.enemies.forEach(nextIntent); s.target=0;
  s.draw = shuffle(s.deck.map(c=>({...c})), s.rng);
  s.hand=[]; s.discard=[]; s.exhaust=[];
  drawCards(s,5); s.msg = room.type==='boss' ? 'THE INDEX WAKES' : 'YOUR TURN';
}
export function drawCards(s,n){
  for(let i=0;i<n;i++){
    if(!s.draw.length){ if(!s.discard.length) break; s.draw=shuffle(s.discard,s.rng); s.discard=[]; }
    if(s.hand.length<8) s.hand.push(s.draw.pop());
  }
}
function hurtEnemy(s,e,dmg,x,y){
  let d = dmg + s.str;
  if(e.vuln>0) d = Math.round(d*1.5);
  const blocked = Math.min(e.block,d); e.block-=blocked; d-=blocked;
  e.hp-=d; s.stats.dealt+=d; s.combo++;
  floater(s,x,y,'-'+d,'#ffd23f',52); sfx.hit();
  if(d>=16) s.shake=8;
  if(e.hp<=0){ e.hp=0; s.stats.kills++; floater(s,x,y-56,'DOWN','#7CFC98',40); }
}
export function playCard(s, idx){
  const c = s.hand[idx]; if(!c) return false;
  const def = CARDS[c.id];
  if(s.energy < def.cost){ s.msg='NO ENERGY'; return false; }
  const alive = s.enemies.filter(e=>e.hp>0);
  if(!alive.length) return false;
  let e = s.enemies[s.target]; if(!e || e.hp<=0) e = alive[0];
  const ei = s.enemies.indexOf(e);
  const ex = ei===0?640:1000, ey=250;
  s.energy -= def.cost; s.hand.splice(idx,1); s.stats.played++;
  const v = cardVal(c);
  if(def.kind==='atk'){ hurtEnemy(s,e,v,ex,ey);
    if(def.bonus[0]==='burn') e.burn+=def.bonus[1];
    if(def.bonus[0]==='weak') e.weak+=def.bonus[1];
  } else if(def.kind==='twin'){ hurtEnemy(s,e,v,ex,ey); if(e.hp>0) hurtEnemy(s,e,v,ex+40,ey+30); }
  else if(def.kind==='all'){ s.enemies.forEach((en,i)=>{ if(en.hp>0){ hurtEnemy(s,en,v,i?1000:640,ey); en.burn+=def.bonus[1]; } }); }
  else if(def.kind==='mark'){ e.mark+=v + (s.relics.some(r=>r.id==='lens')?2:0); e.vuln+=def.bonus[1];
    floater(s,ex,ey,'MARK '+e.mark,'#6ee7ff',40); sfx.card(); }
  else if(def.kind==='burst'){ const d=v + def.bonus[1]*e.mark; e.mark=0; hurtEnemy(s,e,d,ex,ey); }
  else if(def.kind==='slam'){ hurtEnemy(s,e,v+s.block,ex,ey); }
  else if(def.kind==='def'){ s.block+=v+s.dex; floater(s,200,250,'+'+(v+s.dex),'#6ee7ff',48); sfx.block();
    if(def.bonus[0]==='draw') drawCards(s,def.bonus[1]);
    if(def.bonus[0]==='dex') s.dex+=def.bonus[1];
    if(def.bonus[0]==='hit') hurtEnemy(s,e,def.bonus[1],ex,ey); }
  else if(def.kind==='surge'){ s.energy+=v; drawCards(s,def.bonus[1]); floater(s,200,250,'+'+v+' ⚡','#ffd23f',44); sfx.card(); }
  else if(def.kind==='rally'){ drawCards(s,v); s.str+=def.bonus[1]; floater(s,200,250,'STR+1','#ffb3c1',40); sfx.card(); }
  else if(def.kind==='mend'){ s.hp=Math.min(s.maxHp,s.hp+v); s.block+=def.bonus[1];
    floater(s,200,250,'+'+v+' HP','#7CFC98',44); sfx.block(); }
  if(def.kind==='surge'||def.kind==='rally') s.exhaust.push(c); else s.discard.push(c);
  if(s.enemies.every(en=>en.hp<=0)) winCombat(s);
  return true;
}
export function endTurn(s){
  if(s.screen!=='combat') return;
  s.stats.turns++;
  for(const e of s.enemies){
    if(e.hp<=0) continue;
    if(e.burn>0){ e.hp-=e.burn; s.stats.dealt+=e.burn; e.burn--; if(e.hp<=0){ s.stats.kills++; continue; } }
    const it = e.intent;
    if(it.type==='atk'){ let d = it.val; if(e.weak>0) d=Math.round(d*0.75);
      const blocked=Math.min(s.block,d); s.block-=blocked; d-=blocked;
      s.hp-=d; s.stats.taken+=d; floater(s,200,210,'-'+d,'#ff6b6b',50); sfx.hurt(); if(d>0) s.shake=6; }
    else if(it.type==='def'){ e.block+=it.val; }
    else if(it.type==='buff'){ e.str+=it.val; }
    else if(it.type==='weak'){ s.str=Math.max(0,s.str-1); }
    if(e.weak>0)e.weak--; if(e.vuln>0)e.vuln--;
    nextIntent(e);
  }
  if(s.hp<=0){ s.hp=0; s.over='defeat'; s.screen='end'; return; }
  if(s.enemies.every(e=>e.hp<=0)){ winCombat(s); return; }
  s.discard.push(...s.hand); s.hand=[]; s.block=0; s.combo=0;
  s.turn++; s.energy=s.maxEnergy; drawCards(s,5); s.msg='YOUR TURN';
}
function winCombat(s){
  const room=s.room; room.done=true;
  const g = room.gold + (s.relics.some(r=>r.id==='coin')?15:0);
  s.gold+=g; s.stats.gold+=g; s.lastGold=g;
  s.hp=Math.min(s.maxHp,s.hp+5); // lantern mends +5 after every fight
  if(room.type==='elite') s.stats.elites++;
  sfx.coin();
  if(room.type==='boss'){ s.over='victory'; s.screen='end'; sfx.win(); return; }
  s.rewards = shuffle([...REWARD_POOL], s.rng).slice(0,3);
  s.screen='reward'; s.msg='CHOOSE 1 CARD';
}
export function pickReward(s, id){
  if(id){ s.deck.push({id, uid:++s.uid, up:0}); s.stats.cards++; }
  s.screen='map'; s.msg='PICK A ROOM';
}
export function score(s){
  return s.floor*100 + s.stats.kills*40 + s.stats.dealt*2 + s.gold + s.hp*5 + (s.over==='victory'?1000:0);
}
