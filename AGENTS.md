# PokéVisa Development Plan

This file records the phase plan and current status so work can be resumed across
sessions. When a phase is finished, mark it `[x]` here.

## Phase 1 — Item-system bug fixes (DONE)
- Dungeon loot/persistence: capture no longer remounts the dungeon; loot
  (gold delta + item bag) survives remounts via `persistLoot()` at every descend
  and on exit/defeat.
- Move-learn bug: only level-unlocked moves are offered, declined moves stop
  re-prompting, display-only `level` field dropped (matches Move Tutor).
- Dungeon entry seeds pocket gold + carried items; item use consumes from the
  live bag; shop pays pocket-then-bank; `stairs-orb` catalog entry.
- Migration `014` converts legacy `potion`/`super-potion`/`orb` ids.

## Phase 2 — TM system (DONE)
- Every move in `public/moves.json` is a TM (item id `tm-<move-slug>`).
- Species compatibility from `public/pokedex.json` `moves.tm` (real-game TM lists).
- TM sources: random dungeon treasure drop (rare, like elixir) + daily shop
  rotation (same 5 TMs for all players, date-seeded like PokéWordle, buyable
  unlimited, price 1200).
- Teaching flows in the village (Kangaskhan Storage "Use") and mid-run
  (dungeon items panel). Compat checks, duplicate check, appends if <4 moves,
  else a forget-a-move picker. Persisted via `updateTeamMember`.
- Files: `src/lib/moves.js`, `src/lib/items.js`, `src/lib/dungeon.js`,
  `src/components/VillageGame.jsx`, `src/components/DungeonGame.jsx`.

## Phase 3 — Gifts (async item/gold/Pokémon transfers) (DONE)
- Send items, gold, and club Pokémon to friends as pending gifts (escrow) instead
  of delivering directly. Receiver gets a notification; nothing lands in their
  carried bag.
- Sources: items from carried inventory OR Kangaskhan Storage; gold from pocket
  OR the bank; Pokémon from the club. Declined gifts refund to the sender's
  original buckets.
- Accept → items to receiver's Kangaskhan Storage, gold to their bank, Pokémon
  to their club. Decline → everything returns to the sender.
- Table `gifts` (migration `015`) + `pokemon jsonb` column (migration `016`).
  Client-side RPC-style functions in `src/lib/auth.js` (`sendGift`, `acceptGift`,
  `declineGift`, `getIncomingGifts`, `getOutgoingGifts`) with an atomic
  `pending → accepted/declined` claim so double-taps can't double-deliver.
- UI in `src/components/VillageGame.jsx`: gift bell with pending count + panel
  (incoming accept/decline, outgoing status), storage "Send" for carried and
  stored items, bank "Send gold to a friend" (bank or pocket source), Club
  Wigglytuff "Send" per club member.
- **Migrations `015`/`016` applied and the flow live-tested (gift → bell →
  accept/decline → delivery/refund) including Pokémon gifts.**

## Phase 4 — Village NPC rework (DONE)
- Rename moved into Club Wigglytuff (each club member has Rename/Make Active/
  Send). The Name Rater NPC is gone.
- Sage (Whiscash #340) replaces it: evolution helper. Any team or club Pokémon
  can evolve either by reaching a level-up evolution (`trigger: "level-up"`,
  `item: null` — happiness/location variants excluded) or by using an evolution
  item (`trigger: "use-item"`, e.g. Eevee branches) — item evolutions require
  the player to own the stone (checked against Kangaskhan Storage + carried
  bag, `getEvolutionOptions` returns `item`), and `handleEvolve` consumes it
  from storage (fallback: carried). Multiple targets each get a button showing
  the stone needed. HP recomputed via `calcStat(getBaseHp(id), level, true)`
  keeping the ratio; default nickname updates to the new species, custom
  nicknames are kept. Helpers live in `src/lib/pokedex.js`
  (`getEvolutionOptions`, `getBaseHp`).
- **Evolution data now stores ALL methods per evolution**: each `evolvesTo`
  entry in `pokedex.json` carries a `conditions` array (one object per method)
  instead of a single flat condition — PokeAPI's `evolution_details` lists
  every way (e.g. Eevee → Leafeon: 5 mossy-rock locations + Leaf Stone).
  `scripts/build-pokedex.js` `detailToCondition`/`buildChainMembers` produce
  the shape. Consumers read `conditions`: the details page evolution chart
  shows every method (item sprite above the label, exact dupes collapsed via
  `formatCondition`), `getEvolutionOptions` returns one option per qualifying
  condition, and Pokeroguelite's `isPokemonAvailable`/`buildEvolutionData`
  reinterpret level-up conditions accordingly.
- Klefki (password NPC) at `village.js` position (21,5); Xatu relabeled to
  "Account Reset"; Move Changer tutor is now Hypno (sprite 97); all village UI
  strings translated (9 languages).

## Phase 5 — MMO-style progression & dungeon polish (DONE)
- EXP curve reworked (`src/lib/moves.js`): `expToNext(level)` is a steep
  geometric curve (10 EXP at level 1, ~10M at level 100); `cumulativeExp(level)`
  is the total needed to reach a level; EXP stays cumulative so old saves keep
  their banked EXP and just "catch up" on the next kill.
- `calcExpGain(enemyLevel, playerLevel, enemyMaxHp)` — base scales with enemy
  level + bulk, then a level-difference multiplier: on-level/above pays full
  value (up to 2.5x for tougher foes), below-level collapses fast (~1 EXP/kill
  for a L40 player on floor 1). Wild enemy level is `floor + 1..4`, so higher
  floors are where the EXP is.
- Dungeon sidebar: items list is always visible (accordion removed).
- EXP seeding convention: Pokémon caught/created at level N carry no lifetime
  EXP, so `handleEnemyDefeated` (and the sidebar EXP bar) treats a missing/zero
  `exp` as `cumulativeExp(level)` — otherwise the first cumulativeExp(level)
  EXP earned is invisible on the bar. New creations seed `exp: cumulativeExp(level)`
  (capture, starter). Level-ups only add the max-HP delta to current HP — the
  old `Math.max(hp, maxHp)` full-healed on every kill.
- Accuracy roll: `moveHits(move)` (`src/lib/moves.js`) rolls the move's real
  accuracy from `moves.json` in both the player (`processAttack`) and enemy
  (`enemyTurn`) attack paths in `DungeonGame.jsx` — a miss consumes the turn
  and applies no damage/status. `attachPP` also enriches accuracy (moves.json
  stores `null` for never-miss moves, treated as 100).
- Diagonal blocking (`src/lib/dungeon.js` `canTraverse`): diagonal moves and
  attacks (player + enemy + enemy AI chase) are blocked when either corner tile
  beside the diagonal is a wall — no squeezing between two walls. DungeonMap
  greys out blocked diagonal targets so the cursor isn't misleading.
- Defeat loot loss: fainting in combat now wipes your carried inventory. The
  game-over screen's Back button calls `handleDefeat` (DungeonGame), which
  saves the profile with pocket gold 0 and an empty item bag — everything
  carried into the run plus everything collected is lost, while the bank and
  captured Pokémon are untouched — and heals the team. Safe exits
  (`returnToVillage`, `leaveRoom`, lobby Back) still bank the loot via
  `persistLoot`.

## Phase 6 — Village elevation (DONE)
- Stairs are now the only way up or down in the village terrain. The two halls
  are raised platforms (level 2, olive grass) reached only via their stair
  tiles; the yellow/blue grass plateau and plaza (level 1) can't be crossed
  onto a hall's lip/roof without a stair.
- `src/lib/village.js`: `villageLevel(x, y)` returns 0 blocked / 1 ground /
  2 raised / 9 stair (stair = sheet tiles in rows 4-5 cols 0-3, codes O/T/N/S);
  `villageCanStep(x1,y1,x2,y2)` allows moves between same-level cells or across
  a stair. Raised regions are explicit rectangles (`RAISED_REGIONS`): the left
  hall (cols 3-8, rows 1-6), the right hall (cols 18-22, rows 0-7), its olive
  coast-grass south skirt + grass bridge (row 8, cols 13-20 — the "columns
  12/13" boundary), and the bottom dais (cols 11-20, rows 9-13 — the raised
  plaza platform entered only via the N/S stairs at (11,11)/(11,12)).
  Region-based because the same coast-grass tiles are ground level elsewhere.
- `VillageGame.jsx` `moveTo` enforces `villageCanStep` on top of
  `isWalkable`. `VILLAGE_TILES`/`tileWalkable` unchanged; every walkable cell
  stays reachable (verified by flood-fill + unit checks).

## Phase 7 — PokéSlots (DONE)
- CloverPit-inspired slot machine at `/pokeslots` (`PokeSlots.jsx` + pure logic
  in `src/lib/pokeslots.js`). 5×3 grid, 7 Pokémon symbols (Exeggcute/Cherubi/
  Sprigatito/Chimecho/Carbink/Gholdengo/Seviper = CloverPit's lemon/cherry/
  clover/bell/diamond/treasure/seven), 11 patterns decoded from the wiki icons.
- Scoring: larger matched patterns swallow smaller contained ones; JACKPOT is
  exempt both ways. Payout = Σ symbolValue×cells×patternMult × (1+global)
  upgrades × Amulet Coin/Luck Incense.
- Symbols ARE the Pokémon (official localized names embedded in `SYMBOLS`,
  extracted from pokedex.json — `symbolName(id, lang)`), values 18–63 ₽.
- Round entry (rework): every round starts at a mandatory "choose your pulls"
  screen — 3 pulls cost 10% of the quota (10 tickets + 2/spare pull at the
  end) or 7 pulls cost 20% (5 tickets + 1/spare); shortfall is added to debt.
  Clearing the quota early via ATM banks spare pulls as tickets and skips the
  interest charge. Quota card shows only the current quota; total debt lives
  in the ATM.
- Economy: 70 starting coins, 5000 debt, quota 100×1.32^(r−1) UNCAPPED,
  8% interest on unpaid debt after each deadline; win = debt cleared, lose =
  can't pay quota. Pulls earn tickets → Rotom Phone shop:
  12 charms (PokéAPI item sprites) + permanent symbol/pattern/global upgrades,
  rerolls, charm selling. Focus Band halves one unpayable quota.
- Balance calibrated via Monte Carlo sims (/tmp/opencode/slots-tune2.mjs):
  naive play loses ~round 5, engaged play wins ~50% around round 10.
- Round entry costs are real (matching the description above): `roundCost()`
  charges 10%/20% of the current quota on the 3/7-pull pick (shortfall →
  debt), and payments accumulate in run state `quotaPaid` so partial ATM
  deposits count toward clearing a quota. `atmMaxDeposit()` clamps the ATM's
  MAX/default to just cover the remaining quota, or when short, everything
  except one more round's entry fee (priciest mode that still leaves coins).
- All UI strings translated (9 languages); home card + changelog entry added.
- Sprites are self-hosted copies of PokeAPI assets in `public/slots/`
  (`sym-<id>.png` / `sym-shiny-<id>.png` = HOME renders used by the reel
  symbols and Shiny charms; `items/<name>.png` = charm icons), so a run
  makes zero external requests.
- Debt is endless: paying it off escalates it ×2 (`nextDebt`) and grants +1
  charm slot per debt (`charmSlots = 8 + debtsCleared`); the old 8% deadline
  surcharge is gone. While purchased pulls remain (`pullsLeft > 0`) the ATM
  and Rotom Phone shop are locked (`canSpend`).
- Cloud saves (migration `017`, table `pokeslots_progress`): logged-in
  accounts (the `pokevisa_account` localStorage session) get the live run
  upserted on every commit (`persistRun`) and records kept after the run ends
  (`persistRecords`); guests play unsaved. Helpers `getSlotsProgress` /
  `saveSlotsProgress` in `src/lib/auth.js`.
- Economy rework (Aug 2026): quotas now follow a fixed exponential table
  `QUOTA_TABLE = [75,200,666,2222,12500,33333,66666,200000,1000000,6000000,144e6,13.8e9,2e13,2e17,2e22,...]` (×10/quota beyond) and round entry fees are fixed per quota (`ROUND_COST_TABLE=[7,14,28,42,56,140,168,196,224,756,1260,1386,1500]`; 3 pulls ≈35% of the 7-pull fee; extrapolates +10%/quota). 70 starting coins unchanged. Reroll prices double forever (`rerollCost`, never resets; `rerollsThisCycle` tracks per-quota rerolls for Pink Scarf).
- Wave 1 (+14 charms, 9-lang): Focus Sash (deadline +2 rounds, then discard), Lagging Tail (doubles every `trait:"random"` charm — Amulet Coin 10%→20%, Odd Keystone 35%→70%, Parcel 25%→50% via `randomTriggerChance`), Arceus Statue (next pull guaranteed JACKPOT then self-discards, sprite `pokemon/493.png`), Black Sludge (every discarded charm — sold or consumed — feeds `permLevels` +base value to all symbols via `discardCharm`), Metronome (emptyStreak≥2 → pending Luck +5 +2/consecutive fire), Heal Powder (lone pattern → transform its symbols to `symbolValue`-max), Zoom Lens (`patternMult` +1/15 tickets), Guidebook (on quota clear `upgrades.global += roundsLeft+1`), Star Piece (prior pull empty → center-row HOR-XL forced), Odd Keystone (`trait:"random"` payout×2), Bright Powder (5 `itemTriggers`/round → pending Luck+7 once/round), Deep Sea Tooth (3 pulls without a 5+-cell pattern → ABOVE/BELOW forced), Point Card (`upgrades.global += rerolls` retroactive +1/reroll), Parcel (`trait:"random"`). Trait shown colored ⚡ in tray + shop tooltips.
- Wave 2 (+24 charms; Choice Specs reworked: now cost 2, on `emptyStreak===3` permanently raises every pattern by its own base mult via `permPatternLevels` — old DIAG/ZIG/ZAG+2 removed; Choice Scarf (cost 2, same streak raises all symbols via `permLevels`); 4 Gen-5 drives keyed off every 7th pull (`DRIVE_EVERY_PULLS=7`: Douse=payout again, Shock=Luck+7, Burn=forced ZIG_ZAG, Chill=+`CHILL_DRIVE_EXTRA_PULLS`=2 pulls/round, dynamic `BASE_MAX_PULL_SLOTS`); 4 mints (emoji-only, no PokeAPI sprites): Modest (+1 ticket per `cycle` tickets at quota clear), Bold (+1 Symbols Mult level per 5 tickets via `symbolsMultLevel`), Adamant (per pull past 2nd pattern `adamantStacks` +base values, round-scoped), Sassy (≥5 patterns → `sassyDoubles` doubles symbols×2/round-scoped); 4 terrain seeds: Electric (×4+ pattern → `electricBoost` +base mults/round), Psychic (×5+ → `psychicDoubles` ×2/round), Misty (EYE alone → `mistyDoubles` ×2 permanent), Grassy (alternating +1 Symbols/Patterns levels `grassyLevels`/`grassyTurns` per cleared quota); Leftovers (lemon/cherry patterns pay twice, self-discards after 10 completed rounds via `tickLeftovers` at the 4 `totalRounds` sites), Poison Barb (≥7 Seviper cells → all become Shiny `goldenCells` union), Twisted Spoon (lone diamond/treasure → +3×payout, total 4×), 5 contest scarves `trait:"random"` (`scarf:{luck,chance,maxFires?,source?,step?}`; Red 20% +5 Luck/12 fires → discard, Blue 15% +7/9 fires, Pink 10% Luck=2×`rerollsThisCycle` until quota end, Green 10% Luck=`greenScarfBonus` which grows +3 per ×3+ pattern when it fires, Yellow 10% Luck=`yellowScarfBonus`=4×roundsSkippedPrevQuota until quota end — all doubled by Lagging Tail; maxFires handled via `scarfFires` map, bonus via `greenScarfBonus`/`yellowScarfBonus`/`rerollsThisCycle`/`scarfFired` temp object).
- Round-scoped resets in `chooseRoundMode` (itemTriggers, brightPowderFired, adamantStacks, sassyDoubles, electricBoost, psychicDoubles); quota-scoped resets at cycle advance (rerollsThisCycle, greenScarfBonus) plus Yellow setup; Mid-cycle `tickLeftovers` at `base.roundsLeft>0` branch.
- Board footers: Symbols Multiplier `×symbolsMult(state)` (`1+global+Bold+GrassyGlobal`) and Patterns Multiplier `×patternsMult(state)` (`1+grassyPattern+ZoomLens`) shown under the boards; translation keys `Symbols Multiplier` (exists) + new `Patterns Multiplier` (9 langs).
- 60 charms total; shop filters `poffin-case` once via `poffinCaseBought`; tray capacity `charmSlots` counts poffin without occupying; generated via `generateShopOffers`; win still endless debt ×2.

## Phase 8 — Pokémon Champions companion (DONE)
- New `/champions` section (`src/pages/champions.astro` → `src/components/Champions.jsx`)
  covering only Pokémon legal in Pokémon Champions (Regulations M-A to M-D,
  508 in M-D) with localized names, abilities, items, learnsets and Champions
  move/ability descriptions in all 9 app languages.
- Data: `scripts/build-champions.js` transforms `pokepc/dataset` (MIT; supports
  `POKEPC_DATASET_DIR=/path/to/checkout` or a cached tarball download) into
  `public/champions/{meta,pokemon,moves,abilities,items,battle_states,natures}.json`
  (+ upstream `LICENSE.txt`). Champion learnsets inherit missing form entries
  through baseForms/baseSpecies/suffix stripping.
- Logic: `src/lib/champions.js` — type chart/defensive profiles, Champions
  Level 50 stat formula (SP 0–32/stat, 66 total; HP = Base+SP+75, others =
  floor((Base+SP+20)×nature)), deterministic damage estimates, 1v1 analysis,
  auto-suggested sets and team-vs-team matchup/counterplay analysis.
- UI (`src/components/champions/*`): Roster browser with detail drawer and
  regulation/category/search/sort filters; Mechanics & Status guide (custom
  Champions paralysis/sleep/freeze odds + localized dataset field conditions,
  core rules, full 18×18 type chart); 1v1 Calculator; single-team Team Builder
  (localStorage `pokevisa_champions_teams`); Team Compare with threat lists,
  matchup matrix and rule-based counterplay.
- UI strings live in `src/stores/championsTranslations.js` (spread into
  `src/stores/translations.js`). Home card + changelog entry added in
  `src/components/Home.jsx`.
- Team Builder and Team Compare are grouped under the **Community Teams** tab
  (`community` → sub-tabs `builder` / `compare`). Showdown import/export lives
  in `src/lib/champions.js` (`parseShowdownTeam`, `exportShowdownTeam`) with UI
  in `ChampionsTeamBuilder.jsx`. `/champions` has Login/Register via the shared
  `AuthScreen`; saved teams live in `champions_teams` (migration `018`, one row
  per team with `name`, 6-slot `team` JSON, `is_public`; RLS allows public reads
  and owner-only private reads/writes). Community Teams sub-tab **Saved Teams**
  (`ChampionsSavedTeams.jsx`) saves the single working team as a named
  private/public team, lets logged-in users load/toggle/delete their teams, and
  lists public community teams loadable by anyone. CRUD helpers live in
  `src/lib/auth.js`.
- Single-team workflow & Team Compare: the Team Builder edits one working team;
  Team Compare picks any two teams from the user's saved teams and public
  community teams (plus Showdown codes imported inside the tab) via two
  selectors. With no available teams it shows a shadcn `Empty` state with a
  Team Builder button and a Showdown import button. The old Team A/B switcher,
  copy/swap, and Load into A/B controls were removed.
- 1v1 Calculator controls: the Stats block is a `Collapsible` with a
  horizontal `ButtonGroup` of SP stat cells (0SP reset, clickable value opens
  the SP slider popover, and maxSP fill to 32 or remaining budget), plus a
  second horizontal row of in-battle stat-boost steppers with - / + buttons
  (Atk/Def/SpA/SpD/Spe, -6..+6 fed to `mods.stages` for damage and Speed;
  no HP stage). A Clear button above the SP row resets that side's SP spread
  and stat stages.
  Battle conditions remains sticky while scrolling and is collapsible too
  (starts collapsed on mobile), showing a compact summary when collapsed.
- Ranked usage (MetaRoll): `src/lib/championsMeta.js` fetches MetaRoll's CORS-open
  in-game ladder JSON (`ranking.json`, `megas.json`, `pokemon/{id}.json`; season
  M-9 at time of writing) with module-level request caching and maps roster ids,
  forms and megas to Showdown ids. `ChampionsMeta.jsx` is the **Meta** tab
  (ladder table with rank movement, nature, Speed SP, search, and row click →
  Roster detail); `ChampionUsage.jsx` adds a ranked-usage panel to the Roster
  detail view (rank, most-used moves/items/abilities/natures, top SP spreads,
  teammates and matchups). Moves/items/abilities/natures/teammates reuse the
  roster's localized names. MetaRoll attribution is rendered via the shared
  `MetarollAttribution` widget (required by its terms).
- Roster detail is a full-page view (not a drawer) with a shared-sprite View
  Transition (`champ-detail-sprite`) and a Back to Pokédex button; the detail
  view keeps the `/champions` header/tabs visible.
- Shared ability/move descriptions: the end of `scripts/build-champions.js`
  (`mergeChampionsTextIntoPokedex`) copies every Champions ability/move
  description (all 9 languages) into `public/abilities.json`
  (`effect_entries.<lang>.effect` + `short_effect`) and `public/moves.json`
  (`effect.<lang>`), matched by English name slug, so `/pokedex` shows the same
  in-game text as `/champions`. Re-run the build script after dataset updates;
  entries missing in `moves.json` (9 moves, e.g. Light of Ruin) are skipped.

## Ongoing conventions
- Dev server: **never start, stop, or query it** — no `astro dev` commands
  (`--background`/`stop`/`status`/`logs`) and no curling `localhost:4321`.
  The user runs the dev server themselves and checks pages in their browser;
  when asked to verify, just describe what to test. Never run `astro build`
  during development.
- Migrations are applied manually in the Supabase SQL editor.
- Reuse existing components/libs before creating new ones; comment new features.
- When adding or changing a PokéSlots charm, download its icon into the app
  (`public/slots/items/<name>.png`, from raw.githubusercontent.com/PokeAPI/
  sprites) and set it as the charm's `file` — never hotlink PokeAPI/GitHub
  URLs. Watch for slug mismatches (e.g. Poké Doll is `poke-doll.png`).

**Do not run `astro build` during development.** The user runs `bun run dev` and `astro build` (or `npx astro build`) breaks the running dev server and adds unnecessary files. Test changes by visiting `localhost:4321` instead.

## Codebase Map

Where to find each feature when you need to read or modify it.

**Routes (pages)**
- `/` — `src/pages/index.astro` → `src/components/Home.jsx` (game cards + patch notes `CHANGELOG`)
- `/pokedex` — `src/pages/pokedex.astro` → `src/components/Dex.jsx`; detail view `/pokedex/[id]` → `src/pages/pokedex/[id].astro` → `src/components/PokemonDetails.jsx`
- `/pokedle` — `src/pages/pokedle.astro` → `src/components/Pokewordle.jsx`
- `/pokedexmaster` — `src/pages/pokedexmaster.astro` → `src/components/DexMaster.jsx`
- `/pokelite` — `src/pages/pokelite.astro` → `src/components/Pokeroguelite.jsx`
- `/statsbattle` — `src/pages/statsbattle.astro` → `src/components/PokeStatsBattle.jsx`
- `/champions` — `src/pages/champions.astro` → `src/components/Champions.jsx` + `src/components/champions/*` (data from `public/champions/`, built by `scripts/build-champions.js`; logic in `src/lib/champions.js`)
- `/dungeon` — `src/pages/dungeon.astro` → `src/components/Dungeon.jsx` (auth → starter quiz → village → dungeon)

**Shared libs (`src/lib/`)**
- `pokedex.js` — pokedex.json loading, stat formulas (`calcStat`, `computeStats`), natures, type lookup, evolution helpers (`getEvolutionOptions`, `getBaseHp`)
- `public/abilities.json` — ability data with `effect_entries` in 9 languages (en/es/fr/de/it/ja/ko/zh-hans/zh-hant); gen 7-9 `de` entries were hand-translated in batches of 5 (source EN + official German terminology, e.g. Dondozo=Heerashai, Pecharunt=Infamomo, Booster Energy=Energiekapsel)
- `moves.js` — move data, type effectiveness (`getEffectiveness`), damage formula (`calcDamage`), STAB, EXP/level-up, wild Pokémon selection, moves at level
- `dungeon.js` — dungeon map generation (BSP), tile types, enemy movement AI, fog-of-war visibility
- `village.js` — village spawn, `NPC_POSITIONS` (mart, move changer/Hypno, Sage/Whiscash evolver, bank, storage, club, account reset, Klefki password, adventure), shop items
- `auth.js` — profile/team/auth helpers
- `supabase.js` — Supabase client
- `spriteTrim.js` + `spriteTrim.json` — per-species sprite padding boxes (generated by `scripts/build-sprite-trim.js`); `spriteImgStyle` crops the transparent margins so sprites fill their grid cell

**Dungeon gameplay (`src/components/`)**
- `DungeonGame.jsx` — main combat logic, enemy spawning (wild enemy HP/stats here), PvP damage sync, team, items, capture
- `DungeonBattle.jsx` — standalone turn-based battle screen
- `DungeonMap.jsx` — dungeon grid rendering, damage popups
- `DungeonLobby.jsx` — team selection
- `VillageGame.jsx` / `VillageMap.jsx` — village movement, NPCs (mart, move changer, etc.), gifts panel, club (rename/active/send)

**Other**
- `src/stores/language.js`, `src/stores/translations.js` — i18n
- `src/components/AuthScreen.jsx`, `StarterQuiz.jsx`, `TeamView.jsx`, `CaptureScreen.jsx`, `LanguageSelector.jsx`, `HomeButton.jsx` — shared screens/widgets
- `supabase/` — database schema/migrations

## Code Style

- **Comment and document new features.** When adding a new feature, add a brief comment explaining what it does and why, and where is used.
- **Reuse existing components.** Before creating something new, check if a matching component already exists in the project (e.g. `components/ui/`). Use it or extend it instead of duplicating.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
