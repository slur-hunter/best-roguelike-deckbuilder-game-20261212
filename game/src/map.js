// map.js — nine floors of the flooded archive; the road always ends at the boss.
// Room types: fight, elite, shop, rest, event, boss. Two branches per floor.
export const ROOM_ICON = { fight:'sword', elite:'skull', shop:'coin', rest:'flame', event:'eye', boss:'crown' };
export const ROOM_NAME = { fight:'FIGHT', elite:'ELITE', shop:'SHOP', rest:'REST', event:'EVENT', boss:'BOSS' };
export function buildMap(rng){
  const plan = [
    ['fight','fight'], ['fight','event'], ['shop','fight'], ['elite','fight'],
    ['rest','shop'], ['fight','elite'], ['event','rest'], ['elite','shop'], ['boss'],
  ];
  return plan.map((types,f)=>types.map((type,i)=>({
    floor:f+1, lane:i, type, done:false, x:0, y:0,
    gold: type==='elite'?55:type==='boss'?120:28+Math.floor(rng()*22),
  })));
}
