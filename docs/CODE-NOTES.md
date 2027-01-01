# Fury's Armory Toolset: code notes

Longer explanations of how the code works. They used to sit in the code as comments;
the code keeps a short line and the full text lives here. Grouped by file, in file order.

## Backup.lua

Above `local function ArmorySnap(b)`:

```text
Armory builds to variations: one variation per armory build, so you
only keep bases in the armory and load the rest from here. Without loading a slot the game only
tells which skills sit on its bars (with their morphs), not every passive or skill bought, so
these variations are "partial": loading one buys and morphs the bar skills you lack and leaves
the rest of your skills alone. For a full copy, load the slot at the armory and press Save new.
```

## BankSide.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: the side window at the bank.
The window, the
  gear sets and groups, Take out and Store now live in LibFury (LibFury.Gear), so Fury's Quality
  of Life shows the same window and the same list. This addon shows it too, with its variations
  as a third list (Load), its own Wear (the full Gear step with Gear storage) and the Full
  window button. The names below are the ones the rest of this addon has always called.
```

## Bases.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: bases.
  A base is a curse and mundus pair. Clean needs no armory slot (the Crown Store cure is free and
  any mundus stone sets the mundus), so only Vampire and Werewolf bases take a slot.
  - A.ArmoryBases(): what your armory slots hold now, read fresh each time.
  - A.BaseHint(snap): where to get a variation's base.
  - A.BasesText(): the fewest bases that cover every saved variation, and which ones your
    armory already has.
```

Above `function A.CpCheck(target)`:

```text
Every star the variation spent points on, tree by tree,
against what you have unspent. stuck = points on stars the variation doesn't use (or more than
it uses); an armory load of a base saved with no points spent gives them back for free.
Returns { trees = { { name, need, free, stuck, full, total, reset } }, short, reset }.
```

## Capture.lua

Three files: Capture.lua reads and stores a snapshot, CaptureCompare.lua compares two, CaptureWords.lua puts one in words.

Above `local PACK_BYTES = 1500          -- a saved text value has to stay well under 2000 bytes`:

```text
A small saved file. A saved build used to write every bought skill as its own
little table (about 900 saved values a build) and every champion star as another. Now a build
at rest keeps them as a few lines of text (s.sk, s.cps); the lists are made again only when
something reads them. A.Skills(s) and A.Spent(s) read either form, so nothing else cares.
```

Above `local function Write(v, out)`:

```text
A character at rest. Everything Fury's Armory Toolset keeps for a character (its
variations, gear sets, groups, backups, Undo) is one text, cut into lines, while that character
is not the one you play: c = { who = name, z = { lines } }. The game writes every single value
of a table on its own line behind 40 spaces, so the same data as text is about a tenth the size,
and the game has that much less to read at every login. A.Char() wakes the character you are
on; the game is handed the text again each time it is about to save.
  Text form: n<number>;  t  f  s<length>:<bytes>  {<key><value>...}
```

Above `function A.TidySaved()`:

```text
When the addon loads: what an older version saved as tables is tidied and put to rest. A
character already at rest is not touched (and not read), so this costs nothing from then on.
  - the second full copies of armory builds (c.armoryFull) go: nothing ever read them, and the
    variations hold the builds
  - one armory backup: the first. (A later press of Back up armory still keeps a latest one.)
  - skills without their names
```

## CaptureCompare.lua

Above `function A.HasAllSkills(target, live)`:

```text
Does what you have on (live) match a saved variation (target), part by part? Slots the
variation leaves as they are (keep) and gear slots it has nothing in don't count.
You have all a
variation needs when every skill it uses is bought with the same morph and every passive is at
its rank or higher. Extra skills you bought since don't count against it, so no respec for them.
```

Above `if target.partial then`:

```text
A respec gives exactly the variation's skills; skills you had
before are no longer bought back after them ("bought ahead stay bought" is gone; a load
with nothing new to buy still swaps bars only and leaves them as they are). Only a
variation made from an armory build, which knows just its bar skills, still gets your
other skills back (passives first) as far as the points go.
```

## CaptureWords.lua

Above `function A.Describe(s, where, icons, allScribed)`:

```text
A plain text summary of a snapshot, for the window's side panel.
where (optional): a tag per equip slot saying where that piece is now (A.GearWhere).
Icons = true (the side panel's icon view) leaves out the bars, the champion
bar and the gear, which Icons.lua draws, and returns two texts: the lines above the icons and
the lines under them. The third return: how many scribed skills are left out.
```

## LoadChampion.lua

Above `local function UnlockPoints(id)`:

```text
Champion points: a load spends unspent points on what the
variation needs, for free: every point it had spent (saved star by star since this version),
then any bar star still locked plus the stars on the path that open it. Points are never taken
off (that costs gold); a tree without enough unspent points is left as it is, with a note.
```

Above `local function OpenPath(id, pending, only)`:

```text
The stars from an open (or root) star to this one, each brought to the points that open it.
With `only` (a set of star ids) the path may use only those stars, so a build opens its stars
through its own stars. The shortest path could go through stars the build doesn't have, and
the points spent there were missing at the end of the tree.
```

## LoadGear.lua

Putting pieces on (all at once since LibFury 2027.01.01.01) is LibFury.Gear.EquipAll since 2026.12.31.01.

Above `local function GearPass(second)`:

```text
A piece you
wear in another slot (the sword on your front bar that Healer wants on the back bar) is not in
the bag yet. It goes to the bag when the new piece takes its slot, so a second pass a moment
later picks it up from there.
```

## LoadRun.lua

Above `function A.TryLoad(id)`:

```text
Load with a check of the base first: a variation saved on another base opens the switch
checklist, which walks you through the base and then loads the rest.
Every load opens the checklist. With the right base it runs at once; otherwise it starts by
itself as soon as the base ticks.
```

## Checklist.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: the load checklist.
  Every load opens it. One line per step in the order they happen: Armory, Curse, Mundus,
  Champion points, Skills and bars, Gear, Attributes. Steps already done tick themselves; the
  step to do (or the one running) is lit up with how to do it and, while the game makes you
  wait, a countdown. With the right base the load starts at once; otherwise it starts by itself
  as soon as the base ticks. It is its own small window, so it stays up at the armory station.
  Closes 3 seconds after everything ticks; if something could not be done it stays open.
```

Above `win:SetHandler("OnEffectivelyShown", nil, "FuryOnTop")`:

```text
The checklist leaves the
order the Fury windows keep among themselves (the one clicked last in front) and sits above
all of them.
It sat on the top layer, so Fury's own pop-ups and the
game's pop-ups (one layer lower) opened underneath it and
their buttons were covered. It now stays on the layer of the Fury windows, in front of
all of them, and every pop-up draws over it.
```

Above `if not st.banker then`:

```text
Gear waits on the bank (taking it out or putting it back): call the banker
assistant once each time the Gear step starts waiting, but not while the armory step still
wants the armory assistant (only one assistant can be out)
Right after the
armory the game can turn the call down without a word, so look again 4 s later and call
once more if the banker isn't out (up to 5 calls per wait)
```

Above `elseif A.SV().autoBanker and finished and not A.IsLoading() and not SCENE_MANAGER:IsShowing("skills"`:

```text
The first call went out
while you still stood at the armory and while the look and skill styles were going back
on, one collectible at a time; the game refuses an assistant then. Wait until you have
stepped away and those are done.
```

Above `function A.ArmoryWant()`:

```text
Auto load the base at the armory. Off until turned on; off means no callback and no event.
It acts only while a load waits on its base (the checklist's Armory step, or champion points
waiting on a free armory load) and loads the armory build the checklist names.
The armory build a waiting load wants, or nil.
```

Above `function A.PlaceChecklist(on)`:

```text
LibFury's move screen only shows windows an addon hands to it (T.AddMover). The checklist was never
handed over, so it could be dragged only while a load was open. Now it shows there as a sample:
every step, no notes, no buttons. The poll and every check read Live() (open for a load), so the
sample never starts, refreshes or counts as a load. Its draw level drops while moving, because at
1000 it covered the small boxes of the other addons.
```

## ChecklistSteps.lua

Above `if target.hubMundus and not target.anyBase and A.MundusText(target.mundus) ~= A.MundusText(target.hu`:

```text
A build from ESO-Hub or another character names the mundus it
was made with; a reminder only, never in the way of the load
An import's base holds the build's mundus, so this reminder is only for one
saved on another stone
```

## EditWindow.lua

The parts the windows share where you make or change a build, a group or a set: captions, text boxes, the row of
buttons, the tag buttons and a free name for a copy. Each window keeps its own layout and what Save does.

## EsoHub.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: ESO-Hub import and export.
  An ESO-Hub build string is fields joined by ";":
    1 class id; 2 race id(s); 3 role; 4 attributes STAMINA:MAGICKA:HEALTH; 5 curse; 6 mundus
    (the boon's ability id); 7 class skill line ids; 8 front bar and 9 back bar (6 ability ids
    each, 0 = empty, a scribed skill is abilityId:script:script:script); 10 passives (ability
    ids); 11 the 12 slotted champion stars (4 per tree, 0 = empty); 12 champion points
    (starId:points); 13 gear (equipSlot:armorOrWeaponType:setId:traitId:enchant; a poison is
    slot:itemId); 14 food; 15 potions.
  ESO-Hub names a piece of gear by its description, not an item. An imported variation keeps
  those descriptions (snap.hubGear) and picks matching pieces of yours each time it loads.
  Our own code; the format was learned from Caro's Skill Point Saver and Combat Metrics
  (credited on the ESOUI page).
```

Above `local GLYPH_LINK = "|H0:item:%d:369:50:0:0:0:0:0:0:0:0:0:0:0:0:0:0:0:0:0:0|h|h"`:

```text
Same enchant? ESO-Hub's own exports name a glyph, Combat Metrics an enchant id: only enchant
ids the game knows are compared, by kind (Crushing, Prismatic Defense...).
ESO-Hub's own strings
name the GLYPH's item id (26845 = Glyph of Crushing), which is no enchant id, so those were never
read. A number that is no enchant id is now read as a glyph: its enchant comes from the glyph's
item link (as Caro's Skill Point Saver does).
```

Above `function A.HubMatch(hubGear, items, noNear)`:

```text
Picks a piece of yours for every described slot: an exact match first (best quality and level),
else a close one (same set and slot). Returns the gear list for a load ({ e, u, link } each) and
one row per description { d, item, why, where }.
noNear: exact matches only (the variation's Near matches choice).
```

## Examples.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: example builds for the Import from ESO-Hub window.
One per class, role and pure class / subclass. Made once from public build guides and never kept
up to date: the window says so in orange. Each code is an ESO-Hub string; A.ExampleCode adds the
passives and champion points every example shares (PASSIVES, POINTS) to fields 10 and 12.
Any rank id of a passive takes it at top rank, "id:rank" at that rank; racial ids map to your race.
  c = class id, r = role (LFG_ROLE_*), sub = subclass build, u = game update it was made for,
```

## FurysArmory.lua

Above `FurysArmory = {`:

```text
Fury's Armory Toolset.
Folder, saved data (FurysArmory_SV), globals and /farmory stay the same, so nobody loses anything.
  The game's armory keeps only what nothing else can change: your curse and your mundus (the
  "base"). Everything else is a "variation" kept by this addon: skills and morphs, both bars,
  attributes, gear and the champion bar. Loading a variation uses the game's own free respec.
  Alpha 1: variations (save, load, undo), a backup of every armory build, the window.

This addon's code was written with the assistance of an AI coding assistant (Claude by
Anthropic), working from my designs and instructions. License: PolyForm Noncommercial 1.0.0.
```

Above `local loads = A.LoadCount()`:

```text
The armory can't tell an addon which passives a build bought, but once you load it
they are on you. A few seconds later every passive is copied: the variation made
from this build becomes a full one.
Not when a load has started since (the checklist loads the wanted
variation right after its base): the copy would hold that variation's points and gear
```

Above `if on then`:

```text
Always after login has finished (at addon load the game can already answer
"activated" after /reloadui, and Quality of Life's settings may not be there yet). Turning it
on in the settings imports right away (A.SetOn).
Then each character moves its armory looks to its variations, once
```

Above `if FurysCommandCenter then A.RegisterTiles(FurysCommandCenter) end`:

```text
This addon's tiles.
At load (the Command Center is an optional dependency now, so it has loaded
first). They were added at the first loading screen, where the Command Center could build
its settings before them and leave their check boxes out.
```

## GroupEdit.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: the set list window (group editor, made over).
  One window for a group's gear sets and for a variation's: Set 1, Set 2... in order. Add set
  lists every gear set A to Z with a search box. A set that needs a slot an earlier set has, or
  a second mythic, is greyed out with the reason; picking it anyway warns and adds nothing.
  New set opens the set editor with the slots the list already uses greyed out, and adds the set
  when you save it. From what I wear finds the sets you have on, makes the missing ones and lists them.
  A group also has a name and tags. A variation's sets go on over its saved gear when it loads.
```

## Lines.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: class skill lines for a build from another class.
  The game's subclassing rules (its own Skills window says so): a character keeps at least one
  line of its own class, and carries at most one line from each other class. So a build with
  three lines from other classes brings two of them, and a pure build of another class brings
  one. Before such a build loads, a pop-up warns and lets you pick which lines come along; your
  own class lines fill the other slots. Class mastery only works with all three of your own
  class lines, so it is lost whenever a line of another class is on.
  Only builds from ESO-Hub or shared from another character get here (snap.hub or
  snap.anyBase): your own variations hold lines that already fit your character.
```

Above `function A.LineFacts(snap)`:

```text
What the build asks of your class lines:
  foreign = lines of other classes (mastery included, never pickable), own = your class's lines,
  each { id, name, class, bars, skills, ok, mastery }; allowed = how many of the foreign lines
  can come along; need = true when you have to pick.
```

## Load.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: loading a variation, one step after the other.
  1. Skills, morphs and both bars. If any bought skill differs, the game's free respec starts
     (its short cast), the skills are filled in and saved. Bars alone need no respec.
  2. Attributes, with the game's attribute respec, only when they differ.
  3. Champion bar: only stars you already own, so it costs nothing.
  4. Gear from your bag, a few pieces a second. With Gear storage on, from your open bank or
     storage chest too, and the last variation's gear goes back in (Storage.lua).
  Before anything changes, what you had on is kept as "Before last load" (Undo).
  At the end one chat line says what was loaded and what could not be.
```

## LoadSkills.lua

Above `if target.hub or target.anyBase then`:

```text
A build from ESO-Hub or another character may name class lines you can't
switch to: only the usable ones count, and your own lines fill the rest
The game's subclassing rules (one of your own lines, one per other class)
and the lines picked in the pop-up (Lines.lua)
```

## Look.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: your look with each variation.
  Saved with a variation (Save new, Update): the skill style on every skill it has bought,
  your outfit, your title, and what you have out of costume, hat, hair, skin, polymorph,
  markings, adornments, personality, mount (and random mount) and non-combat pet.
  Loading the variation puts them back at the end, one at a time: each waits until the game
  confirms it. Nothing is changed in a fight or while you talk to someone (a banker, the
  armory); it carries on once you step away. A pet or mount the game won't take where you are
  is skipped. Off until you turn it on.
  The way of putting things back is the one Quality of Life's armory style uses, tested there.
```

Above `function A.StyleSV()`:

```text
Armory style lives in
Fury's Quality of Life again and this addon has no copy of it. What stays here:
  FurysArmory_SV.style: the settings and armory looks from the days this addon ran it.
 Never changed again. Quality of Life copies it back once.
  A.MoveLooks: each character's armory looks go onto its variations the first time it logs in.
 Characters that haven't logged in since still get that, from the kept data.
  A.StyleGone: one pop-up for people who used the armory screen extras here and don't have
    Quality of Life.
```

## Marks.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: saved gear locks and marks.
  Lock: every piece saved in one of this character's gear sets or variations gets the game's
  own lock, so it can't be sold, taken apart or traded by mistake. Fury's Armory Toolset never takes a
  lock off again: that stays your call (right-click the item, Unlock).
  Mark: the same pieces show the armory icon in your bag and bank lists, in Fury violet so it
  can be told from the game's own armory mark.
  Both are off until you turn them on.
```

Above `local hooked = false`:

```text
The mark in the game's own item lists (bag, bank, storage chests).
.55 added the icon to
the row's status icon. That one only starts drawing when it comes out of hiding, so on a row
that already showed an icon there (the lock) ours was never drawn; and other marks can sit on
that spot. Now the mark is a small texture of its own on the corner of the item's picture.
```

## Quick.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: the quickslot wheel with each variation.
  Save new and Update keep what sits in each quickslot (potions, food, mementos, anything the
  wheel holds). Loading the variation puts the same things back in the same slots: an item is
  taken from your bag (the same kind of item; the exact one first), anything else by its id.
  A slot saved empty is emptied. Changing a quickslot is a protected call: it runs out of a
  fight only, one slot at a time. Off until you turn it on.
```

## Scribe.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: scribing at an altar.
  Modeled on Caro's Skill Point Saver (Irniben): the game only scribes while you stand at a
  scribing altar, so when you open one, the variation you loaded last is checked. Its scribed
  skills on the bars whose scripts differ from yours are offered in one confirm pop-up with
  the ink cost; nothing is scribed without that click. They are scribed one at a time, each
  after the game says the last one is done; the first failure stops it with the game's reason.
```

## SetEdit.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: the gear set editor (made over).
  Step 1, the slots: Armor, Jewelry and Monster tick their slots for you; Custom starts with
  none. Tick or untick any of the 14 slots.
  Step 2, the pieces: each ticked slot's button opens a list of the pieces you own that fit it.
  Auto-fill: picking a piece fills the ticked
  slots you have not picked yourself with pieces of the same set you own.
  A set holds one mythic at most (the game allows one).
  Sets are one list for all your characters: a set made here shows on every character.
```

Above `local function SuggestName(gear)`:

```text
Drawing
A name for the set: the game set most of the pieces belong to. An Armor set or a set of one
mythic gets just that name; any other adds its type ("Pearlescent Ward jewelry"), since one game
set often makes several gear sets. A name already taken gets a number.
```

## Sets.lua

Four files: Sets.lua (the saved sets and groups, stacking), SetsPieces.lua (one piece, the pieces you own),
SetsWear.lua (the set check, putting sets and mythics on), SetsNames.lua (where a set is, texts, short names, sets from what you wear).

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: gear sets.
Gear sets and groups are one list for every character on this PC. Gear storage finds each
  character's own copy of a piece (the same item, trait, quality and enchant). A set is a name
  plus the slots you ticked: Armor, Jewelry and Monster tick their slots for you, Custom is any
  1 to 14 slots. Variations and groups stack sets (Set 1, Set 2...); a set can't take a slot an
  earlier set has, and only one set may hold a mythic (the game allows one). The old set
  locations and the automatic mythic rule are gone ("we can't do all the thinking for the user").
  Wear puts the set's pieces on and touches nothing else. It runs the same Gear step as a load,
  so Gear storage finds pieces in your bank and puts the replaced ones back.
  Before anything moves, a set check counts the outfit you would end up in.
```

Above `local OLD_ORDER = { "body", "jewelry", "monster", "back", "oneoff", "mythic" }`:

```text
One list for every character
  sv.gearSets = { sets = { [id] = set }, nextSet, groups = { [id] = group }, nextGroup }
  set   = { id, name, kind, slots, gear = { { e, u, link } }, tags, at }
  group = { id, name, list = { set id, ... }, tags, at }
```

## SetsPieces.lua

Above `function A.PieceChoices(pool, e, filter, used)`:

```text
The pieces that can go in a slot, one line per kind of piece (copies count once, the nearest
copy named), A to Z. filter: part of a piece's or a set's name, lower case.
used: { [item id] = true }, the copies picked for the set's other slots. They are left out, so
a piece shows again only when you own another copy of it.
```

## SetsWear.lua

Above `local function Go(name, gear, outfit, notes, onGo)`:

```text
Puts the outfit's changes on: set check first, then the Gear step.
  gear     the pieces to put on ({ e, u, link }), in order
  outfit   what you would wear afterwards
  notes    lines for chat
  onGo()   runs once it is decided (not on Cancel)
```

## SetsNames.lua

Above `function A.GroupPieces(group)`:

```text
Groups
A group is a name, tags and a list of gear sets (Set 1, Set 2...), stacked by
  the same rules as a variation's sets. It points at the sets, it does not copy them: change a
  set and every group that holds it follows.
The pieces of a group's sets, and the sets of it that were deleted (their names are gone, so
the count only).
```

Above `local SMALL = { of = true, the = true, ["and"] = true, a = true, an = true, ["in"] = true, to = true`:

```text
The names of a group's sets, in the editor's order.
A short form of a set's name for a group's name. Several words: their first
letters ("Lucent Echoes" = LE, small words stay small: "Claw of Yolnahkriin" = CoY). One word:
its first six letters ("Tremorscale" = Tremor).
```

Above `local ROLE_TAG = { [LFG_ROLE_DPS] = "dps", [LFG_ROLE_HEAL] = "heal", [LFG_ROLE_TANK] = "tank" }`:

```text
The worn pieces, grouped by the game set they belong to (Perfected and plain count as
one, a mythic is a set of its own). A saved set with the same slots and the same pieces is used;
any other gets made, named after its game set. Pieces of no set are left out.
Gives the list of set ids (most pieces first), how many were made and how many were found.
The DPS, Heal or
Tank tag of the group finder role you have picked now, for sets and groups From what I wear makes.
```

## SetsPage.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: the Gear sets page of the window.
  Two tabs under the title: Variations and Gear sets. The Gear sets page lists the gear sets
  (one list for all your characters) under three headings, DPS, Heal and Tank. The headings are only tags to
  keep the list in order: any set can have any tag,
  several, or none. Click a set to see its pieces and where they are, double-click to wear it.
A third tab, Groups, on the same page: a group is a list of gear sets, worn in
  one go. mode says which of the two lists the page shows.
```

## Setup.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: Set up my bases.
  A guide window that makes the bases for the player. The addon does every step the game lets an
  addon do; the player only does what it can't: walk to a mundus stone, do a curse quest, and
  answer the yes/no questions for gold or for overwriting an armory slot.
  Steps (each ticks by itself):
    1. Back up: a written copy of the armory, a variation from each armory build, and a variation
       "Before base setup" of what you have on now.
    2. (only when you carry a curse no armory build holds) that curse's base first, while you
       still have it: loading the other builds would take it away.
    3. Passives: each armory build is loaded once at the armory; A.KeepArmoryFull copies its
       passives into its variation.
    4. The bases your variations use, one armory slot each (curses first, Clean last).
    5. A curse no armory build holds and you don't have: how to get it (Update 49 shrines).
    6. Each base: curse (loads the armory build that holds it), mundus (guild hall stone),
       points cleared with the game's respec where you stand, then saved to its armory slot.
  The place is kept per character (c.setup); /farmory setup and Start here open it again.
```

## SetupPages.lua

Above `local function Start(oneBase)`:

```text
Starting, and the variation of what you had on
oneBase (Save as a new base): an unfinished guide is put aside and comes back
when this one base is done (s.resume), and no new "Before base setup" copy is made when a
variation you saved already holds exactly what you have on.
```

## SetupWindow.lua

Above `local function UsedAsBase(b, protected)`:

```text
The armory slot a new base can go into: a never saved slot first, else one holding a full build
(skill points spent; a base holds none). Returns slot, full (true when it holds a build).
A slot whose curse and mundus a variation uses as its base is never offered, even
when points were saved in it (B4 WW Thief had skill points).
Protected =
the slots the Bases list shows for your variations' bases (A.ProtectedSlots), nothing else.
```

## SetupTiles.lua

Above `local ENCHANT_EVERY = 30   -- seconds between enchant checks (each one matches the whole build)`:

```text
This addon's tiles in Fury's Command
Center (an optional addon), registered once every addon has loaded. Each counts only while
Armory Toolset is on, for the character you are on.
  A1 Build not fully on       steps of the last load you skipped or that couldn't be done
  A2 Gear to put back         pieces you took off, waiting in your bag for the bank
  A3 Pieces waiting to be made crafted pieces queued for a station, glyphs for an enchanting table
  A4 Set up my bases          started and not finished
  A5 Builds with no passives  "From armory" builds whose passives were never read (red: loading
                              over them, or making a base from their slot, loses those passives)
  A6 Enchants still wrong     worn pieces with another enchant than the build you are on wants
```

## Shared.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: builds shared with every character on this PC.
  One build, no copies: sv.shared.vars holds them, outside any character, so every character on
  every account on this PC sees the same build. Their ids are text ("s3") so they never mix
  with a character's own variation ids (numbers). A.Var(id) finds either kind.
  A shared build goes on whatever base you are on (snap.anyBase) and finds its gear by
  description (snap.hubGear, the same as an ESO-Hub import), so each character uses its own
  copies. Save new with a shared build picked makes a variation of it (var.parent), listed
  under it: its own build from then on.
```

Above `local function HomeOf(var)`:

```text
Unshare moves a shared build into one
character's own list. It still loads on any base with gear found by description.
Variations saved under it stay shared and move up a level, as with Delete.
It goes back to the character that shared or made it (var.from; older
builds: the character named in var.who), and the pop-up names that character. Only when that
character can't be found does it go to the one you are on.
```

Above `function A.SharedCheck(id, go)`:

```text
SB5: before a shared build made on another class loads, what will and won't come along.
A build (shared or from ESO-Hub) with more lines of other classes than the game
allows opens the pick class lines pop-up instead (Lines.lua); the summary counts the lines that
really load (A.LineWant), and lines you can switch to count as usable (AH8).
```

Above `local AS_TAG = GetString(SI_FURYSARMORY_ACCOUNT_SYNC)`:

```text
The first time Fury's Armory Toolset is on with Account Sync's saved builds found, each one is brought
over as a shared build, once. Account Sync's copy is only read. Its builds section steps aside
while Fury's Armory Toolset is on. Account Sync kept only the bars, the champion bar, the quickslots and
the gear, so the imported builds are partial (like a build made from an armory slot: loading one
buys and slots the bar skills and leaves your other skills alone), go on any base, and keep the
attributes you have (snap.noAttr).
```

## Storage.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: gear storage.
  Off until you turn it on (Fury's Armory Toolset settings > Gear storage).
  A load at your open bank or a house storage chest takes the variation's gear out, puts it on,
  and puts back the gear of the variation you just left. Away from the bank, gear in your bag
  goes on, and the next time you open the bank or the chest a pop-up asks to finish the rest.
  Duplicate sets: a piece is found by its own id first (the exact copy that was saved), then any
  copy with the same item, trait, quality, enchant and level. Each copy is used once, so two identical
  rings take two copies. A copy another character took out is simply not there to be counted.
  Items move with the game's own RequestMoveItem (a protected call, so through
  CallSecureProtected), which the game only allows while that bank or chest is open.
```

Above `local function Clean(text) return zo_strformat("<<1>>", text or "") end`:

```text
The bank and chest code lives once, in LibFury
(LibFury.Gear): telling copies apart, the open bank bags, what each storage chest held, where
each piece is, the moves, the banker. This file used to carry its own copy of all of it, with
its own chest memory in this addon's saved data; that copy was moved into LibFury's on
2026.12.22.03 (G.SeedChests in BankSide.lua) and LibFury has kept it up since. The names below
stay, so the rest of the addon reads as before.
```

Above `function A.KeepBag(id)`:

```text
Putting back
The pieces you wear that belong to the variation you are leaving: { [item id] = link }. Only
these can ever go back into the bank.
Each
variation says where its gear stays when you load another one: the bank (put back, the
default) or your bag. Own variations keep it on the variation (var.keep = "bag"); shared
builds per character (c.keepBag[id]), since each character keeps its own copies.
New variations
are saved with keep = "bag"; a shared build made from now on carries bag = true, the default for
every character that hasn't picked (c.keepBag[id] = true or false). Older ones keep their setting.
```

## Transmute.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: help at a transmute station.
  At a transmute station, a window lists every piece the loaded variation still needs that the
  station can fix: a close match with the wrong trait (retrait or reconstruct) or a missing piece
  (reconstruct from the Sticker Book). The cheaper way is picked; a retrait that costs more than
  reconstructing is never picked for you. One click runs them one at a time.
  Afterwards every touched piece whose enchant differs from the build waits for a glyph: one you
  have in your bag goes on at once; with LibLazyCrafting installed (it comes with Lazy Set
  Crafter) the missing glyphs are made at your next enchanting table and go on by themselves.
Off until "Help at the transmute station" is ticked (FurysArmory_SV.transmute).
```

## TransmuteWindow.lua

Above `local function SavedAsIs()`:

```text
Two builds can share one piece. A trait
change for one build changes that very piece, and the other build still finds it by its id
and wears it with the new trait. So: the pieces this character's saved variations, shared
builds and gear sets hold, by their own id, with the trait they were saved with. A piece that
is saved somewhere with the trait it has right now is wanted as it is by that build.
```

## Walkthrough.lua

Above `local A = FurysArmory`:

```text
Start here in LibFury's guide window (opts.dots, T.Guide): short steps, one big idea each, at most six real
switches with a plain line under each (hint), and a recap with three things to remember on the last step. It opens
with /farmory while the addon is off, with Start here in the settings and /farmory start. Step 1 turns the addon on.
Every switch reads and writes the same saved setting as the settings page; nothing turns itself on, and (suggested)
is only a word. T.Guide is made with the theme, so the file-level G is filled in when the guide is first shown.
The intro video's link is `video` in the window's options; no link, no button.
A button that opens the window brings the guide back when the window closes.
```

## Window.lua

Above `local A = FurysArmory`:

```text
Fury's Armory Toolset: the window (/farmory).
  Left: your variations, with the base each was saved on. A green dot marks the one you have on
  now; variations saved on another base are dimmed. Click a row to see what it holds, double-click
  to load it. Right: what the picked variation holds, or your armory backup.
  Bottom: Load, Save new, Update, Rename, Delete, Undo, Back up armory.
Two tabs under the title, Variations (all of the above) and Gear sets
  (SetsPage.lua).
```

## WindowChanges.lua

Above `local lineData = {}`:

```text
Update (was Save over): keeps the small changes you made to a variation (new
skill points, a rank, a piece of gear) and lists them first. New skills and passive ranks can
go to your other variations too, since they come from points every variation has.
A
skill from a class line only goes to variations that have that line on, and a Class Mastery
passive only to pure class variations (all class lines your own class).
Each skill line is looked up once a session.
```

## WindowBuild.lua

Above `local finishBuild`:

```text
The window was put in the made-ahead line while the file
loaded, so it was built after every login even with the Armory Toolset turned off. It is
queued only while the addon is on (A.Listen), and only made ahead when this character opened
it in the last 7 days (an older LibFury makes it ahead every time).
```
