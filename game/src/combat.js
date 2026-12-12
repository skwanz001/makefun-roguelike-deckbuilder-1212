// combat.js — the fight engine: draw, energy, block, statuses, intents.
// It mutates run/fight state and reports through hooks (log, floater, sfx),
// so rendering stays in render.js and this file is pure rules.
import { cardDef } from "./cards.js";
import { spawnEnemy, rollIntent } from "./enemies.js";

export function shuffle(a, rng) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function startFight(run, foeIds, rng) {
  const fight = {
    foes: foeIds.map(id => spawnEnemy(id, rng)),
    drawPile: shuffle(run.deck.map(c => ({...c})), rng),
    hand: [], discard: [], exhaustPile: [],
    energy: 3, block: run.relics.includes("ironspine") ? 8 : 0,
    str: run.relics.includes("quillcase") ? 1 : 0, dex: 0, thorns: 0,
    drawPerTurn: 0, energyPerTurn: 0, turn: 1,
    weak: 0, vuln: 0, poison: 0, exhausted: 0, over: false,
  };
  fight.foes.forEach(f => rollIntent(f, rng));
  if (run.relics.includes("brasskey")) fight.energy += 1;
  drawCards(fight, 5 + (run.relics.includes("spectacles") ? 1 : 0), rng);
  return fight;
}
export function drawCards(fight, n, rng) {
  for (let i = 0; i < n; i++) {
    if (fight.drawPile.length === 0) { // reshuffle the discard: the deckbuilder heartbeat
      if (fight.discard.length === 0) return;
      fight.drawPile = shuffle(fight.discard, rng); fight.discard = [];
    }
    if (fight.hand.length < 10) fight.hand.push(fight.drawPile.pop());
  }
}
function hurtFoe(fight, foe, raw, hooks, ignoreBlock = false) {
  let dmg = raw;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5); // Exposed: +50% damage taken
  if (!ignoreBlock) { const absorbed = Math.min(foe.block, dmg); foe.block -= absorbed; dmg -= absorbed; }
  foe.hp -= dmg;
  hooks.floater(foe, dmg > 0 ? `-${dmg}` : "Blocked", dmg > 0 ? "" : "block");
  if (foe.hp <= 0) { foe.hp = 0; hooks.log(`<b>${foe.name}</b> dissolves into loose pages.`); }
  return dmg;
}
function hurtPlayer(run, fight, raw, hooks) {
  let dmg = raw;
  if (fight.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const absorbed = Math.min(fight.block, dmg); fight.block -= absorbed; dmg -= absorbed;
  run.hp -= dmg;
  hooks.floater("hero", dmg > 0 ? `-${dmg}` : "Blocked", dmg > 0 ? "" : "block");
  if (dmg > 0) hooks.sfx.hurt(); else hooks.sfx.block();
  return dmg;
}
export function needsTarget(def) {
  const e = def.e;
  return !e.aoe && (e.dmg || e.poison || e.weak || e.vuln || e.poisonMult);
}
// Play hand[handIdx] at foes[targetIdx]; returns false if it cannot be played.
export function playCard(run, fight, handIdx, targetIdx, rng, hooks) {
  const inst = fight.hand[handIdx]; if (!inst || fight.over) return false;
  const def = cardDef(inst), e = def.e;
  if (def.cost > fight.energy) { hooks.toast("Not enough Energy"); return false; }
  const alive = fight.foes.filter(f => f.hp > 0);
  let target = fight.foes[targetIdx];
  if (needsTarget(def) && (!target || target.hp <= 0)) target = alive[0];
  fight.energy -= def.cost;
  fight.hand.splice(handIdx, 1);
  hooks.sfx.playCard();
  hooks.log(`You play <b>${def.name}${def.up ? "+" : ""}</b>.`);
  const targets = e.aoe ? alive : (target ? [target] : []);
  if (e.poisonMult && target) { target.poison *= e.poisonMult; hooks.floater(target, `Blot ×${e.poisonMult}`, "good"); }
  if (e.dmg) {
    let base = e.dmg + fight.str;
    if (e.perHand) base += e.perHand * fight.hand.length;      // Index Cut scales with a full hand
    if (e.perExhaust) base += e.perExhaust * fight.exhausted; // Epitaph feeds on exhausted cards
    if (fight.weak > 0) base = Math.floor(base * 0.75);        // Faded: -25% damage dealt
    for (const foe of targets) {
      let total = base;
      if (e.dmgIfPoison && foe.poison > 0) total += e.dmgIfPoison; // Blot Burst combo
      for (let h = 0; h < (e.hits || 1); h++) hurtFoe(fight, foe, total, hooks);
    }
    hooks.sfx.hit();
  }
  for (const foe of targets) {
    if (e.poison) { foe.poison += e.poison; hooks.floater(foe, `☠ Blot ${foe.poison}`, "good"); hooks.sfx.poison(); }
    if (e.weak) foe.weak += e.weak;
    if (e.vuln) foe.vuln += e.vuln;
  }
  const blockGain = (e.block || 0) + (e.blockPerFoe ? e.blockPerFoe * alive.length : 0);
  if (blockGain) { fight.block += blockGain + fight.dex; hooks.floater("hero", `🛡 +${blockGain + fight.dex}`, "block"); hooks.sfx.block(); }
  if (e.energy) { fight.energy += e.energy; hooks.floater("hero", `⚡ +${e.energy}`, "good"); }
  if (e.heal) { run.hp = Math.min(run.maxHp, run.hp + e.heal); hooks.floater("hero", `+${e.heal} HP`, "good"); }
  if (e.selfDmg) run.hp -= e.selfDmg;
  if (e.str) fight.str += e.str;
  if (e.dex) fight.dex += e.dex;
  if (e.thorns) fight.thorns += e.thorns;
  if (e.drawPerTurn) fight.drawPerTurn += e.drawPerTurn;
  if (e.energyPerTurn) fight.energyPerTurn += e.energyPerTurn;
  if (def.type === "power") hooks.sfx.power();
  if (e.draw) { drawCards(fight, e.draw, rng); hooks.sfx.draw(); }
  if (e.exhaust || def.type === "power") { fight.exhaustPile.push(inst); fight.exhausted++; }
  else fight.discard.push(inst);
  if (fight.foes.every(f => f.hp <= 0)) fight.over = "win";
  if (run.hp <= 0) fight.over = "lose";
  return true;
}
// End the player's turn: foes act on their intents, then a fresh turn begins.
export function endTurn(run, fight, rng, hooks) {
  if (fight.over) return fight.over;
  fight.discard.push(...fight.hand.filter(c => !cardDef(c).e.retain));
  fight.hand = fight.hand.filter(c => cardDef(c).e.retain);
  for (const foe of fight.foes) {
    if (foe.hp <= 0) continue;
    if (foe.poison > 0) { // Blot ticks before the foe can act, ignoring Block
      hurtFoe(fight, foe, foe.poison, hooks, true);
      hooks.log(`Blot eats <b>${foe.name}</b> for ${foe.poison}.`);
      foe.poison = Math.max(0, foe.poison - 1);
      if (foe.hp <= 0) continue;
    }
    foe.block = 0;
    const m = foe.intent;
    if (m.kind === "attack") {
      let dmg = m.dmg + foe.str;
      if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (m.hits || 1); h++) {
        hurtPlayer(run, fight, dmg, hooks);
        if (fight.thorns) hurtFoe(fight, foe, fight.thorns, hooks, true);
        if (run.hp <= 0) break;
      }
      hooks.log(`<b>${foe.name}</b> attacks for ${dmg}${m.hits ? "×" + m.hits : ""}.`);
    } else if (m.kind === "defend") { foe.block += m.block; hooks.log(`<b>${foe.name}</b> braces behind ${m.block} Block.`); }
    else if (m.kind === "buff") { foe.str += m.str; hooks.log(`<b>${foe.name}</b> gathers strength (+${m.str}).`); }
    else { // curse the archivist
      if (m.weak) fight.weak += m.weak;
      if (m.vuln) fight.vuln += m.vuln;
      if (m.poison) fight.poison += m.poison;
      hooks.log(`<b>${foe.name}</b> curses you: ${m.label}.`);
      hooks.sfx.poison();
    }
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
    if (run.hp <= 0) { fight.over = "lose"; return "lose"; }
  }
  if (fight.foes.every(f => f.hp <= 0)) { fight.over = "win"; return "win"; }
  // New turn: poison on the player, block fades, energy and hand refill.
  if (fight.poison > 0) { run.hp -= fight.poison; hooks.floater("hero", `☠ -${fight.poison}`, ""); fight.poison = Math.max(0, fight.poison - 1); }
  if (fight.weak > 0) fight.weak--;
  if (fight.vuln > 0) fight.vuln--;
  if (run.hp <= 0) { fight.over = "lose"; return "lose"; }
  fight.turn++;
  fight.block = 0;
  fight.energy = 3 + fight.energyPerTurn;
  fight.foes.forEach(f => { if (f.hp > 0) rollIntent(f, rng); });
  drawCards(fight, 5 + fight.drawPerTurn, rng);
  hooks.banner(`Turn ${fight.turn}`);
  return "ongoing";
}
