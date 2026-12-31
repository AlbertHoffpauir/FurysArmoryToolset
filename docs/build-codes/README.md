# Reading Armory Toolset builds on a website

Fury's Armory Toolset (an Elder Scrolls Online addon) can copy any saved build as one line of text. It is the same code ESO-Hub's build editor uses. This page says how to read that code and turn it into a build page.

| File | What it is |
|---|---|
| [decode.mjs](decode.mjs) | A ready reader: code in, plain object with names out. Browser or Node, no packages. |
| [icon-paths.json](icon-paths.json) | Icon texture paths for the skills, gear, traits and glyphs of one list of builds, the classes and the champion trees. Paths only, no pictures. |
| [ids.json](ids.json) | Names for the ids: skills, scripts, passives, champion stars, sets, traits, glyphs, mundus, classes. |
| [examples.json](examples.json) | 42 example builds to test with, one per class and role, pure and subclass. |

## How a code leaves the addon

1. In game, open Armory Toolset (`/farmory`) and pick a build.
2. Press **ESO-Hub**, then **Copy ... as ESO-Hub text**.
3. Press Ctrl+C in the window that opens.

The code has no build name, so the person importing types one. Let the import box take several lines at once too, one build per line as `name<TAB>code`, and a full `https://eso-hub.com/...?addondata=<code>` link as well as the bare code.

Copy a build while playing the character it belongs to. The class and race in the code are those of the character you are on, also for a build shared from another class.

## The code, field by field

Fields are split by `;`, lists inside a field by `,`, and parts of one entry by `:`. An empty field or `0` means nothing there. Read by position and ignore extra empty fields at the end.

| # | Field | Holds |
|---|---|---|
| 1 | Class | Class id |
| 2 | Race | Race id. May be empty (any race) |
| 3 | Role | 1 DPS, 2 Tank, 4 Healer |
| 4 | Attributes | `stamina:magicka:health`, in that order |
| 5 | Curse | 0 none, 1 Vampire, 2 Werewolf |
| 6 | Mundus | Ability id of the boon. Two ids when a set gives a second one |
| 7 | Class lines | The class skill lines in use. Lines of another class mean a subclass build |
| 8 | Front bar | 6 entries: 5 skills, then the ultimate |
| 9 | Back bar | The same |
| 10 | Passives | Ability ids. A plain id is the passive at its top rank; `id:rank` is a lower rank |
| 11 | Slotted stars | Champion star ids, 4 per tree: Craft, Warfare, Fitness. `0` is an empty slot |
| 12 | Champion points | `starId:points`, every star with points in it, slotted or not |
| 13 | Gear | `slot:type:setId:traitId:glyphItemId`, one entry per piece |
| 14, 15 | Food, potions | Always empty from Armory Toolset |

- **Bar entries.** A plain number is the ability id of the exact morph. A scribed skill is `abilityId:focus:signature:affix`, where the last three are script ids. `0` is an empty slot.
- **Gear slots.** 0 head, 3 shoulders, 2 chest, 16 hands, 6 waist, 8 legs, 9 feet, 1 neck, 11 and 12 rings, 4 and 5 main and off hand, 20 and 21 the same on the back bar.
- **Gear type.** The armor weight on armor (1 light, 2 medium, 3 heavy), the weapon type on weapon slots, 0 on jewelry. The same number means different things on armor and on weapons, so check the slot first.
- **Trait ids** are different for weapons, armor and jewelry. Infused is 4, 16 and 33.
- **Set pieces.** A two-handed weapon, bow or staff counts as two pieces of its set. Count the front and back bar separately. `decode.mjs` does both.
- **Entries with two numbers in the gear field** are poisons in codes made by other tools. Skip them.

## Names

`ids.json` was read from the English game in December 2026 (Update 51). Three things to know:

- **Passives:** the file has the rank 1 id of each passive. A code copied from the game holds the top rank's id, which is a different number, so many of its passives have no name yet. Show the passives as a count, or leave them out, until the missing ids are added.
- **New content:** skills and sets added after that date are missing until the file is refreshed. `decode.mjs` gives `name: null` with the id, so nothing breaks.
- **Pictures:** neither the code nor `ids.json` has icons. `icon-paths.json` has the game's own texture paths for some of them, but not the pictures.

## What the code can't carry

Ask for these when a build is added, or leave them off the page:

- Build name, author, notes, rotation and the game update it was made for
- Gear quality, level and exact item. The code only describes a piece
- Food, potions, poisons and quickslots
- The Werewolf bar
- Outfit, skill styles and companions
- Crafting passives

A build Armory made from a game armory slot it never loaded holds only the skills on its bars, not all passives.

## Ideas for the build page

- **Store the code, not the result.** Decode it when the page is built, so a better names file improves every old build.
- **Offer the code back.** A "Copy build code" button lets a visitor paste it into Armory Toolset (**ESO-Hub**, then **Import a build from ESO-Hub**). `esoHubLink` opens the same build in ESO-Hub's editor.

```js
import { decodeBuild } from './decode.mjs';
const ids = await (await fetch('ids.json')).json();
const build = decodeBuild(pastedText, ids);   // throws if it isn't a build code
build.frontBar.ultimate.name;                 // "Flawless Dawnbreaker"
```

## Two builds to check your import against

Both are in `examples.json`. They are test data made from public guides, not up-to-date advice.

### Arcanist DPS, pure

```text
117;;1;64:0:0;0;13975;218,219,220;217699:6:31:57,38901,40382,183006,183122,40161;217699:6:31:57,38788,182988,185842,40169,189867;184844,184857,184870,184885,184918,185033,184930,185050,185185,185240,185238,185187,263316,263410,29639,29665,29663,29668,29667,29743,29687,29738,29686,29742,29387,29375,29388,29389,29391,18929,30873,30872,21114,30893,39269,39266,39263,139942,139777,29062,35804,74580,76451,76452,76453,78219,77396,77400,77401,55584,55366,29061,103793,35803,35800,40393,36247,35995,36266,36303,39248:1;66,0,0,0,8,264,23,277,2,35,34,270;66:50,8:50,264:50,23:50,277:50,2:50,35:50,34:50,270:50,279:50,68:10,78:75,79:50,75:50,85:30,86:50,91:25,70:50,81:50,92:50,83:50,67:40,74:45,69:50,87:30,1:50,11:20,108:20,262:50,263:50,24:50,28:50,10:10,17:40,6:20,20:20,14:20,15:20,16:20,99:20,38:20,42:16,113:20,58:50,45:30,53:50,39:20,40:30,50:20,44:6,43:30,37:30,128:20;0:1:608:18:26588,3:1:608:18:26588,2:2:775:18:26588,16:2:775:18:26588,6:2:775:18:26588,8:2:775:18:26588,9:2:775:18:26588,1:0:767:31:45883,11:0:767:31:45883,12:0:767:31:45883,4:11:767:2:26848,5:11:767:2:26587,20:4:369:4:54484;;;
```

| Part | Reads as |
|---|---|
| Class, race, role | Arcanist, race not given, DPS |
| Attributes | Health 0, Magicka 0, Stamina 64 |
| Curse, mundus | None, The Thief |
| Class lines | Herald of the Tome, Soldier of Apocrypha, Curative Runeforms |
| Front bar | Banner Bearer (Shock Damage, Class Flourish, Intellect and Endurance); Quick Cloak; Barbed Trap; Cephaliarch's Flail; Exhausting Fatecarver; ultimate Flawless Dawnbreaker |
| Back bar | Banner Bearer (Shock Damage, Class Flourish, Intellect and Endurance); Stampede; Fulminating Rune; Inspired Scholarship; Ring of Preservation; ultimate The Languid Eye |
| Passives | 61, starting Fated Fortune, Harnessed Quintessence, Psychic Lesion |
| Craft stars | Steed's Blessing |
| Warfare stars | Wrathful Strikes, Master-at-Arms, Biting Aura, Exploiter |
| Fitness stars | Boundless Vitality, Rejuvenation, Fortified, Celerity |
| Champion points | 53 stars, 1957 points, starting Steed's Blessing 50, Wrathful Strikes 50 |
| Head | Prior Thierric, Light, Divines, Glyph of Stamina |
| Shoulders | Prior Thierric, Light, Divines, Glyph of Stamina |
| Chest | Spattering Disjunction, Medium, Divines, Glyph of Stamina |
| Hands | Spattering Disjunction, Medium, Divines, Glyph of Stamina |
| Waist | Spattering Disjunction, Medium, Divines, Glyph of Stamina |
| Legs | Spattering Disjunction, Medium, Divines, Glyph of Stamina |
| Feet | Spattering Disjunction, Medium, Divines, Glyph of Stamina |
| Neck | Slivers of the Null Arca, Jewelry, Bloodthirsty, Glyph of Increase Physical Harm |
| Ring 1 | Slivers of the Null Arca, Jewelry, Bloodthirsty, Glyph of Increase Physical Harm |
| Ring 2 | Slivers of the Null Arca, Jewelry, Bloodthirsty, Glyph of Increase Physical Harm |
| Main hand | Slivers of the Null Arca, Dagger, Charged, Glyph of Flame |
| Off hand | Slivers of the Null Arca, Dagger, Charged, Glyph of Poison |
| Backup main hand | Merciless Charge, Greatsword, Infused, Glyph of Weapon Damage |
| Set pieces, front / back bar | Merciless Charge 0 / 2; Prior Thierric 2 / 2; Slivers of the Null Arca 5 / 3; Spattering Disjunction 5 / 5 |

### Dragonknight Tank, subclass

```text
1;;2;0:0:64;0;13982;129,131,35;222966:12:32:60,220542:5:35:56,32785,222678:20:38:48,86152,103564;86126,217784:14:34:61,39089,39011,32710,122388;86191,86189,86193,86195,116197,116192,116199,29424,29430,29439,29451,29639,29665,29663,29668,29667,29743,29687,29686,29742,29825,29769,29804,29773,29791,29420,29397,29415,29399,29422,30957,30962,30959,30965,39269,39266,39263,139942,139777,29062,35804,74580,76451,76452,76453,78219,77396,77400,77401,55584,55366,29061,103793,103888,36247,35995,36266,36303,39248:1;66,0,0,0,265,134,159,26,2,34,35,267;66:50,265:50,134:50,159:50,26:50,2:50,34:50,35:50,267:50,279:50,68:10,78:75,79:50,75:50,85:30,86:50,91:25,70:50,81:50,92:50,83:50,67:40,74:45,69:50,87:30,1:50,11:20,108:20,262:50,263:50,24:50,28:50,10:10,17:40,6:20,20:20,14:20,15:20,16:20,99:20,38:20,42:16,270:50,113:20,58:50,45:30,53:50,39:20,40:30,50:20,44:6,43:30,37:30,128:20;0:2:578:11:68343,3:1:578:11:68343,2:3:768:13:68343,16:3:768:11:68343,6:3:768:11:68343,8:3:768:13:68343,9:3:768:13:68343,1:0:331:29:45870,11:0:331:29:45870,12:0:331:29:45870,4:3:281:8:5366,5:14:642:11:68343,20:13:331:4:26845;;;
```

| Part | Reads as |
|---|---|
| Class, race, role | Dragonknight, race not given, Tank |
| Attributes | Health 64, Magicka 0, Stamina 0 |
| Curse, mundus | None, The Atronach |
| Class lines | Winter's Embrace, Grave Lord, Ardent Flame |
| Front bar | Shield Throw (Taunt, Sage's Remedy, Maim); Trample (Magic Damage, Thief's Swiftness, Heroism); Heart of Flame; Ulfsild's Contingency (Damage Shield, Gladiator's Tenacity, Resolve); Polar Wind; ultimate Temporal Guard |
| Back bar | Expansive Frost Cloak; Wield Soul (Pull, Druid's Resurgence, Cowardice); Elemental Susceptibility; Elemental Blockade; Hearth and Home; ultimate Glacial Colossus |
| Passives | 59, starting Glacial Presence, Frozen Armor, Icy Aura |
| Craft stars | Steed's Blessing |
| Warfare stars | Ironclad, Duelist's Rebuff, Bulwark, Focused Mending |
| Fitness stars | Boundless Vitality, Fortified, Rejuvenation, Bracing Anchor |
| Champion points | 54 stars, 2007 points, starting Steed's Blessing 50, Ironclad 50 |
| Head | Baron Zaudrus, Medium, Sturdy, Glyph of Prismatic Defense |
| Shoulders | Baron Zaudrus, Light, Sturdy, Glyph of Prismatic Defense |
| Chest | Lucent Echoes, Heavy, Reinforced, Glyph of Prismatic Defense |
| Hands | Lucent Echoes, Heavy, Sturdy, Glyph of Prismatic Defense |
| Waist | Lucent Echoes, Heavy, Sturdy, Glyph of Prismatic Defense |
| Legs | Lucent Echoes, Heavy, Reinforced, Glyph of Prismatic Defense |
| Feet | Lucent Echoes, Heavy, Reinforced, Glyph of Prismatic Defense |
| Neck | War Machine, Jewelry, Harmony, Glyph of Reduce Spell Cost |
| Ring 1 | War Machine, Jewelry, Harmony, Glyph of Reduce Spell Cost |
| Ring 2 | War Machine, Jewelry, Harmony, Glyph of Reduce Spell Cost |
| Main hand | Armor of the Trainee, Sword, Decisive, Glyph of Hardening |
| Off hand | Druid's Braid, Shield, Sturdy, Glyph of Prismatic Defense |
| Backup main hand | War Machine, Ice Staff, Infused, Glyph of Crushing |
| Set pieces, front / back bar | Armor of the Trainee 1 / 0; War Machine 3 / 5; Baron Zaudrus 2 / 2; Druid's Braid 1 / 0; Lucent Echoes 5 / 5 |

