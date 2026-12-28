import { useEffect, useMemo, useRef, useState } from "react";
import PokeTypeBadge from "../PokeTypeBadge";
import { localized, typeEffectiveness } from "../../lib/champions";
import { METAROLL_URL } from "../../lib/championsMeta";
import { getTypeName, t } from "../../stores/translations";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

// Shared widgets for the Champions companion tabs:
//   ChampionSprite     — roster sprite with lazy loading
//   TypeBadges         — site-standard type pills
//   EffectBadge        — coloured type-effectiveness multiplier
//   Combobox           — searchable picker used for Pokémon, moves and opponents
//   ChampSelect        — dark shadcn Select wrapper
//   ChampRadioGroup    — dark shadcn RadioGroup for short option lists
//   ChampRadioCards    — card-styled radio group with labels + descriptions
//   ChampCheckbox      — dark shadcn Checkbox for boolean toggles

// Compact row of localized sprites/names for a saved or imported team.
export function TeamPreview({ team, data, language }) {
  const { pokemonById } = data;
  const members = (Array.isArray(team) ? team : [])
    .map((set) => (set?.pid ? { set, pokemon: pokemonById[set.pid] } : null))
    .filter((entry) => entry?.pokemon);
  if (members.length === 0) {
    return <span className="text-[11px] text-slate-500">{t("champ.savedTeamEmpty", language)}</span>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {members.map(({ pokemon }, index) => (
        <div
          key={`${pokemon.id}-${index}`}
          title={localized(pokemon.names, language)}
          className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/50 px-1.5 py-1"
        >
          <ChampionSprite pokemon={pokemon} className="size-7" alt={localized(pokemon.names, language)} />
          <span className="max-w-24 truncate text-[10px] font-medium text-slate-300">
            {localized(pokemon.names, language)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ChampionSprite({ pokemon, className = "size-20", alt, style }) {
  if (!pokemon?.sprite) return null;
  return (
    <img
      src={pokemon.sprite}
      alt={alt ?? pokemon.id}
      loading="lazy"
      draggable={false}
      style={style}
      className={`${className} object-contain select-none`}
    />
  );
}

// MetaRoll attribution required whenever ranked-usage data is displayed.
export function MetarollAttribution({ language, className = "" }) {
  return (
    <span className={className}>
      {t("champ.usageDataFrom", language)}{" "}
      <a
        href={METAROLL_URL}
        target="_blank"
        rel="noreferrer noopener"
        className="text-sky-400 underline decoration-sky-500/40 underline-offset-2 hover:text-sky-300"
      >
        MetaRoll (metaroll.app)
      </a>
    </span>
  );
}

// Rank movement indicator shared by the Meta ladder table and the detail-view
// usage panel. `previousRank` is yesterday's/previous snapshot rank.
export function RankDelta({ rank, previousRank, language, className = "" }) {
  if (previousRank == null) {
    return (
      <span className={`rounded-full bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-300 ${className}`}>
        {t("champ.newEntry", language)}
      </span>
    );
  }
  const diff = previousRank - rank;
  if (diff === 0) {
    return <span className={`text-[11px] text-slate-500 ${className}`}>—</span>;
  }
  if (diff > 0) {
    return (
      <span className={`text-[11px] font-semibold text-emerald-300 ${className}`}>
        ▲ {diff}
      </span>
    );
  }
  return (
    <span className={`text-[11px] font-semibold text-red-300 ${className}`}>
      ▼ {Math.abs(diff)}
    </span>
  );
}

export function TypeBadges({ types, language, small = false, className = "" }) {
  return (
    <span className={`inline-flex flex-wrap items-center justify-center gap-1 ${small ? "scale-90" : ""} ${className}`}>
      {types?.map((type) => (
        <PokeTypeBadge key={type} type={type} language={language} />
      ))}
    </span>
  );
}

// Move category icon (physical / special / status), matching the icons used in
// the /pokedex details move list. Self-hosted copies live in public/champions/.
export function MoveCategoryIcon({ category, language, className = "size-5" }) {
  if (!category) return null;
  const label = t(
    category === "physical" ? "champ.physical" : category === "special" ? "champ.special" : "champ.status",
    language
  );
  return (
    <span
      title={label}
      className="inline-flex shrink-0 items-center justify-center rounded-md border border-slate-500/60 bg-slate-200 p-0.5 shadow-sm"
    >
      <img
        src={`/champions/move-${category}.png`}
        alt={label}
        draggable={false}
        className={`${className} shrink-0 object-contain select-none`}
      />
    </span>
  );
}

// Dataset move flags (contact + special classifications) shown as badges in
// move lists. Keys match `classification` values in moves.json; `contact` is a
// separate boolean field.
export const MOVE_FLAG_META = {
  contact: { key: "champ.moveContact", className: "border-slate-500/50 bg-slate-500/15 text-slate-200" },
  punching: { key: "champ.movePunching", className: "border-red-500/40 bg-red-500/10 text-red-300" },
  dance: { key: "champ.moveDance", className: "border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-300" },
  wind: { key: "champ.moveWind", className: "border-teal-500/40 bg-teal-500/10 text-teal-300" },
  biting: { key: "champ.moveBiting", className: "border-amber-500/40 bg-amber-500/10 text-amber-300" },
  sound_based: { key: "champ.moveSound", className: "border-sky-500/40 bg-sky-500/10 text-sky-300" },
  mental: { key: "champ.moveMental", className: "border-violet-500/40 bg-violet-500/10 text-violet-300" },
  powder: { key: "champ.movePowder", className: "border-lime-500/40 bg-lime-500/10 text-lime-300" },
  healing: { key: "champ.moveHealing", className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" },
  explosive: { key: "champ.moveExplosive", className: "border-orange-500/40 bg-orange-500/10 text-orange-300" },
  slicing: { key: "champ.moveSlicing", className: "border-cyan-500/40 bg-cyan-500/10 text-cyan-300" },
  ball_bomb: { key: "champ.moveBallBomb", className: "border-yellow-500/40 bg-yellow-500/10 text-yellow-300" },
  pulse: { key: "champ.movePulse", className: "border-indigo-500/40 bg-indigo-500/10 text-indigo-300" },
};

export function MoveFlagBadges({ move, language }) {
  const flags = [];
  if (move.contact) flags.push("contact");
  for (const flag of move.classification || []) {
    if (MOVE_FLAG_META[flag]) flags.push(flag);
  }
  return (
    <>
      {flags.map((flag) => {
        const meta = MOVE_FLAG_META[flag];
        return (
          <span
            key={flag}
            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.className}`}
          >
            {t(meta.key, language)}
          </span>
        );
      })}
    </>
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

// ChampSelect — shadcn/Base UI Select styled for the dark Champions panels,
// replacing native <select> controls. Pass `options` as [{ value, label }];
// the same list feeds Select.Root's `items` prop so the closed trigger shows
// the localized label (Base UI resolves labels from `items` because the popup
// is unmounted while closed). `onChange` receives the selected value.
export function ChampSelect({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  className = "",
  valueClassName = "",
  size,
}) {
  const items = options.map((opt) => ({ value: opt.value, label: opt.label }));
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => onChange(next == null ? "" : next)}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        size={size}
        className={cn(
          "w-full min-w-0 rounded-lg border-slate-700 bg-slate-900/70 px-2.5 text-slate-100 hover:bg-slate-800/80 focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/30 [&_svg]:text-slate-400",
          className
        )}
      >
        <SelectValue placeholder={placeholder} className={valueClassName} />
      </SelectTrigger>
      <SelectContent
        className="w-max min-w-(--anchor-width) max-w-[min(24rem,var(--available-width))] border border-slate-700 bg-slate-900 text-slate-100 shadow-xl shadow-black/40 ring-0 [&_[data-slot=select-scroll-up-button]]:bg-slate-900 [&_[data-slot=select-scroll-down-button]]:bg-slate-900"
      >
        {options.map((opt) => (
          <SelectItem
            key={String(opt.value)}
            value={opt.value}
            className="focus:bg-slate-800 focus:text-slate-100 data-highlighted:bg-slate-800 data-highlighted:text-slate-100"
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ChampRadioGroup — shadcn/Base UI radio group styled for the dark Champions
// panels. Used by the 1v1 Calculator for weather, terrain and status choices.
// `options` is [{ value, label }]; `onChange` receives the selected value.
export function ChampRadioGroup({ name, options, value, onChange, className = "" }) {
  return (
    <RadioGroup
      name={name}
      value={value}
      onValueChange={(next) => onChange(next)}
      className={cn("flex flex-wrap gap-x-3 gap-y-1.5", className)}
    >
      {options.map((opt) => (
        <label
          key={String(opt.value)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300"
        >
          <RadioGroupItem
            value={opt.value}
            className="border-slate-600 bg-slate-900 focus-visible:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-500/30 data-checked:border-sky-400 data-checked:bg-sky-500 data-checked:text-white"
          />
          <span>{opt.label}</span>
        </label>
      ))}
    </RadioGroup>
  );
}

// ChampRadioCards — radio options rendered as selectable cards. Used for the
// 1v1 Calculator ability picker where each option carries a name, optional
// hidden badge and description. `options` entries are
// { value, label, badge?, description? }; selection is exclusive like radios.
export function ChampRadioCards({ name, options, value, onChange, className = "" }) {
  return (
    <RadioGroup
      name={name}
      value={value}
      onValueChange={(next) => onChange(next == null ? "" : next)}
      className={cn("grid gap-1.5", className)}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <label
            key={String(opt.value)}
            className={cn(
              "flex cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] transition-colors",
              active
                ? "border-sky-500/60 bg-sky-500/10 text-slate-100"
                : "border-slate-700 bg-slate-900/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800/60"
            )}
          >
            <RadioGroupItem
              value={opt.value}
              className="sr-only"
            />
            <span className="min-w-0 flex-1 space-y-0.5">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold">{opt.label}</span>
                {opt.badge && (
                  <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-violet-300">
                    {opt.badge}
                  </span>
                )}
              </span>
              {opt.description && (
                <span className="block text-[10px] leading-relaxed text-slate-400 line-clamp-3">
                  {opt.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </RadioGroup>
  );
}

// ChampCheckbox — shadcn/Base UI checkbox with dark-panel colours. Native
// <input type="checkbox"> usages in Champions should use this instead.
export function ChampCheckbox({ checked, onChange, className = "", ariaLabel }) {
  return (
    <Checkbox
      checked={checked}
      onCheckedChange={(next) => onChange(!!next)}
      aria-label={ariaLabel}
      className={cn(
        "size-4 border-slate-600 bg-slate-900 focus-visible:border-sky-400 focus-visible:ring-2 focus-visible:ring-sky-500/30 data-checked:border-sky-400 data-checked:bg-sky-500 data-checked:text-white",
        className
      )}
    />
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
