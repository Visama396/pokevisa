import { useEffect, useMemo, useRef, useState } from "react";
import { localized, TYPES, typeEffectiveness } from "../../lib/champions";
import { getTypeName, t } from "../../stores/translations";
import { TypeBadges } from "./shared";

// Mechanics & Status guide:
//  - Status conditions (including the Champions-specific paralysis/sleep/freeze
//    changes) come from championsTranslations.js so all 9 languages stay local.
//  - Field & volatile conditions reuse the dataset's localized in-game text
//    from public/champions/battle_states.json.
//  - Core rules explain the Level 50 SP stat system and damage basics.
//  - Full 18×18 type chart with colored effectiveness cells.

const STATUS_KEYS = [
  { id: "burn", accent: "border-l-orange-400" },
  { id: "paralysis", accent: "border-l-yellow-400" },
  { id: "poison", accent: "border-l-purple-400" },
  { id: "badlyPoisoned", accent: "border-l-fuchsia-500" },
  { id: "sleep", accent: "border-l-sky-400" },
  { id: "freeze", accent: "border-l-cyan-300" },
  { id: "confusion", accent: "border-l-pink-400" },
  { id: "flinch", accent: "border-l-slate-400" },
];

const RULE_KEYS = ["sp", "nature", "damage", "crit", "speed", "regs"];

function cellStyle(mult) {
  if (mult === 0) return "bg-slate-800 text-slate-500";
  if (mult >= 4) return "bg-fuchsia-600/70 text-white";
  if (mult >= 2) return "bg-emerald-600/70 text-white";
  if (mult < 1) return "bg-red-500/60 text-white";
  return "bg-slate-800/50 text-slate-600";
}

export default function ChampionsMechanics({ data, language }) {
  const { battleStates } = data;
  const [conditionSearch, setConditionSearch] = useState("");
  // Hovered type-chart cell ({ atk, def }) so its row/column can be highlighted.
  const [hoverCell, setHoverCell] = useState(null);
  const chartRef = useRef(null);

  // Let a vertical mouse wheel scroll the wide type chart horizontally
  // (trackpads with a horizontal delta keep their native scrolling).
  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      el.scrollLeft += e.deltaY;
      e.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const conditions = useMemo(() => {
    const list = Object.values(battleStates || {});
    const q = conditionSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) => {
      const name = localized(c.names, language);
      const en = localized(c.names, "en");
      const desc = localized(c.descs, language);
      return `${c.id} ${name} ${en} ${desc}`.toLowerCase().includes(q);
    });
  }, [battleStates, conditionSearch, language]);

  return (
    <div className="space-y-8">
      {/* Status conditions */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-bold text-white">{t("champ.statusConditions", language)}</h2>
          <p className="text-xs text-slate-400">{t("champ.statusNote", language)}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {STATUS_KEYS.map(({ id, accent }) => (
            <article
              key={id}
              className={`rounded-xl border border-slate-700/80 border-l-4 ${accent} bg-slate-800/45 p-4`}
            >
              <h3 className="text-sm font-semibold text-slate-100">
                {t(`champ.status.${id}.name`, language)}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {t(`champ.status.${id}.desc`, language)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Core rules */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-white">{t("champ.coreRules", language)}</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {RULE_KEYS.map((key) => (
            <article key={key} className="rounded-xl border border-slate-700/80 bg-slate-800/45 p-4">
              <h3 className="text-sm font-semibold text-sky-200">{t(`champ.rule.${key}.title`, language)}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {t(`champ.rule.${key}.desc`, language)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Type chart */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-bold text-white">{t("champ.typeChart", language)}</h2>
          <p className="text-xs text-slate-400">{t("champ.typeChartHint", language)}</p>
        </div>
        <div ref={chartRef} className="overflow-x-auto rounded-2xl border border-slate-700/80 bg-slate-900/60">
          <table className="w-full border-collapse text-xs" onMouseLeave={() => setHoverCell(null)}>
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-slate-900 p-1" aria-hidden="true" />
                {TYPES.map((def) => (
                  <th
                    key={def}
                    className={`p-1 text-center align-bottom font-medium transition-colors ${
                      hoverCell?.def === def ? "rounded-md bg-sky-500/20" : ""
                    }`}
                  >
                    <span className="inline-flex justify-center" title={getTypeName(def, language)}>
                      <TypeBadges types={[def]} language={language} small />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TYPES.map((atk) => (
                <tr key={atk}>
                  <th
                    className={`sticky left-0 z-10 p-1 text-left font-semibold transition-colors ${
                      hoverCell?.atk === atk ? "bg-slate-800 text-white" : "bg-slate-900 text-slate-300"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <TypeBadges types={[atk]} language={language} small />
                    </span>
                  </th>
                  {TYPES.map((def) => {
                    const mult = typeEffectiveness(atk, [def]);
                    const isRow = hoverCell?.atk === atk;
                    const isCol = hoverCell?.def === def;
                    const related = hoverCell && (isRow || isCol);
                    const dimmed = hoverCell && !related;
                    const focus = isRow && isCol;
                    return (
                      <td
                        key={def}
                        onMouseEnter={() => setHoverCell({ atk, def })}
                        className={`p-0.5 text-center transition-opacity ${cellStyle(mult)} ${
                          dimmed ? "opacity-35" : ""
                        } ${focus ? "ring-2 ring-inset ring-white" : related ? "ring-1 ring-inset ring-white/50" : ""}`}
                      >
                        <span className="block min-w-9 rounded px-1 py-0.5 font-mono">
                          {mult === 0 ? "0" : mult}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs text-slate-400">{t("champ.typeChartAxes", language)}</p>
          <div className="flex flex-wrap gap-3 text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-emerald-600/70" /> ×2 / ×4</span>
          <span className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-red-500/60" /> ×0.5 / ×0.25</span>
          <span className="inline-flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm bg-slate-800" /> ×0</span>
          </div>
        </div>
      </section>

      {/* Field & volatile conditions */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-bold text-white">{t("champ.fieldConditions", language)}</h2>
          <input
            type="search"
            value={conditionSearch}
            onChange={(e) => setConditionSearch(e.target.value)}
            placeholder={t("champ.searchConditions", language)}
            className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2000:grid-cols-4">
          {conditions.map((c) => (
            <article key={c.id} className="rounded-xl border border-slate-700/80 bg-slate-800/40 p-3.5">
              <h3 className="text-sm font-semibold text-slate-100">{localized(c.names, language)}</h3>
              {localized(c.descs, language) && (
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-400">
                  {localized(c.descs, language)}
                </p>
              )}
            </article>
          ))}
          {conditions.length === 0 && (
            <div className="col-span-full rounded-xl border border-slate-700 bg-slate-800/40 p-5 text-center text-xs text-slate-500">
              {t("champ.noResults", language)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
