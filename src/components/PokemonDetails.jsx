import { useState, useEffect, useRef } from "react";
import { capitalize } from "../utils/capitalize";
import { formatDexEntryNumber } from "../utils/dexentrynumber";
import { getLanguage, subscribe } from "../stores/language";
import { t, getStatLabel } from "../stores/translations";
import LanguageSelector from "./LanguageSelector";
import PokeTypeBadge from "./PokeTypeBadge";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { ClickTooltip } from "@/components/ui/click-tooltip";

const typeChart = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2, grass: 0.5, electric: 2, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { grass: 2, electric: 0.5, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5, poison: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, bug: 0.5, ghost: 2, dark: 0.5, fairy: 0.5, steel: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, poison: 0.5, fighting: 2, dragon: 2, dark: 2, steel: 0.5 },
};

const languageNames = {
  "ja-hrkt": "Japanese (Hiragana)",
  "ja-roma": "Japanese (Romaji)",
  ko: "Korean",
  "zh-hant": "Chinese (Traditional)",
  fr: "French",
  de: "German",
  es: "Spanish",
  it: "Italian",
  en: "English",
  ja: "Japanese",
  "zh-hans": "Chinese (Simplified)",
  "es-419": "Spanish (Latin America)",
};

const pokedexNames = {
  national: "National",
  kanto: "Kanto",
  "original-johto": "Johto",
  "updated-johto": "Johto",
  hoenn: "Hoenn",
  "original-sinnoh": "Sinnoh",
  "extended-sinnoh": "Sinnoh",
  unova: "Unova",
  "original-unova": "Unova",
  "kalos-central": "Kalos Central",
  "kalos-coastal": "Kalos Coastal",
  "kalos-mountain": "Kalos Mountain",
  "original-alola": "Alola",
  "original-melemele": "Alola Melemele",
  "original-akala": "Alola Akala",
  "original-ulaula": "Alola Ula'ula",
  "original-poni": "Alola Poni",
  "updated-alola": "Alola",
  "updated-melemele": "Alola Melemele",
  "updated-akala": "Alola Akala",
  "updated-ulaula": "Alola Ula'ula",
  "updated-poni": "Alola Poni",
  "letsgo-kanto": "Let's Go Kanto",
  galar: "Galar",
  "isle-of-armor": "Isle of Armor",
  "crown-tundra": "Crown Tundra",
  hisui: "Hisui",
  paldea: "Paldea",
  kitakami: "Kitakami",
  blueberry: "Blueberry",
  "lumiose-city": "Lumiose City",
  "conquest-gallery": "Conquest Gallery",
  champions: "Champions",
};

const versionToGen = {
  red: "I", blue: "I", yellow: "I",
  gold: "II", silver: "II", crystal: "II",
  ruby: "III", sapphire: "III", emerald: "III", firered: "III", leafgreen: "III",
  diamond: "IV", pearl: "IV", platinum: "IV", heartgold: "IV", soulsilver: "IV",
  black: "V", white: "V", "black-2": "V", "white-2": "V",
  x: "VI", y: "VI", "omega-ruby": "VI", "alpha-sapphire": "VI",
  sun: "VII", moon: "VII", "ultra-sun": "VII", "ultra-moon": "VII",
  "letsgo-pikachu": "VII", "letsgo-eevee": "VII",
  sword: "VIII", shield: "VIII", "brilliant-diamond": "VIII", "shining-pearl": "VIII",
  "legends-arceus": "VIII",
  scarlet: "IX", violet: "IX", "the-teal-mask": "IX", "the-indigo-disk": "IX",
};

const allTypes = Object.keys(typeChart);

function getEffectiveness(types) {
  return allTypes.map((attackType) => {
    let multiplier = 1;
    for (const defType of types) {
      const chart = typeChart[attackType];
      if (chart && chart[defType] !== undefined) {
        multiplier *= chart[defType];
      }
    }
    return { type: attackType, multiplier };
  });
}

function formatMoveName(name) {
  return name.split("-").map((w) => capitalize(w)).join(" ");
}

// Cycle a sort key: off → ascending → descending → off → … Active keys all
// apply; their priority is fixed (see makeMoveComparator), so click order never
// decides which criterion is primary.
function cycleSortKey(state, key) {
  const current = state[key];
  if (current === undefined) return { ...state, [key]: "asc" };
  if (current === "asc") return { ...state, [key]: "desc" };
  const next = { ...state };
  delete next[key];
  return next;
}

// Fixed priority for combined sorts: type groups first, then power, then level
// or A-Z — so every active key contributes and the result is click-order agnostic.
const SORT_PRIORITY = ["type", "power", "level", "alpha"];

// Build a multi-key comparator: iterate active keys in fixed-priority order,
// using the first non-zero comparison. Each key's direction (asc/desc) comes
// from the sort state.
function makeMoveComparator(sortState, moveData) {
  const nameOf = (m) => (typeof m === "string" ? m : m.name);
  const dir = (key) => (sortState[key] === "desc" ? -1 : 1);
  const comparators = {
    level: (a, b) => (a.level - b.level) * dir("level"),
    alpha: (a, b) => nameOf(a).localeCompare(nameOf(b)) * dir("alpha"),
    type: (a, b) =>
      (moveData?.[nameOf(a)]?.type || "").localeCompare(moveData?.[nameOf(b)]?.type || "") * dir("type"),
    power: (a, b) =>
      ((moveData?.[nameOf(a)]?.power ?? -1) - (moveData?.[nameOf(b)]?.power ?? -1)) * dir("power"),
  };
  const ordered = Object.keys(sortState).sort(
    (a, b) => SORT_PRIORITY.indexOf(a) - SORT_PRIORITY.indexOf(b)
  );
  return (a, b) => {
    for (const key of ordered) {
      const c = comparators[key]?.(a, b) ?? 0;
      if (c !== 0) return c;
    }
    return 0;
  };
}

function SortControls({ sort, onSort, options, language }) {
  const labels = { level: "Lv", alpha: "A-Z", type: t("Type", language), power: t("Power", language) };
  return (
    <div className="flex gap-1 mt-2">
      {options.map((s) => {
        const active = sort[s];
        return (
          <button
            key={s}
            onClick={() => onSort(cycleSortKey(sort, s))}
            title={
              active
                ? `Sorting ${active === "desc" ? "descending" : "ascending"}`
                : `Sort by ${labels[s]}`
            }
            className={`px-2 py-0.5 rounded text-xs font-bold ${
              active
                ? "bg-yellow-500/30 text-yellow-300"
                : "bg-slate-700/50 text-slate-400 hover:text-slate-200"
            }`}
          >
            {labels[s]} {active ? (active === "desc" ? "↓" : "↑") : ""}
          </button>
        );
      })}
    </div>
  );
}

function EffBadge({ multiplier }) {
  const label = multiplier === 0 ? "0×" : multiplier < 1 ? "½×" : multiplier === 1 ? "1×" : multiplier === 2 ? "2×" : "4×";
  const colors =
    multiplier === 0
      ? "bg-gray-700 text-gray-400"
      : multiplier < 1
        ? "bg-red-900/50 text-red-300"
        : multiplier === 1
          ? "bg-slate-700/50 text-slate-300"
          : multiplier <= 2
            ? "bg-green-900/50 text-green-300"
            : "bg-green-700/50 text-green-200";
  return <span className={`${colors} rounded px-2 py-0.5 text-xs font-mono font-bold`}>{label}</span>;
}

function MoveIcon({ name, moveData }) {
  const category = moveData?.[name]?.category;
  if (!category) return null;
  return (
    <img
      src={`https://img.pokemondb.net/images/icons/move-${category}.png`}
      alt={category}
      className="size-4 shrink-0 object-contain"
      title={category}
    />
  );
}

function moveName(name, language, moveData) {
  const names = moveData?.[name]?.names;
  if (names?.[language]) return names[language];
  return formatMoveName(name);
}

function moveEffect(name, language, moveData) {
  const effects = moveData?.[name]?.effect;
  if (!effects) return null;
  return effects[language] || effects.en || null;
}

const typeColor = {
  normal: "bg-gray-400", fire: "bg-orange-500", water: "bg-blue-500",
  electric: "bg-yellow-400", grass: "bg-green-500", ice: "bg-cyan-300",
  fighting: "bg-red-600", poison: "bg-purple-600", ground: "bg-amber-600",
  flying: "bg-indigo-400", psychic: "bg-pink-500", bug: "bg-lime-500",
  rock: "bg-yellow-700", ghost: "bg-purple-700", dragon: "bg-indigo-600",
  dark: "bg-gray-700", steel: "bg-gray-400", fairy: "bg-pink-400",
};

const typeBg = {
  normal: "bg-gray-400/20", fire: "bg-orange-500/20", water: "bg-blue-500/20",
  electric: "bg-yellow-400/20", grass: "bg-green-500/20", ice: "bg-cyan-300/20",
  fighting: "bg-red-600/20", poison: "bg-purple-600/20", ground: "bg-amber-600/20",
  flying: "bg-indigo-400/20", psychic: "bg-pink-500/20", bug: "bg-lime-500/20",
  rock: "bg-yellow-700/20", ghost: "bg-purple-700/20", dragon: "bg-indigo-600/20",
  dark: "bg-gray-700/20", steel: "bg-gray-400/20", fairy: "bg-pink-400/20",
};

function MoveTypeDot({ type }) {
  if (!type) return null;
  return (
    <span className={`inline-block size-2 rounded-full ${typeColor[type] || "bg-slate-500"}`} title={type} />
  );
}

function MoveTooltipContent({ name, moveData, language }) {
  const info = moveData?.[name];
  if (!info) return null;
  return (
    <TooltipContent className="max-w-xs bg-slate-700 text-slate-200 border border-slate-600 text-xs leading-relaxed p-3">
    <div className="space-y-2 divide-y divide-slate-700/50">
        <div className="flex items-center gap-2 text-slate-300">
          <PokeTypeBadge type={info.type} language={language} />
          <MoveIcon name={name} moveData={moveData} />
          {info.power != null && <span>{t("Power", language)}: {info.power}</span>}
          {info.accuracy != null && <span>{t("Accuracy", language)}: {info.accuracy}</span>}
          {info.pp != null && <span>PP: {info.pp}</span>}
        </div>
        {moveEffect(name, language, moveData) && (
          <p className="text-slate-400">{moveEffect(name, language, moveData)}</p>
        )}
      </div>
    </TooltipContent>
  );
}

function buildEvolutionChains(chart) {
  const nodeMap = {};
  for (const entry of chart) {
    nodeMap[entry.name] = { ...entry };
  }

  function walk(name, conditions) {
    const entry = nodeMap[name];
    if (!entry) return [];
    // `condition` carries every method of reaching this species (a conditions
    // array), so the chart can show all ways (e.g. Leafeon via mossy rocks
    // or a Leaf Stone).
    const current = { name: entry.name, id: entry.id, stage: entry.stage, condition: conditions };
    if (!entry.evolvesTo || entry.evolvesTo.length === 0) {
      return [[current]];
    }
    const chains = [];
    for (const evo of entry.evolvesTo) {
      // Skip regional-only evolutions with no conditions (e.g. base Linoone
      // → Obstagoon leaked from the Galarian chain in older pokedex.json data).
      if (!evo.conditions || evo.conditions.length === 0) continue;
      // Keep every distinct method but drop exact duplicates (e.g. Feebas →
      // Milotic lists the same Beauty level-up twice, Growlithe → Arcanine
      // has duplicate Fire Stone entries).
      const evoConditions = (evo.conditions || [])
        .filter((c, i, arr) =>
          i === arr.findIndex(o => formatCondition(o) === formatCondition(c))
        );
      // Collapse conditions that differ only by min_level (PokeAPI sometimes
      // lumps base and regional form conditions together, e.g. Cyndaquil→Quilava
      // level 14 vs level 17 for Hisuian).
      if (evoConditions.length > 1) {
        const keyOf = (c) => [c.trigger, c.item, c.heldItem, c.knownMove, c.knownMoveType, c.location, c.minHappiness, c.minAffection, c.timeOfDay, c.needsOverworldRain, c.partySpecies, c.partyType, c.relativePhysicalStats, c.tradeSpecies, c.gender, c.turnUpsideDown, c.minBeauty].join('|');
        const groups = new Map();
        for (const c of evoConditions) {
          const k = keyOf(c);
          if (!groups.has(k)) groups.set(k, []);
          groups.get(k).push(c);
        }
        evoConditions.length = 0;
        for (const group of groups.values()) {
          if (group.length > 1) group.sort((a, b) => (a.minLevel ?? Infinity) - (b.minLevel ?? Infinity));
          evoConditions.push(group[0]);
        }
      }
      const subChains = walk(evo.name, evoConditions);
      for (const sub of subChains) {
        chains.push([current, ...sub]);
      }
    }
    // If all evolvesTo entries were filtered out (regional-only leaks),
    // treat this node as terminal so its chain isn't lost.
    if (chains.length === 0) return [[current]];
    return chains;
  }

  const roots = chart.filter(e => e.stage === 1);
  const allChains = [];
  for (const root of roots) {
    allChains.push(...walk(root.name, null));
  }
  return allChains;
}

function formatCondition(cond) {
  if (!cond) return '';
  const { trigger, minLevel, item, heldItem, knownMove, knownMoveType, location, minHappiness, minAffection, needsOverworldRain, partySpecies, partyType, relativePhysicalStats, timeOfDay, tradeSpecies, gender, turnUpsideDown, minBeauty } = cond;

  const extras = [];
  if (minHappiness != null || minAffection != null) extras.push('high friendship');
  if (timeOfDay) extras.push(capitalize(timeOfDay));
  if (knownMove) extras.push(`knowing ${knownMove.split('-').map(w => capitalize(w)).join(' ')}`);
  if (knownMoveType) extras.push(`knowing ${capitalize(knownMoveType)} move`);
  if (location) extras.push(location.split('-').map(w => capitalize(w)).join(' '));
  if (partySpecies) extras.push(`with ${partySpecies.split('-').map(w => capitalize(w)).join(' ')} in party`);
  if (partyType) extras.push(`with ${capitalize(partyType)} type in party`);
  if (gender != null) extras.push(gender === 1 ? 'female only' : 'male only');
  if (needsOverworldRain) extras.push('in rain');
  if (relativePhysicalStats != null) {
    if (relativePhysicalStats === 1) extras.push('atk > def');
    else if (relativePhysicalStats === 0) extras.push('atk = def');
    else if (relativePhysicalStats === -1) extras.push('atk < def');
  }
  if (minBeauty != null) extras.push('high Beauty');
  if (turnUpsideDown) extras.push('upside down');

  if (trigger === 'level-up') {
    const label = minLevel != null ? `Lv. ${minLevel}` : 'Level up';
    return extras.length > 0 ? `${label} (${extras.join(', ')})` : label;
  }

  if (trigger === 'use-item' && item) {
    return item.split('-').map(w => capitalize(w)).join(' ');
  }

  if (trigger === 'trade') {
    const tradeParts = [];
    if (heldItem) tradeParts.push(`holding ${heldItem.split('-').map(w => capitalize(w)).join(' ')}`);
    if (tradeSpecies) tradeParts.push(`for ${tradeSpecies.split('-').map(w => capitalize(w)).join(' ')}`);
    if (item) tradeParts.push(`with ${item.split('-').map(w => capitalize(w)).join(' ')}`);
    return `Trade${tradeParts.length > 0 ? ` (${tradeParts.join(', ')})` : ''}`;
  }

  return trigger || '';
}

// Returns the item slug an evolution condition requires, when evolution is
// triggered by using an item or trading while holding/giving one. Used to show
// the item's sprite above the condition label in the evolution chart.
function conditionItem(cond) {
  if (!cond) return null;
  if (cond.trigger === 'use-item' && cond.item) return cond.item;
  if (cond.trigger === 'trade' && (cond.heldItem || cond.item)) return cond.heldItem || cond.item;
  return null;
}

// Renders a list of base stats as labelled bars plus a total row. Shared by
// the base form and each Mega Evolution form on the details page.
function StatRows({ stats, maxStat, language }) {
  const total = (stats || []).reduce((s, st) => s + st.value, 0);
  return (
    <div className="space-y-2">
      {(stats || []).map((stat) => {
        const pct = Math.min((stat.value / maxStat) * 100, 100);
        const barColor =
          stat.value >= 120
            ? "bg-green-500"
            : stat.value >= 90
              ? "bg-lime-500"
              : stat.value >= 60
                ? "bg-yellow-500"
                : stat.value >= 30
                  ? "bg-orange-500"
                  : "bg-red-500";
        return (
          <div key={stat.name} className="grid grid-cols-[6rem_2.5rem_1fr_2.5rem] items-center gap-2 text-sm">
            <span className="text-slate-300 font-medium text-right">
              {getStatLabel(stat.name, language)}
            </span>
            <span className="font-mono font-bold text-slate-200 text-right">{stat.value}</span>
            <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs text-slate-500">
              {(stat.effort || 0) > 0 ? `+${stat.effort}` : ""}
            </span>
          </div>
        );
      })}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-700/50 text-sm font-bold">
        <span className="text-slate-300">{t("Total", language)}</span>
        <span className="font-mono text-slate-200">{total}</span>
      </div>
    </div>
  );
}

// Display name of a mega form, e.g. "Charizard X" / "Mewtwo Y" / "Venusaur"
// (single-mega species carry no suffix). Uses the current language's name for
// the base species.
function megaLabel(mega, pokemon, language) {
  const base = capitalize(pokemon.names[language] || pokemon.names.en);
  return mega.suffix ? `${base} ${mega.suffix}` : base;
}

// Button label for a mega form: "Charizard X" / "Mewtwo Y", or just "Mega"
// when the mega shares the base species name (e.g. Venusaur → "Mega") so the
// switcher doesn't show two identical buttons.
function megaButtonLabel(mega, pokemon, language) {
  return mega.suffix ? megaLabel(mega, pokemon, language) : t("Mega", language);
}

// Label prefixed to a mega's abilities in the details sidebar. The page is
// already about the species, so use "Mega" (plus suffix, e.g. "Mega X")
// instead of repeating the Pokémon's name before the colon; the UI renders it
// uppercase with a shiny gradient.
function megaAbilityLabel(mega, language) {
  const base = t("Mega", language);
  return mega.suffix ? `${base} ${mega.suffix}` : base;
}

// Renders a Pokémon's type matchups grouped into six buckets (×4 / ×2 / ×1 /
// ½× / ¼× / 0×) so strengths and weaknesses are readable at a glance. Only
// buckets that have members are shown.
function EffectivenessRows({ types, language }) {
  const rows = getEffectiveness(types);
  const buckets = [
    { key: "Really Weak To", mult: "4×", color: "text-red-500", test: (m) => m === 4 },
    { key: "Weak To", mult: "2×", color: "text-orange-500", test: (m) => m === 2 },
    { key: "Neutral", mult: null, color: null, test: (m) => m === 1 },
    { key: "Resistant To", mult: "½×", color: "text-green-500", test: (m) => m === 0.5 },
    { key: "Very Resistant To", mult: "¼×", color: "text-blue-500", test: (m) => m === 0.25 },
    { key: "Immune", mult: "0×", color: "text-black", test: (m) => m === 0 },
  ];
  return (
    <div className="space-y-0">
      {buckets
        .map((bucket) => ({ ...bucket, members: rows.filter((e) => bucket.test(e.multiplier)) }))
        .filter((bucket) => bucket.members.length > 0)
        .map((bucket, i, visible) => (
          <div
            key={bucket.key}
            className={`flex flex-wrap items-center gap-2 py-2 ${
              i < visible.length - 1 ? "border-b border-slate-700" : ""
            }`}
          >
            <span className="w-40 shrink-0 text-sm font-semibold text-slate-300">
              {t(bucket.key, language)}
              {bucket.mult && (
                <span className={`${bucket.color} ml-1 font-mono text-base font-bold`}>{bucket.mult}</span>
              )}
            </span>
            <div className="flex-1 flex flex-wrap justify-center gap-1.5">
              {bucket.members.map((e) => (
                <PokeTypeBadge key={e.type} type={e.type} language={language} />
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}

export default function PokemonDetails({ pokemon, prevPokemon, nextPokemon }) {
  const [moveData, setMoveData] = useState(null);
  const [abilityData, setAbilityData] = useState(null);
  const [megaData, setMegaData] = useState(null);
  const [language, setLanguage] = useState(getLanguage());
  const [sortLevelUp, setSortLevelUp] = useState({ level: "asc" });
  const [sortTM, setSortTM] = useState({ alpha: "asc" });
  const [sortEgg, setSortEgg] = useState({ alpha: "asc" });
  const [sortTutor, setSortTutor] = useState({ alpha: "asc" });
  const [moveSearch, setMoveSearch] = useState("");

  // Form switcher for the sprite card: null = base form, otherwise the selected
  // mega. While spinning, the sprite plays a one-turn animation before swapping.
  const [selectedMega, setSelectedMega] = useState(null);
  const [spin, setSpin] = useState(false);
  const spinTimer = useRef(null);

  useEffect(() => () => clearTimeout(spinTimer.current), []);

  // Swap the displayed form, spinning the sprite mid-way through the change.
  function selectForm(mega) {
    if (spin || selectedMega === mega) return;
    setSpin(true);
    clearTimeout(spinTimer.current);
    spinTimer.current = setTimeout(() => {
      setSelectedMega(mega);
      setSpin(false);
    }, 300);
  }

  useEffect(() => subscribe(setLanguage), []);

  useEffect(() => {
    fetch("/moves.json")
      .then((r) => r.json())
      .then(setMoveData)
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/abilities.json")
      .then((r) => r.json())
      .then(setAbilityData)
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/megas.json")
      .then((r) => r.json())
      .then(setMegaData)
      .catch(() => {});
  }, []);

  // Mega Evolution forms for this species, keyed by national dex id (see
  // scripts/build-megas.js). Property access with the numeric id works because
  // JS coerces object keys to strings.
  const megas = megaData?.[pokemon.id] || [];

  // Forms (base + megas) grouped by distinct typing, so the Type Effectiveness
  // section renders one set of matchups per type-set (e.g. Charizard and
  // Charizard Y both Fire/Flying share a group instead of duplicating).
  const effectivenessGroups = [];
  const groupByTypes = new Map();
  const pushGroup = (label, types) => {
    const key = JSON.stringify(types);
    if (!groupByTypes.has(key)) {
      groupByTypes.set(key, { labels: [], types });
      effectivenessGroups.push(groupByTypes.get(key));
    }
    groupByTypes.get(key).labels.push(label);
  };
  pushGroup(capitalize(pokemon.names[language] || pokemon.names.en), pokemon.types);
  for (const mega of megas) pushGroup(megaLabel(mega, pokemon, language), mega.types);

  const flavorTextsByText = {};
  for (const ft of pokemon.flavorTexts || []) {
    const key = ft.text.replace(/\s+/g, " ").trim();
    if (!flavorTextsByText[key]) {
      flavorTextsByText[key] = { text: ft.text, versions: [] };
    }
    const gen = versionToGen[ft.version] || "?";
    if (!flavorTextsByText[key].versions.find((v) => v.gen === gen)) {
      flavorTextsByText[key].versions.push({ gen, names: [] });
    }
    const group = flavorTextsByText[key].versions.find((v) => v.gen === gen);
    if (!group.names.includes(ft.version)) {
      group.names.push(ft.version);
    }
  }

  const localDexEntries = (pokemon.pokedexNumbers || []).filter((n) => n.pokedex !== "national");

  // Move searcher: match the query against every move this Pokémon knows,
  // grouped by name and annotated with the method(s) it learns them by.
  const searchQuery = moveSearch.trim().toLowerCase();
  const moveSearchResults = searchQuery
    ? (() => {
        const byName = new Map();
        const add = (name, method, level) => {
          if (!byName.has(name)) byName.set(name, { name, methods: [] });
          const entry = byName.get(name);
          if (!entry.methods.some((m) => m.method === method && m.level === level)) {
            entry.methods.push(method === "level" ? { method, level } : { method });
          }
        };
        for (const m of pokemon.moves?.levelUp || []) add(m.name, "level", m.level);
        for (const name of pokemon.moves?.tm || []) add(name, "tm");
        for (const name of pokemon.moves?.egg || []) add(name, "egg");
        for (const name of pokemon.moves?.tutor || []) add(name, "tutor");
        return [...byName.values()]
          .filter(
            (e) =>
              e.name.toLowerCase().includes(searchQuery) ||
              (moveName(e.name, language, moveData) || "").toLowerCase().includes(searchQuery)
          )
          .sort((a, b) => a.name.localeCompare(b.name));
      })()
    : [];

  const maxStat = 255;

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      <nav className="space-y-2">
        <div className="flex items-center justify-between">
          <a
            href="/pokedex"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-700/60 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t("Back to Pokédex", language)}
          </a>
          <LanguageSelector />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1" />
          {prevPokemon && (
            <a
              href={`/pokedex/${prevPokemon.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-700/60 pr-3 pl-1 py-1 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            >
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${prevPokemon.id}.png`}
                alt=""
                className="size-8 object-contain"
              />
              <span className="hidden sm:inline">{capitalize(prevPokemon.names[language] || prevPokemon.names.en)}</span>
            </a>
          )}
          {nextPokemon && (
            <a
              href={`/pokedex/${nextPokemon.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-700/60 pl-3 pr-1 py-1 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            >
              <span className="hidden sm:inline">{capitalize(nextPokemon.names[language] || nextPokemon.names.en)}</span>
              <img
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${nextPokemon.id}.png`}
                alt=""
                className="size-8 object-contain"
              />
            </a>
          )}
        </div>
      </nav>

      {/* Row 1: Sprite + Name | Pokedex */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-700 bg-slate-800/60 p-8">
          <span className="text-sm font-mono text-slate-500">
            #{formatDexEntryNumber(pokemon.id)}
          </span>
          <img
            className={`size-48 object-contain ${spin ? "animate-spin3d" : ""}`}
            src={selectedMega?.sprite || pokemon.sprite}
            alt={selectedMega?.name || pokemon.names.en}
          />
          <h1 className="text-3xl font-bold">
            {selectedMega
              ? megaLabel(selectedMega, pokemon, language)
              : capitalize(pokemon.names[language] || pokemon.names.en)}
          </h1>
          <div className="flex flex-wrap justify-center gap-2">
            {(selectedMega?.types || pokemon.types).map((type) => (
              <PokeTypeBadge key={type} type={type} language={language} />
            ))}
          </div>
          {megas.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5">
              <button
                onClick={() => selectForm(null)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  selectedMega === null
                    ? "bg-yellow-600/40 text-yellow-200 ring-1 ring-yellow-500/60"
                    : "bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                }`}
              >
                {capitalize(pokemon.names[language] || pokemon.names.en)}
              </button>
              {megas.map((mega) => (
                <button
                  key={mega.name}
                  onClick={() => selectForm(mega)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    selectedMega === mega
                      ? "bg-yellow-600/40 text-yellow-200 ring-1 ring-yellow-500/60"
                      : "bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                  }`}
                >
                  {megaButtonLabel(mega, pokemon, language)}
                </button>
              ))}
            </div>
          )}
          {(pokemon.legendary || pokemon.mythical) && (
            <div className="flex gap-2">
              {pokemon.legendary && (
                <span className="rounded-full bg-yellow-600/30 text-yellow-400 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                  {t("Legendary", language)}
                </span>
              )}
              {pokemon.mythical && (
                <span className="rounded-full bg-purple-600/30 text-purple-400 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                  {t("Mythical", language)}
                </span>
              )}
            </div>
          )}
          {pokemon.generation && (
            <span className="text-xs text-slate-500 font-mono">
              {pokemon.generation.replace("generation-", "").toUpperCase()}
            </span>
          )}
        </div>

        <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
          <h2 className="text-xl font-bold mb-4">{t("Pokédex", language)}</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("National №", language)}</dt>
              <dd className="font-mono font-semibold">#{formatDexEntryNumber(pokemon.id)}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Species", language)}</dt>
              <dd className="font-semibold">{pokemon.genus || "—"}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Height", language)}</dt>
              <dd className="font-semibold">{(pokemon.height / 10).toFixed(1)} m</dd>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Weight", language)}</dt>
              <dd className="font-semibold">{(pokemon.weight / 10).toFixed(1)} kg</dd>
            </div>
            <div className="border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400 mb-1">{t("Abilities", language)}</dt>
              <dd className="flex flex-wrap gap-1">
                {(pokemon.abilities || []).map((ability) => {
                  const abilityInfo = abilityData?.[ability.name];
                  const effectEntry = abilityInfo?.effect_entries?.[language] || abilityInfo?.effect_entries?.en;
                  const effect = effectEntry?.short_effect || effectEntry?.effect;
                  const label = (
                    <span
                      key={ability.name}
                      className={`rounded-full px-3 py-0.5 text-xs ${
                        ability.hidden
                          ? "border border-dashed border-slate-500 text-slate-400"
                          : "bg-slate-700 text-slate-200"
                      }`}
                    >
                      {abilityInfo?.[language] || capitalize(ability.name.replace(/-/g, " "))}
                      {ability.hidden && (
                        <span className="text-xs text-slate-500 ml-1">({t("Hidden", language)})</span>
                      )}
                    </span>
                  );
                  if (!effect) return label;
                  return (
                    <ClickTooltip
                      key={ability.name}
                      content={effect}
                      contentClassName="max-w-xs bg-slate-700 text-slate-200 border border-slate-600 text-xs leading-relaxed p-2"
                    >
                      {label}
                    </ClickTooltip>
                  );
                })}
                {megas.some((mega) => mega.abilities.length > 0) && (
                  <div className="w-full mt-1 space-y-1">
                    {megas.filter((mega) => mega.abilities.length > 0).map((mega) => (
                      <div key={mega.name} className="flex flex-col items-start gap-1">
                        <span className="text-[10px] font-black uppercase tracking-widest bg-gradient-to-r from-fuchsia-400 via-amber-200 to-cyan-300 bg-clip-text text-transparent drop-shadow-[0_0_6px_rgba(232,121,249,0.6)]">
                          {megaAbilityLabel(mega, language)}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {mega.abilities.map((abilityName) => {
                            const abilityInfo = abilityData?.[abilityName];
                            const effectEntry =
                              abilityInfo?.effect_entries?.[language] || abilityInfo?.effect_entries?.en;
                            const effect = effectEntry?.short_effect || effectEntry?.effect;
                            const label = (
                              <span className="rounded-full bg-slate-700 px-3 py-0.5 text-xs text-slate-200">
                                {abilityInfo?.[language] || capitalize(abilityName.replace(/-/g, " "))}
                              </span>
                            );
                            if (!effect) return label;
                            return (
                              <ClickTooltip
                                key={abilityName}
                                content={effect}
                                contentClassName="max-w-xs bg-slate-700 text-slate-200 border border-slate-600 text-xs leading-relaxed p-2"
                              >
                                {label}
                              </ClickTooltip>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </dd>
            </div>
            {localDexEntries.length > 0 && (
              <div className="pb-2">
                <dt className="text-slate-400 mb-1">{t("Local Entries", language)}</dt>
                <dd className="space-y-1">
                  {localDexEntries.map((entry) => (
                    <div key={entry.pokedex} className="flex justify-between text-xs">
                      <span className="text-slate-400">
                        {pokedexNames[entry.pokedex] || capitalize(entry.pokedex.replace(/-/g, " "))}
                      </span>
                      <span className="font-mono text-slate-200">
                        #{formatDexEntryNumber(entry.entry)}
                      </span>
                    </div>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Row 2: Training | Breeding */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
          <h2 className="text-xl font-bold mb-4">{t("Training", language)}</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("EV Yield", language)}</dt>
              <dd className="font-semibold text-right">
                {(pokemon.evYield || []).length > 0
                  ? (pokemon.evYield || []).map((ev) => (
                      <span key={ev.name} className="ml-2">
                        {getStatLabel(ev.name, language)} +{ev.value}
                      </span>
                    ))
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Catch Rate", language)}</dt>
              <dd className="font-semibold">{pokemon.catchRate ?? "—"}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Base Friendship", language)}</dt>
              <dd className="font-semibold">{pokemon.baseFriendship ?? "—"}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Base Exp.", language)}</dt>
              <dd className="font-semibold">{pokemon.baseExperience ?? "—"}</dd>
            </div>
            <div className="flex justify-between pb-2">
              <dt className="text-slate-400">{t("Growth Rate", language)}</dt>
              <dd className="font-semibold">
                {pokemon.growthRate ? capitalize(pokemon.growthRate.replace(/-/g, " ")) : "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
          <h2 className="text-xl font-bold mb-4">{t("Breeding", language)}</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Egg Groups", language)}</dt>
              <dd className="font-semibold text-right">
                {(pokemon.eggGroups || []).length > 0
                  ? (pokemon.eggGroups || []).map((g) => capitalize(g)).join(", ")
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between border-b border-slate-700/50 pb-2">
              <dt className="text-slate-400">{t("Gender", language)}</dt>
              <dd className="font-semibold">{pokemon.gender || t("Genderless", language)}</dd>
            </div>
            <div className="flex justify-between pb-2">
              <dt className="text-slate-400">{t("Egg Cycles", language)}</dt>
              <dd className="font-semibold">{pokemon.eggCycles ?? "—"}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Row 3: Base Stats (+ Mega Evolution stats) */}
      <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
        <h2 className="text-xl font-bold mb-4">
          {capitalize(pokemon.names[language] || pokemon.names.en)} {t("Base Stats", language)}
        </h2>
        <StatRows stats={pokemon.baseStats} maxStat={maxStat} language={language} />
      </div>

      {megas.map((mega) => (
        <div key={mega.name} className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
          <h2 className="text-xl font-bold mb-4">
            {megaLabel(mega, pokemon, language)} {t("Base Stats", language)}
          </h2>
          <StatRows stats={mega.baseStats} maxStat={maxStat} language={language} />
        </div>
      ))}

      {/* Row 4: Type Effectiveness */}
      <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
        <h2 className="text-xl font-bold mb-4">{t("Type Effectiveness", language)}</h2>
        {effectivenessGroups.map((group) => (
          <div key={JSON.stringify(group.types)} className={group === effectivenessGroups[0] ? "" : "mt-4 border-t border-slate-700/50 pt-4"}>
            <h3 className="text-base font-bold mb-2 flex items-center gap-2 flex-wrap">
              {group.labels.join(" · ")}
              {group.types.map((type) => (
                <PokeTypeBadge key={type} type={type} language={language} />
              ))}
            </h3>
            <EffectivenessRows types={group.types} language={language} />
          </div>
        ))}
      </div>

      {/* Row 5: Evolution Chart. Only shown when at least one species in the
          chart actually evolves — single-stage Pokémon (Ho-oh, Celebi, Miltank,
          …) have a chart of just themselves and skip this section entirely. */}
      {((pokemon.evolutionChart || []).some(e => e.evolvesTo?.length > 0)) && (() => {
        const allChains = buildEvolutionChains(pokemon.evolutionChart);
        const baseSlug = pokemon.slug;
        const matchingChains = allChains
          .filter(chain => chain.some(e =>
            e.name === baseSlug || e.name.startsWith(baseSlug + "-")
          ));
        if (matchingChains.length === 0) return null;

        const formLabels = { alola: "Alolan Form", galar: "Galarian Form", hisui: "Hisuian Form", paldea: "Paldean Form" };
        const chartMap = {};
        for (const node of pokemon.evolutionChart) {
          if (node.name) chartMap[node.name] = node;
        }
        function chainForm(chain) {
          for (const e of chain) {
            const cn = chartMap[e.name];
            if (cn?.form) return cn.form;
          }
          return null;
        }

        // Separate base vs regional
        const baseChains = [];
        const regionalGroups = {};
        for (const chain of matchingChains) {
          const form = chainForm(chain);
          if (!form) baseChains.push(chain);
          else (regionalGroups[form] ??= []).push(chain);
        }

        // Build row list: [{type:'chain',chain}] or [{type:'label',form}]
        const rows = [];
        for (const c of baseChains) rows.push({ type: 'chain', chain: c });
        for (const [form, group] of Object.entries(regionalGroups)) {
          rows.push({ type: 'label', form });
          for (const c of group) rows.push({ type: 'chain', chain: c });
        }
        if (rows.length === 0) return null;

        const chainRows = rows.filter(r => r.type === 'chain');
        const maxStage = Math.max(...chainRows.flatMap(r => r.chain.map(e => e.stage)));
        const numCols = maxStage * 2 - 1;
        const gridParts = Array.from({ length: numCols }, () => 'auto');

        // Map chainRow index → grid row index (accounting for label rows)
        const chainToGrid = chainRows.map(r => rows.indexOf(r));

        const colMerges = gridParts.map((_, col) => {
          const isArrow = col % 2 === 1;
          const getVal = (chain) => {
            const e = chain[isArrow ? Math.ceil(col / 2) : Math.floor(col / 2)];
            return isArrow ? e?.condition : e?.name;
          };
          const merges = [];
          let i = 0;
          while (i < chainRows.length) {
            const cur = getVal(chainRows[i].chain);
            let j = i + 1;
            while (j < chainRows.length) {
              if (isArrow ? JSON.stringify(cur) !== JSON.stringify(getVal(chainRows[j].chain)) : cur !== getVal(chainRows[j].chain)) break;
              // Stop merging if there's a label row between chain rows
              if (chainToGrid[j] - chainToGrid[j - 1] !== 1) break;
              j++;
            }
            merges.push({ start: i, length: j - i });
            i = j;
          }
          return merges;
        });

        return (
          <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
            <h2 className="text-xl font-bold mb-4">{t("Evolution Chart", language)}</h2>
            <div className="overflow-x-auto overflow-y-hidden py-3">
            <div className="grid justify-center items-center gap-x-4 gap-y-2 w-max min-w-full"
              style={{
                gridTemplateColumns: gridParts.join(' '),
                gridTemplateRows: rows.map(() => 'auto').join(' '),
              }}
            >
              {rows.flatMap((row, ri) => {
                if (row.type === 'label') {
                  const label = formLabels[row.form] || row.form;
                  return (
                    <div key={`label-${ri}`} style={{ gridColumn: `1 / span ${numCols}`, gridRow: ri + 1 }}
                      className="text-xs font-semibold text-slate-500 uppercase tracking-wider pt-2 pb-0 pl-1">
                      {label}
                    </div>
                  );
                }
                // chain row
                const ci = chainRows.indexOf(row);
                return gridParts.map((_, col) => {
                  const isArrow = col % 2 === 1;
                  const entry = row.chain[Math.floor(col / 2)];
                  const merge = colMerges[col].find(m => ci >= m.start && ci < m.start + m.length);
                  if (!merge || ci !== merge.start) return null;

                  const key = `${ri}-${col}`;
                  const style = { gridColumn: col + 1, gridRow: `${ri + 1} / span ${merge.length}` };

                  if (isArrow) {
                    const nextEntry = row.chain[Math.ceil(col / 2)];
                    if (!nextEntry) return <div key={key} style={style} />;
                    const conditions = nextEntry.condition || [];
                    return (
                      <div key={key} style={style} className={`flex flex-col items-center justify-center gap-0.5 ${merge.length > 1 ? 'self-center' : ''}`}>
                        <svg className="size-5 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        {conditions.map((cond, ci) => {
                          const item = conditionItem(cond);
                          return (
                            <div key={ci} className="flex flex-col items-center gap-0.5">
                              {item && (
                                <img
                                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item}.png`}
                                  alt={item.replace(/-/g, ' ')}
                                  className="size-5 object-contain"
                                  loading="lazy"
                                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                />
                              )}
                              <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap leading-tight">
                                {formatCondition(cond)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }
                  if (!entry) return <div key={key} style={style} />;
                  const isCurrent = entry.name === pokemon.slug;
                  return (
                    <a key={key} href={`/pokedex/${entry.name}`}
                      style={style}
                      className={`flex flex-col items-center gap-1 rounded-xl px-4 py-3 transition-all ${
                        isCurrent
                          ? 'bg-yellow-600/30 ring-2 ring-yellow-500/50 scale-110'
                          : 'bg-slate-700/40 hover:bg-slate-700/70 hover:scale-105'
                      } ${merge.length > 1 ? 'self-center' : ''}`}
                    >
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${entry.id}.png`}
                        alt={entry.name}
                        className="size-14 object-contain"
                        loading="lazy"
                      />
                      <span className="text-sm font-semibold text-slate-200">
                        {capitalize(entry.name.replace(/-/g, ' '))}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        {t("Stage", language)} {entry.stage}
                      </span>
                    </a>
                  );
                })
              })}
            </div>
            </div>
          </div>
        );
      })()}

      {/* Moves: Level Up | TM | Breeding | Tutor */}
      {(pokemon.moves?.levelUp?.length > 0 || pokemon.moves?.tm?.length > 0 || pokemon.moves?.egg?.length > 0 || pokemon.moves?.tutor?.length > 0) && (
        <div className="space-y-6">
          {/* Move searcher: standalone lookup of how a move is learned, leaves the sections below untouched */}
          <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
            <h2 className="text-xl font-bold mb-4">{t("Move Searcher", language)}</h2>
            <input
              type="text"
              value={moveSearch}
              onChange={(e) => setMoveSearch(e.target.value)}
              placeholder={t("Search moves", language)}
              className="w-full rounded-lg bg-slate-700/50 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
            />
            {searchQuery && (
              moveSearchResults.length > 0 ? (
                <div className="mt-4 space-y-2">
                  {moveSearchResults.map(({ name, methods }) => (
                    <div key={name} className="rounded-lg bg-slate-700/40 px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-200">{moveName(name, language, moveData)}</span>
                        <PokeTypeBadge type={moveData?.[name]?.type} language={language} />
                        <MoveIcon name={name} moveData={moveData} />
                        {moveData?.[name]?.power != null && (
                          <span className="text-xs text-slate-400">{t("Power", language)}: {moveData[name].power}</span>
                        )}
                        {moveData?.[name]?.accuracy != null && (
                          <span className="text-xs text-slate-400">{t("Accuracy", language)}: {moveData[name].accuracy}</span>
                        )}
                        {moveData?.[name]?.pp != null && (
                          <span className="text-xs text-slate-400">PP: {moveData[name].pp}</span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {methods.map((m, i) => (
                          <span key={i} className="rounded bg-slate-600/50 px-2 py-0.5 text-xs text-slate-300">
                            {m.method === "level"
                              ? `${t("Moves by Level", language)} · ${t("Lv.", language)} ${m.level}`
                              : m.method === "tm"
                                ? t("Moves by TM", language)
                                : m.method === "egg"
                                  ? t("Moves by Breeding", language)
                                  : t("Moves by Tutor", language)}
                          </span>
                        ))}
                      </div>
                      {moveEffect(name, language, moveData) && (
                        <p className="mt-2 text-xs text-slate-400">{moveEffect(name, language, moveData)}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-400">{t("No moves found.", language)}</p>
              )
            )}
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {((moves) => moves.length > 0 && (
            <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold">{t("Moves by Level", language)}</h2>
                <SortControls sort={sortLevelUp} onSort={setSortLevelUp} options={["level", "type", "power"]} language={language} />
              </div>
              <div className="max-h-80 overflow-y-auto space-y-1 pr-1">
                {[...moves].sort(makeMoveComparator(sortLevelUp, moveData)).map((move) => (
                  <Tooltip key={`${move.name}-${move.level}`}>
                    <TooltipTrigger className={`flex justify-between items-center rounded ${typeBg[moveData?.[move.name]?.type] || "bg-slate-700/30"} px-3 py-1.5 text-sm w-full text-left cursor-pointer`}>
                      <span className="flex items-center gap-1.5 text-slate-200 min-w-0">
                        <MoveIcon name={move.name} moveData={moveData} />
                        <span className="truncate">{moveName(move.name, language, moveData)}</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0 ml-2">
                        <span className="font-mono text-xs text-slate-500">{moveData?.[move.name]?.power ?? "—"}</span>
                        <span className="font-mono text-xs text-slate-400">{t("Lv.", language)} {move.level}</span>
                      </span>
                    </TooltipTrigger>
                    <MoveTooltipContent name={move.name} moveData={moveData} language={language} />
                  </Tooltip>
                ))}
              </div>
            </div>
          ))(pokemon.moves?.levelUp || [])}
          {((moves) => moves.length > 0 && (
            <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold">{t("Moves by TM", language)}</h2>
                <SortControls sort={sortTM} onSort={setSortTM} options={["alpha", "type", "power"]} language={language} />
              </div>
              <div className="max-h-80 overflow-y-auto flex flex-wrap gap-1.5 pr-1">
                {[...moves].sort(makeMoveComparator(sortTM, moveData)).map((move) => (
                  <Tooltip key={move}>
                    <TooltipTrigger className={`inline-flex items-center gap-1 rounded ${typeBg[moveData?.[move]?.type] || "bg-slate-700/30"} px-2.5 py-1 text-xs text-slate-200 cursor-pointer`}>
                      <MoveIcon name={move} moveData={moveData} />
                      {moveName(move, language, moveData)}
                      {moveData?.[move]?.power != null && <span className="font-mono text-slate-500">{moveData[move].power}</span>}
                    </TooltipTrigger>
                    <MoveTooltipContent name={move} moveData={moveData} language={language} />
                  </Tooltip>
                ))}
              </div>
            </div>
          ))(pokemon.moves?.tm || [])}
          {((moves) => moves.length > 0 && (
            <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold">{t("Moves by Breeding", language)}</h2>
                <SortControls sort={sortEgg} onSort={setSortEgg} options={["alpha", "type", "power"]} language={language} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[...moves].sort(makeMoveComparator(sortEgg, moveData)).map((move) => (
                  <Tooltip key={move}>
                    <TooltipTrigger className={`inline-flex items-center gap-1 rounded ${typeBg[moveData?.[move]?.type] || "bg-slate-700/30"} px-2.5 py-1 text-xs text-slate-200 cursor-pointer`}>
                      <MoveIcon name={move} moveData={moveData} />
                      {moveName(move, language, moveData)}
                      {moveData?.[move]?.power != null && <span className="font-mono text-slate-500">{moveData[move].power}</span>}
                    </TooltipTrigger>
                    <MoveTooltipContent name={move} moveData={moveData} language={language} />
                  </Tooltip>
                ))}
              </div>
            </div>
          ))(pokemon.moves?.egg || [])}
          {((moves) => moves.length > 0 && (
            <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold">{t("Moves by Tutor", language)}</h2>
                <SortControls sort={sortTutor} onSort={setSortTutor} options={["alpha", "type", "power"]} language={language} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[...moves].sort(makeMoveComparator(sortTutor, moveData)).map((move) => (
                  <Tooltip key={move}>
                    <TooltipTrigger className={`inline-flex items-center gap-1 rounded ${typeBg[moveData?.[move]?.type] || "bg-slate-700/30"} px-2.5 py-1 text-xs text-slate-200 cursor-pointer`}>
                      <MoveIcon name={move} moveData={moveData} />
                      {moveName(move, language, moveData)}
                      {moveData?.[move]?.power != null && <span className="font-mono text-slate-500">{moveData[move].power}</span>}
                    </TooltipTrigger>
                    <MoveTooltipContent name={move} moveData={moveData} language={language} />
                  </Tooltip>
                ))}
              </div>
            </div>
          ))(pokemon.moves?.tutor || [])}
          </div>
        </div>
      )}

      {/* Row 8: Flavor Texts by Generation */}
      {Object.keys(flavorTextsByText).length > 0 && (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
          <h2 className="text-xl font-bold mb-4">{t("Pokédex Entries", language)}</h2>
          <div className="space-y-4">
            {Object.values(flavorTextsByText).map((entry) => (
              <div key={entry.text} className="rounded-lg bg-slate-700/30 p-4">
                <div className="flex flex-wrap gap-1 mb-2">
                  {entry.versions.map((v) => (
                    <span
                      key={v.gen + v.names.join(",")}
                      className="rounded bg-slate-600/50 px-2 py-0.5 text-xs font-mono text-slate-300"
                    >
                      {t("Gen", language)} {v.gen}
                      <span className="text-slate-500 ml-1">
                        ({v.names.map((n) => formatMoveName(n)).join(", ")})
                      </span>
                    </span>
                  ))}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{entry.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Row 9: Names in Other Languages */}
      {pokemon.names && (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
          <h2 className="text-xl font-bold mb-4">{t("Other Languages", language)}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {Object.entries(pokemon.names).map(([lang, name]) => (
              <div
                key={lang}
                className={`rounded-lg px-3 py-2 text-sm ${
                  lang === language
                    ? "bg-slate-600/60 ring-1 ring-slate-500"
                    : "bg-slate-700/30"
                }`}
              >
                <span className="block text-xs text-slate-500">
                  {languageNames[lang] || capitalize(lang.replace(/-/g, " "))}
                </span>
                <span className="font-semibold text-slate-200">{name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
