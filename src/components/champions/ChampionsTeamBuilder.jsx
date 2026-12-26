import { useEffect, useMemo, useState } from "react";
import {
  calcChampionStats,
  exportShowdownTeam,
  localized,
  natureMultiplier,
  parseShowdownTeam,
  sharedWeaknesses,
  spreadTotal,
  suggestSet,
  teamWeaknessSummary,
} from "../../lib/champions";
import { getStatLabel, getTypeName, t } from "../../stores/translations";
import { ChampionSprite, ChampSelect, Combobox, MoveCategoryIcon, TypeBadges } from "./shared";

// Team Builder tab:
//   - Two editable teams (A/B) with up to six Pokémon each, persisted in
//     localStorage by the parent Champions.jsx ("pokevisa_champions_teams").
//   - Each slot edits nature, 66 SP (max 32/stat), ability, held item and up
//     to four Champions-learnable moves, showing the resulting Level 50 stats.
//   - "Auto-suggest set" builds a sensible default with suggestSet().
//   - Live team type coverage and shared weakness hints.
// The active side switches between Team A and Team B; Team Compare tab consumes
// both teams.

const SP_MAX_PER_STAT = 32;
const SP_MAX_TOTAL = 66;

const STAT_ROWS = [
  { key: "hp", label: "hp" },
  { key: "atk", label: "attack" },
  { key: "def", label: "defense" },
  { key: "spa", label: "special-attack" },
  { key: "spd", label: "special-defense" },
  { key: "spe", label: "speed" },
];

export default function ChampionsTeamBuilder({
  data,
  language,
  teams,
  setTeam,
  copyAToB,
  swapTeams,
  clearTeam,
  activeSide = "a",
  setActiveSide,
}) {
  const { pokemonById, movesById, itemsById, abilitiesById, naturesById } = data;
  const side = activeSide;
  const team = teams[side];

  const pokemonOptions = useMemo(
    () =>
      Object.values(pokemonById)
        .sort((a, b) => a.dexNum - b.dexNum || a.id.localeCompare(b.id))
        .map((p) => {
          const name = localized(p.names, language);
          const allNames = Object.values(p.names || {}).join(" ");
          return {
            value: p.id,
            label: `${name} #${String(p.dexNum).padStart(4, "0")}`,
            sub: p.types.map((type) => getTypeName(type, language)).join(" / "),
            search: `${p.id} ${p.baseSpecies} ${allNames}`.toLowerCase(),
          };
        }),
    [pokemonById, language]
  );

  const itemOptions = useMemo(
    () =>
      Object.values(itemsById)
        .sort((a, b) => localized(a.names, language).localeCompare(localized(b.names, language), language))
        .map((item) => ({
          value: item.id,
          label: localized(item.names, language),
          sub: item.battleCategories?.slice(0, 2).join(", ") || "",
          search: `${item.id} ${Object.values(item.names || {}).join(" ")}`.toLowerCase(),
        })),
    [itemsById, language]
  );

  const updateSet = (slotIndex, nextSet) => {
    const next = team.map((set, i) => (i === slotIndex ? nextSet : set));
    setTeam(side, next);
  };

  const addPokemon = (slotIndex, pid) => {
    if (!pid) {
      updateSet(slotIndex, null);
      return;
    }
    const pokemon = pokemonById[pid];
    if (!pokemon) return;
    const suggested = suggestSet(pokemon, data);
    updateSet(slotIndex, suggested);
  };

  const autoBuild = (slotIndex, set) => {
    const pokemon = pokemonById[set.pid];
    if (!pokemon) return;
    updateSet(slotIndex, suggestSet(pokemon, data));
  };

  const memberPokemon = team.map((set) => (set?.pid ? pokemonById[set.pid] : null)).filter(Boolean);
  const shared = useMemo(() => sharedWeaknesses(memberPokemon), [team, pokemonById]);
  const pressure = useMemo(() => teamWeaknessSummary(memberPokemon), [team, pokemonById]);

  // Showdown import/export panel state. Import replaces the active team;
  // export fills a read-only textarea and tries the clipboard.
  const teamLabel = t(side === "a" ? "champ.teamA" : "champ.teamB", language);
  const [showdown, setShowdown] = useState({
    open: false,
    mode: "import",
    text: "",
    notice: null,
    warnings: [],
  });
  const formatWarning = (warning) => {
    let message = t(warning.key, language);
    for (const [key, value] of Object.entries(warning.params || {})) {
      message = message.replaceAll(`{${key}}`, String(value));
    }
    return message;
  };
  const copyText = async (text, okKey, failKey) => {
    let copied = false;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    setShowdown((prev) => ({
      ...prev,
      notice: { type: copied ? "ok" : "error", text: t(copied ? okKey : failKey, language) },
    }));
  };
  const toggleImportPanel = () => {
    setShowdown((prev) => {
      if (prev.open && prev.mode === "import") return { ...prev, open: false };
      return { ...prev, open: true, mode: "import", text: prev.mode === "import" ? prev.text : "", notice: null, warnings: [] };
    });
  };
  const handleShowdownExport = async () => {
    const text = exportShowdownTeam(team, data);
    if (!text) return;
    setShowdown({ open: true, mode: "export", text, notice: null, warnings: [] });
    await copyText(text, "champ.showdownCopied", "champ.showdownCopyFailed");
  };
  const handleShowdownImport = () => {
    const result = parseShowdownTeam(showdown.text, data);
    if (result.imported > 0) {
      setTeam(side, result.team);
      setShowdown((prev) => ({
        ...prev,
        notice: {
          type: "ok",
          text: t("champ.showdownImported", language)
            .replaceAll("{count}", String(result.imported))
            .replaceAll("{team}", teamLabel),
        },
        warnings: result.warnings,
      }));
    } else {
      setShowdown((prev) => ({
        ...prev,
        notice: { type: "error", text: t("champ.showdownNoSets", language) },
        warnings: result.warnings.filter((warning) => warning.key !== "champ.showdownNoSets"),
      }));
    }
  };

  return (
    <div className="space-y-5">
      {/* Team switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-3">
        <div className="flex gap-1.5">
          {["a", "b"].map((key) => {
            const label = t(key === "a" ? "champ.teamA" : "champ.teamB", language);
            const count = teams[key].filter((set) => set?.pid).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveSide?.(key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  side === key
                    ? key === "a"
                      ? "border-sky-500/60 bg-sky-500/20 text-sky-200"
                      : "border-rose-500/60 bg-rose-500/20 text-rose-200"
                    : "border-slate-700 bg-slate-900/50 text-slate-400 hover:text-slate-200"
                }`}
              >
                {label} <span className="ml-1 font-mono text-[10px] opacity-70">{count}/6</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              copyAToB();
            }}
            className="rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-slate-500 hover:text-white"
          >
            {t("champ.copyAToB", language)}
          </button>
          <button
            type="button"
            onClick={swapTeams}
            className="rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-slate-500 hover:text-white"
          >
            {t("champ.swapTeams", language)}
          </button>
          <button
            type="button"
            onClick={() => clearTeam(side)}
            disabled={team.every((set) => !set?.pid)}
            className="rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 hover:border-red-500/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("champ.clearTeam", language)}
          </button>
          <button
            type="button"
            onClick={toggleImportPanel}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
              showdown.open && showdown.mode === "import"
                ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                : "border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500 hover:text-white"
            }`}
          >
            {t("champ.showdownImport", language)}
          </button>
          <button
            type="button"
            onClick={handleShowdownExport}
            disabled={team.every((set) => !set?.pid)}
            className="rounded-lg border border-slate-700 bg-slate-900/60 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("champ.showdownExport", language)}
          </button>
        </div>
      </div>

      {showdown.open && (
        <section className="space-y-2.5 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t("champ.showdownTitle", language)} · {teamLabel}
            </h3>
            <button
              type="button"
              onClick={() => setShowdown((prev) => ({ ...prev, open: false }))}
              className="rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-[10px] font-medium text-slate-400 hover:border-slate-500 hover:text-white"
            >
              {t("champ.showdownClose", language)}
            </button>
          </div>
          {showdown.mode === "import" ? (
            <>
              <p className="text-[11px] leading-relaxed text-slate-400">
                {t("champ.showdownImportHint", language)}{" "}
                {t("champ.showdownReplaceHint", language).replaceAll("{team}", teamLabel)}
              </p>
              <textarea
                value={showdown.text}
                onChange={(e) =>
                  setShowdown((prev) => ({ ...prev, text: e.target.value, notice: null, warnings: [] }))
                }
                rows={10}
                spellCheck={false}
                placeholder={t("champ.showdownImportPlaceholder", language)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/70 p-2.5 font-mono text-[11px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleShowdownImport}
                disabled={!showdown.text.trim()}
                className="rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t("champ.showdownImportButton", language)}
              </button>
            </>
          ) : (
            <>
              <textarea
                value={showdown.text}
                readOnly
                rows={10}
                spellCheck={false}
                onFocus={(e) => e.target.select()}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/70 p-2.5 font-mono text-[11px] leading-relaxed text-slate-100 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => copyText(showdown.text, "champ.showdownCopied", "champ.showdownCopyFailed")}
                className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-[11px] font-medium text-slate-300 hover:border-slate-500 hover:text-white"
              >
                {t("champ.showdownCopyButton", language)}
              </button>
            </>
          )}
          {showdown.notice && (
            <p
              className={`text-[11px] font-medium ${
                showdown.notice.type === "ok" ? "text-emerald-300" : "text-amber-300"
              }`}
            >
              {showdown.notice.text}
            </p>
          )}
          {showdown.warnings.length > 0 && (
            <ul className="space-y-1 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-200">
              {showdown.warnings.slice(0, 12).map((warning, i) => (
                <li key={i} className="flex gap-1.5">
                  <span className="text-amber-400">•</span>
                  <span>{formatWarning(warning)}</span>
                </li>
              ))}
              {showdown.warnings.length > 12 && (
                <li className="text-amber-300/70">+{showdown.warnings.length - 12}</li>
              )}
            </ul>
          )}
        </section>
      )}

      <p className="text-xs text-slate-400">{t("champ.teamEditorHint", language)}</p>

      {/* Team coverage hints */}
      {memberPokemon.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-3.5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t("champ.sharedWeaknesses", language)}
            </h3>
            {shared.length === 0 ? (
              <p className="text-xs text-emerald-300">{t("champ.noSharedWeaknesses", language)}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {shared.map(({ type, count }) => (
                  <span
                    key={type}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-1.5 py-1"
                  >
                    <TypeBadges types={[type]} language={language} small />
                    <span className="font-mono text-[10px] font-semibold text-red-300">×{count}</span>
                  </span>
                ))}
              </div>
            )}
          </section>
          <section className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-3.5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t("champ.teamCoverage", language)}
            </h3>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
              {pressure
                .filter((row) => row.weak > 0)
                .slice(0, 8)
                .map((row) => (
                  <span key={row.type} className="inline-flex items-center gap-1">
                    <TypeBadges types={[row.type]} language={language} small />
                    <span className="font-mono text-red-300">{row.weak}</span>
                    {row.resist + row.immune > 0 && (
                      <span className="font-mono text-emerald-300">/{row.resist + row.immune}</span>
                    )}
                  </span>
                ))}
            </div>
          </section>
        </div>
      )}

      {/* Six slots */}
      <div className="grid gap-3 xl:grid-cols-2">
        {team.map((set, index) => (
          <TeamSlot
            key={`${side}-${index}`}
            index={index}
            set={set}
            data={data}
            language={language}
            pokemonOptions={pokemonOptions}
            itemOptions={itemOptions}
            movesById={movesById}
            abilitiesById={abilitiesById}
            naturesById={naturesById}
            pokemonById={pokemonById}
            onChange={(nextSet) => updateSet(index, nextSet)}
            onAddPokemon={(pid) => addPokemon(index, pid)}
            onAutoBuild={() => set && autoBuild(index, set)}
          />
        ))}
      </div>
    </div>
  );
}

function TeamSlot({
  index,
  set,
  data,
  language,
  pokemonOptions,
  itemOptions,
  movesById,
  abilitiesById,
  naturesById,
  pokemonById,
  onChange,
  onAddPokemon,
  onAutoBuild,
}) {
  const pokemon = set?.pid ? pokemonById[set.pid] : null;

  if (!pokemon) {
    return (
      <div className="flex min-h-36 flex-col justify-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-800/25 p-4">
        <span className="text-xs font-medium text-slate-500">
          {t("champ.emptySlot", language)} {index + 1}
        </span>
        <Combobox
          options={pokemonOptions}
          value={null}
          selectedLabel=""
          onChange={onAddPokemon}
          placeholder={t("champ.addPokemon", language)}
          language={language}
        />
      </div>
    );
  }

  const name = localized(pokemon.names, language);
  const nature = naturesById[set.nature] || null;
  const stats = calcChampionStats(pokemon, set.sp || {}, nature);
  const totalSp = spreadTotal(set.sp);
  const item = set.item ? data.itemsById[set.item] : null;
  const ability = set.ability ? abilitiesById[set.ability] : null;

  const update = (patch) => onChange({ ...set, ...patch });

  const setSp = (key, value) => {
    let v = Number.isFinite(Number(value)) ? Math.floor(Number(value)) : 0;
    v = Math.max(0, Math.min(SP_MAX_PER_STAT, v));
    const current = Number(set.sp?.[key] || 0);
    const otherTotal = totalSp - current;
    v = Math.min(v, SP_MAX_TOTAL - otherTotal);
    if (v < 0) v = 0;
    update({ sp: { ...(set.sp || {}), [key]: v } });
  };

  const setMove = (slot, moveId) => {
    const moves = [...(set.moves || [])];
    while (moves.length < 4) moves.push("");
    if (moveId) moves[slot] = moveId;
    else moves.splice(slot, 1);
    update({ moves: moves.filter(Boolean).slice(0, 4) });
  };

  const chosenMoves = (set.moves || []).map((id) => movesById[id]).filter(Boolean);
  const moveOptions = (pokemon.learnset || [])
    .filter((id) => movesById[id] && !(set.moves || []).includes(id))
    .map((id) => {
      const m = movesById[id];
      return {
        value: m.id,
        label: localized(m.names, language),
        sub: `${getTypeName(m.type, language)} · ${m.category === "status" ? t("champ.status", language) : m.category === "physical" ? t("champ.physical", language) : t("champ.special", language)}${m.power ? ` · ${m.power}` : ""}`,
        search: `${m.id} ${Object.values(m.names || {}).join(" ")}`.toLowerCase(),
      };
    });

  const abilityOptions = pokemon.abilities || [];

  return (
    <article className="rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <span className="mt-1 w-4 shrink-0 font-mono text-xs text-slate-600">{index + 1}</span>
        <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/60">
          <ChampionSprite pokemon={pokemon} className="size-14" alt={name} />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-white">{name}</h3>
            <TypeBadges types={pokemon.types} language={language} small />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={onAutoBuild}
              className="rounded-md border border-sky-500/50 bg-sky-500/10 px-2 py-1 text-[10px] font-semibold text-sky-200 hover:bg-sky-500/20"
            >
              {t("champ.autoBuild", language)}
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="rounded-md border border-slate-700 bg-slate-900/50 px-2 py-1 text-[10px] font-medium text-slate-400 hover:border-red-500/50 hover:text-red-300"
            >
              {t("champ.clearSlot", language)}
            </button>
          </div>
        </div>
      </div>

      {/* Nature / ability / item */}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <label className="space-y-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          <span>{t("champ.nature", language)}</span>
          <ChampSelect
            value={set.nature || ""}
            onChange={(value) => update({ nature: value })}
            ariaLabel={t("champ.nature", language)}
            options={[
              { value: "", label: t("champ.autoNature", language) },
              ...Object.values(naturesById).map((n) => ({
                value: n.id,
                label: localized(n.names, language),
              })),
            ]}
            className="px-2 py-1.5 text-xs font-normal normal-case tracking-normal"
          />
        </label>
        <label className="space-y-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          <span>{t("champ.ability", language)}</span>
          <ChampSelect
            value={set.ability || ""}
            onChange={(value) => update({ ability: value || null })}
            ariaLabel={t("champ.ability", language)}
            options={abilityOptions.map((ab) => ({
              value: ab.id,
              label: `${localized(abilitiesById[ab.id]?.names, language) || ab.id}${ab.hidden ? ` (${t("champ.hiddenAbility", language)})` : ""}`,
            }))}
            className="px-2 py-1.5 text-xs font-normal normal-case tracking-normal"
          />
        </label>
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {t("champ.heldItem", language)}
          </span>
          <Combobox
            options={itemOptions}
            value={set.item || null}
            selectedLabel={item ? localized(item.names, language) : ""}
            onChange={(id) => update({ item: id || null })}
            placeholder={t("champ.noItem", language)}
            language={language}
            clearable
            onClear={() => update({ item: null })}
            className="text-xs"
          />
        </div>
      </div>

      {ability && localized(ability.descs, language) && (
        <p className="mt-2 whitespace-pre-line rounded-lg border border-slate-700/60 bg-slate-900/30 p-2 text-[10px] leading-relaxed text-slate-400">
          {localized(ability.descs, language)}
        </p>
      )}

      {/* SP editor + computed stats */}
      <div className="mt-3 rounded-xl border border-slate-700/70 bg-slate-900/35 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {t("champ.statPoints", language)}
          </span>
          <span className="text-[10px] text-slate-500">
            {t("champ.spTotal", language)} <span className="font-mono text-slate-300">{totalSp}/66</span>
            {" · "}
            {t("champ.spLeft", language)} <span className="font-mono text-slate-300">{Math.max(0, 66 - totalSp)}</span>
          </span>
        </div>
        <div className="space-y-1.5">
          {STAT_ROWS.map(({ key, label }) => {
            const sp = Number(set.sp?.[key] || 0);
            const natureMult = natureMultiplier(nature, key);
            return (
              <div key={key} className="grid grid-cols-[3.6rem_3rem_1fr_2.6rem] items-center gap-2 text-[11px] sm:grid-cols-[4.5rem_3.2rem_1fr_2.6rem_3.5rem]">
                <span className="truncate text-slate-400">{getStatLabel(label, language)}</span>
                <span className="text-right font-mono font-semibold text-slate-100">{stats[key]}</span>
                <input
                  type="range"
                  min="0"
                  max={SP_MAX_PER_STAT}
                  value={sp}
                  onChange={(e) => setSp(key, e.target.value)}
                  className="h-1.5 w-full accent-sky-500"
                />
                <input
                  type="number"
                  min="0"
                  max={SP_MAX_PER_STAT}
                  value={sp}
                  onChange={(e) => setSp(key, e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-slate-900/70 px-1.5 py-0.5 text-right font-mono text-[11px] text-slate-100 focus:border-sky-500 focus:outline-none"
                />
                <span
                  className={`hidden font-mono text-[10px] sm:inline ${
                    natureMult > 1 ? "text-emerald-300" : natureMult < 1 ? "text-red-300" : "text-slate-600"
                  }`}
                >
                  {natureMult > 1 ? "+10%" : natureMult < 1 ? "-10%" : "—"}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[10px] text-slate-500">{t("champ.spHint", language)}</p>
      </div>

      {/* Moves */}
      <div className="mt-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {t("champ.moves", language)}
          </span>
          <span className="text-[10px] text-slate-500">{chosenMoves.length}/4</span>
        </div>
        {chosenMoves.map((move, slot) => {
          const desc = localized(move.descs, language);
          return (
            <div key={move.id} className="rounded-lg border border-slate-700/70 bg-slate-900/40 p-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-100">{localized(move.names, language)}</span>
                <TypeBadges types={[move.type]} language={language} small />
                <MoveCategoryIcon category={move.category} language={language} />
                <span className="text-[10px] text-slate-500">
                  {move.power ? `${t("champ.power", language)} ${move.power}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => setMove(slot, "")}
                  aria-label={t("champ.remove", language)}
                  className="ml-auto rounded px-1.5 text-xs text-slate-500 hover:bg-slate-800 hover:text-red-300"
                >
                  ×
                </button>
              </div>
              {desc && (
                <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{desc}</p>
              )}
            </div>
          );
        })}
        {chosenMoves.length < 4 && (
          <Combobox
            options={moveOptions}
            value={null}
            selectedLabel=""
            onChange={(moveId) => {
              if (moveId) update({ moves: [...(set.moves || []), moveId].slice(0, 4) });
            }}
            placeholder={t("champ.addMove", language)}
            language={language}
          />
        )}
      </div>
    </article>
  );
}
