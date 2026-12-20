import { useEffect, useMemo, useState } from "react";
import { localized, TYPES } from "../../lib/champions";
import { getTypeName, t } from "../../stores/translations";
import {
  ChampionSprite,
  MoveCategoryIcon,
  MoveFlagBadges,
  MOVE_FLAG_META,
  TypeBadges,
} from "./shared";

// Moves tab: searchable/filterable grid of every move in the Champions dataset.
// Each move card is clickable and expands in place to list every Pokémon (from
// public/champions/pokemon.json learnsets) that can learn it — first the ones
// whose types match the move (STAB), then everyone else.

const CATEGORY_FILTERS = [
  ["all", "champ.allCategories"],
  ["physical", "champ.physical"],
  ["special", "champ.special"],
  ["status", "champ.status"],
];

const STAT_TONES = {
  orange: {
    box: "border-orange-500/40 bg-orange-500/10",
    label: "text-orange-300/80",
    value: "text-orange-100",
  },
  sky: {
    box: "border-sky-500/40 bg-sky-500/10",
    label: "text-sky-300/80",
    value: "text-sky-100",
  },
  violet: {
    box: "border-violet-500/40 bg-violet-500/10",
    label: "text-violet-300/80",
    value: "text-violet-100",
  },
  emerald: {
    box: "border-emerald-500/40 bg-emerald-500/10",
    label: "text-emerald-300/80",
    value: "text-emerald-100",
  },
};

function StatChip({ label, value, tone }) {
  const colors = STAT_TONES[tone];
  return (
    <span className={`inline-flex items-baseline gap-1.5 rounded-md border px-2 py-0.5 ${colors.box}`}>
      <span className={`text-[10px] uppercase tracking-wide ${colors.label}`}>{label}</span>
      <span className={`font-mono text-sm font-bold ${colors.value}`}>{value}</span>
    </span>
  );
}

// One row of learner sprites inside an expanded move card. `title` exposes the
// localized name on hover since only sprites are shown.
function LearnerGroup({ label, users, language }) {
  if (users.length === 0) return null;
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        <span>{label}</span>
        <span className="rounded-full border border-slate-700 bg-slate-900/60 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
          {users.length}
        </span>
      </div>
      <div className="flex flex-wrap gap-1">
        {users.map((p) => {
          const name = localized(p.names, language);
          return (
            <span key={p.id} title={name} className="inline-flex size-15 items-center justify-center">
              <ChampionSprite pokemon={p} className="size-15" alt={name} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function ChampionsMoves({ data, language }) {
  const { pokemon, movesById } = data;
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [flagFilter, setFlagFilter] = useState("all");
  const [sort, setSort] = useState("name");
  // Move id whose card is expanded to show its learner sprites. Only one card
  // opens at a time so the floating panels can't stack over each other.
  const [expandedMove, setExpandedMove] = useState(null);

  const toggleMove = (moveId) => {
    setExpandedMove((prev) => (prev === moveId ? null : moveId));
  };

  // Close the floating learner panel when clicking anywhere outside a move
  // card or pressing Escape.
  useEffect(() => {
    if (!expandedMove) return;
    const onPointerDown = (e) => {
      if (e.target.closest?.("[data-move-card]")) return;
      setExpandedMove(null);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setExpandedMove(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expandedMove]);

  const allMoves = useMemo(() => Object.values(movesById).filter((m) => m && m.id), [movesById]);

  // Reverse learnset index: move id → Pokémon that can learn it (dex order).
  // Deduped by baseSpecies so mega/regional/female/cosmetic forms only show
  // the species once (the base form appears first in the sorted roster).
  const usersByMove = useMemo(() => {
    const map = new Map();
    const seenByMove = new Map();
    for (const p of pokemon) {
      const species = p.baseSpecies || p.id;
      for (const moveId of p.learnset || []) {
        let seen = seenByMove.get(moveId);
        if (!seen) {
          seen = new Set();
          seenByMove.set(moveId, seen);
        }
        if (seen.has(species)) continue;
        seen.add(species);
        if (!map.has(moveId)) map.set(moveId, []);
        map.get(moveId).push(p);
      }
    }
    return map;
  }, [pokemon]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allMoves.filter((m) => {
      if (typeFilter !== "all" && m.type !== typeFilter) return false;
      if (categoryFilter !== "all" && m.category !== categoryFilter) return false;
      if (flagFilter !== "all") {
        if (flagFilter === "contact") {
          if (!m.contact) return false;
        } else if (!(m.classification || []).includes(flagFilter)) {
          return false;
        }
      }
      if (q) {
        const hay = `${m.id} ${localized(m.names, language)} ${localized(m.names, "en")} ${localized(m.descs, language)} ${localized(m.descs, "en")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "name") {
        return localized(a.names, language).localeCompare(localized(b.names, language), language);
      }
      if (sort === "type") {
        return TYPES.indexOf(a.type) - TYPES.indexOf(b.type) || localized(a.names, language).localeCompare(localized(b.names, language), language);
      }
      const [field, dir] = sort.split("-");
      const sign = dir === "asc" ? 1 : -1;
      const value = (m) => {
        if (field === "power") return m.power || 0;
        if (field === "accuracy") return m.accuracy == null || m.accuracy > 100 ? 101 : m.accuracy;
        if (field === "pp") return m.pp ?? 0;
        return 0;
      };
      const av = value(a);
      const bv = value(b);
      if (field === "power" && dir === "asc") {
        if (av === 0 && bv !== 0) return 1;
        if (bv === 0 && av !== 0) return -1;
      }
      return (av - bv) * sign || localized(a.names, language).localeCompare(localized(b.names, language), language);
    });
    return sorted;
  }, [allMoves, search, typeFilter, categoryFilter, flagFilter, sort, language]);

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.1fr]">
        <div className="relative">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("champ.filterMoves", language)}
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
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label={t("champ.allTypes", language)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          <option value="all">{t("champ.allTypes", language)}</option>
          {TYPES.map((type) => (
            <option key={type} value={type}>
              {getTypeName(type, language)}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          {CATEGORY_FILTERS.map(([value, labelKey]) => (
            <option key={value} value={value}>
              {t(labelKey, language)}
            </option>
          ))}
        </select>
        <select
          value={flagFilter}
          onChange={(e) => setFlagFilter(e.target.value)}
          aria-label={t("champ.allFlags", language)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          <option value="all">{t("champ.allFlags", language)}</option>
          {Object.entries(MOVE_FLAG_META).map(([flag, meta]) => (
            <option key={flag} value={flag}>
              {t(meta.key, language)}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label={t("champ.sortMoves", language)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          <option value="name">{t("champ.sortName", language)}</option>
          <option value="type">{t("champ.sortType", language)}</option>
          <option value="power-desc">{t("champ.power", language)} ↓</option>
          <option value="power-asc">{t("champ.power", language)} ↑</option>
          <option value="accuracy-desc">{t("champ.accuracy", language)} ↓</option>
          <option value="accuracy-asc">{t("champ.accuracy", language)} ↑</option>
          <option value="pp-desc">{t("champ.pp", language)} ↓</option>
          <option value="pp-asc">{t("champ.pp", language)} ↑</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {filtered.length} / {allMoves.length} {t("champ.tabMoves", language)}
        </span>
        <span>{t("champ.moveClickHint", language)}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-10 text-center text-sm text-slate-400">
          {t("champ.noMoves", language)}
        </div>
      ) : (
        <div className="grid gap-2 lg:grid-cols-2">
          {filtered.map((m) => {
            const mName = localized(m.names, language);
            const desc = localized(m.descs, language);
            const users = usersByMove.get(m.id) || [];
            // STAB = the Pokémon shares the move's type. Both groups keep dex order.
            const stabUsers = users.filter((p) => (p.types || []).includes(m.type));
            const otherUsers = users.filter((p) => !(p.types || []).includes(m.type));
            const open = expandedMove === m.id;
            return (
              // The learner panel is absolutely positioned below the card, so
              // expanding a move overlays the grid instead of stretching its row.
              <div key={m.id} data-move-card className="relative h-full">
                <button
                  type="button"
                  onClick={() => toggleMove(m.id)}
                  aria-expanded={open}
                  className="flex h-full w-full cursor-pointer flex-col rounded-xl border border-slate-700/70 bg-slate-800/45 p-3 text-left transition-colors hover:border-sky-500/50 hover:bg-slate-800/70"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-slate-100">{mName}</span>
                    <TypeBadges types={[m.type]} language={language} small />
                    <MoveCategoryIcon category={m.category} language={language} />
                    <MoveFlagBadges move={m} language={language} />
                    <span className="ml-auto rounded-full border border-slate-700 bg-slate-900/60 px-2 py-0.5 text-[10px] text-slate-400">
                      {t("champ.learnedBy", language)}: {users.length}
                    </span>
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className={`size-3.5 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
                    >
                      <path d="M5 8l5 5 5-5" />
                    </svg>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                    {m.category !== "status" && (
                      <StatChip label={t("champ.power", language)} value={m.power || "—"} tone="orange" />
                    )}
                    <StatChip
                      label={t("champ.accuracy", language)}
                      value={m.accuracy == null || m.accuracy > 100 ? "—" : m.accuracy}
                      tone="sky"
                    />
                    {m.pp != null && <StatChip label={t("champ.pp", language)} value={m.pp} tone="violet" />}
                    {m.priority !== 0 && (
                      <StatChip
                        label={t("champ.priority", language)}
                        value={m.priority > 0 ? `+${m.priority}` : m.priority}
                        tone="emerald"
                      />
                    )}
                  </div>
                  {desc && <p className="mt-1.5 whitespace-pre-line break-words text-xs leading-relaxed text-slate-400">{desc}</p>}
                </button>
                {open && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 space-y-2 overflow-y-auto rounded-xl border border-slate-600 bg-slate-900/98 p-2.5 shadow-2xl backdrop-blur">
                    {users.length === 0 ? (
                      <span className="text-[11px] text-slate-400">—</span>
                    ) : (
                      <>
                        <LearnerGroup label={t("champ.stabLearners", language)} users={stabUsers} language={language} />
                        <LearnerGroup label={t("champ.otherLearners", language)} users={otherUsers} language={language} />
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
