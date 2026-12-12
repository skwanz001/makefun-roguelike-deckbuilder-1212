// map.js — the branching floor-plan of the archive. Nine rows of rooms; the
// top row is one room, the boss, and reaching it ends the run.
export const NODE_ICONS = {combat:"⚔", elite:"💀", rest:"🕯", shop:"🪙", event:"❓", treasure:"🧰", boss:"👁"};
export const NODE_NAMES = {combat:"Fight", elite:"Elite", rest:"Rest", shop:"Shop", event:"Mystery", treasure:"Chest", boss:"BOSS"};
export const ROWS = 9; // row 8 is the boss alone

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < ROWS - 1; r++) {
    const count = r === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3-4 rooms per floor
    const row = [];
    for (let i = 0; i < count; i++) row.push({row:r, col:i, type:roomType(r, rng), next:[], done:false});
    rows.push(row);
  }
  rows.push([{row:ROWS - 1, col:0, type:"boss", next:[], done:false}]);
  // Link each room upward to the one or two nearest rooms on the next floor,
  // so paths braid: a greedy line and a safe line both exist on every map.
  for (let r = 0; r < ROWS - 1; r++) {
    const here = rows[r], above = rows[r + 1];
    here.forEach((node, i) => {
      const x = here.length === 1 ? 0.5 : i / (here.length - 1);
      const sorted = above.map((n, j) => ({j, d:Math.abs((above.length === 1 ? 0.5 : j / (above.length - 1)) - x)}))
                          .sort((a, b) => a.d - b.d);
      node.next = sorted.slice(0, rng() < 0.55 ? 2 : 1).map(s => s.j).sort();
    });
    // Guarantee every room above is reachable from somewhere below.
    above.forEach((node, j) => {
      if (!here.some(n => n.next.includes(j))) {
        const nearest = here.reduce((best, n, i) =>
          Math.abs(i / Math.max(1, here.length - 1) - j / Math.max(1, above.length - 1)) <
          Math.abs(best / Math.max(1, here.length - 1) - j / Math.max(1, above.length - 1)) ? i : best, 0);
        here[nearest].next = [...new Set([...here[nearest].next, j])].sort();
      }
    });
  }
  return rows;
}
function roomType(row, rng) {
  if (row === 0) return "combat";                    // every run opens with a fight
  if (row === ROWS - 2) return rng() < 0.6 ? "rest" : "shop"; // breathe before the boss
  const roll = rng();
  if (roll < 0.44) return "combat";
  if (roll < 0.56) return "elite";
  if (roll < 0.68) return "event";
  if (roll < 0.79) return "rest";
  if (roll < 0.90) return "shop";
  return "treasure";
}
// Rooms the player may enter next: row 0 at the start, then the linked rooms.
export function availableNodes(map, pos) {
  if (!pos) return map[0].map((_, col) => ({row:0, col}));
  return map[pos.row][pos.col].next.map(col => ({row:pos.row + 1, col}));
}
export function nodeXY(node, rowCount) { // stage coordinates, boss at the top
  const x = rowCount === 1 ? 640 : 300 + (node.col / (rowCount - 1)) * 680;
  const y = 750 - node.row * 70;
  return {x, y};
}
