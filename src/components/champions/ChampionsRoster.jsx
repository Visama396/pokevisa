import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  localized,
  defensiveProfile,
  TYPES,
} from "../../lib/champions";
import { getStatLabel, getStatShortLabel, getTypeName, t } from "../../stores/translations";
import { ChampionSprite, ChampSelect, TypeBadges, EffectBadge, MoveCategoryIcon, MoveFlagBadges } from "./shared";
import ChampionUsage from "./ChampionUsage";

// Champions roster browser + full-page detail view. Shows only Pokémon legal in
// the selected Regulation (M-A..M-D) with localized names, Champions ability/move
// descriptions, base stats, defensive profile, full learnset and a MetaRoll
// ranked-usage panel. Opening a card replaces the roster grid with the detail
// view and morphs the sprite using the View Transitions API (shared element
// named `champ-detail-sprite`). `presetSelectedId` lets the Meta tab jump
// straight to a Pokémon's detail view.

const SPRITE_TRANSITION_NAME = "champ-detail-sprite";

const STAT_ROWS = [
  { key: "hp", labelKey: "hp" },
  { key: "atk", labelKey: "attack" },
  { key: "def", labelKey: "defense" },
  { key: "spa", labelKey: "special-attack" },
  { key: "spd", labelKey: "special-defense" },
  { key: "spe", labelKey: "speed" },
];

const CATEGORY_KEYS = {
  base: "champ.catBase",
  mega: "champ.catMega",
  regional: "champ.catRegional",
  form: "champ.catForm",
};

function categoryLabel(category, language) {
  return t(CATEGORY_KEYS[category] || "champ.catForm", language);
}

function categoryAccent(category) {
  if (category === "mega") return "border-fuchsia-500/50 bg-fuchsia-500/10 text-fuchsia-300";
  if (category === "regional") return "border-amber-500/50 bg-amber-500/10 text-amber-300";
  if (category === "form") return "border-sky-500/40 bg-sky-500/10 text-sky-300";
  return "border-slate-600 bg-slate-800/70 text-slate-400";
}

export default function ChampionsRoster({
  data,
  language,
  onAddToTeam,
  onCompare,
  presetSelectedId,
  presetOrigin,
  onPresetConsumed,
  onBackToMeta,
  onBackToMetaDone,
}) {
  const { meta, pokemon, pokemonById, movesById, abilitiesById } = data;
  const [regulation, setRegulation] = useState(meta.latestRegulation);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("dex");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(() =>
    presetSelectedId && pokemonById[presetSelectedId] ? presetSelectedId : null
  );
  // Where the currently open detail view was launched from ("meta" when opened
  // from the Meta ladder, null for the roster itself), so Back returns there.
  const [detailOrigin, setDetailOrigin] = useState(() =>
    presetSelectedId && pokemonById[presetSelectedId] ? presetOrigin || null : null
  );
  // Id of the card whose sprite currently owns the shared view-transition name
  // during the open/close animation.
  const [transitionSpriteId, setTransitionSpriteId] = useState(null);
  const savedScrollRef = useRef(0);

  const selected = selectedId ? pokemonById[selectedId] : null;

  // Jumping here from another tab (the Meta ladder) opens that Pokémon directly
  // and clears the preset in the parent so a later Roster visit starts normal.
  useEffect(() => {
    if (!presetSelectedId) return;
    if (pokemonById[presetSelectedId]) {
      setSelectedId(presetSelectedId);
      setDetailOrigin(presetOrigin || null);
      savedScrollRef.current = 0;
      window.scrollTo(0, 0);
    }
    onPresetConsumed?.();
  }, [presetSelectedId, presetOrigin, pokemonById, onPresetConsumed]);

  // Build a search haystack once: all localized names, id, and ability/move
  // names in the current language and English.
  const searchable = useMemo(() => {
    const map = new Map();
    for (const p of pokemon) {
      const abilityText = (p.abilities || [])
        .map((a) => `${localized(abilitiesById[a.id]?.names, language)} ${localized(abilitiesById[a.id]?.names, "en")}`)
        .join(" ");
      const moveText = (p.learnset || [])
        .map((id) => `${localized(movesById[id]?.names, language)} ${localized(movesById[id]?.names, "en")}`)
        .join(" ");
      map.set(
        p.id,
        `${p.id} ${p.baseSpecies} ${Object.values(p.names || {}).join(" ")} ${abilityText} ${moveText}`.toLowerCase()
      );
    }
    return map;
  }, [pokemon, language, abilitiesById, movesById]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = pokemon.filter((p) => {
      if (!p.regulations.includes(regulation)) return false;
      if (category !== "all" && p.category !== category) return false;
      if (q && !searchable.get(p.id)?.includes(q)) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === "name") {
      sorted.sort((a, b) => localized(a.names, language).localeCompare(localized(b.names, language), language));
    } else if (sort === "bst") {
      sorted.sort((a, b) => b.bst - a.bst || a.dexNum - b.dexNum);
    } else if (sort === "speed") {
      sorted.sort((a, b) => b.baseStats.spe - a.baseStats.spe || a.dexNum - b.dexNum);
    }
    return sorted;
  }, [pokemon, regulation, category, sort, search, searchable, language]);

  const regMeta = meta.regulations.find((r) => r.id === regulation);

  const supportsViewTransition = () =>
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const openDetails = (id) => {
    setDetailOrigin(null);
    savedScrollRef.current = window.scrollY;
    if (!supportsViewTransition()) {
      setSelectedId(id);
      window.scrollTo(0, 0);
      return;
    }
    // Give the clicked card's sprite the transition name before capturing the
    // old view, then swap the roster for the detail view inside the transition.
    flushSync(() => setTransitionSpriteId(id));
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setSelectedId(id);
        setTransitionSpriteId(null);
      });
      window.scrollTo(0, 0);
    });
    const clear = () => setTransitionSpriteId(null);
    transition.finished.then(clear, clear);
  };

  const closeDetails = () => {
    const id = selectedId;
    if (!id) return;
    // Opened from the Meta ladder: return to the Meta tab instead of the roster.
    // Morph the detail sprite back into the Meta row's sprite when supported.
    if (detailOrigin === "meta" && onBackToMeta) {
      if (!supportsViewTransition()) {
        setSelectedId(null);
        setDetailOrigin(null);
        onBackToMeta(null);
        return;
      }
      const transition = document.startViewTransition(() => {
        flushSync(() => onBackToMeta(id));
      });
      const clear = () => onBackToMetaDone?.();
      transition.finished.then(clear, clear);
      return;
    }
    if (!supportsViewTransition()) {
      setSelectedId(null);
      window.scrollTo(0, savedScrollRef.current);
      return;
    }
    // Reverse the morph: old view has the detail sprite, new view puts the same
    // transition name back on the roster card that opened it.
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTransitionSpriteId(id);
        setSelectedId(null);
      });
      window.scrollTo(0, savedScrollRef.current);
    });
    const clear = () => setTransitionSpriteId(null);
    transition.finished.then(clear, clear);
  };

  if (selected) {
    return (
      <PokemonDetailView
        pokemon={selected}
        data={data}
        language={language}
        currentRegulation={regulation}
        backLabel={
          detailOrigin === "meta"
            ? t("champ.backToMeta", language)
            : t("champ.backToRoster", language)
        }
        onClose={closeDetails}
        onAddToTeam={() => onAddToTeam(selected.id)}
        onCompare={() => {
          onCompare(selected.id);
          setSelectedId(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="relative">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("champ.searchPlaceholder", language)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 pr-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label={t("champ.clear", language)}
              title={t("champ.clear", language)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-700/60 hover:text-slate-100"
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-3.5 w-3.5">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          )}
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-400">
          <span className="shrink-0">{t("champ.regulation", language)}</span>
          <ChampSelect
            value={regulation}
            onChange={setRegulation}
            ariaLabel={t("champ.regulation", language)}
            options={meta.regulations.map((r) => ({
              value: r.id,
              label: `${r.label} · ${r.count}`,
            }))}
            className="min-w-0 flex-1 px-2 data-[size=default]:h-9"
          />
        </label>
        <ChampSelect
          value={category}
          onChange={setCategory}
          options={[
            { value: "all", label: t("champ.allCategories", language) },
            { value: "base", label: t("champ.catBase", language) },
            { value: "mega", label: t("champ.catMega", language) },
            { value: "regional", label: t("champ.catRegional", language) },
            { value: "form", label: t("champ.catForm", language) },
          ]}
          className="px-2 data-[size=default]:h-9"
        />
        <ChampSelect
          value={sort}
          onChange={setSort}
          options={[
            { value: "dex", label: t("champ.sortDex", language) },
            { value: "name", label: t("champ.sortName", language) },
            { value: "bst", label: t("champ.sortBst", language) },
            { value: "speed", label: t("champ.sortSpeed", language) },
          ]}
          className="px-2 data-[size=default]:h-9"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {filtered.length} / {pokemon.length} {t("champ.tabRoster", language)} · {regMeta.label} ({regMeta.releaseDate})
        </span>
        <span>{t("champ.footerSource", language)}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-10 text-center text-sm text-slate-400">
          {t("champ.noResults", language)}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 wide:grid-cols-7">
          {filtered.map((p) => {
            const name = localized(p.names, language);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => openDetails(p.id)}
                className="group relative flex flex-col items-center gap-2 overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/50 p-3 text-center transition-all hover:-translate-y-0.5 hover:border-sky-500/60 hover:bg-slate-800 hover:shadow-lg hover:shadow-sky-950/40"
              >
                <div className="flex w-full items-center justify-between text-[10px] text-slate-500">
                  <span className="font-mono">#{String(p.dexNum).padStart(4, "0")}</span>
                  {p.category === "mega" && (
                    <span className={`rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${categoryAccent(p.category)}`}>
                      {categoryLabel(p.category, language)}
                    </span>
                  )}
                </div>
                <ChampionSprite
                  pokemon={p}
                  className="size-20 transition-transform group-hover:scale-105"
                  alt={name}
                  style={
                    transitionSpriteId === p.id
                      ? { viewTransitionName: SPRITE_TRANSITION_NAME }
                      : undefined
                  }
                />
                <div className="line-clamp-2 min-h-8 text-xs font-semibold text-slate-100">{name}</div>
                <TypeBadges types={p.types} language={language} small className="justify-center" />
                <div className="flex flex-wrap items-center justify-center gap-1 pt-0.5 text-[10px] text-slate-500">
                  <span>BST {p.bst}</span>
                  <span>·</span>
                  <span>{getStatShortLabel("spe", language)} {p.baseStats.spe}</span>
                  {p.weightKg != null && (
                    <>
                      <span>·</span>
                      <span>{t("champ.weight", language)} {p.weightKg} kg</span>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

    </div>
  );
}

function PokemonDetailView({
  pokemon: p,
  data,
  language,
  currentRegulation,
  backLabel,
  onClose,
  onAddToTeam,
  onCompare,
}) {
  const { movesById, abilitiesById, meta } = data;
  const [moveFilter, setMoveFilter] = useState("all");
  const [moveType, setMoveType] = useState("all");
  const [moveSearch, setMoveSearch] = useState("");
  const [moveSort, setMoveSort] = useState("default");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const defense = useMemo(() => defensiveProfile(p.types), [p.types]);

  const moveList = useMemo(() => {
    const q = moveSearch.trim().toLowerCase();
    const ids = p.learnset || [];
    return ids
      .map((id) => movesById[id])
      .filter((m) => m)
      .filter((m) => (moveFilter === "all" ? true : m.category === moveFilter))
      .filter((m) => (moveType === "all" ? true : m.type === moveType))
      .filter((m) => {
        if (!q) return true;
        const name = localized(m.names, language);
        const en = localized(m.names, "en");
        const desc = localized(m.descs, language);
        return `${m.id} ${name} ${en} ${desc}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const order = ["physical", "special", "status"];
        return order.indexOf(a.category) - order.indexOf(b.category) || a.type.localeCompare(b.type) || localized(a.names, language).localeCompare(localized(b.names, language), language);
      })
      .sort((a, b) => {
        // Move sort: power / accuracy / PP, ascending or descending. Status
        // moves have no power and always-hit moves (accuracy null or >100)
        // count as 101% so they sort to the top when descending.
        if (moveSort === "default") return 0;
        const [field, dir] = moveSort.split("-");
        const sign = dir === "asc" ? 1 : -1;
        const value = (m) => {
          if (field === "power") return m.power || 0;
          if (field === "accuracy") return m.accuracy == null || m.accuracy > 100 ? 101 : m.accuracy;
          if (field === "pp") return m.pp ?? 0;
          return 0;
        };
        // For ascending power, shove status moves (0 power) to the end.
        const av = value(a);
        const bv = value(b);
        if (field === "power" && dir === "asc") {
          if (av === 0 && bv !== 0) return 1;
          if (bv === 0 && av !== 0) return -1;
        }
        return (av - bv) * sign;
      });
  }, [p.learnset, movesById, language, moveFilter, moveType, moveSearch, moveSort]);

  const name = localized(p.names, language);

  const statColor = (value) => {
    if (value >= 130) return "bg-emerald-400";
    if (value >= 100) return "bg-lime-400";
    if (value >= 70) return "bg-amber-400";
    if (value >= 45) return "bg-orange-400";
    return "bg-red-400";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/60 hover:bg-slate-800 hover:text-white"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5">
            <path d="M12 5l-7 5 7 5" />
          </svg>
          {backLabel || t("champ.backToRoster", language)}
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddToTeam}
            className="rounded-lg border border-sky-500/60 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25"
          >
            + {t("champ.addToTeam", language)}
          </button>
          <button
            type="button"
            onClick={onCompare}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/60 hover:text-white"
          >
            {t("champ.comparePokemon", language)}
          </button>
        </div>
      </div>

      <div className="relative w-full rounded-2xl border border-slate-700 bg-slate-900 shadow-xl">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Left: identity + abilities */}
          <div className="min-w-0 space-y-5">
            <div className="flex items-start gap-4">
              <div className="flex size-28 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-800/60">
                <ChampionSprite
                  pokemon={p}
                  className="size-24"
                  alt={name}
                  style={{ viewTransitionName: SPRITE_TRANSITION_NAME }}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-2 pt-1">
                {p.category === "mega" && (
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                    <span className={`rounded-full border px-2 py-0.5 font-semibold uppercase tracking-wide ${categoryAccent(p.category)}`}>
                      {categoryLabel(p.category, language)}
                    </span>
                  </div>
                )}
                <h2 className="break-words text-3xl font-bold leading-tight text-white">{name}</h2>
                <TypeBadges types={p.types} language={language} />
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {t("champ.dexNo", language)}
                    </div>
                    <div className="font-mono text-sm font-semibold text-slate-200">
                      #{String(p.dexNum).padStart(4, "0")}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {t("champ.weight", language)}
                    </div>
                    <div className="text-sm font-semibold text-slate-200">
                      {p.weightKg != null ? `${p.weightKg} kg` : "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {t("champ.height", language)}
                    </div>
                    <div className="text-sm font-semibold text-slate-200">
                      {p.heightM != null ? `${p.heightM} m` : "—"}
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500">
                  {t("champ.legalIn", language)}:{" "}
                  {p.regulations.map((r) => r.replace("m-", "M-").toUpperCase()).join(", ")}
                </div>
              </div>
            </div>

            {/* Abilities */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t("champ.abilities", language)}
              </h3>
              <div className="space-y-2">
                {p.abilities.map((ab) => {
                  const ability = abilitiesById[ab.id];
                  return (
                    <div key={`${ab.id}-${ab.hidden}`} className="rounded-xl border border-slate-700/80 bg-slate-800/50 p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-sky-200">
                          {localized(ability?.names, language) || ab.id}
                        </span>
                        {ab.hidden && (
                          <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-violet-300">
                            {t("champ.hiddenAbility", language)}
                          </span>
                        )}
                      </div>
                      {localized(ability?.descs, language) && (
                        <p className="mt-1 whitespace-pre-line break-words text-xs leading-relaxed text-slate-400">
                          {localized(ability.descs, language)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Learnset */}
            <section className="min-w-0 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t("champ.learnset", language)}
                </h3>
                <span className="text-xs text-slate-500">{p.learnset.length}</span>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ["all", "champ.allMoves"],
                    ["physical", "champ.physical"],
                    ["special", "champ.special"],
                    ["status", "champ.status"],
                  ].map(([key, labelKey]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMoveFilter(key)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        moveFilter === key
                          ? "border-sky-500/60 bg-sky-500/20 text-sky-200"
                          : "border-slate-700 bg-slate-800/60 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {t(labelKey, language)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="search"
                    value={moveSearch}
                    onChange={(e) => setMoveSearch(e.target.value)}
                    placeholder={t("champ.filterMoves", language)}
                    className="min-w-0 flex-1 basis-40 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                  <ChampSelect
                    value={moveSort}
                    onChange={setMoveSort}
                    ariaLabel={t("champ.sortMoves", language)}
                    options={[
                      { value: "default", label: t("champ.defaultOrder", language) },
                      { value: "power-desc", label: `${t("champ.power", language)} ↓` },
                      { value: "power-asc", label: `${t("champ.power", language)} ↑` },
                      { value: "accuracy-desc", label: `${t("champ.accuracy", language)} ↓` },
                      { value: "accuracy-asc", label: `${t("champ.accuracy", language)} ↑` },
                      { value: "pp-desc", label: `${t("champ.pp", language)} ↓` },
                      { value: "pp-asc", label: `${t("champ.pp", language)} ↑` },
                    ]}
                    className="w-auto min-w-0 flex-1 px-2 py-1.5 text-xs sm:flex-none"
                  />
                  <ChampSelect
                    value={moveType}
                    onChange={setMoveType}
                    options={[
                      { value: "all", label: t("champ.allCategories", language) },
                      ...TYPES.map((type) => ({ value: type, label: getTypeName(type, language) })),
                    ]}
                    className="w-auto min-w-0 flex-1 px-2 py-1.5 text-xs sm:flex-none"
                  />
                </div>
              </div>

              <div className="no-scrollbar max-h-[62vh] min-h-64 space-y-2 overflow-y-auto pr-1">
                {moveList.length === 0 ? (
                  <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4 text-xs text-slate-500">
                    {t("champ.noMoves", language)}
                  </div>
                ) : (
                  moveList.map((m) => {
                    const mName = localized(m.names, language);
                    const desc = localized(m.descs, language);
                    const hasStab = p.types.includes(m.type);
                    return (
                      <div key={m.id} className="rounded-xl border border-slate-700/70 bg-slate-800/45 p-2.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-semibold text-slate-100">{mName}</span>
                          <TypeBadges types={[m.type]} language={language} small />
                          <MoveCategoryIcon category={m.category} language={language} />
                          {hasStab && (
                            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                              STAB ×1.5
                            </span>
                          )}
                          <MoveFlagBadges move={m} language={language} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                          {m.category !== "status" && (
                            <span className="inline-flex items-baseline gap-1.5 rounded-md border border-orange-500/40 bg-orange-500/10 px-2 py-0.5">
                              <span className="text-[10px] uppercase tracking-wide text-orange-300/80">
                                {t("champ.power", language)}
                              </span>
                              <span className="font-mono text-sm font-bold text-orange-100">{m.power || "—"}</span>
                            </span>
                          )}
                          <span className="inline-flex items-baseline gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/10 px-2 py-0.5">
                            <span className="text-[10px] uppercase tracking-wide text-sky-300/80">
                              {t("champ.accuracy", language)}
                            </span>
                            <span className="font-mono text-sm font-bold text-sky-100">
                              {m.accuracy == null || m.accuracy > 100 ? (
                                <span title={t("champ.alwaysHits", language)}>—</span>
                              ) : (
                                `${m.accuracy}`
                              )}
                            </span>
                          </span>
                          {m.pp != null && (
                            <span className="inline-flex items-baseline gap-1.5 rounded-md border border-violet-500/40 bg-violet-500/10 px-2 py-0.5">
                              <span className="text-[10px] uppercase tracking-wide text-violet-300/80">
                                {t("champ.pp", language)}
                              </span>
                              <span className="font-mono text-sm font-bold text-violet-100">{m.pp}</span>
                            </span>
                          )}
                          {m.priority !== 0 && (
                            <span className="inline-flex items-baseline gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5">
                              <span className="text-[10px] uppercase tracking-wide text-emerald-300/80">
                                {t("champ.priority", language)}
                              </span>
                              <span className="font-mono text-sm font-bold text-emerald-100">
                                {m.priority > 0 ? `+${m.priority}` : m.priority}
                              </span>
                            </span>
                          )}
                        </div>
                        {desc && <p className="mt-1 whitespace-pre-line break-words text-xs leading-relaxed text-slate-400">{desc}</p>}
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* Right: stats + defenses + ranked usage */}
          <div className="flex min-h-0 min-w-0 flex-col gap-3 lg:border-l lg:border-slate-800 lg:pl-6">
            {/* Base stats */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {t("champ.baseStats", language)}
                </h3>
                <span className="text-xs text-slate-500">
                  {t("champ.total", language)} <span className="font-mono font-semibold text-slate-200">{p.bst}</span>
                </span>
              </div>
              <div className="space-y-1.5 rounded-xl border border-slate-700/80 bg-slate-800/40 p-3">
                {STAT_ROWS.map((row) => {
                  const value = p.baseStats[row.key];
                  return (
                    <div key={row.key} className="grid grid-cols-[4.5rem_2.5rem_1fr] items-center gap-2 text-xs">
                      <span className="text-slate-400">{getStatLabel(row.labelKey, language)}</span>
                      <span className="text-right font-mono font-semibold text-slate-200">{value}</span>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-700/60">
                        <div
                          className={`h-full rounded-full ${statColor(value)}`}
                          style={{ width: `${Math.min(100, (value / 200) * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Defensive profile */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t("champ.typeDefenses", language)}
              </h3>
              <div className="space-y-2 rounded-xl border border-slate-700/80 bg-slate-800/40 p-3 text-xs">
                {defense.weaknesses.length > 0 && (
                  <DefenseRow
                    label={t("champ.weaknesses", language)}
                    entries={defense.weaknesses}
                    language={language}
                    labelClass="text-red-300"
                  />
                )}
                {defense.resistances.length > 0 && (
                  <DefenseRow
                    label={t("champ.resistances", language)}
                    entries={defense.resistances}
                    language={language}
                    labelClass="text-emerald-300"
                  />
                )}
                {defense.immunities.length > 0 && (
                  <DefenseRow
                    label={t("champ.immunities", language)}
                    entries={defense.immunities}
                    language={language}
                    labelClass="text-slate-200"
                  />
                )}
              </div>
            </section>

            {/* MetaRoll in-game ladder usage */}
            <ChampionUsage pokemon={p} data={data} language={language} />

          </div>
        </div>
      </div>
    </div>
  );
}

function DefenseRow({ label, entries, language, labelClass }) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start">
      <span className={`w-24 shrink-0 pt-0.5 text-[11px] font-semibold ${labelClass}`}>{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {entries.map(({ type, mult }) => (
          <span
            key={type}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/60 px-1.5 py-1"
          >
            <TypeBadges types={[type]} language={language} small />
            <EffectBadge mult={mult} />
          </span>
        ))}
      </div>
    </div>
  );
}
