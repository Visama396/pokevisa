import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { localized } from "../../lib/champions";
import {
  buildRosterLookup,
  compactSlug,
  fetchMetarollOverview,
  formatMetarollDate,
} from "../../lib/championsMeta";
import { getStatShortLabel, t } from "../../stores/translations";
import { ChampionSprite, MetarollAttribution, RankDelta } from "./shared";

// Meta tab: the in-game Pokémon Champions ranked doubles ladder from MetaRoll
// (ranking.json), showing each Pokémon's rank, movement, most-used nature and
// Speed SP. Rows that map to a roster entry open its full detail page (via the
// Roster tab); MetaRoll's Showdown ids are mapped with buildRosterLookup.
// MetaRoll attribution is shown at the top; data refreshes on every mount and
// the shared module cache avoids duplicate requests. Opening a row morphs its
// sprite into the Roster detail view via the shared `champ-detail-sprite` View
// Transition (same animation as Roster cards).

const SPRITE_TRANSITION_NAME = "champ-detail-sprite";

// Keep the last loaded overview in memory so returning from a detail view can
// render the Meta grid (and its shared-element target sprite) immediately.
let cachedOverview = null;

function supportsViewTransition() {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function rankAccent(rank) {
  if (rank === 1) return "text-amber-300";
  if (rank === 2) return "text-slate-200";
  if (rank === 3) return "text-orange-300";
  return "text-sky-300";
}

export default function ChampionsMeta({
  data,
  language,
  onOpenPokemon,
  transitionSpriteId = null,
}) {
  const [status, setStatus] = useState(cachedOverview ? "ready" : "loading");
  const [overview, setOverview] = useState(cachedOverview);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  // Roster id of the row sprite currently owning the shared view-transition
  // name during the Meta → detail morph.
  const [activeSpriteId, setActiveSpriteId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!cachedOverview) setStatus("loading");
    fetchMetarollOverview()
      .then((next) => {
        cachedOverview = next;
        if (cancelled) return;
        setOverview(next);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled && !cachedOverview) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const openWithTransition = (rosterId) => {
    if (!supportsViewTransition()) {
      onOpenPokemon(rosterId);
      return;
    }
    // Name the clicked row's sprite before capturing the old view, then swap
    // the Meta tab for the Roster detail view inside the transition.
    flushSync(() => setActiveSpriteId(rosterId));
    document.startViewTransition(() => {
      flushSync(() => onOpenPokemon(rosterId));
      window.scrollTo(0, 0);
    });
  };

  const rosterLookup = useMemo(
    () => (overview ? buildRosterLookup(data.pokemon, overview.rankedIds) : new Map()),
    [overview, data.pokemon]
  );

  const entries = useMemo(() => {
    if (!overview) return [];
    const q = search.trim().toLowerCase();
    if (!q) return overview.entries;
    return overview.entries.filter((entry) => {
      const roster = rosterLookup.get(entry.id);
      const localName = roster ? localized(roster.names, language) : "";
      return `${entry.id} ${entry.name} ${localName}`.toLowerCase().includes(q);
    });
  }, [overview, search, rosterLookup, language]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-sm text-slate-400">
        <svg viewBox="0 0 20 20" fill="none" className="size-5 animate-spin text-sky-400" aria-hidden="true">
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
          <path d="M17 10a7 7 0 0 0-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {t("champ.usageLoading", language)}
      </div>
    );
  }

  if (status === "error" || !overview) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 p-6 text-sm text-red-200">
        <span>{t("champ.usageError", language)}</span>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-100 transition-colors hover:bg-red-500/20"
        >
          {t("champ.retry", language)}
        </button>
      </div>
    );
  }

  const dateText = formatMetarollDate(overview.capturedAt, language);

  return (
    <div className="space-y-5">
      {/* Ladder header + search */}
      <div className="space-y-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-white">{t("champ.metaTitle", language)}</h2>
              <span className="rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-300">
                {t("champ.doubles", language)}
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-xs text-slate-400">{t("champ.metaHint", language)}</p>
          </div>
          <div className="relative w-full sm:w-72">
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
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-slate-500">
          <span>
            {t("champ.season", language)} {overview.season} · {t("champ.updated", language)} {dateText} ·{" "}
            {entries.length} / {overview.entries.length}
          </span>
          <MetarollAttribution language={language} />
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-10 text-center text-sm text-slate-400">
          {t("champ.noResults", language)}
        </div>
      ) : (
        <div className="grid gap-2 lg:grid-cols-2 2000:grid-cols-4">
          {entries.map((entry) => {
            const roster = rosterLookup.get(entry.id);
            const fallbackBase = data.pokemonById[entry.id.replace(/-bond$/, "")];
            const spritePokemon = roster || fallbackBase || null;
            const displayName = roster ? localized(roster.names, language) : entry.name;
            const nature = entry.nat ? data.naturesById[compactSlug(entry.nat)] : null;
            const natureName = entry.nat ? localized(nature?.names, language) || entry.nat : null;
            const clickable = Boolean(roster && onOpenPokemon);
            const inner = (
              <>
                <div className="flex w-11 shrink-0 flex-col items-center gap-0.5">
                  <span className={`font-mono text-sm font-bold ${rankAccent(entry.rank)}`}>#{entry.rank}</span>
                  <RankDelta rank={entry.rank} previousRank={entry.previousRank} language={language} />
                </div>
                {spritePokemon ? (
                  <ChampionSprite
                    pokemon={spritePokemon}
                    className="size-10 shrink-0"
                    alt={displayName}
                    style={
                      roster && (activeSpriteId === roster.id || transitionSpriteId === roster.id)
                        ? { viewTransitionName: SPRITE_TRANSITION_NAME }
                        : undefined
                    }
                  />
                ) : (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-700/60 bg-slate-900/50 text-sm text-slate-600">
                    ?
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-100">{displayName}</span>
                <span className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  {natureName && (
                    <span
                      title={t("champ.nature", language)}
                      className="rounded-full border border-slate-700 bg-slate-900/60 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {natureName}
                    </span>
                  )}
                  {entry.spe != null && (
                    <span className="rounded-full border border-slate-700 bg-slate-900/60 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                      {entry.spe} {getStatShortLabel("spe", language)}
                    </span>
                  )}
                  {clickable && (
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 text-slate-600 transition-colors group-hover:text-sky-300">
                      <path d="M8 5l5 5-5 5" />
                    </svg>
                  )}
                </span>
              </>
            );
            const rowClass =
              "flex w-full items-center gap-3 rounded-xl border border-slate-700/70 bg-slate-800/40 px-3 py-2 text-left transition-colors";
            return clickable ? (
              <button
                key={entry.id}
                type="button"
                onClick={() => openWithTransition(roster.id)}
                className={`group ${rowClass} hover:border-sky-500/50 hover:bg-slate-800`}
              >
                {inner}
              </button>
            ) : (
              <div key={entry.id} className={rowClass}>
                {inner}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
