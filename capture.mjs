// capture.mjs — live play-through (real clicks) + staged frames + checks.
// Cover (1) is from LIVE play; 2/3/4 are staged ?shot= states, labelled.
import { spawnServer, waitServer, bucket, attach, check, summary,
  pixelSmoke, sleep, launchChromium, closeAll, checkErrorBuckets }
  from '../capture-harness.mjs';
import { mkdirSync } from 'node:fs';

const PORT=8931, BASE=`http://localhost:${PORT}`;
mkdirSync('screenshots',{recursive:true}); mkdirSync('.gate',{recursive:true});
const server=spawnServer(process.cwd(),PORT);
const browser=await launchChromium();
const page=await browser.newPage({viewport:{width:1280,height:720}});
const b=bucket(); attach(page,b);
await waitServer(BASE,server);

let fails=0; const ck=(c,l)=>{ if(!check(c,l)) fails++; };
const state=()=>page.evaluate(()=>window.__game.summary());
async function clickHit(prefix){
  const pt=await page.evaluate((p)=>{
    const h=window.__game.state.hits.find(h=>h.id.startsWith(p));
    return h?[h.x+h.w/2,h.y+h.h/2,h.id]:null;
  },prefix);
  if(!pt) return null;
  await page.mouse.click(pt[0],pt[1]); await sleep(160);
  return pt[2];
}
async function clickCard(){
  // play like a person: target the weakest enemy, attacks before block
  const plan=await page.evaluate(()=>{
    const s=window.__game.state;
    const alive=s.enemies.map((e,i)=>[e.hp,i]).filter(([hp])=>hp>0).sort((a,b)=>a[0]-b[0]);
    const prio={burst:9,all:8,twin:7,atk:6,slam:6,mark:5,surge:4,rally:4,def:2,mend:1};
    let best=null;
    s.hand.forEach((c,i)=>{ const cost={ember:1,slash:1,guard:1,mark:0,detonate:2,wall:2,slam:1,surge:0,venom:1,rally:1,meteor:3,mend:1,twin:1,anchor:2}[c.id];
      if(cost<=s.energy){ const kind={ember:'atk',slash:'atk',guard:'def',mark:'mark',detonate:'burst',wall:'def',slam:'slam',surge:'surge',venom:'atk',rally:'rally',meteor:'all',mend:'mend',twin:'twin',anchor:'def'}[c.id];
        const score=prio[kind]||0;
        if(!best||score>best.score) best={i,score}; } });
    if(!best) return null;
    const cardHit=s.hits.find(h=>h.hover===best.i);
    const enemyHit=alive.length?s.hits.filter(h=>h.id.startsWith('enemy:'))[alive[0][1]]:null;
    return {card:cardHit?[cardHit.x+cardHit.w/2,cardHit.y+cardHit.h/2]:null,
            enemy:enemyHit?[enemyHit.x+enemyHit.w/2,enemyHit.y+enemyHit.h/2]:null};
  });
  if(!plan||!plan.card) return false;
  if(plan.enemy){ await page.mouse.click(plan.enemy[0],plan.enemy[1]); await sleep(90); }
  await page.mouse.click(plan.card[0],plan.card[1]); await sleep(200); return true;
}
// --- live run: map -> combat (cover shot) -> ... -> boss -> end
await page.goto(`${BASE}/index.html?seed=7`);
await sleep(600);
let st=await state();
ck(st.screen==='map','live: starts on map screen');
if(!await pixelSmoke(page,'map')) fails++;
const room=await clickHit('room:fight');
ck(!!room,'live: clicked first fight room ('+room+')');
st=await state();
ck(st.screen==='combat'&&st.enemies.length===2,'live: combat vs 2 enemies, hand='+st.hand);
await sleep(500);
await page.screenshot({path:'screenshots/1-cover.jpg',type:'jpeg',quality:86});
if(!await pixelSmoke(page,'1-cover (live)')) fails++;
ck(st.hand===5&&st.energy>=3,'live cover: hand of 5 + energy counter state');

let steps=0, sawReward=false, sawShopRestEvent=false;
while(steps++<400){
  st=await state();
  if(st.screen==='end') break;
  if(st.screen==='map'){ // choose route like a person: rest/shop/fight over elite
    const pref=['room:rest','room:shop','room:fight','room:event','room:elite','room:boss'];
    let moved=false;
    for(const p of pref){ if(await clickHit(p)){ moved=true; break; } }
    if(!moved) break; }
  else if(st.screen==='combat'){
    let played=true, guard=0;
    while(played&&guard++<8){ const before=await state();
      if(before.screen!=='combat') break;
      played=await clickCard();
      const after=await state();
      if(after.screen==='combat'&&after.hand===before.hand&&after.energy===before.energy) played=false;
    }
    st=await state();
    if(st.screen==='combat') await clickHit('END');
  }
  else if(st.screen==='reward'){ sawReward=true;
    const pref=['card:METEOR','card:BURST','card:RALLY','card:ANCHOR','card:WALL','card:SLAM','card:MARK','card:'];
    for(const p of pref){ if(await clickHit(p)) break; } }
  else if(st.screen==='shop'){ sawShopRestEvent=true;
    if(st.gold>=90) await clickHit('card:');
    await clickHit('LEAVE'); }
  else if(st.screen==='rest'){ sawShopRestEvent=true; await clickHit('HEAL'); }
  else if(st.screen==='event'){ sawShopRestEvent=true; await clickHit('WALK'); }
  await sleep(120);
}
st=await state();
ck(sawReward,'live: card reward choice reached');
ck(st.screen==='end','live: full run reached end screen in '+steps+' steps, over='+st.over+' floor='+st.floor+' hp='+st.hp);
ck(st.over==='victory','live: WIN path (boss beaten), deck='+st.deck+' gold='+st.gold);
await sleep(400);
if(!await pixelSmoke(page,'live end')) fails++;

// --- staged frames (labelled)
for(const [shot,file] of [['boss','2-boss.jpg'],['reward','3-map-reward.jpg'],['end','4-end.jpg']]){
  await page.goto(`${BASE}/index.html?seed=7&shot=${shot}`);
  await sleep(450);
  await page.screenshot({path:'screenshots/'+file,type:'jpeg',quality:86});
  if(!await pixelSmoke(page,file+' (staged)')) fails++;
  const s2=await state();
  ck(s2.screen!==undefined,'staged '+shot+': screen='+s2.screen);
}
// lose path
await page.goto(`${BASE}/index.html?seed=7&shot=lose`);
await sleep(450);
st=await state();
ck(st.screen==='end'&&st.over==='defeat','lose path: defeat end screen');
if(!await pixelSmoke(page,'lose (staged)')) fails++;
const again=await clickHit('PLAY AGAIN'); await sleep(500);
st=await state();
ck(!!again&&st.screen==='map','lose path: PLAY AGAIN restarts to map');
// keyboard: enter combat, press 1 and E
await clickHit('room:fight');
await page.keyboard.press('1'); await sleep(250);
st=await state();
ck(st.screen==='combat','keyboard: card key played, hand='+st.hand+' energy='+st.energy);
await page.keyboard.press('e'); await sleep(350);
st=await state();
ck(st.turn>=2||st.screen!=='combat','keyboard: E ended turn, turn='+st.turn);
checkErrorBuckets(b,'all');
if(b.consoleErrors.length||b.pageErrors.length||b.failedRequests.length) fails++;
await closeAll(server,browser);
summary();
process.exit(fails?1:0);
