// shots.js — staged screenshot states (?shot=boss|reward|end), labelled as
// staged in the gate report. Cover + map frames come from live clicks.
import { RELICS } from './state.js';
import { spawn, nextIntent } from './enemies.js';
import { floater } from './combat.js';
export function applyShot(s, name){
  if(name==='boss'){
    s.floor=9; s.hp=47; s.gold=268; s.block=14; s.str=2; s.dex=1;
    s.energy=2; s.maxEnergy=4; s.turn=4; s.combo=5; s.msg='BURST IT!';
    s.relics=[RELICS[0],RELICS[1],RELICS[2],RELICS[3]];
    s.room={floor:9,type:'boss',gold:120,done:false};
    s.map.forEach((row,f)=>row.forEach(n=>{ n.done=f<8; }));
    const boss=spawn('index'); boss.hp=64; boss.block=10; boss.burn=4; boss.mark=6; boss.vuln=2;
    boss.intent={type:'atk',val:22};
    const imp=spawn('imp',1.2); imp.hp=18; imp.weak=2; imp.intent={type:'atk',val:11};
    s.enemies=[boss,imp]; s.target=0; s.screen='combat';
    s.deck.push({id:'detonate',uid:201,up:1},{id:'meteor',uid:202,up:0},
      {id:'wall',uid:203,up:0},{id:'rally',uid:204,up:0},{id:'slam',uid:205,up:1},
      {id:'anchor',uid:206,up:0},{id:'mend',uid:207,up:0},{id:'venom',uid:208,up:0});
    s.hand=[{id:'detonate',uid:201,up:1},{id:'slam',uid:205,up:1},{id:'guard',uid:3,up:0},
      {id:'surge',uid:10,up:0},{id:'meteor',uid:202,up:0}];
    s.draw=s.deck.slice(0,7); s.discard=s.deck.slice(0,5); s.exhaust=s.deck.slice(0,2);
    floater(s,772,306,'-24','#ffd23f',56); floater(s,118,232,'+14','#6ee7ff',48);
    floater(s,1005,214,'BURN 4','#ff8c42',40);
  } else if(name==='reward'){
    s.floor=4; s.hp=59; s.gold=214; s.lastGold=70; s.screen='reward';
    s.relics=[RELICS[0],RELICS[2],RELICS[3]];
    s.map.forEach((row,f)=>row.forEach(n=>{ n.done=f<4; }));
    s.deck.push({id:'detonate',uid:201,up:0},{id:'wall',uid:203,up:0},{id:'slam',uid:205,up:0});
    s.rewards=['meteor','rally','anchor'];
  } else if(name==='end'){
    s.floor=9; s.hp=31; s.gold=386; s.over='victory'; s.screen='end';
    s.relics=[RELICS[0],RELICS[1],RELICS[2],RELICS[3]];
    s.map.forEach(row=>row.forEach(n=>{ n.done=true; }));
    s.deck.push({id:'detonate',uid:201,up:1},{id:'meteor',uid:202,up:0},
      {id:'wall',uid:203,up:0},{id:'rally',uid:204,up:0},{id:'slam',uid:205,up:1},
      {id:'anchor',uid:206,up:0},{id:'mend',uid:207,up:0},{id:'venom',uid:208,up:0});
    s.stats={turns:23,played:61,dealt:412,taken:49,gold:386,kills:14,elites:2,rests:1,shops:2,cards:8};
  } else if(name==='lose'){
    applyShot(s,'end'); s.over='defeat'; s.hp=0; s.floor=6;
    s.stats={turns:14,played:38,dealt:210,taken:80,gold:190,kills:8,elites:1,rests:1,shops:1,cards:5};
  }
  return s;
}
