import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  analyze1v1,
  defensiveProfile,
  localized,
  NEUTRAL_MODS,
  spreadTotal,
  TYPES,
} from "../../lib/champions";
import { useIsMobile } from "../../lib/useIsMobile";
import { getStatLabel, getStatShortLabel, getTypeName, t } from "../../stores/translations";
import { ButtonGroup } from "@/components/ui/button-group";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import {
  ChampionSprite,
  ChampCheckbox,
  ChampRadioCards,
  ChampRadioGroup,
  ChampSelect,
  Combobox,
  EffectBadge,
  MoveCategoryIcon,
  TypeBadges,
  pokemonOptions,
} from "./shared";

// 1v1 Calculator tab. Uses deterministic Level 50 neutral stats by default
// (with optional 66 SP spread per side), shows two colour-coded columns
// (blue player left, red enemy right) with each side's conditions, searchable
// learnset moves, damage estimates and defensive type profile. Battle
// conditions (status, item, ability, weather, terrain, screens, Tailwind,
// Trick Room) are approximate modifiers passed to analyze1v1/estimateDamage.

const SP_MAX_PER_STAT = 32;
const SP_MAX_TOTAL = 66;

const SP_STATS = [
  { key: "hp", labelKey: "hp", shortKey: "hp" },
  { key: "atk", labelKey: "attack", shortKey: "atk" },
  { key: "def", labelKey: "defense", shortKey: "def" },
  { key: "spa", labelKey: "special-attack", shortKey: "spa" },
  { key: "spd", labelKey: "special-defense", shortKey: "spd" },
  { key: "spe", labelKey: "speed", shortKey: "spe" },
];

// Battle stat stages exist for every stat except HP and range from -6 to +6.
const STAGE_KEYS = new Set(["atk", "def", "spa", "spd", "spe"]);
// In-battle stat boosts (no HP stage).
const STAGE_STATS = SP_STATS.filter(({ key }) => STAGE_KEYS.has(key));

const WEATHER_OPTIONS = ["harsh-sunlight", "rain", "sandstorm", "snow"];
const TERRAIN_OPTIONS = ["electric-terrain", "grassy-terrain", "psychic-terrain", "misty-terrain"];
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
    spread: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    ability,
    item: null,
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
  const isMobile = useIsMobile(1024);
  // Battle conditions stay sticky while scrolling. Start collapsed on mobile so
  // the sticky header doesn't cover half the screen; desktop starts expanded.
  const [conditionsOpen, setConditionsOpen] = useState(true);
  const conditionsInit = useRef(false);
  useEffect(() => {
    if (conditionsInit.current) return;
    conditionsInit.current = true;
    if (isMobile) setConditionsOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (presetA && pokemonById[presetA]) setAId(presetA);
  }, [presetA, pokemonById]);
  useEffect(() => {
    if (presetB && pokemonById[presetB]) setBId(presetB);
  }, [presetB, pokemonById]);

  // Switching species resets that side's battle conditions.
  useEffect(() => {
    setAMods(defaultMods(pokemonById[aId]));
  }, [aId, pokemonById]);
  useEffect(() => {
    setBMods(defaultMods(pokemonById[bId]));
  }, [bId, pokemonById]);

  const a = pokemonById[aId];
  const b = pokemonById[bId];

  // battle_states.json is an object keyed by state id.
  const battleStatesById = data.battleStates || {};
  const stateName = (id) => localized(battleStatesById[id]?.names, language) || id;

  // Item choices for the Held item Combobox, matching the Team Builder picker.
  const itemOptions = useMemo(
    () =>
      Object.values(data.itemsById)
        .sort((x, y) => localized(x.names, language).localeCompare(localized(y.names, language), language))
        .map((item) => ({
          value: item.id,
          label: localized(item.names, language),
          sub: item.battleCategories?.slice(0, 2).join(", ") || "",
          search: `${item.id} ${Object.values(item.names || {}).join(" ")}`.toLowerCase(),
        })),
    [data.itemsById, language]
  );

  const analysis = useMemo(() => {
    if (!a || !b) return null;
    return analyze1v1(a, b, movesById, {
      aMods,
      bMods,
      aSpread: aMods.spread,
      bSpread: bMods.spread,
      field: {
        weather: WEATHER_VALUES[field.weather] || "none",
        terrain: TERRAIN_VALUES[field.terrain] || "none",
        trickRoom: field.trickRoom,
      },
    });
  }, [a, b, movesById, aMods, bMods, field]);

  const labelA = a ? localized(a.names, language) : "";
  const labelB = b ? localized(b.names, language) : "";
  const optionA = options.find((o) => o.value === aId);
  const optionB = options.find((o) => o.value === bId);

  const weatherChoices = WEATHER_OPTIONS.map((id) => ({ value: id, label: stateName(id) }));
  const terrainChoices = TERRAIN_OPTIONS.map((id) => ({ value: id, label: stateName(id) }));
  const activeConditions = [];
  if (field.weather !== "none") activeConditions.push(stateName(field.weather));
  if (field.terrain !== "none") activeConditions.push(stateName(field.terrain));
  if (field.trickRoom) activeConditions.push(stateName("trick-room"));
  const activeConditionSummary = activeConditions.join(" · ");

  return (
    <div className="space-y-5">
      {/* Battle conditions shared by both sides. Sticky so field settings
          follow the user while scrolling; collapsible (start collapsed on
          mobile) so the sticky header doesn't cover half the screen. */}
      <section className="sticky top-2 z-30 rounded-2xl border border-slate-700/80 bg-slate-900/95 shadow-lg shadow-black/30 backdrop-blur">
        <Collapsible open={conditionsOpen} onOpenChange={setConditionsOpen}>
          <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left">
            <span className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-sm font-bold text-white">
                {t("champ.battleConditions", language)}
              </span>
              {!conditionsOpen && activeConditionSummary && (
                <span className="truncate text-[10px] text-slate-400">{activeConditionSummary}</span>
              )}
            </span>
            <ChevronDown
              className={`size-4 shrink-0 text-slate-400 transition-transform ${conditionsOpen ? "rotate-180" : ""}`}
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 px-4 pb-4">
            <p className="text-[10px] text-slate-500">{t("champ.matchupNote", language)}</p>
            <div className="grid gap-3 lg:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-slate-700/60 bg-slate-900/30 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {t("champ.weather", language)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setField((prev) => ({ ...prev, weather: "none" }))}
                    disabled={field.weather === "none"}
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                      field.weather === "none"
                        ? "cursor-default border-slate-700/60 bg-slate-800/40 text-slate-500"
                        : "border-slate-600 bg-slate-800 text-slate-200 hover:border-slate-500 hover:bg-slate-700 hover:text-white"
                    }`}
                  >
                    {t("champ.none", language)}
                  </button>
                </div>
                <ChampRadioGroup
                  name="champ-weather"
                  value={field.weather === "none" ? null : field.weather}
                  onChange={(value) => setField((prev) => ({ ...prev, weather: value }))}
                  options={weatherChoices}
                  className="grid grid-cols-2 gap-x-3 gap-y-1.5"
                />
              </div>
              <div className="space-y-2 rounded-xl border border-slate-700/60 bg-slate-900/30 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {t("champ.terrain", language)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setField((prev) => ({ ...prev, terrain: "none" }))}
                    disabled={field.terrain === "none"}
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                      field.terrain === "none"
                        ? "cursor-default border-slate-700/60 bg-slate-800/40 text-slate-500"
                        : "border-slate-600 bg-slate-800 text-slate-200 hover:border-slate-500 hover:bg-slate-700 hover:text-white"
                    }`}
                  >
                    {t("champ.none", language)}
                  </button>
                </div>
                <ChampRadioGroup
                  name="champ-terrain"
                  value={field.terrain === "none" ? null : field.terrain}
                  onChange={(value) => setField((prev) => ({ ...prev, terrain: value }))}
                  options={terrainChoices}
                  className="grid grid-cols-2 gap-x-3 gap-y-1.5"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/50 px-2.5 py-1.5 text-xs text-slate-300">
                <ChampCheckbox
                  checked={field.trickRoom}
                  onChange={(checked) => setField((prev) => ({ ...prev, trickRoom: checked }))}
                />
                <span>{stateName("trick-room")}</span>
              </label>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </section>

      {!a || !b || !analysis ? (
        <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-10 text-center text-sm text-slate-400">
          {t("champ.selectBoth", language)}
        </div>
      ) : (
        <>
          <div className="flex justify-center">
            <div
              className={`inline-flex flex-wrap items-center justify-center gap-2 rounded-full border px-3 py-1 text-xs ${
                analysis.verdict === "a"
                  ? "border-sky-500/40 bg-sky-500/10 text-sky-200"
                  : analysis.verdict === "b"
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                    : "border-slate-700 bg-slate-900/50 text-slate-300"
              }`}
            >
              {analysis.verdict === "even" ? (
                <span className="font-semibold">{t("champ.evenMatchup", language)}</span>
              ) : (
                <>
                  <span className="text-slate-400">{t("champ.matchupFavors", language)}</span>
                  <span className="font-bold">
                    {localized((analysis.verdict === "a" ? a : b).names, language)}
                  </span>
                </>
              )}
              {analysis.faster === "tie" && (
                <span className="text-[10px] text-slate-500">· {t("champ.speedTie", language)}</span>
              )}
            </div>
          </div>

          {/* Two-column layout: blue player side (left), red enemy side (right) */}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-sky-500/25 bg-sky-500/[0.03] p-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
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
              <CompareIdentity
                pokemon={a}
                label={labelA}
                language={language}
                speed={analysis.aSpeed}
                side="a"
                isFirst={analysis.faster === "a"}
              />
              <SideConditions
                side="a"
                pokemon={a}
                mods={aMods}
                setMods={setAMods}
                language={language}
                itemOptions={itemOptions}
                stateName={stateName}
                abilitiesById={abilitiesById}
                isMobile={isMobile}
              />
              <BestMovesCard
                title={`${t("champ.moves", language)} · ${labelA}`}
                moves={analysis.aAllMoves}
                pokemon={a}
                language={language}
                accent="sky"
              />
              <DefenseCard pokemon={a} label={labelA} language={language} />
            </div>

            <div className="space-y-3 rounded-2xl border border-rose-500/25 bg-rose-500/[0.03] p-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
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
              <CompareIdentity
                pokemon={b}
                label={labelB}
                language={language}
                speed={analysis.bSpeed}
                side="b"
                isFirst={analysis.faster === "b"}
              />
              <SideConditions
                side="b"
                pokemon={b}
                mods={bMods}
                setMods={setBMods}
                language={language}
                itemOptions={itemOptions}
                stateName={stateName}
                abilitiesById={abilitiesById}
                isMobile={isMobile}
              />
              <BestMovesCard
                title={`${t("champ.moves", language)} · ${labelB}`}
                moves={analysis.bAllMoves}
                pokemon={b}
                language={language}
                accent="rose"
              />
              <DefenseCard pokemon={b} label={labelB} language={language} />
            </div>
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
  stateName,
  abilitiesById,
  isMobile,
}) {
  const accent = side === "a" ? "border-sky-500/30" : "border-rose-500/30";
  const heading = side === "a" ? "text-sky-300" : "text-rose-300";
  const rangeAccent = side === "a" ? "accent-sky-500" : "accent-rose-500";
  // Stat Points is collapsible (starts collapsed on mobile to save space).
  const [statsOpen, setStatsOpen] = useState(true);
  const statsInit = useRef(false);
  useEffect(() => {
    if (statsInit.current) return;
    statsInit.current = true;
    if (isMobile) setStatsOpen(false);
  }, [isMobile]);
  if (!pokemon) return null;
  const pokemonName = localized(pokemon.names, language) || pokemon.id;

  const abilityOptions = (pokemon.abilities || []).map((entry) => {
    const ability = abilitiesById?.[entry.id];
    return {
      value: entry.id,
      label: localized(ability?.names, language) || entry.id,
      badge: entry.hidden ? t("champ.hiddenAbility", language) : "",
      description: localized(ability?.descs, language) || "",
    };
  });
  const selectedItem = itemOptions.find((option) => option.value === mods.item);

  const patch = (next) => setMods((prev) => ({ ...prev, ...next }));
  // Clamp against both the 32/stat cap and the shared 66 SP budget. The
  // sliders always keep max 32 so the track/thumb stay proportional even when
  // only a couple of points remain; extra drag input simply snaps back.
  const setSp = (stat, rawValue) =>
    setMods((prev) => {
      const spread = prev.spread || {};
      const current = Number(spread[stat] || 0);
      const otherTotal = spreadTotal(spread) - current;
      let next = Number.isFinite(Number(rawValue)) ? Math.floor(Number(rawValue)) : 0;
      next = Math.max(0, Math.min(SP_MAX_PER_STAT, next));
      next = Math.max(0, Math.min(next, SP_MAX_TOTAL - otherTotal));
      return { ...prev, spread: { ...spread, [stat]: next } };
    });

  // In-battle stat stages (-6..+6) are fed to analyze1v1/estimateDamage via mods.stages.
  const setStage = (stat, value) => {
    const next = Math.max(-6, Math.min(6, Math.floor(Number(value) || 0)));
    setMods((prev) => ({
      ...prev,
      stages: { ...(prev.stages || NEUTRAL_MODS.stages), [stat]: next },
    }));
  };

  const toggle = (key, checked) => patch({ [key]: checked });
  const totalSp = spreadTotal(mods.spread || {});
  const stages = mods.stages || {};
  // Clear resets both SP spread and in-battle stat boosts for this side.
  const clearStats = () =>
    setMods((prev) => ({
      ...prev,
      spread: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      stages: { ...NEUTRAL_MODS.stages },
    }));
  const hasStatChanges =
    totalSp > 0 || STAGE_STATS.some(({ key }) => Number(stages[key] || 0) !== 0);

  return (
    <div className={`space-y-2.5 rounded-xl border ${accent} bg-slate-900/40 p-3`}>
      <div className={`text-[11px] font-semibold uppercase tracking-wider ${heading}`}>
        {pokemonName}
      </div>
      <div className="space-y-1">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          {t("champ.ability", language)}
        </div>
        <ChampRadioCards
          name={`champ-ability-${side}`}
          value={mods.ability || ""}
          onChange={(value) => patch({ ability: value })}
          options={abilityOptions}
        />
      </div>

      <Combobox
        options={itemOptions}
        value={mods.item || null}
        selectedLabel={selectedItem?.label || ""}
        onChange={(id) => patch({ item: id || null })}
        placeholder={t("champ.noItem", language)}
        language={language}
        clearable
        onClear={() => patch({ item: null })}
        className="min-w-0"
      />

      <div className="space-y-1">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          {t("champ.status", language)}
        </div>
        <ChampRadioGroup
          name={`champ-status-${side}`}
          value={mods.status || "none"}
          onChange={(value) => patch({ status: value })}
          options={STATUS_OPTIONS.map((id) => ({
            value: id,
            label: id === "none" ? t("champ.none", language) : t(`champ.status.${id}.name`, language),
          }))}
          className="grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3"
        />
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-slate-300">
        {[
          ["tailwind", "tailwind"],
          ["reflect", "reflect"],
          ["lightScreen", "light-screen"],
          ["auroraVeil", "aurora-veil"],
        ].map(([key, stateId]) => (
          <label key={key} className="inline-flex cursor-pointer items-center gap-1.5">
            <ChampCheckbox
              checked={!!mods[key]}
              onChange={(checked) => toggle(key, checked)}
            />
            <span>{stateName(stateId)}</span>
          </label>
        ))}
      </div>
      <Collapsible
        open={statsOpen}
        onOpenChange={setStatsOpen}
        className="rounded-lg border border-slate-700/60 bg-slate-900/30"
      >
        <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-left">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {t("champ.stats", language)}
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-slate-500">
            {t("champ.spTotal", language)}{" "}
            <span className="font-mono text-slate-300">{totalSp}/66</span>
            <ChevronDown
              className={`size-3.5 transition-transform ${statsOpen ? "rotate-180" : ""}`}
            />
          </span>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 border-t border-slate-700/50 p-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearStats}
              disabled={!hasStatChanges}
              className="rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-[10px] font-medium text-slate-400 transition-colors hover:border-slate-500 hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t("champ.clear", language)}
            </button>
          </div>
          {/* Stat Points: each stat has a 0SP quick-reset button, a clickable
              current value that opens the SP slider popover, and a quick-fill
              button up to 32 SP (or however many points are still available). */}
          <ButtonGroup orientation="horizontal" className="w-full">
            {SP_STATS.map(({ key, labelKey, shortKey }) => {
              const sp = Number(mods.spread?.[key] || 0);
              const statLabel = getStatLabel(labelKey, language);
              const shortLabel = getStatShortLabel(shortKey, language);
              // Max this stat can reach: 32, or current + remaining budget if
              // other stats already used too many of the 66 SP.
              const maxSp = Math.max(
                0,
                Math.min(SP_MAX_PER_STAT, SP_MAX_TOTAL - (totalSp - sp))
              );
              return (
                <div
                  key={key}
                  data-slot="stat-point"
                  className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-slate-700/60 bg-slate-900/50 px-0.5 py-1.5"
                >
                  <span className="w-full truncate text-center text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                    {shortLabel}
                  </span>
                  <div className="flex items-center justify-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => setSp(key, 0)}
                      disabled={sp === 0}
                      aria-label={`${statLabel}: 0 SP`}
                      className="rounded border border-slate-700 bg-slate-900/70 px-0.5 py-1 font-mono text-[7px] font-bold leading-none text-slate-400 transition-colors hover:border-slate-500 hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-30 sm:text-[9px]"
                    >
                      0SP
                    </button>
                    <Popover>
                      <PopoverTrigger
                        aria-label={`${statLabel}: ${sp} SP`}
                        className="flex min-w-4 items-center justify-center rounded px-0.5 py-0.5 font-mono text-xs font-bold leading-none text-slate-200 transition-colors hover:bg-slate-800/70 data-popup-open:bg-slate-800/70 sm:text-sm"
                      >
                        {sp}
                      </PopoverTrigger>
                      <PopoverContent
                        align="start"
                        sideOffset={6}
                        className="w-[min(18rem,calc(100vw-1.5rem))] gap-3 rounded-xl border border-slate-700 bg-slate-900 p-3 text-slate-100 shadow-2xl shadow-black/50 ring-0"
                      >
                        <PopoverHeader>
                          <PopoverTitle className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-100">
                            <span>{statLabel}</span>
                            <span className="font-mono text-[10px] font-normal text-slate-400">
                              {t("champ.statPoints", language)}: {sp}
                            </span>
                          </PopoverTitle>
                        </PopoverHeader>
                        <label className="block space-y-1">
                          <input
                            type="range"
                            min="0"
                            max={SP_MAX_PER_STAT}
                            step="1"
                            value={sp}
                            onChange={(e) => setSp(key, e.target.value)}
                            className={`h-1.5 w-full cursor-pointer ${rangeAccent}`}
                          />
                          <span className="flex justify-between font-mono text-[9px] text-slate-500">
                            <span>0</span>
                            <span>{SP_MAX_PER_STAT}</span>
                          </span>
                        </label>
                      </PopoverContent>
                    </Popover>
                    <button
                      type="button"
                      onClick={() => setSp(key, maxSp)}
                      disabled={sp >= maxSp}
                      aria-label={`${statLabel}: ${maxSp} SP`}
                      className="rounded border border-slate-700 bg-slate-900/70 px-0.5 py-1 font-mono text-[7px] font-bold leading-none text-slate-400 transition-colors hover:border-sky-500/60 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-30 sm:text-[9px]"
                    >
                      {maxSp}SP
                    </button>
                  </div>
                </div>
              );
            })}
          </ButtonGroup>
          <p className="text-[10px] leading-snug text-slate-500">{t("champ.spHint", language)}</p>

          {/* In-battle stat boosts: a second row of - / + steppers clamped to
              -6..+6 (no HP stage). */}
          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {t("champ.statStages", language)}
            </div>
            <ButtonGroup orientation="horizontal" className="w-full">
              {STAGE_STATS.map(({ key, labelKey, shortKey }) => {
                const stage = Number(stages[key] || 0);
                const statLabel = getStatLabel(labelKey, language);
                const shortLabel = getStatShortLabel(shortKey, language);
                const stageColor =
                  stage > 0 ? "text-emerald-300" : stage < 0 ? "text-red-300" : "text-slate-300";
                const borderColor =
                  stage > 0
                    ? "border-emerald-500/40"
                    : stage < 0
                      ? "border-red-500/40"
                      : "border-slate-700/60";
                return (
                  <div
                    key={key}
                    data-slot="stat-stage"
                    className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg border bg-slate-900/50 px-0.5 py-1.5 ${borderColor}`}
                  >
                    <span className="w-full truncate text-center text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                      {shortLabel}
                    </span>
                    <div className="flex items-center justify-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => setStage(key, stage - 1)}
                        disabled={stage <= -6}
                        aria-label={`${statLabel} -1`}
                        className="flex size-4 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-900/70 text-[11px] font-bold leading-none text-slate-400 transition-colors hover:border-red-400/60 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        -
                      </button>
                      <span className={`min-w-5 text-center font-mono text-sm font-bold leading-none ${stageColor}`}>
                        {stage > 0 ? `+${stage}` : stage}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStage(key, stage + 1)}
                        disabled={stage >= 6}
                        aria-label={`${statLabel} +1`}
                        className="flex size-4 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-900/70 text-[11px] font-bold leading-none text-slate-400 transition-colors hover:border-emerald-400/60 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </ButtonGroup>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function CompareIdentity({ pokemon, label, language, speed, side, isFirst }) {
  const baseBorder = side === "a" ? "border-sky-500/30" : "border-rose-500/30";
  const firstStyle =
    side === "a"
      ? "border-sky-400/70 bg-sky-500/15"
      : "border-rose-400/70 bg-rose-500/15";
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border p-4 transition-colors ${
        isFirst ? firstStyle : `${baseBorder} bg-slate-800/45`
      }`}
    >
      <div className="flex size-20 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/60">
        <ChampionSprite pokemon={pokemon} className="size-16" alt={label} />
      </div>
      <div className="min-w-0 space-y-1.5">
        <h2 className="truncate text-lg font-bold text-white">
          {label}
          <span className="font-mono text-slate-500">#{String(pokemon.dexNum).padStart(4, "0")}</span>
        </h2>
        <TypeBadges types={pokemon.types} language={language} small />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
          <span>BST {pokemon.bst}</span>
          <span>
            · {getStatShortLabel("spe", language)} {speed}
          </span>
          {pokemon.weightKg != null && (
            <span>
              · {t("champ.weight", language)} {pokemon.weightKg} kg
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function BestMovesCard({ title, moves, pokemon, language, accent }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sort, setSort] = useState("damage-desc");
  const [stabOnly, setStabOnly] = useState(false);
  const border = accent === "sky" ? "border-sky-500/25" : "border-rose-500/25";
  const normalized = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    const compareName = (x, y) =>
      localized(x.move.names, language).localeCompare(localized(y.move.names, language), language);
    let list = moves;
    if (stabOnly) {
      list = list.filter(({ move }) => (pokemon?.types || []).includes(move.type));
    }
    if (typeFilter !== "all") list = list.filter(({ move }) => move.type === typeFilter);
    if (categoryFilter !== "all") list = list.filter(({ move }) => move.category === categoryFilter);
    if (normalized) {
      list = list.filter(({ move }) => {
        const haystack = `${move.id} ${Object.values(move.names || {}).join(" ")}`.toLowerCase();
        return haystack.includes(normalized);
      });
    }
    return [...list].sort((x, y) => {
      const xm = x.move;
      const ym = y.move;
      if (sort === "name") return compareName(x, y);
      if (sort === "power-desc" || sort === "power-asc") {
        const xp = xm.power || 0;
        const yp = ym.power || 0;
        if (sort === "power-asc") {
          // Keep non-damaging moves at the bottom even in ascending order.
          if (xp === 0 && yp !== 0) return 1;
          if (yp === 0 && xp !== 0) return -1;
          return xp - yp || compareName(x, y);
        }
        return yp - xp || compareName(x, y);
      }
      if (sort === "accuracy-desc" || sort === "accuracy-asc") {
        const acc = (move) => (move.accuracy == null || move.accuracy > 100 ? 101 : move.accuracy);
        const diff = sort === "accuracy-desc" ? acc(ym) - acc(xm) : acc(xm) - acc(ym);
        return diff || compareName(x, y);
      }
      const dx = x.estimate?.max || 0;
      const dy = y.estimate?.max || 0;
      return dy - dx || compareName(x, y);
    });
  }, [moves, normalized, language, typeFilter, categoryFilter, sort, stabOnly, pokemon]);

  return (
    <section className={`rounded-2xl border ${border} bg-slate-800/40 p-4`}>
      <h3 className="mb-3 text-sm font-bold text-white">{title}</h3>
      <div className="mb-3 space-y-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("champ.filterMoves", language)}
          aria-label={t("champ.filterMoves", language)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
        />
        <div className="grid grid-cols-2 gap-2">
          <ChampSelect
            value={typeFilter}
            onChange={setTypeFilter}
            ariaLabel={t("champ.allTypes", language)}
            options={[
              { value: "all", label: t("champ.allTypes", language) },
              ...TYPES.map((type) => ({ value: type, label: getTypeName(type, language) })),
            ]}
            className="min-w-0 px-2 py-1.5 text-xs"
          />
          <ChampSelect
            value={categoryFilter}
            onChange={setCategoryFilter}
            ariaLabel={t("champ.allCategories", language)}
            options={[
              { value: "all", label: t("champ.allCategories", language) },
              { value: "physical", label: t("champ.physical", language) },
              { value: "special", label: t("champ.special", language) },
              { value: "status", label: t("champ.status", language) },
            ]}
            className="min-w-0 px-2 py-1.5 text-xs"
          />
          <ChampSelect
            value={sort}
            onChange={setSort}
            ariaLabel={t("champ.sortMoves", language)}
            options={[
              { value: "damage-desc", label: `${t("champ.damage", language)} ↓` },
              { value: "power-desc", label: `${t("champ.power", language)} ↓` },
              { value: "power-asc", label: `${t("champ.power", language)} ↑` },
              { value: "accuracy-desc", label: `${t("champ.accuracy", language)} ↓` },
              { value: "accuracy-asc", label: `${t("champ.accuracy", language)} ↑` },
              { value: "name", label: t("champ.sortName", language) },
            ]}
            className="min-w-0 px-2 py-1.5 text-xs"
          />
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/50 px-2.5 py-1.5 text-[11px] text-slate-300">
            <ChampCheckbox checked={stabOnly} onChange={setStabOnly} />
            <span>{t("champ.stabOnly", language)}</span>
          </label>
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="text-xs text-slate-500">{t("champ.noMoves", language)}</p>
      ) : (
        <div className="max-h-[28rem] space-y-2 overflow-y-auto pr-1">
          {filtered.map(({ move, estimate }, index) => {
            const isDamaging = move.category !== "status" && move.power > 0;
            return (
              <div key={move.id} className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {index === 0 && isDamaging && (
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
                  {isDamaging && estimate && <EffectBadge mult={estimate.effectiveness} />}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                  <span>
                    {t("champ.power", language)} {move.power || "—"}
                  </span>
                  <span>
                    {t("champ.accuracy", language)}{" "}
                    {move.accuracy == null || move.accuracy > 100 ? "—" : move.accuracy}
                  </span>
                  {isDamaging && estimate ? (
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
