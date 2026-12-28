// MetaRoll usage-data integration for the Pokémon Champions companion.
//
// Data source: https://metaroll.app/api/v1 — the official Pokémon Champions
// ranked doubles ladder (static JSON, no API key, CORS-open). It exposes:
//   ranking.json          ranked ladder (rank, previousRank, top nature/speed SP)
//   megas.json            which ranked Pokémon use a Mega forme / stone and how often
//   pokemon/{id}.json     moves, items, abilities, natures, SP spreads, teammates, matchups
// Every response repeats season / capturedAt / attribution metadata.
//
// Attribution is required by MetaRoll when its data is displayed; components
// showing usage stats link back to https://metaroll.app. Fetch promises are
// cached at module level (failures evicted so Retry works), which keeps the
// Meta tab and detail-view usage panel from re-requesting the same files.

export const METAROLL_BASE = "https://metaroll.app/api/v1";
export const METAROLL_URL = "https://metaroll.app";

// Our roster ids come from pokepc/dataset; MetaRoll uses Showdown-style ids.
// Most match directly, but these species use different slugs.
const METAROLL_ID_ALIASES = {
  mrmime: "mr-mime",
  mrrime: "mr-rime",
  porygonz: "porygon-z",
  kommoo: "kommo-o",
  maushold: "maushold-four",
  "tauros-paldea": "tauros-paldea-combat",
  "tauros-paldea-fire": "tauros-paldea-blaze",
  "tauros-paldea-water": "tauros-paldea-aqua",
};

// Mega forms are folded into their base species' ladder entry; megas.json maps
// Showdown forme names back to base ids. These two roster ids do not share the
// Showdown forme slug, so map them explicitly.
const MEGA_TARGETS = {
  "floette-eternal-mega": { metaId: "floette-eternal", formeSlug: "floette-mega" },
  "tatsugiri-mega": { metaId: "tatsugiri", formeSlug: "tatsugiri-curly-mega" },
};

const REQUEST_CACHE = new Map();

function cachedRequest(key, loader) {
  if (!REQUEST_CACHE.has(key)) {
    const promise = Promise.resolve()
      .then(loader)
      .catch((err) => {
        REQUEST_CACHE.delete(key);
        throw err;
      });
    REQUEST_CACHE.set(key, promise);
  }
  return REQUEST_CACHE.get(key);
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`MetaRoll HTTP ${res.status}`);
  return res.json();
}

const DATE_LOCALES = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  ja: "ja-JP",
  ko: "ko-KR",
  "zh-hans": "zh-CN",
  "zh-hant": "zh-TW",
};

export function formatMetarollDate(iso, language) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(DATE_LOCALES[language] || "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return String(iso).slice(0, 10);
  }
}

export function formatPercent(value) {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return `${Number(value).toFixed(1)}%`;
}

export function showdownSlug(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Compact slug used by pokepc/dataset ids for moves, abilities and items
// (e.g. "Hyper Voice" -> "hypervoice", "King's Shield" -> "kingsshield").
export function compactSlug(name) {
  return String(name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Ladder ranking + mega usage overview, shared by the Meta tab and the detail
// view's usage panel.
export function fetchMetarollOverview() {
  return cachedRequest("overview", async () => {
    const [ranking, megas] = await Promise.all([
      fetchJson(`${METAROLL_BASE}/ranking.json`),
      fetchJson(`${METAROLL_BASE}/megas.json`),
    ]);
    return {
      ...ranking,
      entries: ranking.entries || [],
      rankedIds: new Set((ranking.entries || []).map((entry) => entry.id)),
      megas: megas.entries || [],
    };
  });
}

// Full usage breakdown for one ranked entry. Returns null on 404 instead of
// throwing so the caller can show the "not ranked" state.
export function fetchMetarollPokemon(metaId) {
  const url = `${METAROLL_BASE}/pokemon/${encodeURIComponent(metaId)}.json`;
  return cachedRequest(url, async () => {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`MetaRoll HTTP ${res.status}`);
    return res.json();
  });
}

// Maps a roster Pokémon to the MetaRoll ladder entry it belongs to.
// `rankedIds` (from the overview) lets us fall back from cosmetic/female/
// battle-only forms to the base species only when the exact id isn't ranked.
// Returns { metaId, formeSlug, isMega } or null when the Pokémon has no ladder
// entry (or, once the overview is loaded, isn't ranked).
export function resolveMetarollTarget(pokemon, rankedIds) {
  if (!pokemon) return null;

  const isRanked = (id) => !rankedIds || rankedIds.has(id);

  if (MEGA_TARGETS[pokemon.id]) {
    const special = MEGA_TARGETS[pokemon.id];
    return { metaId: special.metaId, formeSlug: special.formeSlug, isMega: true };
  }

  if (pokemon.category === "mega") {
    const baseId = METAROLL_ID_ALIASES[pokemon.baseSpecies] || pokemon.baseSpecies;
    if (!isRanked(baseId)) return null;
    return { metaId: baseId, formeSlug: pokemon.id, isMega: true };
  }

  const alias = METAROLL_ID_ALIASES[pokemon.id];
  if (alias) {
    return isRanked(alias) ? { metaId: alias, formeSlug: null, isMega: false } : null;
  }

  if (isRanked(pokemon.id)) {
    return { metaId: pokemon.id, formeSlug: null, isMega: false };
  }

  // Cosmetic / female / battle-only forms share the base species' ladder entry
  // when they are not tracked separately (directly matched ids already won above).
  if (pokemon.baseSpecies && pokemon.baseSpecies !== pokemon.id) {
    const baseId = METAROLL_ID_ALIASES[pokemon.baseSpecies] || pokemon.baseSpecies;
    const sharedForm =
      pokemon.flags?.battleOnly ||
      pokemon.flags?.female ||
      pokemon.flags?.cosmetic ||
      pokemon.id.endsWith("-f");
    if (sharedForm && isRanked(baseId)) {
      return { metaId: baseId, formeSlug: null, isMega: false };
    }
  }

  return null;
}

// Mega-usage row (stone + share of the base species' ranked sets) for a mega
// target, if present in megas.json.
export function getMegaUsage(megas, target) {
  if (!target?.isMega || !target.formeSlug) return null;
  return (
    (megas || []).find(
      (entry) => showdownSlug(entry.forme) === target.formeSlug && entry.id === target.metaId
    ) || null
  );
}

// Reverse lookup from MetaRoll ladder ids to roster Pokémon, used by the Meta
// tab so each ranked entry can show its sprite, localized name and open the
// roster detail view. Prefers standard forms when several roster entries map
// to the same ladder entry.
export function buildRosterLookup(pokemon, rankedIds) {
  const priority = (p) => {
    if (p.category === "base") return 0;
    if (p.category === "regional") return 1;
    return 2;
  };
  const map = new Map();
  for (const p of pokemon || []) {
    const target = resolveMetarollTarget(p, rankedIds);
    if (!target || target.isMega) continue;
    if (rankedIds && !rankedIds.has(target.metaId)) continue;
    const current = map.get(target.metaId);
    if (!current || priority(p) < priority(current)) map.set(target.metaId, p);
  }
  return map;
}
