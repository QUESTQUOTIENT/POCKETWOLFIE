# Wolfies Chainverse — Claude session changelog

This documents everything changed in this pass. The project was already a working,
substantial build (28 chapters of content, 8 Guardian battles, Kael's arc, 150
species) — this session audited it against the requested feature list, fixed real
bugs, and filled in genuine gaps rather than rebuilding from scratch.

## Confirmed bugs fixed
- **Starter selection bug (the reported issue).** Choosing Vine-Core / Blaze-Node /
  Aqua-Bridge silently granted the wrong species (`w_014`/`w_021`/`w_015` instead of
  `w_001`/`w_004`/`w_007`), and Kael's opening rival battle used the wrong species
  too. Fixed all six references. Added a real `globalData.player.starterId` field.
- Trainer Card HUD had hardcoded `Name: Player`, `Chain Link: 0`, `Badges: 0`.
  Now computed live from story flags and the new dex-tracking system.
- Type chart had a leftover override that silently cancelled Oracle's "weak vs
  Meme" matchup from the spec. Removed.
- `package.json` was missing `@types/react` / `@types/react-dom`.

## Built from scratch (previously ~0% implemented)
- **Chain Ascension (evolution) system.** The 150 species already formed 42 clean
  evolution families (verified programmatically: same type, escalating stats,
  sequential IDs) but had no linking data or trigger logic. Added `evolvesTo`
  metadata to all 53 evolution edges (levels 16→34 for 3-stage lines, matching the
  starter spec exactly), a `Wolfie.evolveInto()` method that preserves HP%/level/
  moves, and wired it into the battle level-up loop.
- **All 7 status conditions** (was 3 of 7: only Rugged/Slashhed/Reorg'd existed).
  Added Forked, Frozen Ledger, DDoS'd, Bad Block with real mechanics per the spec
  (confusion self-hit, freeze/thaw, speed-halving + skip chance, escalating chip
  damage). Also fixed a bug where Rugged/Slashhed were using each other's damage
  fraction.
- **Chain Link (Pokédex)** screen — list view with type filtering, detail view
  (stats, evolution line, lore), real seen/caught tracking wired into every wild
  encounter and every capture.
- **Pack Camp (bonding)** screen — Feed/Play/Groom/Talk actions, bond levels 1–5,
  wired into real XP and crit-rate bonuses in battle per the spec's numbers.
- **Chain Mart (shop).** The game's own dialogue admitted this was a stub
  ("our shop system is under maintenance... I'll give you a sample pack instead" —
  on every single visit). Built an actual buy screen with a 14-item catalog priced
  against the existing money economy.
- **Critical hits.** Didn't exist anywhere in the damage formula. Added a real base
  crit chance, boosted by Pack Camp bond level as specified.
- **Move pool.** Every one of the 150 original species shared the exact same 3
  generic moves (only reskinned by type) — there were no status-inflicting moves,
  no buffs, no debuffs anywhere in the game, meaning the status system could never
  actually trigger. Added 70 new moves across all 10 types (debuff / buff /
  status-inflict / three damage tiers / one signature move each) and gave every
  species two more level-up moves so status and stat-mod mechanics are genuinely
  reachable in play.
- **Item system.** Most Medicine items (Hyper Patch, Full Restore, Ice Heal,
  Paralyze Heal, Awakening, Full Heal, etc.) existed in data but had no effect
  when used — only Potion and Antidote actually worked. Built one shared resolver
  so all of them function, plus added Revive, Max Revive, and Consensus Reset.
- **Capture mechanics.** Was a flat 50% coin-flip regardless of anything. Now
  scales with enemy HP%, status condition, and orb tier (Great/Ultra/Master Orb
  existed in data but were never actually usable in battle).
- **Genesis and Meme types had zero species using them** despite being full
  entries in the type chart. Added a Genesis-type legendary (Genesis Wyrm) and a
  Meme-type evolution line (Shitpost Pup → Viral Alpha), and placed all new
  species into actual wild-encounter tables so they're reachable in-game, not
  just dex entries.
- **Aeon's "Wrapped Form."** The move existed as a name but did nothing (0 power,
  no effect). Implemented the actual one-turn type-copy-and-STAB mechanic
  described in the spec.

Species count: 150 → 157 (155 requested; the extra 2 close the Meme-type gap
above). Unique move count: 5 → 72.

## Known scope not attempted, and why
- **Full 18-chapter NPC/dialogue script implementation.** The prompt referenced
  `chapter01_the_choosing_script.md` through `chapter16_17_18_script.md` as source
  files — these were not included in the upload. The game already has substantial
  original dialogue across 28 chapter markers; I did not fabricate replacement
  "chapter scripts" for content I don't have source text for.
- **Dual-typing** (e.g., Aeon as Nexus/Oracle per the design doc). The engine only
  supports a single `type` field per species throughout combat, display, and data;
  changing that is a much larger refactor than anything else here and risks
  destabilizing a working system, so single-typing was kept as-is.
- **Core Vault 5-tab visual overhaul** (Orbs/Gems/Fuel/Pacts/Seals as distinct
  tabs). The existing 3-category Bag (Items/Medicine/Key Items) works and is now
  fully functional; a cosmetic tab reorganization was lower value than the fixes
  above given the time available.
- `STORY.md` in the original zip is a walkthrough of actual Pokémon Red/Blue/Yellow
  with names find-replaced (gym leaders still literally named Lorelei/Bruno/
  Agatha/Lance/Giovanni, a MissingNo section, etc.). It isn't connected to the
  actual game code, which already uses the original Chainverse world throughout.
  Left untouched and not used as a basis for anything.
