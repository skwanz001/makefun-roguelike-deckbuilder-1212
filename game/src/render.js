// render.js — every screen as DOM: title, map, combat, reward, rest, shop,
// event, deck view and the two endings. Buttons carry data-action; main.js
// owns the state and answers the clicks, so this file only draws.
import { cardDef, RELICS } from "./cards.js";
import { intentLabel } from "./enemies.js";
import { NODE_ICONS, NODE_NAMES, nodeXY, availableNodes } from "./map.js";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function cardHTML(inst, opts = {}) {
  const d = cardDef(inst);
  return `<div class="card ${d.type} ${opts.cls || ""}" ${opts.attrs || ""}>
    <div class="cost">${d.cost}</div>
    <div class="cname">${esc(d.name)}${d.up ? '<span class="up">+</span>' : ""}</div>
    <div class="art">${d.icon}</div>
    <div class="ctype">${d.type}${d.e.retain ? " · retain" : ""}${d.e.exhaust ? " · exhaust" : ""}</div>
    <div class="ctext">${esc(d.text)}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ""}
  </div>`;
}
function topbar(S) {
  const r = S.run;
  const pct = Math.max(0, Math.round(100 * r.hp / r.maxHp));
  return `<div class="topbar"><span class="brand">📚 Vesperine Archive</span>
    <span>🧙 Night Archivist</span>
    <span class="hpbar"><i style="width:${pct}%"></i><span>HP ${Math.max(0, r.hp)} / ${r.maxHp}</span></span>
    <span class="pill">🪙 <b>${r.gold}</b> gold</span>
    <span class="pill">🃏 Deck <b>${r.deck.length}</b></span>
    <span class="pill">🏛 Floor <b>${S.pos ? S.pos.row + 1 : 1} / 9</b></span>
    <span class="spacer"></span>
    <span class="relics">${r.relics.map(id => `<span class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].icon}</span>`).join("")}</span>
    <button class="ghostbtn" data-action="deck">Deck [M]</button></div>`;
}
function chipsFor(fight, foe) {
  const chips = [];
  if (foe) {
    if (foe.block) chips.push(`<span class="chip blockchip">🛡 Block ${foe.block}</span>`);
    if (foe.poison) chips.push(`<span class="chip bad">☠ Blot ${foe.poison}</span>`);
    if (foe.weak) chips.push(`<span class="chip bad">Faded ${foe.weak}</span>`);
    if (foe.vuln) chips.push(`<span class="chip bad">Exposed ${foe.vuln}</span>`);
    if (foe.str) chips.push(`<span class="chip good">+${foe.str} Strength</span>`);
  } else {
    if (fight.block) chips.push(`<span class="chip blockchip">🛡 Block ${fight.block}</span>`);
    if (fight.str) chips.push(`<span class="chip good">+${fight.str} Strength</span>`);
    if (fight.dex) chips.push(`<span class="chip good">+${fight.dex} Dexterity</span>`);
    if (fight.thorns) chips.push(`<span class="chip good">🌹 Thorns ${fight.thorns}</span>`);
    if (fight.weak) chips.push(`<span class="chip bad">Faded ${fight.weak}</span>`);
    if (fight.vuln) chips.push(`<span class="chip bad">Exposed ${fight.vuln}</span>`);
    if (fight.poison) chips.push(`<span class="chip bad">☠ Blot ${fight.poison}</span>`);
  }
  return chips.length ? `<div class="chips">${chips.join("")}</div>` : "";
}
function combatScreen(S) {
  const f = S.fight, r = S.run;
  const foes = f.foes.map((foe, i) => {
    const intent = intentLabel(foe);
    const pct = Math.max(0, Math.round(100 * foe.hp / foe.maxHp));
    return `<div class="foe ${foe.hp <= 0 ? "dead" : ""} ${S.selected !== null && foe.hp > 0 ? "targetable" : ""}"
        data-foe="${i}" data-action="foe">
      ${foe.hp > 0 ? `<div class="intent">${intent.big}<small>${intent.small}</small></div>` : `<div class="intent">✝<small>SLAIN</small></div>`}
      <div class="figure">${foe.icon}</div>
      <div class="nameplate">${foe.elite ? "💀 " : foe.boss ? "👁 " : ""}${esc(foe.name)}</div>
      <div class="foehp"><span class="hpbar"><i style="width:${pct}%"></i><span>HP ${foe.hp} / ${foe.maxHp}</span></span></div>
      ${chipsFor(f, foe)}</div>`;
  }).join("");
  const hand = f.hand.map((inst, i) => {
    const d = cardDef(inst);
    return cardHTML(inst, {key: i + 1, attrs: `data-action="card" data-i="${i}"`,
      cls: `${d.cost > f.energy ? "unplayable" : ""} ${S.selected === i ? "sel" : ""}`});
  }).join("");
  return `${topbar(S)}
  <div class="arena">
    <div class="log">${S.log.slice(-4).join("<br>")}</div>
    <div class="hero" id="hero"><div class="figure">🧙</div>
      <div class="nameplate">Night Archivist</div>${chipsFor(f, null)}</div>
    <div class="foes">${foes}</div>
  </div>
  <div class="handrow">
    <div class="pile"><div class="stack">🃏</div>Draw pile<br><b>${f.drawPile.length}</b></div>
    <div class="energy"><div class="orb"><b>${f.energy}</b><small>ENERGY</small></div>Turn ${f.turn}</div>
    <div class="hand">${hand}</div>
    <div class="pile"><div class="stack">♻️</div>Discard<br><b>${f.discard.length}</b> · Exhaust ${f.exhaustPile.length}</div>
    <div class="endturn"><button data-action="endturn">END<br>TURN ⏎</button></div>
  </div>`;
}
function mapScreen(S) {
  const avail = new Set(availableNodes(S.map, S.pos).map(n => n.row + ":" + n.col));
  let lines = "", nodes = "";
  S.map.forEach(row => row.forEach(node => {
    const a = nodeXY(node, row.length);
    node.next.forEach(col => {
      const b = nodeXY(S.map[node.row + 1][col], S.map[node.row + 1].length);
      const live = S.pos && S.pos.row === node.row && S.pos.col === node.col;
      lines += `<line x1="${a.x}" y1="${a.y - 56}" x2="${b.x}" y2="${b.y - 56}" stroke="${live ? "#ffd98a" : "#4d7a80"}" stroke-width="${live ? 4 : 2}" stroke-dasharray="7 6"/>`;
    });
    const here = S.pos && S.pos.row === node.row && S.pos.col === node.col;
    const can = avail.has(node.row + ":" + node.col);
    nodes += `<button class="mapnode ${node.type === "boss" ? "boss" : ""} ${can ? "avail" : ""} ${node.done ? "done" : ""} ${here ? "here" : ""}"
      style="left:${a.x}px;top:${a.y - 56}px" ${can ? `data-action="node" data-row="${node.row}" data-col="${node.col}"` : ""}>
      ${here ? "🧙" : NODE_ICONS[node.type]}<small>${NODE_NAMES[node.type]}</small></button>`;
  }));
  const labels = S.map.map((row, r) =>
    `<div class="maplabel" style="left:150px;top:${nodeXY(row[0], row.length).y - 64}px">FLOOR ${r + 1}${r === 8 ? " — THE BOSS ENDS THE RUN" : ""}</div>`).join("");
  return `${topbar(S)}<div class="mapwrap">
    <div class="maphead"><h2>The Archive, Floor by Floor</h2>
    <p>Choose a glowing room. Every road climbs to the Unwritten Index — beat it and the run is won.</p></div>
    <svg width="1280" height="800" style="position:absolute;inset:0">${lines}</svg>${labels}${nodes}</div>`;
}
function panelScreen(S, inner) {
  return `${topbar(S)}<div class="screen"><div class="panel">${inner}</div></div>`;
}
export function render(S) {
  const app = document.getElementById("app");
  if (S.overlay === "deck") {
    app.innerHTML = panelScreen(S, `<h2>Your Deck — ${S.run.deck.length} cards</h2>
      <p>Every card you have drafted this run. Press M or click Close to return.</p>
      <div class="deckgrid">${S.run.deck.map(c => cardHTML(c)).join("")}</div>
      <button class="bigbtn" data-action="closedeck">Close</button>`);
    return;
  }
  switch (S.screen) {
    case "title":
      app.innerHTML = `<div class="screen">
        <div style="font-size:84px">📚🕯️👁️</div>
        <h1 class="title">Vesperine Archive</h1>
        <p class="subtitle">You are the night archivist. The ink has come alive and is rewriting
        the stacks floor by floor. Draft a deck of quills, seals and marginalia, read each
        creature's intent, and climb nine floors to face <b>The Unwritten Index</b>.</p>
        <button class="bigbtn" data-action="start">▶ Begin the Run</button>
        <p class="controls"><b>Click</b> a card, then a foe &nbsp;·&nbsp; <b>1–9</b> play card &nbsp;·&nbsp;
        <b>E</b> end turn &nbsp;·&nbsp; <b>M</b> view deck<br>
        ⚔ fight &nbsp; 💀 elite (relic) &nbsp; 🕯 rest &nbsp; 🪙 shop &nbsp; ❓ mystery &nbsp; 🧰 chest &nbsp; 👁 boss</p></div>`;
      break;
    case "map": app.innerHTML = mapScreen(S); break;
    case "combat": app.innerHTML = combatScreen(S); break;
    case "reward": {
      const rw = S.reward;
      app.innerHTML = panelScreen(S, `<h2>Victory — Choose a Card</h2>
        <p>The pages settle. You pocket <b style="color:#ffd98a">🪙 ${rw.gold} gold</b>${rw.relic ? ` and claim the <b style="color:#ffd98a">${RELICS[rw.relic].icon} ${RELICS[rw.relic].name}</b> (${RELICS[rw.relic].text})` : ""}.
        Draft one card into your deck, or skip to keep it lean.</p>
        <div class="choices">${rw.cards.map((c, i) => cardHTML(c, {attrs: `data-action="pickcard" data-i="${i}"`})).join("")}</div>
        <button class="ghostbtn" data-action="skipcard">Skip — take no card</button>`);
      break;
    }
    case "rest":
      app.innerHTML = panelScreen(S, `<h2>🕯 A Candlelit Landing</h2>
        <p>One quiet landing between the stacks. Rest, or sharpen a card by candlelight.</p>
        <div class="choices">
          <button class="choicebtn" data-action="restheal"><b>🛏 Rest</b>Heal ${Math.round(S.run.maxHp * 0.3)} HP (now ${S.run.hp}/${S.run.maxHp}).</button>
          <button class="choicebtn" data-action="restupgrade"><b>✒️ Upgrade a card</b>Choose one card to improve for the rest of the run.</button>
        </div>`);
      break;
    case "upgrade":
      app.innerHTML = panelScreen(S, `<h2>✒️ Upgrade Which Card?</h2>
        <div class="deckgrid">${S.run.deck.map((c, i) => c.up ? "" :
          cardHTML(c, {attrs: `data-action="upgradecard" data-i="${i}"`})).join("")}</div>`);
      break;
    case "shop": {
      const sh = S.shop;
      app.innerHTML = panelScreen(S, `<h2>🪙 The Margin Market</h2>
        <p>A bookseller who accepts only gold and secrets. You carry <b style="color:#ffd98a">🪙 ${S.run.gold}</b>.</p>
        <div class="choices">${sh.cards.map((item, i) => item.sold ? "" :
          `<div>${cardHTML(item.card, {attrs: `data-action="buycard" data-i="${i}"`})}<div class="price">🪙 ${item.price}</div></div>`).join("")}
          ${sh.relic && !sh.relic.sold ? `<button class="choicebtn" data-action="buyrelic"><b>${RELICS[sh.relic.id].icon} ${RELICS[sh.relic.id].name}</b>${RELICS[sh.relic.id].text}<div class="price">🪙 ${sh.relic.price}</div></button>` : ""}
          ${!sh.healed ? `<button class="choicebtn" data-action="buyheal"><b>🍵 Tonic</b>Heal 18 HP.<div class="price">🪙 45</div></button>` : ""}
        </div>
        <button class="bigbtn" data-action="leave">Leave the Market</button>`);
      break;
    }
    case "event":
      app.innerHTML = panelScreen(S, `<h2>${S.event.title}</h2><p>${S.event.text}</p>
        <div class="choices">${S.event.choices.map((c, i) =>
          `<button class="choicebtn" data-action="eventchoice" data-i="${i}"><b>${c.label}</b>${c.hint}</button>`).join("")}</div>`);
      break;
    case "treasure":
      app.innerHTML = panelScreen(S, `<h2>🧰 A Sealed Chest</h2>
        <p>Inside, wrapped in vellum: the <b style="color:#ffd98a">${RELICS[S.treasure].icon} ${RELICS[S.treasure].name}</b>
        — ${RELICS[S.treasure].text} — and 🪙 40 gold.</p>
        <div class="choices"><button class="bigbtn" data-action="leave">Take It &amp; Climb</button></div>`);
      break;
    case "gameover":
      app.innerHTML = `<div class="screen"><div style="font-size:90px">🪦</div>
        <h1 class="title" style="color:#e05a3a">The Ink Wins</h1>
        <p class="subtitle">Your story is shelved unfinished on floor ${(S.pos ? S.pos.row + 1 : 1)}.
        The archive keeps your deck of ${S.run.deck.length} cards as a cautionary tale.</p>
        <button class="bigbtn" data-action="start">↻ New Run, New Deck</button></div>`;
      break;
    case "victory":
      app.innerHTML = `<div class="screen"><div style="font-size:90px">🏆📚✨</div>
        <h1 class="title">The Index Is Written</h1>
        <p class="subtitle">The Unwritten Index dissolves into loose pages and the Vesperine Archive
        sleeps again. You finished with ${S.run.hp} HP, a deck of ${S.run.deck.length} cards
        and ${S.run.relics.length} relics. Every run drafts differently — climb again?</p>
        <button class="bigbtn" data-action="start">↻ Begin Another Run</button></div>`;
      break;
  }
}
