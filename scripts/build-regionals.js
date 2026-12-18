import fs from "fs/promises";

// Builds public/regional_forms.json: one-time enrichment attaching every
// regional variant (Alolan / Galarian / Hisuian / Paldean) to its own full
// Pokédex entry, keyed off PokeAPI's /pokemon varieties. These forms are NOT
// top-level pokedex.json entries (which stays at the 1025 national species),
// so they are loaded separately by:
//   - src/pages/pokedex/[id].astro (builds their detail pages)
//   - src/components/Dex.jsx (lets search find them in the Pokédex grid)
//
// Also merges any missing regional-form abilities into public/abilities.json.
//
// Run after PokeAPI changes or to refresh regional data:
//   node scripts/build-regionals.js

const BASE_URL = "https://pokeapi.co/api/v2";
const REGIONAL_SUFFIXES = ["alola", "galar", "hisui", "paldea"];

// Cosmetic / battle-only forms that shouldn't show up as their own regional
// Pokémon in the Dex or search.
const EXCLUDED_FORMS = new Set([
  "raticate-totem-alola",
  "pikachu-alola-cap",
  "darmanitan-galar-zen",
]);

async function fetchJSON(url) {
  const res = await fetch(url, { headers: { "User-Agent": "pokevisa-build" } });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return res.json();
}

// Prevent hammering the API with hundreds of simultaneous requests.
async function mapLimit(array, limit, asyncFn) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < array.length) {
      const current = index++;
      results[current] = await asyncFn(array[current]);
    }
  }

  await Promise.all(Array.from({ length: limit }, () => worker()));
  return results;
}

function regionalSuffix(slug) {
  const parts = (slug || "").split("-");
  return REGIONAL_SUFFIXES.find((suffix) => parts.includes(suffix)) || null;
}

const REGION_L10N = {
  alola: {
    en: "Alolan", fr: "d’Alola", de: "Alola", es: "de Alola",
    it: "di Alola", ja: "アローラ", ko: "알로라",
    "zh-hans": "阿罗拉", "zh-hant": "阿羅拉", romaji: "Alola",
  },
  galar: {
    en: "Galarian", fr: "de Galar", de: "Galar", es: "de Galar",
    it: "di Galar", ja: "ガラル", ko: "가라르",
    "zh-hans": "伽勒尔", "zh-hant": "伽勒爾", romaji: "Galar",
  },
  hisui: {
    en: "Hisuian", fr: "de Hisui", de: "Hisui", es: "de Hisui",
    it: "di Hisui", ja: "ヒスイ", ko: "히스이",
    "zh-hans": "洗翠", "zh-hant": "洗翠", romaji: "Hisui",
  },
  paldea: {
    en: "Paldean", fr: "de Paldea", de: "Paldea", es: "de Paldea",
    it: "di Paldea", ja: "パルデア", ko: "팔데아",
    "zh-hans": "帕底亚", "zh-hant": "帕底亞", romaji: "Paldea",
  },
};

// Hand-localized Paldean Tauros breed names: PokeAPI's form endpoint only
// carries en/fr/de for some newer forms, so fill the remaining languages.
const TAUROS_BREEDS = {
  "tauros-paldea-combat-breed": {
    en: "Paldean Tauros (Combat Breed)",
    fr: "Tauros de Paldea Race Combative",
    de: "Paldea Tauros (Kampfrasse)",
    es: "Tauros de Paldea (Raza Combatiente)",
    "es-419": "Tauros de Paldea (Raza Combatiente)",
    it: "Tauros di Paldea (Razza Combattente)",
    ja: "パルデアのケンタロス（コンバット種）",
    "ja-hrkt": "パルデアのケンタロス（コンバットしゅ）",
    "ja-roma": "Paldea no Kentauros (Combat)",
    ko: "팔데아 켄타로스 (컴뱃종)",
    "zh-hans": "帕底亚肯泰罗（斗战种）",
    "zh-hant": "帕底亞肯泰羅（鬥戰種）",
  },
  "tauros-paldea-blaze-breed": {
    en: "Paldean Tauros (Blaze Breed)",
    fr: "Tauros de Paldea Race Flamboyante",
    de: "Paldea Tauros (Feuerrasse)",
    es: "Tauros de Paldea (Raza Ígnea)",
    "es-419": "Tauros de Paldea (Raza Ígnea)",
    it: "Tauros di Paldea (Razza Fiammante)",
    ja: "パルデアのケンタロス（ブレイズ種）",
    "ja-hrkt": "パルデアのケンタロス（ブレイズしゅ）",
    "ja-roma": "Paldea no Kentauros (Blaze)",
    ko: "팔데아 켄타로스 (블레이즈종)",
    "zh-hans": "帕底亚肯泰罗（火炽种）",
    "zh-hant": "帕底亞肯泰羅（火熾種）",
  },
  "tauros-paldea-aqua-breed": {
    en: "Paldean Tauros (Aqua Breed)",
    fr: "Tauros de Paldea Race Aquatique",
    de: "Paldea Tauros (Wasserrasse)",
    es: "Tauros de Paldea (Raza Acuática)",
    "es-419": "Tauros de Paldea (Raza Acuática)",
    it: "Tauros di Paldea (Razza Acquatica)",
    ja: "パルデアのケンタロス（アクア種）",
    "ja-hrkt": "パルデアのケンタロス（アクアしゅ）",
    "ja-roma": "Paldea no Kentauros (Aqua)",
    ko: "팔데아 켄타로스 (아쿠아종)",
    "zh-hans": "帕底亚肯泰罗（水澜种）",
    "zh-hant": "帕底亞肯泰羅（水瀾種）",
  },
};

function constructLocalizedName(baseName, form, lang) {
  const loc = REGION_L10N[form];
  if (!loc) return baseName;
  switch (lang) {
    case "en":
      return `${loc.en} ${baseName}`;
    case "fr":
      return `${baseName} ${loc.fr}`;
    case "es":
    case "es-419":
      return `${baseName} ${loc.es}`;
    case "de":
      return `${loc.de} ${baseName}`;
    case "it":
      return `${baseName} ${loc.it}`;
    case "ja":
    case "ja-hrkt":
      return `${loc.ja}の${baseName}`;
    case "ja-roma":
      return `${loc.romaji} ${baseName}`;
    case "ko":
      return `${loc.ko} ${baseName}`;
    case "zh-hans":
      return `${loc["zh-hans"]}${baseName}`;
    case "zh-hant":
      return `${loc["zh-hant"]}${baseName}`;
    default:
      return `${loc.en} ${baseName}`;
  }
}

// Build the localized name map for a regional form: prefer PokeAPI's
// pokemon-form localized names, then fill every language in speciesRes.names
// with the proper regional construction (e.g. "Slowbro de Galar", "ガラルのヤドラン").
function buildRegionalNames(speciesNames, formNames, form, slug) {
  if (TAUROS_BREEDS[slug]) {
    const names = {};
    for (const lang of Object.keys(speciesNames)) {
      names[lang] =
        TAUROS_BREEDS[slug][lang] ||
        formNames[lang] ||
        constructLocalizedName(speciesNames[lang], form, lang);
    }
    for (const [lang, name] of Object.entries(TAUROS_BREEDS[slug])) {
      if (!(lang in names)) names[lang] = name;
    }
    return names;
  }

  const names = {};
  for (const [lang, baseName] of Object.entries(speciesNames)) {
    names[lang] =
      formNames?.[lang] || constructLocalizedName(baseName, form, lang);
  }
  for (const [lang, name] of Object.entries(formNames || {})) {
    if (!(lang in names)) names[lang] = name;
  }
  return names;
}

// Reuse the base species' known moves organization logic.
const versionPriority = [
  "scarlet-violet", "legends-z-a", "legends-arceus", "brilliant-diamond-and-shining-pearl",
  "sword-shield", "ultra-sun-ultra-moon", "sun-moon",
  "omega-ruby-alpha-sapphire", "x-y", "black-2-white-2", "black-white",
  "heartgold-soulsilver", "platinum", "diamond-pearl",
  "fire-red-leaf-green", "ruby-sapphire", "crystal", "gold-silver",
  "yellow", "red-blue",
];

function pickLatestVersion(details) {
  for (const vg of versionPriority) {
    const found = details.find((d) => d.version_group.name === vg);
    if (found) return found;
  }
  return details[0];
}

function organizeMoves(moves) {
  const levelUp = [];
  const tm = [];
  const egg = [];
  const tutor = [];

  for (const m of moves) {
    const detail = pickLatestVersion(m.version_group_details);
    if (!detail) continue;
    const method = detail.move_learn_method.name;
    const moveName = m.move.name;
    if (method === "level-up") {
      levelUp.push({ name: moveName, level: detail.level_learned_at });
    } else if (method === "machine") {
      tm.push(moveName);
    } else if (method === "egg") {
      egg.push(moveName);
    } else if (method === "tutor") {
      tutor.push(moveName);
    }
  }

  levelUp.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  return { levelUp, tm, egg, tutor };
}

async function buildAbilityJSON(abilityNames) {
  const abilityData = await mapLimit(Array.from(abilityNames), 20, async (name) => {
    const res = await fetchJSON(`${BASE_URL}/ability/${name}`);
    const names = {};
    for (const n of res.names || []) names[n.language.name] = n.name;
    const effectEntries = {};
    for (const e of res.effect_entries || []) {
      effectEntries[e.language.name] = {
        effect: e.effect,
        short_effect: e.short_effect,
      };
    }
    return { name, names, effect_entries: effectEntries };
  });

  const abilities = {};
  for (const ability of abilityData) {
    abilities[ability.name] = {
      ...ability.names,
      effect_entries: ability.effect_entries,
    };
  }
  return abilities;
}

// If a regional form isn't present in its base species' evolution chart
// (PokeAPI doesn't attach all varieties to evolution chains), connect it to a
// same-form pre-evolution when one exists (e.g. darumaka-galar →
// darmanitan-galar-standard), and add its own node so the details page can
// highlight the current form.
function buildRegionalEvolutionChart(baseChart, regional) {
  const chart = JSON.parse(JSON.stringify(baseChart || []));
  if (chart.some((node) => node.name === regional.slug)) return chart;

  const sameFormEvo = chart.find(
    (node) =>
      node.form === regional.form &&
      (node.evolvesTo || []).some((evo) => !regionalSuffix(evo.name))
  );
  const target = sameFormEvo?.evolvesTo?.find((evo) => !regionalSuffix(evo.name));
  if (target) {
    target.name = regional.slug;
    target.id = regional.id;
    target.form = regional.form;
    chart.push({
      name: regional.slug,
      stage: (sameFormEvo.stage || 1) + 1,
      id: regional.id,
      form: regional.form,
    });
  }
  return chart;
}

async function main() {
  const pokedex = JSON.parse(await fs.readFile("public/pokedex.json", "utf-8"));
  const bySlug = new Map(pokedex.map((p) => [p.slug, p]));

  const all = await fetchJSON(`${BASE_URL}/pokemon?limit=100000`);
  const regionalRefs = all.results.filter(
    (p) =>
      regionalSuffix(p.name) &&
      !EXCLUDED_FORMS.has(p.name)
  );

  console.log(`Fetching ${regionalRefs.length} regional forms...`);

  const forms = await mapLimit(regionalRefs, 10, async (ref) => {
    const pokemon = await fetchJSON(ref.url);
    const species = await fetchJSON(pokemon.species.url);
    const formRes = pokemon.forms?.[0] ? await fetchJSON(pokemon.forms[0].url) : {};

    const suffix = regionalSuffix(pokemon.name);
    const formNames = Object.fromEntries(
      (formRes.names || []).map((n) => [n.language.name, n.name])
    );
    const speciesNames = Object.fromEntries(
      (species.names || []).map((n) => [n.language.name, n.name])
    );
    const names = buildRegionalNames(speciesNames, formNames, suffix, pokemon.name);

    const defaultVariety =
      species.varieties?.find((v) => v.is_default)?.pokemon?.name ||
      species.name;
    const baseEntry = bySlug.get(defaultVariety) || bySlug.get(species.name);

    const genus =
      species.genera?.find((g) => g.language.name === "en")?.genus ?? null;
    const genderRate = species.gender_rate;
    let gender = null;
    if (genderRate === -1) gender = "Genderless";
    else if (genderRate === 0) gender = "100% Male / 0% Female";
    else if (genderRate === 8) gender = "0% Male / 100% Female";
    else if (genderRate != null) {
      const femalePct = (genderRate / 8) * 100;
      gender = `${100 - femalePct}% Male / ${femalePct}% Female`;
    }

    const regional = {
      id: pokemon.id,
      slug: pokemon.name,
      form: suffix,
      names,
      sprite:
        pokemon.sprites.other?.home?.front_default ||
        pokemon.sprites.other?.["official-artwork"]?.front_default ||
        pokemon.sprites.front_default,
      types: pokemon.types.map((t) => t.type.name),
      height: pokemon.height,
      weight: pokemon.weight,
      abilities: pokemon.abilities.map((a) => ({
        name: a.ability.name,
        hidden: a.is_hidden,
      })),
      baseStats: pokemon.stats.map((s) => ({
        name: s.stat.name,
        value: s.base_stat,
        effort: s.effort,
      })),
      baseExperience: pokemon.base_experience,
      genus,
      generation: species.generation?.name ?? null,
      color: species.color?.name ?? null,
      habitat: species.habitat?.name ?? null,
      legendary: species.is_legendary,
      mythical: species.is_mythical,
      evolution:
        baseEntry?.evolution ?? {
          chainId: Number(
            (species.evolution_chain?.url || "").match(/\/evolution-chain\/(\d+)\//)?.[1] ?? 0
          ),
          stage: "unique",
        },
      evolutionChart: buildRegionalEvolutionChart(
        baseEntry?.evolutionChart,
        { slug: pokemon.name, id: pokemon.id, form: suffix }
      ),
      evYield: pokemon.stats
        .filter((s) => s.effort > 0)
        .map((s) => ({ name: s.stat.name, value: s.effort })),
      catchRate: species.capture_rate,
      baseFriendship: species.base_happiness,
      growthRate: species.growth_rate?.name ?? null,
      eggGroups: species.egg_groups?.map((g) => g.name) ?? [],
      gender,
      eggCycles: species.hatch_counter,
      pokedexNumbers:
        species.pokedex_numbers?.map((n) => ({
          entry: n.entry_number,
          pokedex: n.pokedex.name,
        })) ?? [],
      flavorTexts: (species.flavor_text_entries || [])
        .filter((f) => f.language.name === "en")
        .map((f) => ({
          text: f.flavor_text.replace(/[\n\r\f]+/g, " "),
          version: f.version.name,
        })),
      moves: organizeMoves(pokemon.moves || []),
    };

    return regional;
  });

  // Keep stable order by national / form id.
  const regionals = forms.filter(Boolean).sort((a, b) => a.id - b.id);

  await fs.mkdir("public", { recursive: true });
  await fs.writeFile(
    "public/regional_forms.json",
    JSON.stringify(regionals, null, 2)
  );
  console.log(`Wrote ${regionals.length} regional forms`);

  // Merge regional-only abilities into abilities.json (only missing keys).
  let abilities = {};
  try {
    abilities = JSON.parse(await fs.readFile("public/abilities.json", "utf-8"));
  } catch {}

  const abilityNames = new Set(
    regionals.flatMap((p) => p.abilities.map((a) => a.name))
  );
  const missing = [...abilityNames].filter((name) => !abilities[name]);
  if (missing.length > 0) {
    console.log(`Fetching ${missing.length} regional abilities...`);
    const newAbilities = await buildAbilityJSON(missing);
    abilities = { ...abilities, ...newAbilities };
    await fs.writeFile("public/abilities.json", JSON.stringify(abilities, null, 2));
    console.log(`Merged ${Object.keys(newAbilities).length} abilities`);
  } else {
    console.log("All regional abilities already present in abilities.json");
  }

  console.log("Done!");
}

main().catch(console.error);
