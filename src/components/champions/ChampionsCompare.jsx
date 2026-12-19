import { useEffect, useMemo, useState } from "react";
import {
  analyze1v1,
  defensiveProfile,
  localized,
  NEUTRAL_MODS,
} from "../../lib/champions";
import { getStatLabel, getStatShortLabel, getTypeName, t } from "../../stores/translations";
import { ChampionSprite, Combobox, EffectBadge, MoveCategoryIcon, TypeBadges, pokemonOptions } from "./shared";
import { ClickTooltip } from "@/components/ui/click-tooltip";

// 1v1 comparison tab. Uses deterministic Level 50 neutral/0 SP stats by
// default, shows side-by-side stat comparison, Speed order, each side's best
// damaging moves (or a specifically selected move), damage estimates and
// defensive type profiles. Battle conditions (stat stages, status, item,
// ability, weather, terrain, screens, Tailwind, Trick Room) are approximate
// modifiers passed to analyze1v1/estimateDamage.

const STAT_ROWS = [
  { key: "hp", labelKey: "hp" },
  { key: "atk", labelKey: "attack" },
  { key: "def", labelKey: "defense" },
  { key: "spa", labelKey: "special-attack" },
  { key: "spd", labelKey: "special-defense" },
  { key: "spe", labelKey: "speed" },
];

const STAGE_STATS = ["atk", "def", "spa", "spd", "spe"];
const WEATHER_OPTIONS = ["none", "harsh-sunlight", "rain", "sandstorm", "snow"];
const TERRAIN_OPTIONS = ["none", "electric-terrain", "grassy-terrain", "psychic-terrain", "misty-terrain"];
const STATUS_OPTIONS = ["none", "burn", "paralysis", "poison", "badlyPoisoned", "sleep", "freeze"];
const WEATHER_VALUES = {
  none: "none",
  "harsh-sunlight": "sun",
  rain: "rain",
  sandstorm: "sandstorm",
  snow: "snow",
};
const TERRAIN_VALUES = {
  none: "none",
  "electric-terrain": "electric",
  "grassy-terrain": "grassy",
  "psychic-terrain": "psychic",
  "misty-terrain": "misty",
};

function defaultMods(pokemon) {
  const ability =
    pokemon?.abilities?.find((a) => !a.hidden)?.id || pokemon?.abilities?.[0]?.id || "";
  return {
    ...NEUTRAL_MODS,
    stages: { ...NEUTRAL_MODS.stages },
    ability,
    item: "",
  };
}

export default function ChampionsCompare({ data, language, presetA, presetB }) {
  const { pokemon, pokemonById, movesById, abilitiesById } = data;
  const options = useMemo(() => pokemonOptions(pokemon, language, movesById, abilitiesById), [pokemon, language, movesById, abilitiesById]);

  const [aId, setAId] = useState(presetA || "venusaur");
  const [bId, setBId] = useState(presetB || "charizard");
  const [aMods, setAMods] = useState(() => defaultMods(pokemonById[presetA || "venusaur"]));
  const [bMods, setBMods] = useState(() => defaultMods(pokemonById[presetB || "charizard"]));
  const [field, setField] = useState({ weather: "none", terrain: "none", trickRoom: false });
  const [aMove, setAMove] = useState("");
  const [bMove, setBMove] = useState("");

  useEffect(() => {
    if (presetA && pokemonById[presetA]) setAId(presetA);
  }, [presetA, pokemonById]);
  useEffect(() => {
    if (presetB && pokemonById[presetB]) setBId(presetB);
  }, [presetB, pokemonById]);

  // Switching species resets that side's battle conditions and selected move.
  useEffect(() => {
    setAMods(defaultMods(pokemonById[aId]));
    setAMove("");
  }, [aId, pokemonById]);
  useEffect(() => {
    setBMods(defaultMods(pokemonById[bId]));
    setBMove("");
  }, [bId, pokemonById]);

  const a = pokemonById[aId];
  const b = pokemonById[bId];

  // battle_states.json is an object keyed by state id.
  const battleStatesById = data.battleStates || {};
  const stateName = (id) => localized(battleStatesById[id]?.names, language) || id;

  const itemOptions = useMemo(
    () =>
      Object.values(data.itemsById)
        .sort((x, y) => localized(x.names, language).localeCompare(localized(y.names, language), language))
        .map((item) => [item.id, localized(item.names, language)]),
    [data.itemsById, language]
  );

  const moveOptionsFor = (pokemon) =>
    (pokemon?.learnset || [])
      .map((id) => movesById[id])
      .filter(Boolean)
      .sort((x, y) => localized(x.names, language).localeCompare(localized(y.names, language), language))
      .map((move) => [move.id, localized(move.names, language)]);
  const aMoveOptions = useMemo(() => moveOptionsFor(a), [a, language, movesById]);
  const bMoveOptions = useMemo(() => moveOptionsFor(b), [b, language, movesById]);

  const analysis = useMemo(() => {
    if (!a || !b) return null;
    return analyze1v1(a, b, movesById, {
      aMods,
      bMods,
      field: {
        weather: WEATHER_VALUES[field.weather] || "none",
        terrain: TERRAIN_VALUES[field.terrain] || "none",
        trickRoom: field.trickRoom,
      },
      aSelectedMoveId: aMove || null,
      bSelectedMoveId: bMove || null,
    });
  }, [a, b, movesById, aMods, bMods, field, aMove, bMove]);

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

      {/* Battle conditions shared by both sides */}
      <section className="space-y-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">{t("champ.battleConditions", language)}</h2>
          <span className="text-[10px] text-slate-500">{t("champ.matchupNote", language)}</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="shrink-0">{t("champ.weather", language)}</span>
            <select
              value={field.weather}
              onChange={(e) => setField((prev) => ({ ...prev, weather: e.target.value }))}
              className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              {WEATHER_OPTIONS.map((id) => (
                <option key={id} value={id}>
                  {id === "none" ? t("champ.none", language) : stateName(id)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="shrink-0">{t("champ.terrain", language)}</span>
            <select
              value={field.terrain}
              onChange={(e) => setField((prev) => ({ ...prev, terrain: e.target.value }))}
              className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              {TERRAIN_OPTIONS.map((id) => (
                <option key={id} value={id}>
                  {id === "none" ? t("champ.none", language) : stateName(id)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/50 px-2 py-1.5 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={field.trickRoom}
              onChange={(e) => setField((prev) => ({ ...prev, trickRoom: e.target.checked }))}
              className="accent-sky-400"
            />
            <span>{stateName("trick-room")}</span>
          </label>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <SideConditions
            side="a"
            pokemon={a}
            mods={aMods}
            setMods={setAMods}
            language={language}
            itemOptions={itemOptions}
            moveOptions={aMoveOptions}
            selectedMove={aMove}
            setSelectedMove={setAMove}
            stateName={stateName}
            abilitiesById={abilitiesById}
          />
          <SideConditions
            side="b"
            pokemon={b}
            mods={bMods}
            setMods={setBMods}
            language={language}
            itemOptions={itemOptions}
            moveOptions={bMoveOptions}
            selectedMove={bMove}
            setSelectedMove={setBMove}
            stateName={stateName}
            abilitiesById={abilitiesById}
          />
        </div>
      </section>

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
              <span className="font-mono text-[10px] text-slate-500">
                {getStatShortLabel("spe", language)} {analysis.aSpeed} / {analysis.bSpeed}
              </span>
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

          {/* Best moves / selected move */}
          <div className="grid gap-3 lg:grid-cols-2">
            <BestMovesCard
              title={`${t(aMove ? "champ.selectedMove" : "champ.bestMoves", language)} · ${labelA}`}
              moves={analysis.aMoves}
              language={language}
              accent="sky"
            />
            <BestMovesCard
              title={`${t(bMove ? "champ.selectedMove" : "champ.bestMoves", language)} · ${labelB}`}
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

function SideConditions({
  side,
  pokemon,
  mods,
  setMods,
  language,
  itemOptions,
  moveOptions,
  selectedMove,
  setSelectedMove,
  stateName,
  abilitiesById,
}) {
  const accent = side === "a" ? "border-sky-500/30" : "border-rose-500/30";
  const heading = side === "a" ? "text-sky-300" : "text-rose-300";
  if (!pokemon) return null;
  const pokemonName = localized(pokemon.names, language) || pokemon.id;

  const abilityOptions = (pokemon.abilities || []).map((entry) => {
    const ability = abilitiesById?.[entry.id];
    const name = localized(ability?.names, language) || entry.id;
    return [
      entry.id,
      entry.hidden ? `${name} · ${t("champ.hiddenAbility", language)}` : name,
    ];
  });

  const patch = (next) => setMods((prev) => ({ ...prev, ...next }));
  const setStage = (stat, value) =>
    setMods((prev) => ({
      ...prev,
      stages: { ...prev.stages, [stat]: Number(value) },
    }));

  const toggle = (key, checked) => patch({ [key]: checked });

  return (
    <div className={`space-y-2.5 rounded-xl border ${accent} bg-slate-900/40 p-3`}>
      <div className={`text-[11px] font-semibold uppercase tracking-wider ${heading}`}>
        {pokemonName}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="w-14 shrink-0">{t("champ.ability", language)}</span>
          <select
            value={mods.ability || ""}
            onChange={(e) => patch({ ability: e.target.value })}
            className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {abilityOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="w-14 shrink-0">{t("champ.heldItem", language)}</span>
          <select
            value={mods.item || ""}
            onChange={(e) => patch({ item: e.target.value })}
            className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="">{t("champ.none", language)}</option>
            {itemOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="w-14 shrink-0">{t("champ.move", language)}</span>
          <select
            value={selectedMove}
            onChange={(e) => setSelectedMove(e.target.value)}
            className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="">{t("champ.autoMoves", language)}</option>
            {moveOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-[11px] text-slate-400">
          <span className="w-14 shrink-0">{t("champ.status", language)}</span>
          <select
            value={mods.status || "none"}
            onChange={(e) => patch({ status: e.target.value })}
            className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {STATUS_OPTIONS.map((id) => (
              <option key={id} value={id}>
                {id === "none" ? t("champ.none", language) : t(`champ.status.${id}.name`, language)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          {t("champ.statStages", language)}
        </div>
        <div className="grid grid-cols-5 gap-1">
          {STAGE_STATS.map((stat) => (
            <label key={stat} className="flex flex-col items-center gap-0.5 text-[10px] text-slate-400">
              <span>{getStatShortLabel(stat, language)}</span>
              <select
                value={mods.stages?.[stat] ?? 0}
                onChange={(e) => setStage(stat, e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-slate-900/70 px-0.5 py-1 text-center text-[11px] text-slate-100 focus:border-sky-500 focus:outline-none"
              >
                {Array.from({ length: 13 }, (_, i) => i - 6).map((n) => (
                  <option key={n} value={n}>
                    {n > 0 ? `+${n}` : n}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-slate-300">
        {[
          ["tailwind", "tailwind"],
          ["reflect", "reflect"],
          ["lightScreen", "light-screen"],
          ["auroraVeil", "aurora-veil"],
        ].map(([key, stateId]) => (
          <label key={key} className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={!!mods[key]}
              onChange={(e) => toggle(key, e.target.checked)}
              className="accent-sky-400"
            />
            <span>{stateName(stateId)}</span>
          </label>
        ))}
      </div>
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
          {moves.map(({ move, estimate }, index) => {
            const isDamaging = move.category !== "status" && move.power > 0;
            return (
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
                  {isDamaging && <EffectBadge mult={estimate.effectiveness} />}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                  <span>
                    {t("champ.power", language)} {move.power || "—"}
                  </span>
                  <span>
                    {t("champ.accuracy", language)}{" "}
                    {move.accuracy == null || move.accuracy > 100 ? "—" : move.accuracy}
                  </span>
                  {isDamaging ? (
                    <>
                      <span className={estimate.stab > 1 ? "text-emerald-300" : ""}>
                        STAB {estimate.stab > 1 ? `×${estimate.stab}` : "×1"}
                      </span>
                      <span className="ml-auto font-mono text-slate-300">
                        {estimate.min}–{estimate.max} ({estimate.minPct}–{estimate.maxPct}%)
                      </span>
                    </>
                  ) : (
                    <span className="ml-auto text-slate-500">{t("champ.status", language)}</span>
                  )}
                </div>
              </div>
            );
          })}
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
