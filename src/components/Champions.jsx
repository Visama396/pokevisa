import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../stores/language";
import { t } from "../stores/translations";
import { emptyTeam, suggestSet } from "../lib/champions";
import { getCurrentAccount, logout } from "../lib/auth";
import AuthScreen from "./AuthScreen";
import HomeButton from "./HomeButton";
import LanguageSelector from "./LanguageSelector";
import ChampionsRoster from "./champions/ChampionsRoster";
import ChampionsMeta from "./champions/ChampionsMeta";
import ChampionsMoves from "./champions/ChampionsMoves";
import ChampionsMechanics from "./champions/ChampionsMechanics";
import ChampionsCompare from "./champions/ChampionsCompare";
import ChampionsTeamBuilder from "./champions/ChampionsTeamBuilder";
import ChampionsTeamCompare from "./champions/ChampionsTeamCompare";
import ChampionsSavedTeams from "./champions/ChampionsSavedTeams";

// Pokémon Champions companion (/champions):
//   Roster · Meta · Moves · Mechanics & Status · 1v1 Calculator · Community Teams
//   (Community Teams contains Team Builder, Team Compare and Saved Teams.)
//   Meta (and the Roster detail usage panel) fetch ranked-ladder usage stats
//   from MetaRoll via src/lib/championsMeta.js; the rest stays offline from
//   public/champions/*.json.
//
// Data loads from public/champions/*.json (built by scripts/build-champions.js
// from pokepc/dataset). The single working team (six slots) persists in
// localStorage under "pokevisa_champions_teams"; named private/public teams are
// saved to champions_teams for logged-in accounts by ChampionsSavedTeams. Team
// Compare lets users pick any two saved/public teams. The roster, 1v1
// calculator and community tabs use the same data object. All matchup logic
// lives in src/lib/champions.js.

const TEAMS_STORAGE_KEY = "pokevisa_champions_teams";

const TABS = [
  { id: "roster", labelKey: "champ.tabRoster" },
  { id: "meta", labelKey: "champ.tabMeta" },
  { id: "moves", labelKey: "champ.tabMoves" },
  { id: "mechanics", labelKey: "champ.tabMechanics" },
  { id: "compare", labelKey: "champ.tabCompare" },
  { id: "community", labelKey: "champ.tabCommunity" },
];

const COMMUNITY_VIEWS = [
  { id: "builder", labelKey: "champ.tabTeam" },
  { id: "compare", labelKey: "champ.tabTeamCompare" },
  { id: "saved", labelKey: "champ.tabSavedTeams" },
];

function normalizeTeam(team) {
  const base = emptyTeam();
  if (Array.isArray(team)) {
    for (let i = 0; i < 6; i += 1) base[i] = team[i]?.pid ? team[i] : null;
  }
  return base;
}

function loadStoredTeam() {
  try {
    const raw = localStorage.getItem(TEAMS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Older saves held { a, b } teams; migrate by keeping team A.
    if (Array.isArray(parsed)) return normalizeTeam(parsed);
    return normalizeTeam(parsed?.a);
  } catch {
    return null;
  }
}

export default function Champions() {
  const language = useLanguage();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState("roster");
  const [communityView, setCommunityView] = useState("builder");
  const [team, setTeam] = useState(() => emptyTeam());
  const [hydrated, setHydrated] = useState(false);
  const [account, setAccount] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [comparePreset, setComparePreset] = useState({ a: null, b: null });
  const [rosterPreset, setRosterPreset] = useState(null);
  // Sprite id for the detail → Meta View Transition; cleared when it finishes.
  const [metaTransitionId, setMetaTransitionId] = useState(null);
  const metaScrollRef = useRef(0);
  const restoreMetaScrollRef = useRef(false);
  const tabsRef = useRef(null);

  // Hide the native scrollbar on the tab bar but let a vertical mouse wheel
  // scroll it horizontally while the pointer is over it.
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return undefined;
    const onWheel = (event) => {
      if (event.deltaY === 0) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      const next = Math.max(0, Math.min(maxScroll, el.scrollLeft + event.deltaY));
      if (next !== el.scrollLeft) {
        event.preventDefault();
        el.scrollLeft = next;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Load Champions data files once.
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const base = "/champions/";
        const [meta, pokemon, moves, abilities, items, battleStates, natures] = await Promise.all(
          ["meta", "pokemon", "moves", "abilities", "items", "battle_states", "natures"].map((name) =>
            fetch(`${base}${name}.json`).then((res) => {
              if (!res.ok) throw new Error(`HTTP ${res.status} for ${name}`);
              return res.json();
            })
          )
        );
        if (cancelled) return;
        const pokemonById = {};
        for (const p of pokemon) pokemonById[p.id] = p;
        const itemsById = { ...items };
        const abilitiesById = { ...abilities };
        const movesById = { ...moves };
        const naturesById = { ...natures };
        setData({
          meta,
          pokemon,
          pokemonById,
          movesById,
          abilitiesById,
          itemsById,
          items: Object.values(items),
          battleStates,
          naturesById,
          natures: Object.values(natures),
        });
      } catch (err) {
        console.error("Failed to load Champions data", err);
        if (!cancelled) setError(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Restore the working team from localStorage and check for an existing login
  // session. Named teams saved by the account are handled by Saved Teams.
  useEffect(() => {
    let cancelled = false;
    const stored = loadStoredTeam();
    if (stored) setTeam(stored);
    setHydrated(true);
    (async () => {
      try {
        const acc = await getCurrentAccount();
        if (!cancelled) setAccount(acc);
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist the working team to localStorage whenever it changes (after restore).
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(team));
    } catch {
      // Storage may be unavailable (private mode); the team still works in memory.
    }
  }, [team, hydrated]);

  const handleAuth = (acc) => {
    setShowAuth(false);
    setAccount(acc);
  };

  const handleLogout = async () => {
    await logout();
    setAccount(null);
  };

  const clearTeam = () => {
    setTeam(emptyTeam());
  };

  // Adds a Pokémon (with an auto-suggested set) to the first empty slot of the
  // working team in the Team Builder.
  const addToTeam = (pid) => {
    if (!data || !data.pokemonById[pid]) return;
    const suggested = suggestSet(data.pokemonById[pid], data);
    setTeam((prev) => {
      const slot = prev.findIndex((entry) => !entry?.pid);
      if (slot === -1) return prev;
      return prev.map((entry, i) => (i === slot ? suggested : entry));
    });
  };

  const startCompare = (pid) => {
    setComparePreset((prev) => ({ a: pid, b: prev.b || "charizard" }));
    setTab("compare");
  };

  // Meta tab row → open that Pokémon's full Roster detail page. Remember the
  // origin so the detail view's Back button (and Escape) returns to Meta, and
  // remember the Meta scroll position so the reverse sprite morph lands on the
  // same row.
  const openRosterPokemon = (pid) => {
    if (!pid) return;
    metaScrollRef.current = typeof window !== "undefined" ? window.scrollY : 0;
    restoreMetaScrollRef.current = true;
    setRosterPreset({ id: pid, origin: "meta" });
    setTab("roster");
  };

  // Detail view Back (origin Meta). `spriteId` names the Meta row sprite that
  // should receive the shared view-transition morph; null for the no-motion
  // fallback.
  const showMetaFromDetail = (spriteId) => {
    setMetaTransitionId(spriteId || null);
    setTab("meta");
  };

  // Restore the Meta scroll position during the commit so the View Transition
  // snapshot includes the row whose sprite is morphing back.
  useLayoutEffect(() => {
    if (tab !== "meta" || !restoreMetaScrollRef.current || typeof window === "undefined") return;
    restoreMetaScrollRef.current = false;
    window.scrollTo(0, metaScrollRef.current);
  }, [tab]);

  const activeTeamCount = useMemo(() => (team.some((s) => s?.pid) ? 1 : 0), [team]);

  // Login/register replaces the page while open, like the other games; the
  // back button returns to the companion as a guest.
  if (showAuth) {
    return (
      <div className="relative">
        <AuthScreen onAuth={handleAuth} subtitle="Pokémon Champions" />
        <button
          type="button"
          onClick={() => setShowAuth(false)}
          className="absolute left-4 top-4 text-xs text-slate-400 transition-colors hover:text-slate-200"
        >
          ← {t("Play as guest", language)}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-2 py-4 text-slate-100 sm:px-4 2xl:px-6">
      {/* Header */}
      <div className="mx-auto mb-5 grid w-full max-w-[1800px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 2xl:max-w-[2480px]">
        <HomeButton />
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-tight sm:text-4xl">
            Pokémon <span className="text-sky-400">Champions</span>
          </h1>
          <p className="text-[11px] text-slate-500 sm:text-xs">{t("champ.subtitle", language)}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {account ? (
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-semibold text-slate-300">{account.display_name || account.username}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-slate-500 transition-colors hover:text-red-400"
              >
                {t("Logout", language)}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="rounded-lg bg-sky-600 px-3 py-1 text-[11px] font-bold text-white transition-colors hover:bg-sky-500"
            >
              {t("Login", language)}
            </button>
          )}
          <LanguageSelector />
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1800px] space-y-5 2xl:max-w-[2480px]">
        {/* Tabs */}
        <nav
          ref={tabsRef}
          className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 p-1.5"
          aria-label="Champions sections"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-sky-500/20 text-sky-200 shadow-inner ring-1 ring-sky-500/50"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                {t(item.labelKey, language)}
                {item.id === "community" && activeTeamCount > 0 && (
                  <span className="rounded-full bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                    {activeTeamCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {error ? (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-10 text-center text-sm text-red-200">
            {t("champ.loadError", language)}
          </div>
        ) : !data ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-16 text-center text-sm text-slate-400">
            {t("champ.loading", language)}
          </div>
        ) : (
          <main>
            {tab === "roster" && (
              <ChampionsRoster
                data={data}
                language={language}
                onAddToTeam={addToTeam}
                onCompare={startCompare}
                presetSelectedId={rosterPreset?.id}
                presetOrigin={rosterPreset?.origin}
                onPresetConsumed={() => setRosterPreset(null)}
                onBackToMeta={showMetaFromDetail}
                onBackToMetaDone={() => setMetaTransitionId(null)}
              />
            )}
            {tab === "meta" && (
              <ChampionsMeta
                data={data}
                language={language}
                onOpenPokemon={openRosterPokemon}
                transitionSpriteId={metaTransitionId}
              />
            )}
            {tab === "moves" && <ChampionsMoves data={data} language={language} />}
            {tab === "mechanics" && <ChampionsMechanics data={data} language={language} />}
            {tab === "compare" && (
              <ChampionsCompare
                data={data}
                language={language}
                presetA={comparePreset.a}
                presetB={comparePreset.b}
              />
            )}
            {tab === "community" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1 rounded-xl border border-slate-800 bg-slate-900/50 p-1">
                    {COMMUNITY_VIEWS.map((view) => {
                      const active = communityView === view.id;
                      return (
                        <button
                          key={view.id}
                          type="button"
                          onClick={() => setCommunityView(view.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/40"
                              : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                          }`}
                        >
                          {t(view.labelKey, language)}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {account
                      ? t("champ.cloudSyncHint", language).replaceAll("{name}", account.display_name || account.username)
                      : t("champ.loginSyncHint", language)}
                  </p>
                </div>
                {communityView === "builder" ? (
                  <ChampionsTeamBuilder
                    data={data}
                    language={language}
                    team={team}
                    setTeam={setTeam}
                    clearTeam={clearTeam}
                  />
                ) : communityView === "compare" ? (
                  <ChampionsTeamCompare
                    data={data}
                    language={language}
                    account={account}
                    onOpenBuilder={() => setCommunityView("builder")}
                  />
                ) : (
                  <ChampionsSavedTeams
                    data={data}
                    language={language}
                    account={account}
                    team={team}
                    onLoadTeam={(next) => setTeam(normalizeTeam(next))}
                    onRequireLogin={() => setShowAuth(true)}
                  />
                )}
              </div>
            )}
          </main>
        )}

        <footer className="border-t border-slate-800 pb-4 pt-4 text-center text-[11px] text-slate-600">
          {data?.meta?.source && (
            <>
              <a
                href={data.meta.source.url}
                target="_blank"
                rel="noreferrer noopener"
                className="text-slate-500 underline decoration-slate-700 underline-offset-2 hover:text-slate-300"
              >
                {data.meta.source.repo} ({data.meta.source.license}, v{data.meta.source.version})
              </a>{" "}
              — {t("champ.footerSource", language)}
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
