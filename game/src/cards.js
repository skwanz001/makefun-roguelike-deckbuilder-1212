// cards.js — every card in the Vesperine Archive, as data. Effects are plain
// numbers the combat engine reads; `up` is what a rest-site upgrade changes.
export const CARDS = {
  quill:      {name:"Quill Slash", cost:1, type:"attack", icon:"🪶", text:"Deal 6 damage.", e:{dmg:6}, up:{e:{dmg:9}, text:"Deal 9 damage."}},
  guard:      {name:"Margin Guard", cost:1, type:"skill", icon:"🛡️", text:"Gain 5 Block.", e:{block:5}, up:{e:{block:8}, text:"Gain 8 Block."}},
  inkblot:    {name:"Inkblot", cost:1, type:"skill", icon:"🫧", text:"Apply 3 Blot (poison).", e:{poison:3}, up:{e:{poison:5}, text:"Apply 5 Blot (poison)."}},
  xref:       {name:"Cross-Reference", cost:1, type:"skill", icon:"🔖", text:"Draw 2 cards.", e:{draw:2}, up:{e:{draw:3}, text:"Draw 3 cards."}},
  // --- reward pool: attacks that combo with Blot, Block and a full hand ---
  footnote:   {name:"Footnote Jab", cost:0, type:"attack", icon:"📌", text:"Deal 4 damage. Draw 1.", e:{dmg:4, draw:1}, up:{e:{dmg:6}, text:"Deal 6 damage. Draw 1."}},
  redpen:     {name:"Red Pen", cost:1, type:"attack", icon:"🖍️", text:"Deal 7. Apply 1 Exposed.", e:{dmg:7, vuln:1}, up:{e:{dmg:9, vuln:2}, text:"Deal 9. Apply 2 Exposed."}},
  chapter:    {name:"Closing Chapter", cost:2, type:"attack", icon:"📕", text:"Deal 14 damage.", e:{dmg:14}, up:{e:{dmg:19}, text:"Deal 19 damage."}},
  flurry:     {name:"Paper Flurry", cost:1, type:"attack", icon:"🍂", text:"Deal 3 damage 3 times.", e:{dmg:3, hits:3}, up:{e:{dmg:4}, text:"Deal 4 damage 3 times."}},
  blotburst:  {name:"Blot Burst", cost:1, type:"attack", icon:"💥", text:"Deal 5. If the foe is Blotted, deal 7 more.", e:{dmg:5, dmgIfPoison:7}, up:{e:{dmg:7, dmgIfPoison:10}, text:"Deal 7. If Blotted, deal 10 more."}},
  solvent:    {name:"Solvent Wash", cost:1, type:"attack", icon:"🧪", text:"Double the foe's Blot. Deal 4.", e:{dmg:4, poisonMult:2}, up:{e:{cost:0}, text:"Double the foe's Blot. Deal 4."}},
  indexcut:   {name:"Index Cut", cost:1, type:"attack", icon:"✂️", text:"Deal 4 + 2 per card in hand.", e:{dmg:4, perHand:2}, up:{e:{dmg:6, perHand:3}, text:"Deal 6 + 3 per card in hand."}},
  shelfslam:  {name:"Shelf Slam", cost:2, type:"attack", icon:"🗄️", text:"Deal 10 to ALL foes. Gain 6 Block.", e:{dmg:10, aoe:1, block:6}, up:{e:{dmg:13, block:8}, text:"Deal 13 to ALL. Gain 8 Block."}},
  errata:     {name:"Errata", cost:0, type:"attack", icon:"✏️", text:"Deal 3. Gain 1 Energy. Exhaust.", e:{dmg:3, energy:1, exhaust:1}, up:{e:{dmg:5}, text:"Deal 5. Gain 1 Energy. Exhaust."}},
  waxseal:    {name:"Wax Seal Strike", cost:1, type:"attack", icon:"🔴", text:"Deal 8. Retain.", e:{dmg:8, retain:1}, up:{e:{dmg:11}, text:"Deal 11. Retain."}},
  // --- skills: block, draw, energy, statuses ---
  vellum:     {name:"Vellum Ward", cost:1, type:"skill", icon:"📜", text:"Gain 8 Block. Retain.", e:{block:8, retain:1}, up:{e:{block:11}, text:"Gain 11 Block. Retain."}},
  candle:     {name:"Candlelight", cost:0, type:"skill", icon:"🕯️", text:"Gain 1 Energy. Draw 1. Exhaust.", e:{energy:1, draw:1, exhaust:1}, up:{e:{energy:2}, text:"Gain 2 Energy. Draw 1. Exhaust."}},
  deepread:   {name:"Deep Reading", cost:1, type:"skill", icon:"📖", text:"Draw 3 cards. Exhaust.", e:{draw:3, exhaust:1}, up:{e:{draw:4}, text:"Draw 4 cards. Exhaust."}},
  hush:       {name:"Hush", cost:1, type:"skill", icon:"🤫", text:"Apply 2 Faded (weak) to ALL foes.", e:{weak:2, aoe:1}, up:{e:{weak:3}, text:"Apply 3 Faded to ALL foes."}},
  expose:     {name:"Expose the Draft", cost:1, type:"skill", icon:"🔍", text:"Apply 2 Exposed to ALL foes.", e:{vuln:2, aoe:1}, up:{e:{vuln:3}, text:"Apply 3 Exposed to ALL foes."}},
  blotrain:   {name:"Blot Rain", cost:1, type:"skill", icon:"🌧️", text:"Apply 4 Blot to ALL foes.", e:{poison:4, aoe:1}, up:{e:{poison:6}, text:"Apply 6 Blot to ALL foes."}},
  secondwind: {name:"Second Wind", cost:1, type:"skill", icon:"🌬️", text:"Heal 6. Gain 5 Block. Exhaust.", e:{heal:6, block:5, exhaust:1}, up:{e:{heal:9, block:7}, text:"Heal 9. Gain 7 Block. Exhaust."}},
  barricade:  {name:"Reading Nook", cost:2, type:"skill", icon:"🪑", text:"Gain 14 Block.", e:{block:14}, up:{e:{block:18}, text:"Gain 18 Block."}},
  bloodink:   {name:"Blood Ink", cost:0, type:"skill", icon:"🩸", text:"Lose 3 HP. Gain 2 Energy. Draw 1.", e:{selfDmg:3, energy:2, draw:1}, up:{e:{selfDmg:2, draw:2}, text:"Lose 2 HP. Gain 2 Energy. Draw 2."}},
  bookmark:   {name:"Brass Bookmark", cost:1, type:"skill", icon:"🔱", text:"Gain 4 Block per foe. Draw 1.", e:{blockPerFoe:4, draw:1}, up:{e:{blockPerFoe:6}, text:"Gain 6 Block per foe. Draw 1."}},
  // --- powers: permanent for the fight, the spine of a build ---
  marginalia: {name:"Living Marginalia", cost:1, type:"power", icon:"✒️", text:"Power: +2 Strength.", e:{str:2}, up:{e:{str:3}, text:"Power: +3 Strength."}},
  steadyhand: {name:"Steady Hand", cost:1, type:"power", icon:"🧤", text:"Power: +2 Dexterity (Block).", e:{dex:2}, up:{e:{dex:3}, text:"Power: +3 Dexterity."}},
  thornbinding:{name:"Thorn Binding", cost:1, type:"power", icon:"🌹", text:"Power: attackers take 4 back.", e:{thorns:4}, up:{e:{thorns:6}, text:"Power: attackers take 6 back."}},
  vesperbell: {name:"Vesper Bell", cost:2, type:"power", icon:"🔔", text:"Power: draw +1 card each turn.", e:{drawPerTurn:1}, up:{e:{cost:1}, text:"Power: draw +1 card each turn."}},
  inkwell:    {name:"Bottomless Inkwell", cost:2, type:"power", icon:"⚫", text:"Power: +1 Energy each turn.", e:{energyPerTurn:1}, up:{e:{cost:1}, text:"Power: +1 Energy each turn."}},
  epitaph:    {name:"Epitaph", cost:2, type:"attack", icon:"🪦", text:"Deal 9. +3 per card Exhausted this fight.", e:{dmg:9, perExhaust:3}, up:{e:{dmg:12, perExhaust:4}, text:"Deal 12. +4 per Exhausted card."}},
};
export const STARTER_DECK = ["quill","quill","quill","quill","guard","guard","guard","guard","inkblot","xref"];
export const REWARD_POOL = Object.keys(CARDS).filter(id => !STARTER_DECK.includes(id));
// Relics: passive treasures from elites, chests and the shop.
export const RELICS = {
  brasskey:  {name:"Brass Key", icon:"🗝️", text:"+1 Energy on turn 1 of each fight."},
  waxheart:  {name:"Wax Heart", icon:"❤️", text:"Heal 4 after every fight."},
  quillcase: {name:"Quill Case", icon:"🖋️", text:"+1 Strength in every fight."},
  spectacles:{name:"Moon Spectacles", icon:"👓", text:"Draw +1 card on turn 1."},
  coinpurse: {name:"Coin Purse", icon:"👛", text:"+40% gold from fights."},
  ironspine: {name:"Iron Spine", icon:"🦴", text:"Start each fight with 8 Block."},
};
export function cardDef(inst) { // resolve an instance {id, up} to display+effect data
  const base = CARDS[inst.id];
  if (!inst.up) return {...base, id:inst.id, up:false};
  return {...base, id:inst.id, up:true, cost:(base.up.e.cost ?? base.cost),
          text:base.up.text, e:{...base.e, ...base.up.e}};
}
