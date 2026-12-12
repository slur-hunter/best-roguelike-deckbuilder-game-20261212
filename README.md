# Emberfall Archive

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/slur-hunter/best-roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/slur-hunter/best-roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about a lantern-keeper descending a flooded
clockwork archive. Nine floors of branching rooms — fights, elites, a tide
shop, lantern rests, whispering events — end at **THE INDEX**, a giant
living book that has read every card you own.

## How to play

- **Map:** click a glowing room on the next floor. The road always ends
  at the boss on floor 9.
- **Combat:** you have 3 energy (4 with the Brass Key relic) and a hand
  of 5 cards. Click a card to play it; click an enemy to target it.
  Keys `1`–`8` play cards, `Tab` switches target, `E` ends the turn.
- **Intents:** the red badge over each enemy is exactly what it will do
  next — attack number, block, buff, or weaken. Plan around it.
- **Combos:** MARK stacks feed BURST (+5 per mark), BLOCK feeds SLAM,
  SURGE turns draw into energy, BURN ticks every enemy turn, VULN makes
  hits land half again as hard.
- **Build:** win fights to choose 1 of 3 cards, spend gold in the shop,
  heal or upgrade (+3) at rests, collect relics. Death ends the run;
  the end screen is your receipt.

Every number is big on purpose: no text under 30px, so the whole game
reads at a glance — deck, hand, energy, intents, map.

## Run it

Static files, no network, no build step:

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored make.fun library.

## Source layout

- `game/src/cards.js` — every card: cost, numbers, combo tags
- `game/src/enemies.js` — the archive's tenants and their intents
- `game/src/map.js` — nine floors of branching rooms
- `game/src/state.js` — one run: keeper, deck, relics, stats
- `game/src/combat.js` — turns, energy, combos, rewards
- `game/src/art.js` — original code-drawn art and icons
- `game/src/hud.js` — top bar, chips, bars (no text under 30px)
- `game/src/render.js` — every screen, background → scene → HUD
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — WebAudio blips, no assets
- `game/src/shots.js` — staged screenshot states
- `game/src/main.js` — wiring and the game loop
- `capture.mjs` — live play-through test with real clicks (24 checks)

## License

MIT — see `LICENSE`.
