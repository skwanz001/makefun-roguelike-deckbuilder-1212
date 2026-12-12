// enemies.js — the living ink that haunts the stacks. Each foe telegraphs its
// next move as an intent, so a turn is a planning puzzle, never a surprise.
export const ENEMIES = {
  smudge:   {name:"Smudge Imp", icon:"👹", hp:[26,32], moves:[
    {kind:"attack", dmg:7}, {kind:"attack", dmg:5, hits:2}, {kind:"debuff", weak:1, label:"Faded"}]},
  blotwolf: {name:"Blot Hound", icon:"🐺", hp:[34,42], moves:[
    {kind:"attack", dmg:9}, {kind:"attack", dmg:6}, {kind:"buff", str:2}]},
  marginbat:{name:"Margin Bat", icon:"🦇", hp:[22,28], moves:[
    {kind:"attack", dmg:3, hits:3}, {kind:"debuff", vuln:1, label:"Exposed"}, {kind:"attack", dmg:8}]},
  dustgolem:{name:"Dust Golem", icon:"🗿", hp:[48,58], moves:[
    {kind:"attack", dmg:11}, {kind:"defend", block:12}, {kind:"attack", dmg:14}]},
  inkspider:{name:"Ink Spider", icon:"🕷️", hp:[30,38], moves:[
    {kind:"debuff", poison:3, label:"Blot"}, {kind:"attack", dmg:8}, {kind:"attack", dmg:5, hits:2}]},
  palecleric:{name:"Pale Clerk", icon:"👻", hp:[36,44], moves:[
    {kind:"buff", str:2}, {kind:"attack", dmg:10}, {kind:"defend", block:10}, {kind:"debuff", weak:2, label:"Faded"}]},
  bookwyrm: {name:"Bookwyrm", icon:"🐉", hp:[44,54], moves:[
    {kind:"attack", dmg:12}, {kind:"debuff", poison:4, label:"Blot"}, {kind:"attack", dmg:7, hits:2}]},
  // Elites guard the relics; the boss ends the run one way or the other.
  cataloguer:{name:"The Cataloguer", icon:"🦉", hp:[86,96], elite:true, moves:[
    {kind:"attack", dmg:13}, {kind:"buff", str:2}, {kind:"attack", dmg:7, hits:3}, {kind:"debuff", vuln:2, label:"Exposed"}]},
  binder:   {name:"The Binder", icon:"🦑", hp:[94,104], elite:true, moves:[
    {kind:"defend", block:16}, {kind:"attack", dmg:16}, {kind:"debuff", poison:5, label:"Blot"}, {kind:"attack", dmg:9, hits:2}]},
  unwritten:{name:"The Unwritten Index", icon:"👁️", hp:[168,168], boss:true, moves:[
    {kind:"attack", dmg:15}, {kind:"debuff", weak:2, label:"Faded"}, {kind:"attack", dmg:8, hits:3},
    {kind:"buff", str:3}, {kind:"attack", dmg:20}, {kind:"defend", block:20}]},
};
// Which packs can appear, by how deep into the archive the run has climbed.
export function encounterFor(row, rng, kind) {
  if (kind === "boss") return ["unwritten"];
  if (kind === "elite") return [rng() < 0.5 ? "cataloguer" : "binder"];
  const early = [["smudge"], ["smudge","marginbat"], ["blotwolf"], ["inkspider","smudge"]];
  const mid   = [["blotwolf","marginbat"], ["dustgolem"], ["palecleric","smudge"], ["inkspider","blotwolf"]];
  const late  = [["bookwyrm"], ["palecleric","inkspider"], ["dustgolem","marginbat"], ["bookwyrm","smudge"]];
  const table = row <= 2 ? early : row <= 5 ? mid : late;
  return table[Math.floor(rng() * table.length)];
}
export function spawnEnemy(id, rng) {
  const d = ENEMIES[id];
  const hp = d.hp[0] + Math.floor(rng() * (d.hp[1] - d.hp[0] + 1));
  return {id, name:d.name, icon:d.icon, hp, maxHp:hp, block:0, str:0,
          poison:0, weak:0, vuln:0, intent:null, lastMove:-1, elite:!!d.elite, boss:!!d.boss};
}
// Pick the next intent; never defend twice in a row, so pressure keeps rising.
export function rollIntent(foe, rng) {
  const moves = ENEMIES[foe.id].moves;
  let i = Math.floor(rng() * moves.length);
  if (moves[i].kind === "defend" && foe.lastMove === i) i = (i + 1) % moves.length;
  foe.lastMove = i;
  foe.intent = moves[i];
  return foe.intent;
}
export function intentLabel(foe) { // the readable badge above the foe's head
  const m = foe.intent; if (!m) return {big:"…", small:"thinking"};
  const dmg = m.dmg ? m.dmg + foe.str : 0;
  if (m.kind === "attack") return {big:`⚔ ${dmg}${m.hits ? "×" + m.hits : ""}`, small:"INTENT: ATTACK"};
  if (m.kind === "defend") return {big:`🛡 ${m.block}`, small:"INTENT: DEFEND"};
  if (m.kind === "buff")   return {big:`✦ +${m.str} STR`, small:"INTENT: BUFF"};
  return {big:`☠ ${m.label} ${m.weak || m.vuln || m.poison}`, small:"INTENT: CURSE"};
}
