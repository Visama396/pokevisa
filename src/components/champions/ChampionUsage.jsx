import { useEffect, useMemo, useState } from "react";
import { localized } from "../../lib/champions";
import {
  buildRosterLookup,
  compactSlug,
  fetchMetarollOverview,
  fetchMetarollPokemon,
  formatMetarollDate,
  formatPercent,
  getMegaUsage,
  resolveMetarollTarget,
  showdownSlug,
} from "../../lib/championsMeta";
import { getStatShortLabel, t } from "../../stores/translations";
import { MetarollAttribution, RankDelta } from "./shared";

// Ranked-usage section rendered inside the Roster full-page detail view.
// Pulls MetaRoll's in-game ladder breakdown for the selected Pokémon (mapping
// roster ids/forms/megas to MetaRoll entries) and shows ladder rank, most-used
// moves/items/abilities/natures, SP spreads, common teammates and matchups.
// Localized labels reuse the roster move/item/ability/nature/Pokémon data.
// Fails soft: the rest of the detail view never depends on MetaRoll availability.

function resolveLabel(map, name, language) {
  return localized(map?.[compactSlug(name)]?.names, language) || name;
}

function UsageBars({ title, rows, accent = "bg-sky-400", limit }) {
  const list = (rows || []).filter((row) => row && row.name);
  const shown = limit ? list.slice(0, limit) : list;
  if (shown.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-800/40 p-3">
      <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</h4>
      <div className="space-y-1.5">
        {shown.map((row) => {
          const pct = Math.max(0, Math.min(100, Number(row.percent) || 0));
          return (
            <div key={row.name} className="space-y-0.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="min-w-0 truncate text-slate-200">{row.label || row.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-slate-400">{formatPercent(row.percent)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-700/60">
                <div className={`h-full rounded-full ${accent}`} style={{ width: `${Math.max(2, pct)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SpreadsList({ rows, language }) {
  const shown = (rows || []).slice(0, 4);
  if (shown.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-800/40 p-3">
      <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {t("champ.usageSpreads", language)}
      </h4>
      <div className="space-y-1.5">
        {shown.map((spread, index) => {
          const stats = spread.statPoints || {};
          const parts = ["hp", "atk", "def", "spa", "spd", "spe"]
            .filter((key) => Number(stats[key]) > 0)
            .map((key) => `${Number(stats[key])} ${getStatShortLabel(key, language)}`);
          return (
            <div key={`${index}-${spread.percent}`} className="flex items-start justify-between gap-2 text-xs">
              <span className="min-w-0 break-words text-slate-200">{parts.length ? parts.join(" / ") : "—"}</span>
              <span className="shrink-0 font-mono text-[11px] text-slate-400">{formatPercent(spread.percent)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChipCloud({ title, names, tone = "border-slate-700 bg-slate-900/50 text-slate-300", className = "" }) {
  if (!names || names.length === 0) return null;
  return (
    <div className={className}>
      <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</h4>
      <div className="flex flex-wrap gap-1.5">
        {names.map((name, index) => (
          <span
            key={`${name}-${index}`}
            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${tone}`}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ChampionUsage({ pokemon, data, language }) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    (async () => {
      try {
        const overview = await fetchMetarollOverview();
        const target = resolveMetarollTarget(pokemon, overview.rankedIds);
        if (!target) {
          if (!cancelled) setState({ status: "empty", overview });
          return;
        }
        const payload = await fetchMetarollPokemon(target.metaId);
        const detail = payload?.entry || null;
        const mega = getMegaUsage(overview.megas, target);
        if (!detail || (target.isMega && !mega)) {
          if (!cancelled) setState({ status: "empty", overview });
          return;
        }
        if (!cancelled) setState({ status: "ready", overview, detail, mega });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pokemon, attempt]);

  const overview = state.overview || null;
  const rosterLookup = useMemo(
    () => (overview ? buildRosterLookup(data.pokemon, overview.rankedIds) : new Map()),
    [overview, data.pokemon]
  );

  const dateText = overview ? formatMetarollDate(overview.capturedAt, language) : "";

  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {t("champ.rankedUsage", language)}
        </h3>
        <MetarollAttribution language={language} className="text-[10px] text-slate-500" />
      </div>

      {state.status === "loading" && (
        <div className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-800/40 p-4 text-xs text-slate-400">
          <svg viewBox="0 0 20 20" fill="none" className="size-4 animate-spin text-sky-400" aria-hidden="true">
            <circle cx="10" cy="10" r="7" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
            <path d="M17 10a7 7 0 0 0-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {t("champ.usageLoading", language)}
        </div>
      )}

      {state.status === "error" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-xs text-red-200">
          <span>{t("champ.usageError", language)}</span>
          <button
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
            className="rounded-lg border border-red-400/40 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-100 transition-colors hover:bg-red-500/20"
          >
            {t("champ.retry", language)}
          </button>
        </div>
      )}

      {state.status === "empty" && overview && (
        <div className="space-y-1 rounded-xl border border-slate-700/80 bg-slate-800/40 p-3 text-xs text-slate-400">
          <p>{t("champ.usageNotRanked", language)}</p>
          <p className="text-[10px] text-slate-500">
            {t("champ.season", language)} {overview.season} · {t("champ.updated", language)} {dateText}
          </p>
        </div>
      )}

      {state.status === "ready" && (
        <div className="space-y-3 rounded-xl border border-slate-700/80 bg-slate-800/40 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sm font-bold text-sky-200">
                #{state.detail.rank}
              </span>
              <RankDelta rank={state.detail.rank} previousRank={state.detail.previousRank} language={language} />
              <span className="rounded-full border border-sky-500/30 bg-sky-500/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-300/90">
                {t("champ.doubles", language)}
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                {t("champ.season", language)} {overview.season}
              </span>
              <span className="text-[10px] text-slate-500">
                · {t("champ.updated", language)} {dateText}
              </span>
            </div>
            {state.mega && (
              <span className="rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-2 py-0.5 text-[10px] font-medium text-fuchsia-200">
                {t("champ.megaStone", language)}: {state.mega.stone} · {formatPercent(state.mega.percent)}{" "}
                {t("champ.ofRankedSets", language)}
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <UsageBars
                title={t("champ.usageMoves", language)}
                limit={8}
                accent="bg-sky-400"
                rows={(state.detail.moves || []).map((row) => ({
                  ...row,
                  label: resolveLabel(data.movesById, row.name, language),
                }))}
              />
            </div>
            <UsageBars
              title={t("champ.usageItems", language)}
              limit={6}
              accent="bg-amber-400"
              rows={(state.detail.items || []).map((row) => ({
                ...row,
                label: resolveLabel(data.itemsById, row.name, language),
              }))}
            />
            <UsageBars
              title={t("champ.abilities", language)}
              accent="bg-violet-400"
              rows={(state.detail.abilities || []).map((row) => ({
                ...row,
                label: resolveLabel(data.abilitiesById, row.name, language),
              }))}
            />
            <UsageBars
              title={t("champ.usageNatures", language)}
              limit={4}
              accent="bg-emerald-400"
              rows={(state.detail.natures || []).map((row) => ({
                ...row,
                label: resolveLabel(data.naturesById, row.name, language),
              }))}
            />
            <SpreadsList rows={state.detail.spreads} language={language} />
            <div className="rounded-xl border border-slate-700/80 bg-slate-800/40 p-3 sm:col-span-2">
              <ChipCloud
                title={t("champ.usageTeammates", language)}
                names={(state.detail.teammates || []).slice(0, 10).map((mate) => {
                  const roster = rosterLookup.get(showdownSlug(mate.name));
                  return roster ? localized(roster.names, language) : mate.name;
                })}
              />
              {(state.detail.matchups?.beats?.length > 0 || state.detail.matchups?.losesTo?.length > 0) && (
                <div className="mt-3 grid gap-3 border-t border-slate-700/60 pt-3 sm:grid-cols-2">
                  <ChipCloud
                    title={t("champ.usageBeats", language)}
                    tone="border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    names={(state.detail.matchups?.beats || []).slice(0, 6).map((name) => {
                      const roster = rosterLookup.get(showdownSlug(name));
                      return roster ? localized(roster.names, language) : name;
                    })}
                  />
                  <ChipCloud
                    title={t("champ.usageLosesTo", language)}
                    tone="border-red-500/30 bg-red-500/10 text-red-200"
                    names={(state.detail.matchups?.losesTo || []).slice(0, 6).map((name) => {
                      const roster = rosterLookup.get(showdownSlug(name));
                      return roster ? localized(roster.names, language) : name;
                    })}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
