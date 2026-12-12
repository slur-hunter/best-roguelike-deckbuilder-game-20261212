// enemies.js — the archive's drowned tenants and what they intend to do.
export const ENEMIES = {
  imp:   { name:'INK IMP',    hp:34, lv:2, hue:'#7c4dff', shape:'imp',   moves:[['atk',8],['atk',11],['buff',2]] },
  hound: { name:'RUST HOUND', hp:42, lv:3, hue:'#e07b39', shape:'hound', moves:[['atk',12],['atk',9],['def',10]] },
  scribe:{ name:'SCRIBE',     hp:38, lv:3, hue:'#2fbfa5', shape:'scribe',moves:[['atk',10],['weak',2],['atk',13]] },
  warden:{ name:'WARDEN',     hp:74, lv:5, hue:'#d6455a', shape:'warden',moves:[['atk',16],['def',14],['atk',19]] },
  index: { name:'THE INDEX',  hp:104,lv:9, hue:'#f2b134', shape:'index', moves:[['atk',18],['atk',14],['buff',3],['atk',22]] },
};
export function spawn(kind, scale=1){
  const b = ENEMIES[kind];
  const hp = Math.round(b.hp*scale);
  return { kind, name:b.name, lv:b.lv, hue:b.hue, shape:b.shape, hp, max:hp,
    block:0, burn:0, weak:0, vuln:0, mark:0, str:0, move:0, intent:null };
}
export function nextIntent(e){
  const m = ENEMIES[e.kind].moves[e.move % ENEMIES[e.kind].moves.length];
  e.move += 1;
  e.intent = { type:m[0], val:m[1] + (m[0]==='atk' ? e.str : 0) };
  return e.intent;
}
