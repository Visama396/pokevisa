import fs from "fs/promises";
import { existsSync } from "fs";
import os from "os";
import path from "path";
import { execFileSync } from "child_process";

// Builds the Pokémon Champions companion data under public/champions/ from
// pokepc/dataset (MIT, https://github.com/pokepc/dataset), using its
// Champions game-set mods and localization files.
//
// Output files are consumed by src/components/Champions.jsx and
// src/lib/champions.js:
//   meta.json         regulations, counts, data source, version
//   pokemon.json      Champions roster with localized names, stats, abilities,
//                     types, regulation legality and resolved learnset ids
//   moves.json        Champions-usable moves with localized names + in-game desc
//   abilities.json    Champions abilities with localized names + in-game desc
//   items.json        Champions items with localized names + in-game desc
//   battle_states.json localized battle-state/volatile condition text
//   natures.json      natures with localized names and stat modifiers
//
// Run with: node scripts/build-champions.js
// Optional: POKEPC_DATASET_DIR=/path/to/pokepc/dataset-main to use an
// existing checkout, or --refresh to re-download the cached tarball.
//
// The dataset text is taken from data/mods/champions/i18n/<locale>/... over
// data/i18n/<locale>/... field-by-field (same merge rule as the dataset's
// loadGameSet) and never cross-fills missing locales.

const LOCALES = {
  eng: "en",
  "es-es": "es",
  fra: "fr",
  deu: "de",
  ita: "it",
  jpn: "ja",
  kor: "ko",
  chs: "zh-hans",
  cht: "zh-hant",
};
const LANG_KEYS = Object.values(LOCALES);

const REGULATIONS = [
  { id: "m-a", label: "M-A", file: "champions-regular-roster-m-a.json" },
  { id: "m-b", label: "M-B", file: "champions-regular-roster-m-b.json" },
  { id: "m-c", label: "M-C", file: "champions-regular-roster-m-c.json" },
  { id: "m-d", label: "M-D", file: "champions-regular-roster-m-d.json" },
];

// Localized overrides for generic dataset text. The Champions dataset ships
// moves with "No additional effect." in English and blank other languages, so
// fill the Spanish wording used in-game. Keyed by the English source string.
const DESC_OVERRIDES = {
  es: {
    "No additional effect.": "Ningún efecto adicional.",
  },
};

// Move-specific description fixes where the Champions dataset text omits a
// mechanic that matters in battle. Keyed by the English move slug so it also
// applies to Pokédex entries; all 9 app languages are filled here.
const MOVE_DESC_OVERRIDES = {
  "ice-shard": {
    en: "The user flash-freezes chunks of ice and hurls them at the target. This move has +1 priority, so it always goes first.",
    es: "Crea bolas de hielo y las lanza a gran velocidad. Tiene prioridad +1, así que siempre ataca primero.",
    fr: "Le lanceur crée des éclats de glace et les projette sur l'adversaire. Cette capacité a une priorité de +1 et frappe toujours en premier.",
    de: "Der Anwender bewirft das Ziel mit Eisklumpen. Diese Attacke hat Priorität +1 und wird immer zuerst ausgeführt.",
    it: "Chi la usa crea dei pezzi di ghiaccio e li lancia. Questa mossa ha priorità +1 e attacca sempre per prima.",
    ja: "氷の塊を　一瞬で　つくり　相手に　素早く　放つ。優先度+1のため、必ず先制攻撃できる。",
    ko: "얼음덩어리를 순식간에 만들어 상대에게 빠르게 쏜다. 우선도 +1이라 반드시 선제공격할 수 있다.",
    "zh-hans": "瞬间制作冰块，快速地扔向对手。优先度为+1，必定能够先制攻击。",
    "zh-hant": "將瞬間製造出的冰塊快速地扔向對手。優先度為+1，必定能夠發動先制攻擊。",
  },
};

const REPO = "pokepc/dataset";
const SOURCE_URL = `https://github.com/${REPO}`;
const TARBALL_URL = `https://codeload.github.com/${REPO}/tar.gz/refs/heads/main`;
const CACHE_ROOT = path.join(os.tmpdir(), "pokevisa-champions-dataset");

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}

async function readJsonIfExists(file, fallback = {}) {
  if (!existsSync(file)) return fallback;
  return readJson(file);
}

// If POKEPC_DATASET_DIR is not set, download the repository tarball once into
// the temp directory (or reuse it unless --refresh is passed).
async function resolveDatasetDir() {
  if (process.env.POKEPC_DATASET_DIR) {
    const dir = path.resolve(process.env.POKEPC_DATASET_DIR);
    if (!existsSync(path.join(dir, "data", "mods", "champions", "roster.json"))) {
      throw new Error(`POKEPC_DATASET_DIR does not look like pokepc/dataset: ${dir}`);
    }
    return dir;
  }

  const refresh = process.argv.includes("--refresh");
  const existing = existsSync(CACHE_ROOT)
    ? (await fs.readdir(CACHE_ROOT)).find((name) => existsSync(path.join(CACHE_ROOT, name, "data", "mods", "champions", "roster.json")))
    : null;
  if (existing && !refresh) return path.join(CACHE_ROOT, existing);

  console.log(`Downloading ${REPO} dataset...`);
  await fs.rm(CACHE_ROOT, { recursive: true, force: true });
  await fs.mkdir(CACHE_ROOT, { recursive: true });
  const res = await fetch(TARBALL_URL, { headers: { "User-Agent": "pokevisa-champions-build" } });
  if (!res.ok) throw new Error(`Failed to download dataset tarball: ${res.status}`);
  const tarPath = path.join(CACHE_ROOT, "dataset.tar.gz");
  await fs.writeFile(tarPath, Buffer.from(await res.arrayBuffer()));
  execFileSync("tar", ["-xzf", tarPath, "-C", CACHE_ROOT], { stdio: "inherit" });
  await fs.rm(tarPath, { force: true });
  const dir = (await fs.readdir(CACHE_ROOT)).find((name) => existsSync(path.join(CACHE_ROOT, name, "data", "mods", "champions", "roster.json")));
  if (!dir) throw new Error("Downloaded dataset did not contain data/mods/champions/roster.json");
  return path.join(CACHE_ROOT, dir);
}

function mergeText(base, mod) {
  const out = {};
  for (const loc of Object.keys(LOCALES)) {
    const merged = { ...(base?.[loc] ?? {}), ...(mod?.[loc] ?? {}) };
    delete merged.id;
    if (Object.keys(merged).length) out[loc] = merged;
  }
  return out;
}

function pickTextLocales(baseEntry, modEntry, fields) {
  const result = {};
  for (const loc of Object.keys(LOCALES)) {
    const lang = LOCALES[loc];
    const merged = { ...(baseEntry?.[loc] ?? {}), ...(modEntry?.[loc] ?? {}) };
    const item = {};
    for (const field of fields) {
      if (merged[field] !== undefined && merged[field] !== null) item[field] = merged[field];
    }
    if (Object.keys(item).length) result[lang] = item;
  }
  return result;
}

function cleanDesc(value) {
  if (!value) return "";
  return String(value).replace(/\r/g, "").trim();
}

// Slug used by the Pokédex data files (public/abilities.json is keyed by the
// English ability slug, public/moves.json by the English move slug). Dataset
// ids drop hyphens (e.g. "quickdraw"), so descriptions are matched by their
// localized English name instead of the raw id.
function englishSlug(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u2019']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Copies Champions ability/move descriptions into the existing Pokédex data
// files so /pokedex shows the same in-game text as /champions. Only entries
// present in both datasets are touched; other Pokédex text is left untouched.
async function mergeChampionsTextIntoPokedex(abilitiesOut, movesOut) {
  const publicDir = path.join(process.cwd(), "public");
  const targets = [
    { file: "abilities.json", champ: abilitiesOut, kind: "ability" },
    { file: "moves.json", champ: movesOut, kind: "move" },
  ];

  for (const target of targets) {
    const file = path.join(publicDir, target.file);
    if (!existsSync(file)) {
      console.log(`Skipping ${target.file}: file not found`);
      continue;
    }
    const raw = await fs.readFile(file, "utf8");
    const data = JSON.parse(raw);

    // Map each Pokédex entry's English name to its slug key.
    const byEnglish = new Map();
    for (const [key, entry] of Object.entries(data)) {
      const english = target.kind === "ability" ? entry.en : entry.names?.en;
      if (english) byEnglish.set(englishSlug(english), key);
    }

    let updated = 0;
    for (const champ of Object.values(target.champ)) {
      const key = byEnglish.get(englishSlug(champ.names.en)) || (data[champ.id] ? champ.id : null);
      if (!key) continue;
      const entry = data[key];
      let changed = false;

      if (target.kind === "ability") {
        if (!entry.effect_entries) entry.effect_entries = {};
        for (const lang of LANG_KEYS) {
          const desc = champ.descs?.[lang];
          if (!desc) continue;
          const prev = entry.effect_entries[lang] || {};
          if (prev.effect !== desc || prev.short_effect !== desc) {
            entry.effect_entries[lang] = { ...prev, effect: desc, short_effect: desc };
            changed = true;
          }
        }
      } else {
        if (!entry.effect) entry.effect = {};
        for (const lang of LANG_KEYS) {
          const desc = champ.descs?.[lang];
          if (!desc) continue;
          if (entry.effect[lang] !== desc) {
            entry.effect[lang] = desc;
            changed = true;
          }
        }
      }

      if (changed) updated += 1;
    }

    if (updated > 0) {
      // Preserve the existing formatting style (abilities.json is pretty
      // printed, moves.json is compact) to keep diffs readable.
      const pretty = raw.includes("\n");
      await fs.writeFile(file, JSON.stringify(data, null, pretty ? 2 : 0));
      console.log(`Merged Champions descriptions into public/${target.file} (${updated} entries)`);
    } else {
      console.log(`public/${target.file} already has Champions descriptions`);
    }
  }
}

// Load all i18n maps for the kinds we need, per locale.
async function loadTextMaps(data, kind, modKind = null) {
  const base = {};
  const mod = {};
  for (const loc of Object.keys(LOCALES)) {
    base[loc] = await readJsonIfExists(path.join(data, "i18n", loc, `${kind}.json`), {});
    if (modKind) {
      mod[loc] = await readJsonIfExists(path.join(data, "mods", modKind, "i18n", loc, `${kind}.json`), {});
    }
  }
  return { base, mod };
}

function textForBase(textMaps, id, fields) {
  const baseEntry = {};
  const modEntry = {};
  for (const loc of Object.keys(LOCALES)) {
    baseEntry[loc] = textMaps.base[loc]?.[id];
    if (textMaps.mod) modEntry[loc] = textMaps.mod[loc]?.[id];
  }
  return pickTextLocales(baseEntry, modEntry, fields);
}

async function main() {
  const dataDir = await resolveDatasetDir();
  console.log(`Dataset: ${dataDir}`);

  const data = path.join(dataDir, "data");
  const roster = await readJson(path.join(data, "mods", "champions", "roster.json"));
  const rosterPokemon = roster.pokemon;
  const rosterSet = new Set(rosterPokemon);

  const pkg = await readJsonIfExists(path.join(dataDir, "package.json"), {});
  const sourceVersion = pkg.version || "unknown";

  // --- Text tables ---------------------------------------------------------
  const pokemonText = await loadTextMaps(data, "pokemon", "champions");
  const movesText = await loadTextMaps(data, "moves", "champions");
  const abilitiesText = await loadTextMaps(data, "abilities", "champions");
  const itemsText = await loadTextMaps(data, "items", "champions");
  const battleStatesText = await loadTextMaps(data, "battle-states");
  const naturesText = await loadTextMaps(data, "natures");

  // --- Base records --------------------------------------------------------
  const baseMoves = await readJson(path.join(data, "moves.json"));
  const moveMods = await readJsonIfExists(path.join(data, "mods", "champions", "moves.json"), []);
  const baseAbilities = await readJsonIfExists(path.join(data, "abilities.json"), []);
  const baseItems = await readJson(path.join(data, "items.json"));
  const itemMods = await readJsonIfExists(path.join(data, "mods", "champions", "items.json"), []);
  const baseNatures = await readJson(path.join(data, "natures.json"));

  const moveOverride = new Map(moveMods.map((m) => [m.id, m]));
  const mergedMoves = new Map(
    baseMoves.map((m) => [m.id, { ...m, ...(moveOverride.get(m.id) ?? {}) }])
  );
  const usableMove = (id) => mergedMoves.get(id)?.usable !== false;
  const mergedItems = new Map(
    baseItems.map((item) => [item.id, { ...item, ...(itemMods.find((m) => m.id === item.id) ?? {}) }])
  );

  // --- Learnset resolution -------------------------------------------------
  // Mod learnsets exist for a subset of base species; megas, female and
  // cosmetic forms inherit their base form's learnset.
  const modLearnsetDir = path.join(data, "mods", "champions", "pokemon");
  const modLearnsetFiles = (await fs.readdir(modLearnsetDir)).filter((f) => f.endsWith(".json"));
  const modLearnset = new Map();
  for (const file of modLearnsetFiles) {
    const id = file.slice(0, -5);
    const record = await readJson(path.join(modLearnsetDir, file));
    const list = (record.learnset || []).filter((moveId) => usableMove(moveId) && mergedMoves.has(moveId));
    modLearnset.set(id, list);
  }

  const pokemonRecords = new Map();
  for (const id of rosterPokemon) {
    const raw = await readJson(path.join(data, "pokemon", `${id}.json`));
    pokemonRecords.set(id, raw);
  }

  const learnsetCache = new Map();
  function resolveLearnset(id, seen = new Set()) {
    if (learnsetCache.has(id)) return learnsetCache.get(id);
    if (modLearnset.has(id)) {
      const list = modLearnset.get(id);
      learnsetCache.set(id, list);
      return list;
    }
    if (seen.has(id)) return [];
    seen.add(id);
    const p = pokemonRecords.get(id) || {};
    const candidates = [];
    if (Array.isArray(p.baseForms)) candidates.push(...p.baseForms);
    if (p.baseSpecies && p.baseSpecies !== id) candidates.push(p.baseSpecies);
    if (id.endsWith("-f")) candidates.push(id.slice(0, -2));
    const parts = id.split("-");
    while (parts.length > 1) {
      parts.pop();
      candidates.push(parts.join("-"));
    }
    for (const candidate of candidates) {
      if (learnsetCache.has(candidate) || modLearnset.has(candidate) || pokemonRecords.has(candidate)) {
        const result = resolveLearnset(candidate, new Set(seen));
        if (result.length) {
          learnsetCache.set(id, result);
          return result;
        }
      }
    }
    learnsetCache.set(id, []);
    return [];
  }

  // --- Regulations ---------------------------------------------------------
  const regulationMeta = [];
  const pokemonRegulations = new Map();
  for (const reg of REGULATIONS) {
    const pokedex = await readJson(path.join(data, "pokedexes", reg.file));
    const entries = pokedex.entries || [];
    for (const entry of entries) {
      if (!pokemonRegulations.has(entry.pid)) pokemonRegulations.set(entry.pid, []);
      pokemonRegulations.get(entry.pid).push(reg.id);
    }
    regulationMeta.push({
      id: reg.id,
      label: reg.label,
      releaseDate: pokedex.releaseDate,
      count: entries.length,
    });
  }

  // --- Build Pokémon -------------------------------------------------------
  const usedMoves = new Set();
  const pokemonOut = [];

  for (const id of rosterPokemon) {
    const p = pokemonRecords.get(id);
    if (!p) throw new Error(`Missing base record for roster Pokémon ${id}`);
    const learnset = resolveLearnset(id);
    if (!learnset.length) console.warn(`Warning: no learnset resolved for ${id}`);
    learnset.forEach((moveId) => usedMoves.add(moveId));

    const names = {};
    const genera = {};
    const nameMap = textForBase(pokemonText, id, ["name", "speciesName", "formName", "genus"]);
    for (const lang of LANG_KEYS) {
      const entry = nameMap[lang] || nameMap.en || {};
      const display = entry.name || entry.speciesName || id;
      names[lang] = display;
      if (entry.genus) genera[lang] = entry.genus;
    }

    const abilities = [];
    if (p.ability1) abilities.push({ id: p.ability1, hidden: false });
    if (p.ability2) abilities.push({ id: p.ability2, hidden: false });
    if (p.abilityHidden) abilities.push({ id: p.abilityHidden, hidden: true });

    const baseStats = {
      hp: p.baseHp,
      atk: p.baseAtk,
      def: p.baseDef,
      spa: p.baseSpAtk,
      spd: p.baseSpDef,
      spe: p.baseSpeed,
    };

    let category = "form";
    if (p.isMega) category = "mega";
    else if (p.isRegional) category = "regional";
    else if (p.isDefault && !p.isForm) category = "base";

    const pkApiId = p.refs?.pkApiId || p.dexNum;
    const sprite = pkApiId
      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${pkApiId}.png`
      : null;

    pokemonOut.push({
      id,
      dexNum: p.dexNum,
      baseSpecies: p.baseSpecies || p.id,
      formId: p.formId || null,
      category,
      types: [p.type1, p.type2].filter(Boolean),
      abilities,
      baseStats,
      bst: Object.values(baseStats).reduce((a, b) => a + b, 0),
      heightM: p.height != null ? Number((p.height / 100).toFixed(2)) : null,
      weightKg: p.weight != null ? Number((p.weight / 100).toFixed(1)) : null,
      sprite,
      names,
      genera,
      regulations: pokemonRegulations.get(id) || [],
      flags: {
        mega: !!p.isMega,
        regional: !!p.isRegional,
        cosmetic: !!p.isCosmeticForm,
        female: !!p.isFemaleForm,
        battleOnly: !!p.isBattleOnlyForm,
      },
      learnset,
    });
  }

  // Sort roster in national dex order (dataset order is already dex order),
  // keeping base form before its forms.
  pokemonOut.sort((a, b) => a.dexNum - b.dexNum || (a.id === a.baseSpecies ? -1 : 0) - (b.id === b.baseSpecies ? -1 : 0));

  // --- Build moves --------------------------------------------------------
  // Only moves that appear in at least one resolved Champions learnset.
  const movesOut = {};
  const moveOrder = [
    ...roster.moves.filter((id) => usedMoves.has(id)),
    ...[...usedMoves].filter((id) => !roster.moves.includes(id)),
  ];
  for (const moveId of moveOrder) {
    const m = mergedMoves.get(moveId);
    if (!m) continue;
    const text = textForBase(movesText, moveId, ["name", "desc", "shortDesc"]);
    const names = {};
    const descs = {};
    for (const lang of LANG_KEYS) {
      const entry = text[lang] || text.en || {};
      names[lang] = entry.name || moveId;
      descs[lang] = cleanDesc(entry.desc ?? entry.shortDesc ?? "");
    }
    // Fill blank translations of generic descriptions (e.g. "No additional
    // effect." in es) without overwriting text the dataset already provides.
    for (const [lang, map] of Object.entries(DESC_OVERRIDES)) {
      if (!descs[lang] && map[descs.en]) descs[lang] = map[descs.en];
    }
    // Move-specific corrections (e.g. Ice Shard's +1 priority wording).
    const descOverride = MOVE_DESC_OVERRIDES[englishSlug(names.en)];
    if (descOverride) {
      for (const lang of LANG_KEYS) {
        if (descOverride[lang]) descs[lang] = descOverride[lang];
      }
    }
    movesOut[moveId] = {
      id: moveId,
      type: m.type,
      category: m.category,
      power: m.power ?? 0,
      accuracy: m.accuracy ?? null,
      pp: m.pp ?? null,
      priority: m.priority ?? 0,
      target: m.target || null,
      contact: !!m.contact,
      classification: m.classification || [],
      names,
      descs,
    };
  }

  // --- Build abilities ----------------------------------------------------
  const abilitiesOut = {};
  for (const abilityId of roster.abilities) {
    const base = baseAbilities.find((a) => a.id === abilityId) || { id: abilityId };
    const text = textForBase(abilitiesText, abilityId, ["name", "desc", "shortDesc"]);
    const names = {};
    const descs = {};
    for (const lang of LANG_KEYS) {
      const entry = text[lang] || text.en || {};
      names[lang] = entry.name || abilityId;
      descs[lang] = cleanDesc(entry.desc ?? entry.shortDesc ?? "");
    }
    abilitiesOut[abilityId] = {
      id: abilityId,
      tags: base.tags || [],
      names,
      descs,
    };
  }

  // --- Build items --------------------------------------------------------
  const itemsOut = {};
  for (const itemId of roster.items) {
    const base = mergedItems.get(itemId) || { id: itemId };
    const text = textForBase(itemsText, itemId, ["name", "desc", "shortDesc"]);
    const names = {};
    const descs = {};
    for (const lang of LANG_KEYS) {
      const entry = text[lang] || text.en || {};
      names[lang] = entry.name || itemId;
      descs[lang] = cleanDesc(entry.desc ?? entry.shortDesc ?? "");
    }
    itemsOut[itemId] = {
      id: itemId,
      category: base.category || "other",
      battleCategories: base.battleCategories || [],
      names,
      descs,
    };
  }

  // --- Battle states ------------------------------------------------------
  const battleStatesRaw = await readJson(path.join(data, "battle-states.json"));
  const battleStatesOut = {};
  for (const state of battleStatesRaw) {
    const text = textForBase(battleStatesText, state.id, ["name", "desc"]);
    const names = {};
    const descs = {};
    for (const lang of LANG_KEYS) {
      const entry = text[lang] || text.en || {};
      names[lang] = entry.name || state.id;
      descs[lang] = cleanDesc(entry.desc ?? "");
    }
    battleStatesOut[state.id] = { id: state.id, names, descs };
  }

  // --- Natures ------------------------------------------------------------
  const naturesOut = {};
  for (const nature of baseNatures) {
    const text = textForBase(naturesText, nature.id, ["name"]);
    const names = {};
    for (const lang of LANG_KEYS) names[lang] = text[lang]?.name || text.en?.name || nature.id;
    naturesOut[nature.id] = {
      id: nature.id,
      names,
      up: nature.raises || null,
      down: nature.lowers || null,
    };
  }

  // --- Meta ---------------------------------------------------------------
  const latestReg = regulationMeta[regulationMeta.length - 1];
  const meta = {
    generatedAt: new Date().toISOString(),
    source: {
      repo: REPO,
      url: SOURCE_URL,
      license: "MIT",
      version: sourceVersion,
    },
    latestRegulation: latestReg.id,
    regulations: regulationMeta,
    counts: {
      pokemon: pokemonOut.length,
      moves: Object.keys(movesOut).length,
      abilities: Object.keys(abilitiesOut).length,
      items: Object.keys(itemsOut).length,
      battleStates: Object.keys(battleStatesOut).length,
      natures: Object.keys(naturesOut).length,
    },
  };

  const outDir = path.join(process.cwd(), "public", "champions");
  await fs.mkdir(outDir, { recursive: true });
  const writes = {
    "meta.json": meta,
    "pokemon.json": pokemonOut,
    "moves.json": movesOut,
    "abilities.json": abilitiesOut,
    "items.json": itemsOut,
    "battle_states.json": battleStatesOut,
    "natures.json": naturesOut,
  };
  for (const [name, value] of Object.entries(writes)) {
    await fs.writeFile(path.join(outDir, name), JSON.stringify(value));
    console.log(`Wrote public/champions/${name}`);
  }

  // Preserve the upstream MIT license alongside the derived data.
  try {
    const license = await fs.readFile(path.join(dataDir, "LICENSE"), "utf8");
    await fs.writeFile(path.join(outDir, "LICENSE.txt"), license);
  } catch {
    // License file missing from a custom checkout; not fatal.
  }

  // Reuse the Champions descriptions in the shared Pokédex datasets.
  await mergeChampionsTextIntoPokedex(abilitiesOut, movesOut);

  console.log(
    `Done: ${meta.counts.pokemon} Pokémon, ${meta.counts.moves} moves, ${meta.counts.abilities} abilities, ${meta.counts.items} items, ${meta.counts.battleStates} battle states (${latestReg.label}, ${latestReg.count} legal).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
