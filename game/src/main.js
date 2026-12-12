// main.js — run state and input. Screens live in render.js, rules in
// combat.js; this file wires clicks and keys to them and owns the run.
import { STARTER_DECK, REWARD_POOL, RELICS } from "./cards.js";
import { encounterFor } from "./enemies.js";
import { generateMap } from "./map.js";
import { startFight, playCard, endTurn, needsTarget, shuffle } from "./combat.js";
import { cardDef } from "./cards.js";
import { render } from "./render.js";
import { sfx } from "./sound.js";

// Seeded RNG so a run (and the screenshot scenes) can be reproduced exactly.
let seed = (Date.now() % 2147483647) || 1;
function rng() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
const pick = a => a[Math.floor(rng() * a.length)];

const S = {screen:"title", overlay:null, run:null, map:null, pos:null, fight:null,
           log:[], selected:null, reward:null, shop:null, event:null, treasure:null, busy:false};
function freshRun() {
  S.run = {hp:72, maxHp:72, gold:60, deck:STARTER_DECK.map(id => ({id, up:false})), relics:[]};
  S.map = generateMap(rng); S.pos = null; S.fight = null; S.selected = null; S.overlay = null;
  S.screen = "map";
}
const hooks = {
  log: msg => { S.log.push(msg); },
  toast: msg => { const t = document.getElementById("toast");
    t.textContent = msg; t.style.opacity = 1; setTimeout(() => t.style.opacity = 0, 1400); },
  banner: msg => { const b = document.createElement("div"); b.className = "turnbanner";
    b.textContent = msg; document.getElementById("stage").appendChild(b);
    setTimeout(() => b.remove(), 1250); },
  floater: (target, text, cls = "") => {
    const el = target === "hero" ? document.getElementById("hero")
      : document.querySelector(`[data-foe="${S.fight.foes.indexOf(target)}"]`);
    const f = document.createElement("div"); f.className = "floater " + cls; f.textContent = text;
    if (el) { const r = el.getBoundingClientRect(), st = document.getElementById("stage").getBoundingClientRect();
      f.style.left = (r.left - st.left + r.width / 2) + "px"; f.style.top = (r.top - st.top + 30) + "px"; }
    else { f.style.left = "640px"; f.style.top = "300px"; }
    document.getElementById("floaters").appendChild(f);
    setTimeout(() => f.remove(), 1200);
    if (el && cls === "") { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
  },
  sfx,
};
function randomRelic() {
  const left = Object.keys(RELICS).filter(id => !S.run.relics.includes(id));
  return left.length ? pick(left) : null;
}
function draftCards(n) { // n distinct reward cards, the heart of deckbuilding
  return shuffle([...REWARD_POOL], rng).slice(0, n).map(id => ({id, up:false}));
}
function enterNode(row, col) {
  S.pos = {row, col};
  const node = S.map[row][col]; node.done = true; S.selected = null;
  if (node.type === "combat" || node.type === "elite" || node.type === "boss") {
    S.fight = startFight(S.run, encounterFor(row, rng, node.type), rng);
    S.log = [node.type === "boss" ? "👁 <b>The Unwritten Index</b> opens its eye. End the run — or be ended."
      : node.type === "elite" ? "💀 An elite guards a relic here. Read its intent!"
      : "⚔ Living ink bars the way. Spend Energy, mind the intents."];
    S.screen = "combat"; sfx.click();
  } else if (node.type === "rest") { S.screen = "rest"; }
  else if (node.type === "shop") {
    const relic = randomRelic();
    S.shop = {cards:draftCards(3).map(card => ({card, price:45 + Math.floor(rng() * 40), sold:false})),
              relic: relic ? {id:relic, price:140, sold:false} : null, healed:false};
    S.screen = "shop";
  } else if (node.type === "treasure") {
    S.treasure = randomRelic() || "coinpurse";
    if (!S.run.relics.includes(S.treasure)) S.run.relics.push(S.treasure);
    S.run.gold += 40; S.screen = "treasure"; sfx.coin();
  } else { S.event = pick(EVENTS)(); S.screen = "event"; }
  render(S);
}
const EVENTS = [
  () => ({title:"❓ A Whispering Shelf", text:"A shelf whispers your name in your own handwriting. One book glows faintly; another smells of rain and money.",
    choices:[{label:"📕 Read the glowing book", hint:"Gain a random card for your deck.", apply() {
        const c = draftCards(1)[0]; S.run.deck.push(c); hooks.toast(`Drafted ${cardDef(c).name}`); }},
      {label:"🪙 Take the rain-smelling book", hint:"Gain 70 gold, lose 6 HP to paper cuts.", apply() {
        S.run.gold += 70; S.run.hp -= 6; sfx.coin(); }}]}),
  () => ({title:"❓ The Ink Fountain", text:"Black water bubbles up between the floorboards. It looks almost drinkable. Almost.",
    choices:[{label:"🍶 Drink deep", hint:"Heal 14 HP.", apply() { S.run.hp = Math.min(S.run.maxHp, S.run.hp + 14); }},
      {label:"✒️ Fill your pen", hint:"Upgrade a random card.", apply() {
        const up = S.run.deck.filter(c => !c.up); if (up.length) pick(up).up = true; hooks.toast("A card is upgraded"); }}]}),
  () => ({title:"❓ A Card Sharp's Ghost", text:"A translucent dealer fans three cards face-down. “One is treasure, archivist. One is teeth.”",
    choices:[{label:"🃏 Pick a card", hint:"50%: gain a relic. 50%: lose 10 HP.", apply() {
        if (rng() < 0.5) { const r = randomRelic(); if (r) { S.run.relics.push(r); hooks.toast(`Relic: ${RELICS[r].name}`); } }
        else S.run.hp -= 10; }},
      {label:"🚶 Walk away", hint:"Nothing happens. The ghost shrugs.", apply() {}}]}),
];
function fightEnded() {
  const node = S.map[S.pos.row][S.pos.col];
  if (S.fight.over === "lose" || S.run.hp <= 0) { S.screen = "gameover"; sfx.defeat(); render(S); return; }
  if (node.type === "boss") { S.screen = "victory"; sfx.victory(); render(S); return; }
  if (S.run.relics.includes("waxheart")) S.run.hp = Math.min(S.run.maxHp, S.run.hp + 4);
  let gold = node.type === "elite" ? 55 + Math.floor(rng() * 25) : 18 + Math.floor(rng() * 18);
  if (S.run.relics.includes("coinpurse")) gold = Math.round(gold * 1.4);
  S.run.gold += gold;
  const relic = node.type === "elite" ? randomRelic() : null;
  if (relic) S.run.relics.push(relic);
  S.reward = {gold, cards:draftCards(3), relic};
  S.screen = "reward"; sfx.coin(); render(S);
}
function afterAction() {
  render(S);
  if (S.fight && S.fight.over && !S.busy) {
    S.busy = true;
    setTimeout(() => { S.busy = false; fightEnded(); }, 950);
  }
}
function tryPlay(i, targetIdx = null) {
  if (S.busy || S.screen !== "combat") return;
  const inst = S.fight.hand[i]; if (!inst) return;
  const def = cardDef(inst);
  const alive = S.fight.foes.map((f, j) => f.hp > 0 ? j : -1).filter(j => j >= 0);
  if (needsTarget(def) && alive.length > 1 && targetIdx === null) {
    S.selected = S.selected === i ? null : i; // arm the card, then click a foe
    if (S.selected !== null) hooks.toast(`Choose a target for ${def.name}`);
    render(S); return;
  }
  S.selected = null;
  if (playCard(S.run, S.fight, i, targetIdx ?? alive[0], rng, hooks)) afterAction();
  else render(S);
}
const ACTIONS = {
  start() { seed = (Date.now() % 2147483647) || 7; freshRun(); sfx.click(); render(S); },
  deck() { S.overlay = "deck"; render(S); },
  closedeck() { S.overlay = null; render(S); },
  node(el) { enterNode(+el.dataset.row, +el.dataset.col); },
  card(el) { tryPlay(+el.dataset.i); },
  foe(el) { if (S.selected !== null) tryPlay(S.selected, +el.dataset.foe); },
  endturn() { if (!S.busy) { S.selected = null; endTurn(S.run, S.fight, rng, hooks); afterAction(); } },
  pickcard(el) { S.run.deck.push(S.reward.cards[+el.dataset.i]); sfx.power(); S.screen = "map"; render(S); },
  skipcard() { S.screen = "map"; render(S); },
  restheal() { S.run.hp = Math.min(S.run.maxHp, S.run.hp + Math.round(S.run.maxHp * 0.3)); S.screen = "map"; render(S); },
  restupgrade() { S.screen = "upgrade"; render(S); },
  upgradecard(el) { S.run.deck[+el.dataset.i].up = true; sfx.power(); S.screen = "map"; render(S); },
  buycard(el) { const item = S.shop.cards[+el.dataset.i];
    if (S.run.gold >= item.price) { S.run.gold -= item.price; item.sold = true; S.run.deck.push(item.card); sfx.coin(); }
    else hooks.toast("Not enough gold"); render(S); },
  buyrelic() { if (S.run.gold >= S.shop.relic.price) { S.run.gold -= S.shop.relic.price;
      S.run.relics.push(S.shop.relic.id); S.shop.relic.sold = true; sfx.power(); }
    else hooks.toast("Not enough gold"); render(S); },
  buyheal() { if (S.run.gold >= 45) { S.run.gold -= 45; S.shop.healed = true;
      S.run.hp = Math.min(S.run.maxHp, S.run.hp + 18); } else hooks.toast("Not enough gold"); render(S); },
  leave() { S.screen = "map"; render(S); },
  eventchoice(el) { S.event.choices[+el.dataset.i].apply();
    if (S.run.hp <= 0) { S.screen = "gameover"; sfx.defeat(); } else S.screen = "map"; render(S); },
};
document.getElementById("app").addEventListener("click", ev => {
  const el = ev.target.closest("[data-action]");
  if (el && ACTIONS[el.dataset.action]) ACTIONS[el.dataset.action](el);
});
window.addEventListener("keydown", ev => {
  const k = ev.key.toLowerCase();
  if (k === "m") { S.overlay = S.overlay === "deck" ? null : "deck"; render(S); return; }
  if (k === "escape") { S.overlay = null; S.selected = null; render(S); return; }
  if (S.screen === "title" && (k === "enter" || k === " ")) { ACTIONS.start(); return; }
  if (S.screen !== "combat" || S.overlay) return;
  if (k >= "1" && k <= "9") tryPlay(+k - 1);
  if (k === "e" || k === " ") { ev.preventDefault(); ACTIONS.endturn(); }
});
// Fit the fixed 1280x800 stage into any window without distorting it.
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById("stage").style.transform = `scale(${s})`;
  document.getElementById("stage").style.transformOrigin = "top center";
}
window.addEventListener("resize", fitStage); fitStage();

// Deterministic screenshot scenes (?shot=cover|map|reward|boss): real state,
// real rendering — the same code a player sees, posed mid-run.
function shotScene(name) {
  seed = 20261212; freshRun();
  S.run.deck.push(...["redpen","vellum","flurry","marginalia","blotrain","footnote"].map(id => ({id, up:false})));
  S.run.deck[10].up = true; S.run.relics = ["brasskey", "waxheart"];
  S.run.gold = 87; S.run.hp = 54;
  S.pos = {row:3, col:1}; S.map[0][1].done = S.map[1][1].done = S.map[2][1].done = S.map[3][1].done = true;
  if (name === "map") { S.screen = "map"; }
  else if (name === "reward") {
    S.reward = {gold:64, relic:"spectacles",
      cards:[{id:"solvent", up:false}, {id:"vesperbell", up:false}, {id:"shelfslam", up:false}]};
    S.screen = "reward";
  } else {
    const boss = name === "boss";
    S.pos = boss ? {row:8, col:0} : S.pos;
    S.fight = startFight(S.run, boss ? ["unwritten"] : ["palecleric", "blotwolf"], rng);
    const f = S.fight;
    f.turn = boss ? 4 : 3; f.energy = boss ? 3 : 2; f.block = 8; f.str = 2;
    f.hand = ["blotburst","vellum","indexcut","candle","chapter"].map(id => ({id, up:id === "vellum"}));
    f.drawPile = f.drawPile.slice(0, 6); f.discard = [{id:"quill",up:false},{id:"guard",up:false},{id:"inkblot",up:false},{id:"xref",up:false},{id:"footnote",up:false}];
    f.foes[0].hp = boss ? 121 : 29; f.foes[0].poison = 6; f.foes[0].vuln = 2;
    f.foes[0].intent = boss ? {kind:"attack", dmg:8, hits:3} : {kind:"attack", dmg:10};
    if (f.foes[1]) { f.foes[1].hp = 24; f.foes[1].block = 6; f.foes[1].intent = {kind:"buff", str:2}; }
    S.log = ["⚔ Living ink bars the way. Spend Energy, mind the intents.",
             "You play <b>Inkblot</b>.", "Blot eats <b>" + f.foes[0].name + "</b> for 6.",
             "You play <b>Red Pen</b>.", "Turn 3 — the Pale Clerk winds up a 10-damage strike."];
    if (boss) S.log = ["👁 <b>The Unwritten Index</b> opens its eye. End the run — or be ended.",
      "You play <b>Blot Rain</b>.", "Blot eats <b>The Unwritten Index</b> for 6.",
      "⚠ Intent: it will strike 8×3 next. Block or finish it!"];
    S.screen = "combat";
  }
  render(S);
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) shotScene(shot); else render(S);
