// Reads an Armory Toolset / ESO-Hub build code into a plain object with names.
//   import { decodeBuild } from './decode.mjs'
//   const build = decodeBuild(text, ids)      ids = the parsed ids.json
// Runs in a browser and in Node, no packages. An id without a name comes back with name: null, so a
// page can show the id and a person can fill the name in.

const SLOT_ORDER = [0, 3, 2, 16, 6, 8, 9, 1, 11, 12, 4, 5, 20, 21];
const WEAPON_SLOTS = [4, 5, 20, 21];
const TWO_HANDED = [4, 5, 6, 8, 9, 12, 13, 15];   // these weapons count as two pieces of their set

const list = (text) => (text || '').split(',').filter((x) => x !== '' && x !== '0');
const pair = (table, id) => {
  const hit = table[id];
  return Array.isArray(hit) ? hit : [hit ?? null, null];
};

// A full eso-hub.com link or the bare code.
export function bareCode(text) {
  let code = String(text).trim();
  const at = code.indexOf('addondata=');
  if (at >= 0) code = code.slice(at + 10).split('&')[0];
  return code.replace(/%3B/gi, ';').replace(/%3A/gi, ':').replace(/%2C/gi, ',').trim();
}

export function decodeBuild(text, ids) {
  const code = bareCode(text);
  const f = code.split(';');
  if (f.length < 14 || !/^\d+$/.test(f[0]) || !/^\d+:\d+:\d+$/.test(f[3])) {
    throw new Error('Not an Armory Toolset / ESO-Hub build code');
  }
  const named = (table, id) => ({ id: Number(id), name: ids[table][id] ?? null });

  const skill = (part) => {
    const [id, ...scripts] = part.split(':');
    if (!Number(id)) return null;   // an empty slot
    if (scripts.length) {
      return { id: Number(id), name: ids.scribedSkills[id] ?? null, line: null,
        scripts: scripts.filter((s) => Number(s)).map((s) => named('scripts', s)) };
    }
    const [name, line] = pair(ids.skills, id);
    return { id: Number(id), name: name ?? ids.scribedSkills[id] ?? null, line: line ? ids.lines[line] ?? null : null };
  };
  const bar = (field) => {
    const slots = (field || '').split(',').map(skill);
    while (slots.length < 6) slots.push(null);
    return { skills: slots.slice(0, 5), ultimate: slots[5] };
  };

  const [stamina, magicka, health] = f[3].split(':').map(Number);
  const slotted = { Craft: [], Warfare: [], Fitness: [] };
  for (const id of list(f[10])) {
    const [name, tree] = pair(ids.stars, id);
    (slotted[tree] ??= []).push({ id: Number(id), name });
  }

  const gear = list(f[12]).map((part) => part.split(':').map(Number))
    .filter((p) => p.length >= 4)   // two numbers = a poison
    .map(([slot, type, set, trait, enchant]) => ({
      slot, slotName: ids.slots[slot] ?? null,
      type: (WEAPON_SLOTS.includes(slot) ? ids.weaponTypes : ids.armorTypes)[type] ?? null,
      set: set ? named('sets', set) : null,
      trait: trait ? named('traits', trait) : null,
      enchant: enchant ? named('glyphs', enchant) : null,
      pieces: WEAPON_SLOTS.includes(slot) && TWO_HANDED.includes(type) ? 2 : 1,
    }))
    .sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));

  // Pieces of each set worn on the front bar and on the back bar
  const setCounts = {};
  for (const g of gear) {
    if (!g.set) continue;
    const c = (setCounts[g.set.id] ??= { ...g.set, front: 0, back: 0 });
    if (g.slot !== 20 && g.slot !== 21) c.front += g.pieces;
    if (g.slot !== 4 && g.slot !== 5) c.back += g.pieces;
  }

  return {
    code,
    esoHubLink: 'https://eso-hub.com/en/build-editor?addondata=' + code,
    class: named('classes', f[0]),
    race: list(f[1]).length ? named('races', list(f[1])[0]) : null,
    role: Number(f[2]) ? named('roles', f[2]) : null,
    attributes: { health, magicka, stamina },
    curse: named('curses', f[4] || 0),
    mundus: list(f[5]).map((id) => named('mundus', id)),
    classLines: list(f[6]).map((id) => named('lines', id)),
    frontBar: bar(f[7]),
    backBar: bar(f[8]),
    passives: list(f[9]).map((part) => {
      const [id, rank] = part.split(':').map(Number);
      const [name, line] = pair(ids.passives, id);
      return { id, name, line: line ? ids.lines[line] ?? null : null, rank: rank || 'max' };
    }),
    championSlotted: slotted,
    championPoints: list(f[11]).map((part) => {
      const [id, points] = part.split(':').map(Number);
      const [name, tree] = pair(ids.stars, id);
      return { id, name, tree, points };
    }),
    gear,
    setCounts: Object.values(setCounts),
  };
}
