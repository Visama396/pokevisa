import { useMemo, useState } from "react";
import { analyzeTeams, localized } from "../../lib/champions";
import { getStatShortLabel, t } from "../../stores/translations";
import { ChampionSprite, EffectBadge, TypeBadges } from "./shared";

// Team Compare tab (Matchup Lab):
//   - Overview of both teams (size, average BST, fastest member, shared
//     weaknesses and type pressure).
//   - Biggest threats per side from a 6×6 deterministic matchup matrix.
//   - Matrix cells show Team A's best type multiplier against each Team B
//     member with a speed indicator (▲ faster / ▼ slower / • tie).
//   - Counterplay plan suggests Team A answers for each Team B Pokémon from
//     type matchups, estimated damage and Speed (analyzeTeams in
//     src/lib/champions.js). All rule-based, no AI.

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

export default function ChampionsTeamCompare({ data, language, teams, setTab }) {
  const { pokemonById, movesById } = data;
  const [selectedCell, setSelectedCell] = useState(null);

  const analysis = useMemo(
    () => analyzeTeams(teams.a, teams.b, data),
    [teams.a, teams.b, data]
  );

  const { aMembers, bMembers, aOverview, bOverview, aThreats, bThreats, counterplay } = analysis;

  const hasA = aMembers.length > 0;
  const hasB = bMembers.length > 0;

  if (!hasA && !hasB) {
    return (
      <div className="space-y-4">
        <p className="text-xs text-slate-400">{t("champ.teamCompareHint", language)}</p>
        <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-10 text-center">
          <p className="text-sm text-slate-300">{t("champ.needTwoPokemon", language)}</p>
          <button
            type="button"
            onClick={() => setTab("team")}
            className="mt-3 rounded-lg border border-sky-500/60 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
          >
            {t("champ.tabTeam", language)}
          </button>
        </div>
      </div>
    );
  }

  if (!hasA || !hasB) {
    return (
      <div className="space-y-4">
        <p className="text-xs text-slate-400">{t("champ.teamCompareHint", language)}</p>
        <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-10 text-center">
          <p className="text-sm text-slate-300">{t("champ.teamNeedsBoth", language)}</p>
          <button
            type="button"
            onClick={() => setTab("team")}
            className="mt-3 rounded-lg border border-sky-500/60 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
          >
            {t("champ.tabTeam", language)}
          </button>
        </div>
      </div>
    );
  }

  const aMap = new Map(aMembers.map((m) => [m.index, m]));
  const bMap = new Map(bMembers.map((m) => [m.index, m]));
  const cellByKey = new Map(analysis.matrix.map((c) => [`${c.aIndex}:${c.bIndex}`, c]));

  return (
    <div className="space-y-5">
      <p className="text-xs text-slate-400">{t("champ.teamCompareHint", language)}</p>

      {/* Overviews */}
      <div className="grid gap-3 lg:grid-cols-2">
        <OverviewCard title={t("champ.teamA", language)} overview={aOverview} data={data} language={language} accent="sky" />
        <OverviewCard title={t("champ.teamB", language)} overview={bOverview} data={data} language={language} accent="rose" />
      </div>

      {/* Threat lists */}
      <div className="grid gap-3 lg:grid-cols-2">
        <ThreatList
          title={t("champ.teamAThreats", language)}
          items={aThreats}
          data={data}
          language={language}
          accent="sky"
        />
        <ThreatList
          title={t("champ.teamBThreats", language)}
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
          <p className="text-[10px] text-slate-500">{t("champ.matchupMatrixHint", language)}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-1 text-xs">
            <thead>
              <tr>
                <th className="p-1 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {t("champ.teamA", language)} ↓ / {t("champ.teamB", language)} →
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
          <p className="mt-1 text-[11px] text-slate-500">{t("champ.counterplayHint", language)}</p>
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
                <span className="ml-auto text-[10px] text-slate-500">{t("champ.teamB", language)}</span>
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
