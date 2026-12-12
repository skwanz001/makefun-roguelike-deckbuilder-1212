# makefun-roguelike-deckbuilder-1212

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/skwanz001/makefun-roguelike-deckbuilder-1212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/skwanz001/makefun-roguelike-deckbuilder-1212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Vesperine Archive** — a roguelike deckbuilder about a night archivist whose
ink has come alive. Draft a deck of quill slashes, wax seals and living
marginalia, read every creature's telegraphed intent (attack, defend, buff or
curse), and climb a branching map of nine floors — fights, elites with relics,
candlelit rests, a margin market, mystery shelves and sealed chests — to face
**The Unwritten Index**, the boss that ends the run one way or the other.

The build is in the combos: stack Blot poison then double it with Solvent
Wash, cash it in with Blot Burst, scale Index Cut with a full hand, feed
Epitaph with exhausted cards, or go wide with Blot Rain and Shelf Slam.
30 unique cards, 7 ink creatures plus 2 elites and the boss, 6 relics,
card upgrades at rests, and a shop — every run drafts a different deck.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Plain static files under `game/`, no build step, no library, no network
request; any static server works and it plays offline. Controls: click a card
then a foe (or keys 1–9), E / Space ends the turn, M views your deck,
Esc cancels. Sound is synthesised with Web Audio — there are no audio files.

`main.ts` (Node 22, standard library only) is the make.fun entry program: it
copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
with `buildDossier` from `vendor/makefun-game.ts`. Locally:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Layout

- `game/index.html` — the page and stage
- `game/src/cards.js` — 30 cards, the starter deck, reward pool and relics, as data
- `game/src/enemies.js` — ink creatures, elites, boss, intent patterns and labels
- `game/src/map.js` — the branching nine-floor room map that ends at the boss
- `game/src/combat.js` — the fight engine: draw, energy, block, statuses, intents
- `game/src/render.js` — every screen: title, map, combat, reward, rest, shop, deck
- `game/src/sound.js` — synthesised Web Audio effects
- `game/src/main.js` — run state, input, events, deterministic `?shot=` scenes
- `game/src/style.css` — parchment, ink-teal and sealing-wax red

---

<sub>Entered on [make.fun](https://make.fun/?ref=20dfnrd6&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
