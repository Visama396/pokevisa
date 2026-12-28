import { useCallback, useEffect, useMemo, useState } from "react";
import { Swords } from "lucide-react";
import { getChampionsTeams, getPublicChampionsTeams } from "../../lib/auth";
import { analyzeTeams, localized, parseShowdownTeam } from "../../lib/champions";
import { getStatShortLabel, t } from "../../stores/translations";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ChampionSprite, ChampSelect, EffectBadge, TeamPreview, TypeBadges } from "./shared";

// Team Compare tab (Matchup Lab):
//   - Pick any two teams: your saved teams and public community teams (plus
//     Showdown codes imported here for ad-hoc comparisons). Selections are kept
//     in local state; saved teams live in Supabase `champions_teams`
//     (migration 018).
//   - Overview of both teams (size, average BST, fastest member, shared
//     weaknesses and type pressure).
//   - Biggest threats per side from a 6×6 deterministic matchup matrix.
//   - Matrix cells show the first team's best type multiplier against each
//     second-team member with a speed indicator (▲ faster / ▼ slower / • tie).
//   - Counterplay plan suggests first-team answers for each second-team
//     Pokémon from type matchups, estimated damage and Speed (analyzeTeams in
//     src/lib/champions.js). All rule-based, no AI.
//   - With no available teams, an Empty state links to Team Builder and the
//     Showdown importer.

function advantageLabel(adv, language) {
  if (adv >= 6) return { text: t("champ.favorable", language), cls: "text-emerald-300" };
  if (adv <= -6) return { text: t("champ.unfavorable", language), cls: "text-red-300" };
  return { text: t("champ.evenMatchupShort", language), cls: "text-slate-400" };
}

function advantageBadge(adv, language) {
  const label = advantageLabel(adv, language);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/50 px-1.5 py-0.5 text-[10px] font-semibold ${label.cls}`}>
      {label.text}
      <span className="font-mono opacity-70">{adv > 0 ? `+${adv}` : adv}</span>
    </span>
  );
}

export default function ChampionsTeamCompare({ data, language, account, onOpenBuilder }) {
  const [selectedCell, setSelectedCell] = useState(null);
  const [savedTeams, setSavedTeams] = useState({ loading: true, mine: [], publicTeams: [] });
  // Teams imported from Showdown codes inside this tab; session-local.
  const [importedTeams, setImportedTeams] = useState([]);
  const [selectedA, setSelectedA] = useState("");
  const [selectedB, setSelectedB] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importNotice, setImportNotice] = useState(null);
  const [importWarnings, setImportWarnings] = useState([]);

  const refreshTeams = useCallback(async () => {
    setSavedTeams((prev) => ({ ...prev, loading: true }));
    const [mine, publicTeams] = await Promise.all([
      account?.id ? getChampionsTeams(account.id) : Promise.resolve([]),
      getPublicChampionsTeams(),
    ]);
    setSavedTeams({ loading: false, mine, publicTeams });
  }, [account?.id]);

  useEffect(() => {
    refreshTeams();
  }, [refreshTeams]);

  // All selectable teams with unique ids: own saved teams, public community
  // teams and Showdown codes imported in this tab. `source` drives the suffix.
  const teamOptions = useMemo(() => {
    const hasMembers = (candidate) => Array.isArray(candidate) && candidate.some((set) => set?.pid);
    const options = [];
    const mineIds = new Set();
    for (const row of savedTeams.mine) {
      if (!hasMembers(row.team)) continue;
      mineIds.add(row.id);
      options.push({
        id: row.id,
        name: row.name,
        team: row.team,
        source: "mine",
        isPublic: !!row.is_public,
      });
    }
    for (const row of savedTeams.publicTeams) {
      if (mineIds.has(row.id) || !hasMembers(row.team)) continue;
      const author = row.accounts?.display_name || row.accounts?.username || "";
      options.push({
        id: row.id,
        name: row.name,
        team: row.team,
        source: "public",
        author,
      });
    }
    for (const imported of importedTeams) {
      options.push({
        id: imported.id,
        name: t("champ.importedTeam", language).replaceAll("{n}", String(imported.index)),
        team: imported.team,
        source: "imported",
      });
    }
    return options;
  }, [savedTeams, importedTeams, language]);

  const selectOptions = useMemo(
    () =>
      teamOptions.map((option) => {
        let suffix = "";
        if (option.source === "mine") {
          suffix = t(option.isPublic ? "champ.saveTeamPublic" : "champ.saveTeamPrivate", language);
        } else if (option.source === "public") {
          suffix = option.author
            ? t("champ.teamAuthor", language).replaceAll("{name}", option.author)
            : t("champ.saveTeamPublic", language);
        }
        return {
          value: option.id,
          label: suffix ? `${option.name} · ${suffix}` : option.name,
        };
      }),
    [teamOptions, language]
  );

  const optionKey = teamOptions.map((option) => option.id).join("|");

  // Keep both selections valid as teams load or get imported; default to the
  // first two distinct teams when available.
  useEffect(() => {
    if (teamOptions.length === 0) {
      if (selectedA) setSelectedA("");
      if (selectedB) setSelectedB("");
      return;
    }
    const has = (id) => teamOptions.some((option) => option.id === id);
    const nextA = has(selectedA) ? selectedA : teamOptions[0].id;
    let nextB = has(selectedB) ? selectedB : "";
    if (!nextB) {
      const other = teamOptions.find((option) => option.id !== nextA);
      nextB = other ? other.id : "";
    }
    if (nextA !== selectedA) setSelectedA(nextA);
    if (nextB !== selectedB) setSelectedB(nextB);
  }, [optionKey, selectedA, selectedB, teamOptions]);

  const teamAOption = teamOptions.find((option) => option.id === selectedA) || null;
  const teamBOption = teamOptions.find((option) => option.id === selectedB) || null;
  const teamAName = teamAOption?.name || t("champ.teamOne", language);
  const teamBName = teamBOption?.name || t("champ.teamTwo", language);

  const analysis = useMemo(
    () => (teamAOption && teamBOption ? analyzeTeams(teamAOption.team, teamBOption.team, data) : null),
    [teamAOption, teamBOption, data]
  );

  const {
    aMembers = [],
    bMembers = [],
    aOverview,
    bOverview,
    aThreats = [],
    bThreats = [],
    counterplay = [],
  } = analysis || {};

  const aMap = new Map(aMembers.map((m) => [m.index, m]));
  const bMap = new Map(bMembers.map((m) => [m.index, m]));
  const cellByKey = new Map((analysis?.matrix || []).map((c) => [`${c.aIndex}:${c.bIndex}`, c]));

  const formatWarning = (warning) => {
    let message = t(warning.key, language);
    for (const [key, value] of Object.entries(warning.params || {})) {
      message = message.replaceAll(`{${key}}`, String(value));
    }
    return message;
  };

  // Parses a Showdown paste and adds it to the selectable teams. Users can
  // import multiple codes to compare them against each other.
  const handleImport = () => {
    const result = parseShowdownTeam(importText, data);
    if (result.imported > 0) {
      const id = `imported-${Date.now()}-${importedTeams.length + 1}`;
      setImportedTeams((prev) => [...prev, { id, index: prev.length + 1, team: result.team }]);
      setSelectedA((prev) => prev || id);
      setImportNotice({
        type: "ok",
        text: t("champ.showdownImported", language).replaceAll("{count}", String(result.imported)),
      });
      setImportWarnings(result.warnings);
      setImportText("");
    } else {
      setImportNotice({ type: "error", text: t("champ.showdownNoSets", language) });
      setImportWarnings(result.warnings.filter((warning) => warning.key !== "champ.showdownNoSets"));
    }
  };

  const importPanel = importOpen ? (
    <section className="space-y-2.5 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {t("champ.showdownTitle", language)}
        </h3>
        <button
          type="button"
          onClick={() => setImportOpen(false)}
          className="rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-[10px] font-medium text-slate-400 hover:border-slate-500 hover:text-white"
        >
          {t("champ.showdownClose", language)}
        </button>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-400">
        {t("champ.showdownImportHint", language)}
      </p>
      <textarea
        value={importText}
        onChange={(e) => {
          setImportText(e.target.value);
          setImportNotice(null);
          setImportWarnings([]);
        }}
        rows={8}
        spellCheck={false}
        placeholder={t("champ.showdownImportPlaceholder", language)}
        className="w-full rounded-lg border border-slate-700 bg-slate-900/70 p-2.5 font-mono text-[11px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleImport}
          disabled={!importText.trim()}
          className="rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("champ.showdownImportButton", language)}
        </button>
        {importNotice && (
          <p className={`text-[11px] font-medium ${importNotice.type === "ok" ? "text-emerald-300" : "text-amber-300"}`}>
            {importNotice.text}
          </p>
        )}
      </div>
      {importWarnings.length > 0 && (
        <ul className="space-y-1 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-200">
          {importWarnings.slice(0, 12).map((warning, i) => (
            <li key={i} className="flex gap-1.5">
              <span className="text-amber-400">•</span>
              <span>{formatWarning(warning)}</span>
            </li>
          ))}
          {importWarnings.length > 12 && (
            <li className="text-amber-300/70">+{importWarnings.length - 12}</li>
          )}
        </ul>
      )}
    </section>
  ) : null;

  const emptyActions = (
    <div className="flex flex-wrap justify-center gap-2">
      <button
        type="button"
        onClick={onOpenBuilder}
        className="rounded-lg border border-sky-500/60 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
      >
        {t("champ.tabTeam", language)}
      </button>
      <button
        type="button"
        onClick={() => setImportOpen((prev) => !prev)}
        className="rounded-lg border border-slate-600 bg-slate-900/60 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-400 hover:text-white"
      >
        {t("champ.importShowdownTeam", language)}
      </button>
    </div>
  );

  if (savedTeams.loading && teamOptions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-10 text-center text-sm text-slate-400">
        {t("champ.loadingTeams", language)}
      </div>
    );
  }

  if (teamOptions.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-xs text-slate-400">{t("champ.teamCompareHint", language)}</p>
        <Empty className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/40 py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="bg-slate-800 text-sky-300">
              <Swords className="size-4" />
            </EmptyMedia>
            <EmptyTitle className="text-slate-100">{t("champ.compareEmptyTitle", language)}</EmptyTitle>
            <EmptyDescription className="text-slate-400">
              {t("champ.compareEmptyDescription", language)}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>{emptyActions}</EmptyContent>
        </Empty>
        {importPanel}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Team selectors + Showdown import */}
      <section className="space-y-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="min-w-0 text-xs text-slate-400">{t("champ.teamCompareHint", language)}</p>
          <button
            type="button"
            onClick={() => setImportOpen((prev) => !prev)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
              importOpen
                ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                : "border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500 hover:text-white"
            }`}
          >
            {t("champ.showdownImport", language)}
          </button>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-sky-500/25 bg-sky-500/[0.03] p-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-sky-300">
              {t("champ.teamOne", language)}
            </label>
            <ChampSelect
              value={selectedA}
              onChange={setSelectedA}
              ariaLabel={t("champ.teamOne", language)}
              options={selectOptions}
              placeholder={t("champ.teamOne", language)}
              className="px-2.5 py-1.5 text-xs"
            />
            {teamAOption && <TeamPreview team={teamAOption.team} data={data} language={language} />}
          </div>
          <div className="space-y-2 rounded-xl border border-rose-500/25 bg-rose-500/[0.03] p-3">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-rose-300">
              {t("champ.teamTwo", language)}
            </label>
            <ChampSelect
              value={selectedB}
              onChange={setSelectedB}
              ariaLabel={t("champ.teamTwo", language)}
              options={selectOptions}
              placeholder={t("champ.teamTwo", language)}
              className="px-2.5 py-1.5 text-xs"
            />
            {teamBOption && <TeamPreview team={teamBOption.team} data={data} language={language} />}
          </div>
        </div>
      </section>

      {importPanel}

      {!teamAOption || !teamBOption || !analysis ? (
        <Empty className="rounded-2xl border border-dashed border-slate-700 bg-slate-800/40 py-8">
          <EmptyHeader>
            <EmptyTitle className="text-slate-100">{t("champ.selectTwoTeams", language)}</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>{emptyActions}</EmptyContent>
        </Empty>
      ) : (
        <>
      {/* Overviews */}
      <div className="grid gap-3 lg:grid-cols-2">
        <OverviewCard title={teamAName} overview={aOverview} data={data} language={language} accent="sky" />
        <OverviewCard title={teamBName} overview={bOverview} data={data} language={language} accent="rose" />
      </div>

      {/* Threat lists */}
      <div className="grid gap-3 lg:grid-cols-2">
        <ThreatList
          title={t("champ.teamThreats", language).replaceAll("{team}", teamAName)}
          items={aThreats}
          data={data}
          language={language}
          accent="sky"
        />
        <ThreatList
          title={t("champ.teamThreats", language).replaceAll("{team}", teamBName)}
          items={bThreats}
          data={data}
          language={language}
          accent="rose"
        />
      </div>

      {/* Matchup matrix */}
      <section className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-sm font-bold text-white">{t("champ.matchupMatrix", language)}</h2>
          <p className="text-[10px] text-slate-500">
            {t("champ.matchupMatrixHint", language)
              .replaceAll("{teamA}", teamAName)
              .replaceAll("{teamB}", teamBName)}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-1 text-xs">
            <thead>
              <tr>
                <th className="p-1 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {teamAName} ↓ / {teamBName} →
                </th>
                {bMembers.map((bm) => (
                  <th key={bm.index} className="p-1 text-center align-bottom">
                    <div className="flex flex-col items-center gap-1">
                      <ChampionSprite pokemon={bm.pokemon} className="size-9" />
                      <span className="max-w-24 truncate text-[10px] font-semibold text-slate-300">
                        {localized(bm.pokemon.names, language)}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {aMembers.map((am) => (
                <tr key={am.index}>
                  <th className="p-1 text-left">
                    <div className="flex items-center gap-2">
                      <ChampionSprite pokemon={am.pokemon} className="size-9 shrink-0" />
                      <span className="max-w-28 truncate text-[10px] font-semibold text-slate-300">
                        {localized(am.pokemon.names, language)}
                      </span>
                    </div>
                  </th>
                  {bMembers.map((bm) => {
                    const cell = cellByKey.get(`${am.index}:${bm.index}`);
                    if (!cell) return <td key={bm.index} />;
                    const key = `${am.index}:${bm.index}`;
                    const active = selectedCell === key;
                    const speedMark = cell.faster === "a" ? "▲" : cell.faster === "b" ? "▼" : "•";
                    const speedCls =
                      cell.faster === "a" ? "text-emerald-300" : cell.faster === "b" ? "text-red-300" : "text-slate-500";
                    return (
                      <td key={bm.index} className="p-0">
                        <button
                          type="button"
                          onClick={() => setSelectedCell(active ? null : key)}
                          title={
                            cell.aMove
                              ? `${localized(am.pokemon.names, language)} → ${localized(cell.aMove.move.names, language)}: ${cell.aPct}%`
                              : t("champ.noDamagingMove", language)
                          }
                          className={`flex w-full flex-col items-center gap-1 rounded-lg border p-1.5 transition-colors ${
                            active
                              ? "border-sky-400 bg-sky-500/15"
                              : "border-slate-700/70 bg-slate-900/40 hover:border-slate-500 hover:bg-slate-900/70"
                          }`}
                        >
                          {cell.aMove ? (
                            <EffectBadge mult={cell.aEff} />
                          ) : (
                            <span className="text-[10px] text-slate-600">—</span>
                          )}
                          <span className={`text-[10px] font-mono leading-none ${speedCls}`}>{speedMark}</span>
                          {cell.aMove && (
                            <span className="font-mono text-[10px] text-slate-400">{cell.aPct}%</span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Selected cell details */}
        {selectedCell && aMap.has(Number(selectedCell.split(":")[0])) && bMap.has(Number(selectedCell.split(":")[1])) && (
          (() => {
            const [ai, bi] = selectedCell.split(":").map(Number);
            const am = aMap.get(ai);
            const bm = bMap.get(bi);
            const cell = cellByKey.get(selectedCell);
            if (!cell) return null;
            const adv = advantageLabel(cell.advantage, language);
            return (
              <div className="mt-3 rounded-xl border border-sky-500/30 bg-slate-900/50 p-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-sky-200">{localized(am.pokemon.names, language)}</span>
                  <span className="text-slate-500">vs</span>
                  <span className="font-semibold text-rose-200">{localized(bm.pokemon.names, language)}</span>
                  <span className={`ml-auto font-semibold ${adv.cls}`}>{adv.text}</span>
                </div>
                <div className="mt-2 grid gap-2 text-[11px] text-slate-400 sm:grid-cols-2">
                  <div>
                    <span className="font-semibold text-slate-300">{t("champ.bestMove", language)}:</span>{" "}
                    {cell.aMove ? (
                      <>
                        {localized(cell.aMove.move.names, language)} ({cell.aPct}% · ×{cell.aEff})
                      </>
                    ) : (
                      t("champ.noDamagingMove", language)
                    )}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-300">{t("champ.incoming", language)}:</span>{" "}
                    {cell.bMove ? (
                      <>
                        {localized(cell.bMove.move.names, language)} ({cell.bPct}% · ×{cell.bEff})
                      </>
                    ) : (
                      t("champ.noDamagingMove", language)
                    )}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-300">{t("champ.speedOrder", language)}:</span>{" "}
                    {localized(cell.faster === "a" ? am.pokemon.names : cell.faster === "b" ? bm.pokemon.names : {}, language) ||
                      t("champ.speedTie", language)}{" "}
                    {cell.faster === "tie" ? "" : t("champ.movesFirst", language)}{" "}
                    <span className="font-mono text-slate-500">({cell.aSpe} / {cell.bSpe})</span>
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </section>

      {/* Counterplay plan */}
      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-bold text-white">{t("champ.counterplay", language)}</h2>
          <p className="mt-1 text-[11px] text-slate-500">{t("champ.counterplayHint", language).replaceAll("{teamA}", teamAName).replaceAll("{teamB}", teamBName)}</p>
        </div>
        <div className="grid gap-3">
          {counterplay.map(({ bIndex, pokemon: bPokemon, answers }) => (
            <article key={bIndex} className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
              <div className="mb-3 flex items-center gap-3">
                <ChampionSprite pokemon={bPokemon} className="size-11 shrink-0" />
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-white">{localized(bPokemon.names, language)}</h3>
                  <TypeBadges types={bPokemon.types} language={language} small />
                </div>
                <span className="ml-auto max-w-40 truncate text-[10px] text-slate-500">{teamBName}</span>
              </div>
              <div className="grid gap-2 md:grid-cols-3">
                {answers.map((ans) => {
                  const adv = advantageLabel(ans.advantage, language);
                  const moveName = ans.move ? localized(ans.move.names, language) : t("champ.noDamagingMove", language);
                  return (
                    <div
                      key={ans.pid}
                      className={`rounded-xl border p-2.5 ${
                        ans === answers[0]
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : "border-slate-700/70 bg-slate-900/40"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <ChampionSprite pokemon={ans.pokemon} className="size-9 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-slate-100">
                            {localized(ans.pokemon.names, language)}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {ans === answers[0] ? t("champ.bestAnswer", language) : t("champ.answers", language)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-[10px] font-semibold ${adv.cls}`}>{adv.text}</div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {ans.faster === "a" ? "▲" : ans.faster === "b" ? "▼" : "•"}
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 space-y-1 text-[10px] text-slate-400">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">{t("champ.bestMove", language)}</span>
                          <span className="min-w-0 flex-1 truncate text-right text-slate-200">{moveName}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">{t("champ.damage", language)}</span>
                          <span className="font-mono text-slate-200">
                            {ans.pct}% {ans.eff ? `· ×${ans.eff}` : ""}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">{t("champ.incoming", language)}</span>
                          <span className="font-mono text-slate-200">{ans.incomingPct}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="text-center text-[11px] text-slate-500">{t("champ.matchupNote", language)}</p>
        </>
      )}
    </div>
  );
}

function OverviewCard({ title, overview, data, language, accent }) {
  const { pokemonById } = data;
  const fastest = overview.fastest?.pid ? pokemonById[overview.fastest.pid] : null;
  const border = accent === "sky" ? "border-sky-500/30" : "border-rose-500/30";
  const text = accent === "sky" ? "text-sky-200" : "text-rose-200";
  return (
    <section className={`rounded-2xl border ${border} bg-slate-800/40 p-4`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className={`text-sm font-bold ${text}`}>{title}</h2>
        <span className="text-[10px] text-slate-500">
          {t("champ.teamOverview", language)} · {overview.size}/6
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">{t("champ.averageBST", language)}</div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-100">{overview.avgBst}</div>
        </div>
        <div className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-2.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">{t("champ.fastest", language)}</div>
          {fastest ? (
            <div className="mt-1 flex items-center gap-2">
              <ChampionSprite pokemon={fastest} className="size-8 shrink-0" />
              <div className="min-w-0">
                <div className="truncate text-[11px] font-semibold text-slate-100">
                  {localized(fastest.names, language)}
                </div>
                <div className="font-mono text-[10px] text-slate-500">{getStatShortLabel("spe", language)} {overview.fastest.spe}</div>
              </div>
            </div>
          ) : (
            <div className="mt-1 text-slate-500">—</div>
          )}
        </div>
      </div>
      {overview.sharedWeaknesses.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 text-[10px] uppercase tracking-wider text-slate-500">
            {t("champ.sharedWeaknesses", language)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {overview.sharedWeaknesses.map(({ type, count }) => (
              <span
                key={type}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-1.5 py-0.5"
              >
                <TypeBadges types={[type]} language={language} small />
                <span className="font-mono text-[10px] font-semibold text-red-300">×{count}</span>
              </span>
            ))}
          </div>
        </div>
      )}
      {overview.weaknesses.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 text-[10px] uppercase tracking-wider text-slate-500">
            {t("champ.teamCoverage", language)}
          </div>
          <div className="space-y-1">
            {overview.weaknesses.slice(0, 5).map(({ type, weakCount, answer }) => (
              <div key={type} className="flex items-center gap-2 text-[10px] text-slate-400">
                <TypeBadges types={[type]} language={language} small />
                <span className="font-mono text-red-300">×{weakCount}</span>
                <span className="text-slate-500">{t("champ.weakTo", language)}</span>
                <span className="ml-auto flex items-center gap-1 text-slate-300">
                  {answer ? (
                    <>
                      <ChampionSprite pokemon={answer} className="size-6" />
                      <span className="max-w-28 truncate">{localized(answer.names, language)}</span>
                    </>
                  ) : (
                    <span className="text-red-300">—</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function ThreatList({ title, items, data, language, accent }) {
  const { pokemonById } = data;
  const border = accent === "sky" ? "border-sky-500/30" : "border-rose-500/30";
  const text = accent === "sky" ? "text-sky-200" : "text-rose-200";
  return (
    <section className={`rounded-2xl border ${border} bg-slate-800/40 p-4`}>
      <h2 className={`mb-3 text-sm font-bold ${text}`}>{title}</h2>
      <div className="space-y-2">
        {items.map((threat) => {
          const target = threat.bestTarget?.pid ? pokemonById[threat.bestTarget.pid] : null;
          const moveName = threat.bestTarget?.move
            ? localized(threat.bestTarget.move.names, language)
            : "";
          return (
            <div
              key={threat.index}
              className="flex items-center gap-2.5 rounded-xl border border-slate-700/70 bg-slate-900/40 p-2"
            >
              <ChampionSprite pokemon={threat.pokemon} className="size-10 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-slate-100">
                  {localized(threat.pokemon.names, language)}
                </div>
                {target && (
                  <div className="truncate text-[10px] text-slate-500">
                    {t("champ.bestMove", language)}: <span className="text-slate-300">{moveName}</span>{" "}
                    <span className="font-mono">({threat.bestTarget.pct}%)</span> vs{" "}
                    {localized(target.names, language)}
                  </div>
                )}
              </div>
              <div className="shrink-0 text-right">
                {advantageBadge(threat.avgAdvantage, language)}
                <div className="mt-0.5 text-[9px] uppercase tracking-wide text-slate-600">
                  {t("champ.advantage", language)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
