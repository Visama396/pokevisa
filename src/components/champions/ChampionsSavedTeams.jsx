import { useCallback, useEffect, useState } from "react";
import {
  deleteChampionsTeam,
  getChampionsTeams,
  getPublicChampionsTeams,
  saveChampionsTeam,
  updateChampionsTeam,
} from "../../lib/auth";
import { localized } from "../../lib/champions";
import { t } from "../../stores/translations";
import { ChampionSprite, ChampSelect } from "./shared";

// Saved Teams sub-tab (Community Teams):
//   - Save the current Team A or Team B under a name as private or public.
//   - "My saved teams": load any saved team into Team A/B, toggle its
//     visibility, or delete it.
//   - "Public community teams": browse teams published by all users and load
//     them into Team A/B.
// Storage lives in Supabase `champions_teams` (migration 018); helpers are in
// src/lib/auth.js. Guests can browse public teams and load them locally, but
// need an account to save/publish/manage their own teams.

function TeamPreview({ team, data, language }) {
  const { pokemonById } = data;
  const members = (Array.isArray(team) ? team : [])
    .map((set) => (set?.pid ? { set, pokemon: pokemonById[set.pid] } : null))
    .filter((entry) => entry?.pokemon);
  if (members.length === 0) {
    return <span className="text-[11px] text-slate-500">{t("champ.savedTeamEmpty", language)}</span>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {members.map(({ set, pokemon }, index) => (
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

function VisibilityBadge({ isPublic, language }) {
  return (
    <span
      className={`rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${
        isPublic
          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          : "border-slate-600 bg-slate-900/60 text-slate-400"
      }`}
    >
      {t(isPublic ? "champ.saveTeamPublic" : "champ.saveTeamPrivate", language)}
    </span>
  );
}

export default function ChampionsSavedTeams({
  data,
  language,
  account,
  teams,
  activeSide = "a",
  onLoadTeam,
  onRequireLogin,
}) {
  const [source, setSource] = useState(activeSide);
  const [name, setName] = useState("");
  const [visibility, setVisibility] = useState("private");
  const [myTeams, setMyTeams] = useState([]);
  const [publicTeams, setPublicTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [mine, pub] = await Promise.all([
      account?.id ? getChampionsTeams(account.id) : Promise.resolve([]),
      getPublicChampionsTeams(),
    ]);
    setMyTeams(mine);
    setPublicTeams(pub);
    setLoading(false);
  }, [account?.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const sourceTeam = teams?.[source] || [];
  const sourceCount = sourceTeam.filter((set) => set?.pid).length;

  const showNotice = (type, text) => setNotice({ type, text });

  const handleSave = async () => {
    if (!account?.id) {
      onRequireLogin?.();
      return;
    }
    const cleanName = name.trim();
    if (sourceCount === 0) {
      showNotice("warn", t("champ.saveTeamNeedMember", language));
      return;
    }
    if (!cleanName) {
      showNotice("warn", t("champ.saveTeamNameRequired", language));
      return;
    }
    setBusy(true);
    const result = await saveChampionsTeam({
      accountId: account.id,
      name: cleanName,
      team: sourceTeam,
      isPublic: visibility === "public",
    });
    setBusy(false);
    if (result.error) {
      showNotice("error", t("champ.teamActionError", language));
      return;
    }
    setName("");
    showNotice("ok", t("champ.saveTeamSaved", language).replaceAll("{name}", cleanName));
    await refresh();
  };

  const handleLoad = (row, side) => {
    onLoadTeam?.(side, Array.isArray(row.team) ? row.team : []);
    showNotice(
      "ok",
      t("champ.saveTeamLoaded", language)
        .replaceAll("{name}", row.name)
        .replaceAll("{team}", t(side === "a" ? "champ.teamA" : "champ.teamB", language))
    );
  };

  const handleTogglePublic = async (row) => {
    setBusy(true);
    const { error } = await updateChampionsTeam(row.id, { is_public: !row.is_public });
    setBusy(false);
    if (error) {
      showNotice("error", t("champ.teamActionError", language));
      return;
    }
    await refresh();
  };

  const handleDelete = async (row) => {
    const message = t("champ.deleteTeamConfirm", language).replaceAll("{name}", row.name);
    if (typeof window !== "undefined" && !window.confirm(message)) return;
    setBusy(true);
    const error = await deleteChampionsTeam(row.id);
    setBusy(false);
    if (error) {
      showNotice("error", t("champ.teamActionError", language));
      return;
    }
    await refresh();
  };

  const dateLabel = (value) => {
    if (!value) return "";
    try {
      return new Date(value).toLocaleDateString(language);
    } catch {
      return new Date(value).toLocaleDateString();
    }
  };

  return (
    <div className="space-y-5">
      {/* Save current team */}
      <section className="space-y-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
        <div>
          <h2 className="text-sm font-bold text-white">{t("champ.saveTeamTitle", language)}</h2>
          <p className="text-[11px] text-slate-500">{t("champ.saveTeamHint", language)}</p>
        </div>

        {!account ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
            <p className="text-xs text-sky-200">{t("champ.saveTeamLoginPrompt", language)}</p>
            <button
              type="button"
              onClick={onRequireLogin}
              className="rounded-lg bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-sky-500"
            >
              {t("Login", language)}
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-end">
              <div className="space-y-1">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {t("champ.saveTeamSource", language)}
                </span>
                <div className="flex gap-1 rounded-lg border border-slate-700 bg-slate-900/50 p-1">
                  {["a", "b"].map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => setSource(side)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        source === side
                          ? side === "a"
                            ? "bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/40"
                            : "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {t(side === "a" ? "champ.teamA" : "champ.teamB", language)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="space-y-1">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {t("champ.saveTeamName", language)}
                </span>
                <input
                  type="text"
                  value={name}
                  maxLength={80}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("champ.saveTeamNamePlaceholder", language)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {t("champ.saveTeamVisibility", language)}
                </span>
                <ChampSelect
                  value={visibility}
                  onChange={setVisibility}
                  ariaLabel={t("champ.saveTeamVisibility", language)}
                  options={[
                    { value: "private", label: t("champ.saveTeamPrivate", language) },
                    { value: "public", label: t("champ.saveTeamPublic", language) },
                  ]}
                  className="px-2.5 py-1.5 text-xs"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                {t("champ.saveTeamCurrent", language)}{" "}
                <span className="font-mono text-slate-300">{sourceCount}/6</span>
                <TeamPreview team={sourceTeam} data={data} language={language} />
              </div>
              <button
                type="button"
                onClick={handleSave}
                disabled={busy || sourceCount === 0}
                className="rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t("champ.saveTeamSubmit", language)}
              </button>
            </div>
          </>
        )}

        {notice && (
          <p className={`text-[11px] font-medium ${notice.type === "ok" ? "text-emerald-300" : "text-amber-300"}`}>
            {notice.text}
          </p>
        )}
      </section>

      {/* My saved teams */}
      <section className="space-y-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">{t("champ.mySavedTeams", language)}</h2>
          {account && <span className="text-[11px] text-slate-500">{myTeams.length}</span>}
        </div>
        {!account ? (
          <p className="text-xs text-slate-500">{t("champ.mySavedTeamsLogin", language)}</p>
        ) : loading ? (
          <p className="text-xs text-slate-500">{t("champ.loading", language)}</p>
        ) : myTeams.length === 0 ? (
          <p className="text-xs text-slate-500">{t("champ.noSavedTeams", language)}</p>
        ) : (
          <div className="grid gap-2 lg:grid-cols-2">
            {myTeams.map((row) => (
              <article key={row.id} className="space-y-2 rounded-xl border border-slate-700/70 bg-slate-900/35 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-100">{row.name}</h3>
                  <VisibilityBadge isPublic={!!row.is_public} language={language} />
                  <span className="text-[10px] text-slate-500">{dateLabel(row.updated_at)}</span>
                </div>
                <TeamPreview team={row.team} data={data} language={language} />
                <div className="flex flex-wrap gap-1.5 text-[10px] font-medium">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleLoad(row, "a")}
                    className="rounded-md border border-sky-500/40 bg-sky-500/10 px-2 py-1 text-sky-200 hover:bg-sky-500/20 disabled:opacity-40"
                  >
                    {t("champ.saveTeamLoadToA", language)}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleLoad(row, "b")}
                    className="rounded-md border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-rose-200 hover:bg-rose-500/20 disabled:opacity-40"
                  >
                    {t("champ.saveTeamLoadToB", language)}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTogglePublic(row)}
                    className="rounded-md border border-slate-700 bg-slate-900/50 px-2 py-1 text-slate-300 hover:border-slate-500 hover:text-white disabled:opacity-40"
                  >
                    {t(row.is_public ? "champ.makePrivate" : "champ.makePublic", language)}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(row)}
                    className="rounded-md border border-slate-700 bg-slate-900/50 px-2 py-1 text-slate-400 hover:border-red-500/50 hover:text-red-300 disabled:opacity-40"
                  >
                    {t("champ.deleteTeam", language)}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Public community teams */}
      <section className="space-y-3 rounded-2xl border border-slate-700/80 bg-slate-800/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">{t("champ.publicTeams", language)}</h2>
          <span className="text-[11px] text-slate-500">{publicTeams.length}</span>
        </div>
        {loading ? (
          <p className="text-xs text-slate-500">{t("champ.loading", language)}</p>
        ) : publicTeams.length === 0 ? (
          <p className="text-xs text-slate-500">{t("champ.noPublicTeams", language)}</p>
        ) : (
          <div className="grid gap-2 lg:grid-cols-2">
            {publicTeams.map((row) => {
              const author = row.accounts?.display_name || row.accounts?.username || "—";
              return (
                <article key={row.id} className="space-y-2 rounded-xl border border-slate-700/70 bg-slate-900/35 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-100">{row.name}</h3>
                    <span className="text-[10px] text-slate-500">
                      {t("champ.teamAuthor", language).replaceAll("{name}", author)}
                    </span>
                    <span className="text-[10px] text-slate-500">{dateLabel(row.updated_at)}</span>
                  </div>
                  <TeamPreview team={row.team} data={data} language={language} />
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-medium">
                    <button
                      type="button"
                      onClick={() => handleLoad(row, "a")}
                      className="rounded-md border border-sky-500/40 bg-sky-500/10 px-2 py-1 text-sky-200 hover:bg-sky-500/20"
                    >
                      {t("champ.saveTeamLoadToA", language)}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoad(row, "b")}
                      className="rounded-md border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-rose-200 hover:bg-rose-500/20"
                    >
                      {t("champ.saveTeamLoadToB", language)}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
