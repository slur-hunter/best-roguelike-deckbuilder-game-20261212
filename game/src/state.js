// state.js — one run of EMBERFALL ARCHIVE: keeper, deck, relics, map, stats.
import { starterDeck } from './cards.js';
import { buildMap } from './map.js';
export function rngFrom(seed){ let s = seed>>>0 || 1;
  return ()=>{ s = (s*1664525 + 1013904223)>>>0; return s/4294967296; }; }
export function shuffle(a, rng){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
export const RELICS = [
  { id:'lantern', name:'LANTERN', icon:'flame',  val:6, note:'+6 BLOCK' },
  { id:'key',     name:'BRASS KEY', icon:'key',  val:1, note:'+1 ENERGY' },
  { id:'coin',    name:'TIDE COIN', icon:'coin', val:15,note:'+15 GOLD' },
  { id:'lens',    name:'LENS',    icon:'eye',    val:2, note:'MARK+2' },
];
export function newRun(seed=7){
  const rng = rngFrom(seed);
  return {
    seed, rng, screen:'map', floor:0, room:null,
    hp:68, maxHp:80, gold:142, block:0, energy:3, maxEnergy:3,
    str:0, dex:0, combo:0, turn:1,
    deck:starterDeck(), draw:[], hand:[], discard:[], exhaust:[],
    enemies:[], target:0, relics:[RELICS[0], RELICS[2]],
    map:buildMap(rng), rewards:[], shop:[], msg:'PICK A ROOM',
    floaters:[], shake:0, hover:-1, hits:[], uid:100,
    stats:{ turns:0, played:0, dealt:0, taken:0, gold:0, kills:0, elites:0, rests:0, shops:0, cards:0 },
    over:null,
  };
}
export function deckCount(s){ return s.deck.length; }
