import { useEffect, useMemo, useState } from "react";
import {
  analyze1v1,
  defensiveProfile,
  localized,
} from "../../lib/champions";
import { getStatLabel, getStatShortLabel, getTypeName, t } from "../../stores/translations";
import { ChampionSprite, Combobox, EffectBadge, MoveCategoryIcon, TypeBadges, pokemonOptions } from "./shared";
import { ClickTooltip } from "@/components/ui/click-tooltip";

// 1v1 comparison tab. Uses deterministic Level 50 neutral/0 SP stats, shows
// side-by-side stat comparison, Speed order, each side's best damaging moves
// with estimated damage ranges, and both defensive type profiles.

const STAT_ROWS = [
  { key: "hp", labelKey: "hp" },
  { key: "atk", labelKey: "attack" },
  { key: "def", labelKey: "defense" },
  { key: "spa", labelKey: "special-attack" },
  { key: "spd", labelKey: "special-defense" },
  { key: "spe", labelKey: "speed" },
];

export default function ChampionsCompare({ data, language, presetA, presetB }) {
  const { pokemon, pokemonById, movesById, abilitiesById } = data;
  const options = useMemo(() => pokemonOptions(pokemon, language, movesById, abilitiesById), [pokemon, language, movesById, abilitiesById]);

  const [aId, setAId] = useState(presetA || "venusaur");
  const [bId, setBId] = useState(presetB || "charizard");

  useEffect(() => {
    if (presetA && pokemonById[presetA]) setAId(presetA);
  }, [presetA, pokemonById]);
  useEffect(() => {
    if (presetB && pokemonById[presetB]) setBId(presetB);
  }, [presetB, pokemonById]);

  const a = pokemonById[aId];
  const b = pokemonById[bId];

  const analysis = useMemo(() => {
    if (!a || !b) return null;
    if (a.id === b.id) {
      // Same species: still show stats/moves, but skip the verdict drama.
      return analyze1v1(a, b, movesById);
    }
    return analyze1v1(a, b, movesById);
  }, [a, b, movesById]);

  const labelA = a ? localized(a.names, language) : "";
  const labelB = b ? localized(b.names, language) : "";
  const optionA = options.find((o) => o.value === aId);
  const optionB = options.find((o) => o.value === bId);

  return (
    <div className="space-y-5">
      <div className="grid items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {t("champ.pickPokemon", language)}
          </label>
          <Combobox
            options={options}
            value={aId}
            selectedLabel={optionA?.label}
            onChange={setAId}
            placeholder={t("champ.pickPokemon", language)}
            language={language}
            clearable={false}
          />
        </div>
        <div className="mx-auto rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-400">
          {t("champ.vs", language)}
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {t("champ.pickOpponent", language)}
          </label>
          <Combobox
            options={options}
            value={bId}
            selectedLabel={optionB?.label}
            onChange={setBId}
            placeholder={t("champ.pickOpponent", language)}
            language={language}
            clearable={false}
          />
        </div>
      </div>

      {!a || !b || !analysis ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-10 text-center text-sm text-slate-400">
          {t("champ.selectBoth", language)}
        </div>
      ) : (
        <>
          {/* Identity + verdict */}
          <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr]">
            <CompareIdentity pokemon={a} label={labelA} language={language} stats={analysis.aStats} side="a" abilitiesById={abilitiesById} />
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-800/40 px-5 py-4 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {t("champ.speedOrder", language)}
              </span>
              {analysis.faster === "tie" ? (
                <span className="text-sm font-semibold text-slate-200">{t("champ.speedTie", language)}</span>
              ) : (
                <span className="text-sm font-semibold text-slate-100">
                  {localized((analysis.faster === "a" ? a : b).names, language)}{" "}
                  {t("champ.movesFirst", language)}
                </span>
              )}
              <div className="h-px w-full bg-slate-700" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {analysis.verdict === "even" ? "" : t("champ.matchupFavors", language)}
              </span>
              <span
                className={`text-sm font-bold ${
                  analysis.verdict === "a"
                    ? "text-sky-300"
                    : analysis.verdict === "b"
                      ? "text-rose-300"
                      : "text-slate-200"
                }`}
              >
                {analysis.verdict === "even"
                  ? t("champ.evenMatchup", language)
                  : localized((analysis.verdict === "a" ? a : b).names, language)}
              </span>
            </div>
            <CompareIdentity pokemon={b} label={labelB} language={language} stats={analysis.bStats} side="b" abilitiesById={abilitiesById} />
          </div>

          {/* Stat comparison */}
          <section className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">{t("champ.statComparison", language)}</h2>
              <span className="text-[10px] text-slate-500">{t("champ.damageEstimate", language)}</span>
            </div>
            <div className="space-y-1.5">
              {STAT_ROWS.map((row) => {
                const av = analysis.aStats[row.key];
                const bv = analysis.bStats[row.key];
                const aWins = av > bv;
                const bWins = bv > av;
                const max = Math.max(av, bv, 1);
                return (
                  <div key={row.key} className="grid grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)] items-center gap-1.5 text-[11px] sm:gap-2 sm:text-xs">
                    <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2">
                      <span className={`whitespace-nowrap font-mono font-semibold ${aWins ? "text-sky-300" : "text-slate-300"}`}>
                        {av}
                        <span className="ml-1 text-[10px] font-normal text-slate-500">({a.baseStats[row.key]})</span>
                      </span>
                      <div className="flex h-2 w-12 min-w-0 shrink justify-end overflow-hidden rounded-full bg-slate-700/50 sm:w-24 lg:w-32">
                        <div
                          className={`h-full rounded-full ${aWins ? "bg-sky-400" : "bg-slate-500"}`}
                          style={{ width: `${(av / max) * 100}%` }}
                        />
                      </div>
                    </div>
                    <span className="break-words text-center text-[10px] font-semibold uppercase leading-tight tracking-wide text-slate-500">
                      {getStatLabel(row.labelKey, language)}
                    </span>
                    <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                      <div className="flex h-2 w-12 min-w-0 shrink overflow-hidden rounded-full bg-slate-700/50 sm:w-24 lg:w-32">
                        <div
                          className={`h-full rounded-full ${bWins ? "bg-rose-400" : "bg-slate-500"}`}
                          style={{ width: `${(bv / max) * 100}%` }}
                        />
                      </div>
                      <span className={`whitespace-nowrap font-mono font-semibold ${bWins ? "text-rose-300" : "text-slate-300"}`}>
                        {bv}
                        <span className="ml-1 text-[10px] font-normal text-slate-500">({b.baseStats[row.key]})</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Best moves */}
          <div className="grid gap-3 lg:grid-cols-2">
            <BestMovesCard
              title={`${t("champ.bestMoves", language)} · ${labelA}`}
              moves={analysis.aMoves}
              language={language}
              accent="sky"
            />
            <BestMovesCard
              title={`${t("champ.bestMoves", language)} · ${labelB}`}
              moves={analysis.bMoves}
              language={language}
              accent="rose"
            />
          </div>

          {/* Defensive profiles */}
          <div className="grid gap-3 lg:grid-cols-2">
            <DefenseCard pokemon={a} label={labelA} language={language} />
            <DefenseCard pokemon={b} label={labelB} language={language} />
          </div>

          <p className="text-center text-[11px] text-slate-500">{t("champ.matchupNote", language)}</p>
        </>
      )}
    </div>
  );
}

function CompareIdentity({ pokemon, label, language, stats, side, abilitiesById }) {
  const accent = side === "a" ? "border-sky-500/30" : "border-rose-500/30";
  const abilities = (pokemon.abilities || []).map((ab) => {
    const ability = abilitiesById?.[ab.id];
    return {
      id: ab.id,
      hidden: !!ab.hidden,
      name: localized(ability?.names, language) || ab.id,
      desc: localized(ability?.descs, language) || "",
    };
  });
  return (
    <div className={`flex items-center gap-4 rounded-2xl border ${accent} bg-slate-800/45 p-4`}>
      <div className="flex size-20 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/60">
        <ChampionSprite pokemon={pokemon} className="size-16" alt={label} />
      </div>
      <div className="min-w-0 space-y-1.5">
        <div className="text-[10px] font-mono text-slate-500">#{String(pokemon.dexNum).padStart(4, "0")}</div>
        <h2 className="truncate text-lg font-bold text-white">{label}</h2>
        <TypeBadges types={pokemon.types} language={language} small />
        {abilities.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {t("champ.abilities", language)}
            </span>
            {abilities.map((ab) => {
              const chip = (
                <span
                  className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${
                    ab.hidden
                      ? "border-violet-500/40 bg-violet-500/10 text-violet-300"
                      : "border-slate-600 bg-slate-900/60 text-slate-300"
                  }`}
                >
                  {ab.name}
                  {ab.hidden ? ` · ${t("champ.hiddenAbility", language)}` : ""}
                </span>
              );
              if (!ab.desc) return <span key={`${ab.id}-${ab.hidden}`}>{chip}</span>;
              return (
                <ClickTooltip
                  key={`${ab.id}-${ab.hidden}`}
                  content={ab.desc}
                  contentClassName="max-w-xs bg-slate-700 text-slate-200 border border-slate-600 text-xs leading-relaxed p-2"
                >
                  {chip}
                </ClickTooltip>
              );
            })}
          </div>
        )}
        <div className="text-[11px] text-slate-400">
          BST {pokemon.bst} · {getStatShortLabel("spe", language)} {stats.spe}
        </div>
      </div>
    </div>
  );
}

function BestMovesCard({ title, moves, language, accent }) {
  const border = accent === "sky" ? "border-sky-500/25" : "border-rose-500/25";
  return (
    <section className={`rounded-2xl border ${border} bg-slate-800/40 p-4`}>
      <h3 className="mb-3 text-sm font-bold text-white">{title}</h3>
      {moves.length === 0 ? (
        <p className="text-xs text-slate-500">{t("champ.noDamagingMove", language)}</p>
      ) : (
        <div className="space-y-2">
          {moves.map(({ move, estimate }, index) => (
            <div key={move.id} className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {index === 0 && (
                    <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-300">
                      #1
                    </span>
                  )}
                  <span className="text-sm font-semibold text-slate-100">
                    {localized(move.names, language)}
                  </span>
                  <TypeBadges types={[move.type]} language={language} small />
                  <MoveCategoryIcon category={move.category} language={language} className="size-5" />
                </div>
                <EffectBadge mult={estimate.effectiveness} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                <span>
                  {t("champ.power", language)} {move.power}
                </span>
                <span>
                  {t("champ.accuracy", language)}{" "}
                  {move.accuracy == null || move.accuracy > 100 ? "—" : move.accuracy}
                </span>
                <span className={estimate.stab > 1 ? "text-emerald-300" : ""}>
                  STAB {estimate.stab > 1 ? "×1.5" : "×1"}
                </span>
                <span className="ml-auto font-mono text-slate-300">
                  {estimate.min}–{estimate.max} ({estimate.minPct}–{estimate.maxPct}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function DefenseCard({ pokemon, label, language }) {
  const profile = useMemo(() => defensiveProfile(pokemon.types), [pokemon.types]);
  return (
    <section className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
      <h3 className="mb-2 text-sm font-bold text-white">
        {t("champ.defensiveProfile", language)} · {label}
      </h3>
      <div className="space-y-2 text-xs">
        <MiniDefenseRow label={t("champ.weaknesses", language)} entries={profile.weaknesses} language={language} tone="text-red-300" />
        <MiniDefenseRow label={t("champ.resistances", language)} entries={profile.resistances} language={language} tone="text-emerald-300" />
        <MiniDefenseRow label={t("champ.immunities", language)} entries={profile.immunities} language={language} tone="text-slate-200" />
      </div>
    </section>
  );
}

function MiniDefenseRow({ label, entries, language, tone }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={`w-24 shrink-0 text-[11px] font-semibold ${tone}`}>{label}</span>
      {entries.length === 0 ? (
        <span className="text-slate-600">—</span>
      ) : (
        entries.map(({ type, mult }) => (
          <span key={type} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/50 px-1.5 py-0.5">
            <span className="text-[10px] text-slate-300">{getTypeName(type, language)}</span>
            <EffectBadge mult={mult} />
          </span>
        ))
      )}
    </div>
  );
}
