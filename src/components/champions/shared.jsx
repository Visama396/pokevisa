import { useEffect, useMemo, useRef, useState } from "react";
import PokeTypeBadge from "../PokeTypeBadge";
import { localized, typeEffectiveness } from "../../lib/champions";
import { getTypeName, t } from "../../stores/translations";

// Shared widgets for the Champions companion tabs:
//   ChampionSprite     — roster sprite with lazy loading
//   TypeBadges         — site-standard type pills
//   EffectBadge        — coloured type-effectiveness multiplier
//   Combobox           — searchable picker used for Pokémon, moves and opponents

export function ChampionSprite({ pokemon, className = "size-20", alt }) {
  if (!pokemon?.sprite) return null;
  return (
    <img
      src={pokemon.sprite}
      alt={alt ?? pokemon.id}
      loading="lazy"
      draggable={false}
      className={`${className} object-contain select-none`}
    />
  );
}

export function TypeBadges({ types, language, small = false }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-1 ${small ? "scale-90 origin-left" : ""}`}>
      {types?.map((type) => (
        <PokeTypeBadge key={type} type={type} language={language} />
      ))}
    </span>
  );
}

export function EffectBadge({ mult }) {
  let cls = "bg-slate-700/70 text-slate-300";
  if (mult === 0) cls = "bg-slate-600 text-slate-200";
  else if (mult >= 4) cls = "bg-fuchsia-600/80 text-white";
  else if (mult >= 2) cls = "bg-emerald-600/80 text-white";
  else if (mult < 1) cls = "bg-red-500/70 text-white";
  return (
    <span className={`inline-flex min-w-10 items-center justify-center rounded-md px-1.5 py-0.5 text-[10px] font-mono font-semibold ${cls}`}>
      ×{mult === 0.25 ? "0.25" : mult === 0.5 ? "0.5" : mult}
    </span>
  );
}

export function EffectivenessRow({ attackType, defenderTypes, language, compact = false }) {
  const mult = typeEffectiveness(attackType, defenderTypes);
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-2">
        <TypeBadges types={[attackType]} language={language} small />
        {!compact && <span className="text-slate-400">{getTypeName(attackType, language)}</span>}
      </div>
      <EffectBadge mult={mult} />
    </div>
  );
}

export function Combobox({
  options,
  value,
  selectedLabel,
  onChange,
  placeholder,
  language,
  className = "",
  clearable = false,
  onClear,
  emptyText,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const normalized = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!normalized) return options.slice(0, 80);
    return options
      .filter((opt) => {
        const hay = `${opt.label || ""} ${opt.sub || ""} ${opt.value || ""} ${opt.search || ""}`.toLowerCase();
        return hay.includes(normalized);
      })
      .slice(0, 80);
  }, [options, normalized]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          type="text"
          value={open ? query : selectedLabel || ""}
          placeholder={placeholder || t("champ.pickPokemon", language)}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          onChange={(e) => {
            setOpen(true);
            setQuery(e.target.value);
          }}
          className="w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 pr-8 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
        />
        {clearable && value != null && (
          <button
            type="button"
            aria-label={t("champ.clear", language)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery("");
              setOpen(false);
              onClear?.();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
          >
            ×
          </button>
        )}
      </div>
      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-72 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900/98 py-1 shadow-2xl backdrop-blur">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-500">{emptyText || t("champ.noResults", language)}</div>
          ) : (
            filtered.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-sm transition-colors ${
                    active ? "bg-sky-600/30 text-white" : "text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  <span className="min-w-0 truncate">
                    {opt.icon && <span className="mr-1.5">{opt.icon}</span>}
                    {opt.label}
                  </span>
                  {opt.sub && <span className="shrink-0 text-[10px] text-slate-500">{opt.sub}</span>}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// Builds Combobox options for the roster once per language in the parent tab.
export function pokemonOptions(pokemonList, language, movesById, abilitiesById) {
  return pokemonList.map((p) => {
    const abilityNames = (p.abilities || [])
      .map((a) => localized(abilitiesById[a.id]?.names, language))
      .join(" ");
    const moveNames = (p.learnset || [])
      .map((id) => localized(movesById[id]?.names, language))
      .join(" ");
    const search = `${p.id} ${p.baseSpecies || ""} ${Object.values(p.names || {}).join(" ")} ${abilityNames} ${moveNames}`.toLowerCase();
    return {
      value: p.id,
      label: `${localized(p.names, language)} #${String(p.dexNum).padStart(4, "0")}`,
      sub: p.types.map((type) => getTypeName(type, language)).join(" / "),
      search,
    };
  });
}
