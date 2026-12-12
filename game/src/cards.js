// cards.js — every card in EMBERFALL ARCHIVE: cost, numbers, combo tags.
// A card always shows three numbers on its face: cost, main value, bonus.
export const CARDS = {
  ember:   { name:'EMBER',   cost:1, kind:'atk',  val:9,  bonus:['burn',2],  icon:'flame',  rare:0, text:'9 + BURN 2' },
  slash:   { name:'SLASH',   cost:1, kind:'atk',  val:11, bonus:['combo',1], icon:'sword',  rare:0, text:'11, COMBO+1' },
  guard:   { name:'GUARD',   cost:1, kind:'def',  val:9,  bonus:['draw',1],  icon:'shield', rare:0, text:'BLOCK 9, +1' },
  mark:    { name:'MARK',    cost:0, kind:'mark', val:3,  bonus:['vuln',2],  icon:'eye',    rare:1, text:'MARK 3, VULN 2' },
  detonate:{ name:'BURST',   cost:2, kind:'burst',val:6,  bonus:['per',5],   icon:'burst',  rare:2, text:'6 +5 / MARK' },
  wall:    { name:'WALL',    cost:2, kind:'def',  val:16, bonus:['hit',4],   icon:'wall',   rare:1, text:'BLOCK 16' },
  slam:    { name:'SLAM',    cost:1, kind:'slam', val:4,  bonus:['per',1],   icon:'hammer', rare:1, text:'4 + BLOCK' },
  surge:   { name:'SURGE',   cost:0, kind:'surge',val:1,  bonus:['draw',2],  icon:'bolt',   rare:1, text:'+1 ENERGY' },
  venom:   { name:'VENOM',   cost:1, kind:'atk',  val:5,  bonus:['weak',2],  icon:'drop',   rare:1, text:'5 + WEAK 2' },
  rally:   { name:'RALLY',   cost:1, kind:'rally',val:2,  bonus:['str',1],   icon:'flag',   rare:2, text:'DRAW 2, STR+1' },
  meteor:  { name:'METEOR',  cost:3, kind:'all',  val:18, bonus:['burn',3],  icon:'meteor', rare:2, text:'18 TO ALL' },
  mend:    { name:'MEND',    cost:1, kind:'mend', val:7,  bonus:['block',5], icon:'heart',  rare:1, text:'HEAL 7' },
  twin:    { name:'TWIN',    cost:1, kind:'twin', val:6,  bonus:['hits',2],  icon:'twin',   rare:1, text:'6 x 2 HITS' },
  anchor:  { name:'ANCHOR',  cost:2, kind:'def',  val:12, bonus:['dex',1],   icon:'anchor', rare:2, text:'BLOCK 12' },
};
export const REWARD_POOL = ['mark','detonate','wall','slam','surge','venom','rally','meteor','mend','twin','anchor','ember'];
export function starterDeck(){
  return ['ember','ember','slash','slash','guard','guard','guard','mark','twin','surge']
    .map((id,i)=>({ id, uid:i+1, up:0 }));
}
export function cardVal(c){ return CARDS[c.id].val + (c.up?3:0); }
