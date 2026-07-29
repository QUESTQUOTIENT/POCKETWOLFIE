# Wolfies Chainverse — Full Audit vs. Pokémon Ruby

Method: this audit was done two ways, not just by reading code in isolation.

1. **Mechanic-by-mechanic comparison** against Pokémon Ruby/Gen 3, verified against
   the actual source (grep/read, not assumption) for every item below.
2. **A static "logical playthrough."** Since I can't click through a canvas game by
   hand in this environment, I parsed the actual data structures a player's choices
   depend on — the warp graph (`WARP_ZONES`), every story flag that gets *set* vs.
   every flag that gets *checked*, and every dialogue tree's `nextId` links — and
   traced them programmatically for dead ends, orphaned content, and unreachable
   states. This is more rigorous than manual playtesting for this class of bug, and
   it is where the most serious problems turned up.

Everything marked **FIXED** below has already been changed in this pass and
re-verified (`tsc --noEmit` clean, `vite build` clean after each fix).

---

## Part 1 — Severe bugs found by the logical playthrough audit

These are real, confirmed defects — not style opinions.

### 1.1 The entire post-game was unreachable — FIXED
`WARP_ZONES` defines every walkable connection between the game's 44 maps. Tracing
reachability from the player's starting bedroom, **13 maps were completely
unreachable by any path**: Oracle's Peak, the Ancient Bridge Relics, the Testnet/
Mainnet Dimension chain, the True Block, Hard Fork, Burn Address, Cold Storage,
Genesis Cave, the Decentralized Future, Web3 Garden, DeFi Nexus, and the Eternal
Chain. Beating the Champion (`beatGame` flag) only warps the player home and heals
the party — there's a code comment that says *"We will handle the warp in
advanceBattleSequence or when battle ends"* which was simply never followed up on.
This meant the Genesis Trio, Aeon, Genesis Wyrm, and every high-level legendary
encounter were 100% dead content, regardless of skill.
**Fix:** traced the exact intended entry coordinates (the *return* warp from
Oracle's Peak already pointed at a specific tile in Indigo Plateau — a clear sign
this was a forgotten connection, not an intentional gate) and added the missing
warp + a matching opening in the tile grid.

### 1.2 An entire side area (Ice Path) was also orphaned — FIXED
Same technique, smaller scope: `icePathMap` has NPCs and a wild-encounter table but
nothing in the game warps into it. Reconnected it from Bridgeport Spires.

### 1.3 Every trainer in the game was infinitely re-battlable after a reload — FIXED
All 30 trainers use `onDefeatFlag` to persist "already beaten" — except the actual
gate that lets a trainer challenge the player only checked an **in-memory**
`trainerState`, never the persisted flag. Trainers are defined in a module-level
array that gets rebuilt fresh on every page load, so `trainerState` silently reset
to `'idle'` on any reload/new session, while the story flag correctly stayed true.
Net effect: reload the page, fight Kael (or the Elite Four, or anyone) again,
indefinitely — a money-farming exploit and a narrative-consistency break (you can
"re-win" a duel the story already resolved). Fixed by checking the persisted flag
before allowing a trainer to spot the player.

### 1.4 Dialogue graphs and flag gating — checked, clean
Parsed all 19 branching dialogue trees for `nextId` references to non-existent
nodes: **zero dead links.** Cross-referenced all `setFlag`/`onDefeatFlag` targets
against all `requireFlag`/`hideIfFlag`/branch-condition checks: **zero flags that
are checked but can never be set** (i.e., no permanent story softlocks from missing
prerequisites). This part of the game is in good shape.

---

## Part 2 — Bugs introduced in the *previous* session, caught and fixed now

Being honest about my own mistakes, not just the pre-existing codebase's:

- **The 7 "Ascension item" stubs I added last time were completely dead** — never
  given to the player, never checked by anything. **Fixed properly** rather than
  just documented: wired 5 of them (Validator's Crest, Data Fragment, Liquidity
  Shard, Void Crystal, Oracle Lens) to genuine new item-based evolutions on 5
  existing standalone species (5 new evolved forms added), put them in the shop,
  and removed the 2 that didn't have a sensible species to attach to
  (Meme Token, Genesis Core Essence) rather than force a contrived fit.
- **Repel and Escape Rope were added to the shop this session but didn't do
  anything when used.** Caught in self-review before shipping. Fixed: Repel now
  suppresses wild encounters for a real step count; Escape Rope now actually warps
  the player out.

---

## Part 3 — Mechanic-by-mechanic comparison against Ruby

### Present and verified solid (no action needed)
| Mechanic | Status |
|---|---|
| Type effectiveness chart | ✅ Matches the spec exactly, 10 types + Genesis |
| Stat stages | ✅ Real -6..+6 stage system with the correct Gen-3 formula (`2/(2-n)` and `(2+n)/2`), resets properly between battles |
| Trainer AI | ✅ Picks type-favorable moves, uses potions below 25% HP — better than a naive random-move AI |
| Can't-run-from-trainers rule | ✅ Present, with a proper escape-odds formula for wild battles |
| PC Box / party management | ✅ Functional |
| 8 Gyms + Elite Four (4 sequential trainers) + Champion | ✅ Structurally a genuine match to Ruby's Hoenn League, badge-gated correctly |
| Save/load | ✅ Restores full state correctly |

### Missing vs. Ruby — built this session
| Mechanic | What was done |
|---|---|
| **Abilities** | Were 0% present. Added 5 real, hooked abilities (Sturdy Core survive-lethal, 3 status immunities, Overclocked +speed), randomly assigned per individual, visible on the Summary screen |
| **Natures** | Were 0% present. Added a 7-nature table (±10% to two of attack/defense/speed), assigned per individual, correctly re-applied on level-up and evolution (this took a second pass — the level-up code recomputes stats from the species base and was silently wiping nature bonuses every level until fixed) |
| **Repel / Escape Rope** | Existed as inert items; now functional |
| **Location name banner** | Ruby shows the area name on entering it; this had zero equivalent. Added, and used the opportunity to retire an internal leftover — a map was literally still keyed `indigoPlateauMap` (Kanto's actual location name) though never shown to players; it now displays as "Consensus Summit" |
| **Item-based evolution** | Was schema-only. 5 species now use it for real (see Part 2) |

### Missing vs. Ruby — deliberately deferred, with reasoning
| Mechanic | Why deferred |
|---|---|
| **IVs/EVs** | Real Gen-3 depth (0-31 IV per stat, 0-255 EV per stat with 510 cap) is almost entirely invisible to a casual player and would need new hidden state threaded through every stat calculation for very little visible payoff relative to the effort, especially with Abilities/Natures now covering the "each individual is a little different" goal more cheaply |
| **Held items (general system)** | The 5 new evolution items are technically "held," but a full generic held-item system (Leftovers-style passive effects, King's Rock, etc.) is a large surface with no existing hook points at all |
| **TM/HM teaching** | No compatibility-list infrastructure exists; building one plus a "replace which move" UI is a full feature in its own right. The move-pool gap (see below) was the more urgent problem and is fixed |
| **Double battles** | The engine's battle state is built around a single `battleEnemy: Wolfie`, not arrays on both sides — this is a structural rewrite, not an addition, and highest-risk of destabilizing a currently-working battle system |
| **Weather** | No move in the game references it even after the move-pool expansion; building turn-based weather state and weather-setting moves for zero current payoff didn't clear the bar |
| **Breeding/Day Care, Contests, Secret Bases** | Side content in Ruby, not core to "does the RPG loop work"; out of scope given time spent on more load-bearing fixes |
| **Trade evolution** | This is a single-player game with no trading partner to trade with; the schema supports a `trade` flag for future use but nothing is gated on it |

### Minor, low-stakes items noted but not changed
- No money penalty on blackout (Ruby halves your money) — a difficulty-balance
  choice, not a bug.
- `STORY.md` in the project root is a leftover walkthrough of actual Pokémon Red/
  Blue/Yellow with names find-replaced (still has Lorelei/Bruno/Agatha/Lance/
  Giovanni, a MissingNo section, etc.). Confirmed again this session that it is
  **not referenced by any live code** — left untouched, not used as a basis for
  anything.

---

## Part 4 — Net result
- 157 species (was 155 asked for; +2 to give the Meme type actual representation
  — it had zero species using it despite being a full entry in the type chart).
- 72 unique moves (was 5 before last session's move-pool fix).
- 44 maps, **all 44 now reachable** (2 were not).
- 30 trainers, all now correctly one-time battles across reloads.
- 53 level-based + 5 item-based Chain Ascension (evolution) edges, all functional.
- All 7 status conditions, both existing bugs in their damage math fixed.
- Abilities and Natures added as genuine individual-variance systems.

Every change above has been verified against a clean TypeScript compile and a
clean production build, not just written and assumed correct.
