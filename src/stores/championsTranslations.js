// UI and guide strings for the Pokémon Champions companion. Kept separate from
// src/stores/translations.js so the feature's many labels and rules text stay
// grouped together; translations.js spreads this object into the shared `ui`
// table, so components still use the normal `t(key, language)` helper.

const L = (en, es, fr, de, it, ja, ko, zhHans, zhHant) => ({
  en, es, fr, de, it, ja, ko, "zh-hans": zhHans, "zh-hant": zhHant,
});

export const championsTranslations = {
  "champ.title": L(
    "Pokémon Champions", "Pokémon Champions", "Pokémon Champions", "Pokémon Champions", "Pokémon Champions",
    "ポケモンチャンピオンズ", "포켓몬 챔피언스", "宝可梦 冠军", "寶可夢 冠軍"
  ),
  "champ.homeDesc": L(
    "Roster, learnsets, mechanics, team builder and matchup lab for Pokémon Champions",
    "Pokédex, movimientos, mecánicas, creador de equipos y análisis de enfrentamientos de Pokémon Champions",
    "Pokédex, attaques, mécaniques, créateur d'équipe et analyse des matchs pour Pokémon Champions",
    "Pokédex, Attacken, Mechaniken, Teambuilder und Matchup-Analyse für Pokémon Champions",
    "Pokédex, mosse, meccaniche, team builder e analisi degli scontri per Pokémon Champions",
    "ポケモンチャンピオンズの図鑑・わざ・仕様・チーム構築・相性分析",
    "포켓몬 챔피언스 도감·기술·메커니즘·팀 빌더·상성 분석",
    "宝可梦 冠军的图鉴、招式、机制、队伍构筑与对局分析",
    "寶可夢 冠軍的圖鑑、招式、機制、隊伍構築與對局分析"
  ),
  "champ.subtitle": L(
    "Roster, mechanics, team builder and battle-planning tools",
    "Pokédex, mecánicas, creador de equipos y herramientas de estrategia",
    "Pokédex, mécaniques, créateur d'équipe et outils de stratégie",
    "Pokédex, Mechaniken, Teambuilder und Strategie-Tools",
    "Pokédex, meccaniche, team builder e strumenti strategici",
    "図鑑・仕様・チーム構築・対戦準備ツール",
    "도감·메커니즘·팀 빌더·대전 준비 도구",
    "图鉴、机制、队伍构筑与对战准备工具",
    "圖鑑、機制、隊伍構築與對戰準備工具"
  ),
  "champ.tabRoster": L(
    "Roster", "Pokédex", "Pokédex", "Pokédex", "Pokédex",
    "図鑑", "도감", "图鉴", "圖鑑"
  ),
  "champ.tabMoves": L(
    "Moves", "Movimientos", "Attaques", "Attacken", "Mosse",
    "わざ", "기술", "招式", "招式"
  ),
  "champ.allTypes": L(
    "All types", "Todos los tipos", "Tous les types", "Alle Typen", "Tutti i tipi",
    "すべてのタイプ", "모든 타입", "全部属性", "全部屬性"
  ),
  "champ.sortType": L(
    "Type", "Tipo", "Type", "Typ", "Tipo",
    "タイプ", "타입", "属性", "屬性"
  ),
  "champ.allFlags": L(
    "All flags", "Todos los indicadores", "Tous les attributs", "Alle Merkmale", "Tutti i flag",
    "すべてのフラグ", "모든 플래그", "全部标记", "全部標記"
  ),
  "champ.learnedBy": L(
    "Learned by", "Aprendido por", "Appris par", "Erlernt von", "Appreso da",
    "習得ポケモン", "습득 포켓몬", "可学习宝可梦", "可學習寶可夢"
  ),
  "champ.moveClickHint": L(
    "Click a move to see every Pokémon that can learn it, STAB users first.",
    "Haz clic en un movimiento para ver todos los Pokémon que pueden aprenderlo, primero los que reciben STAB.",
    "Cliquez sur une attaque pour voir tous les Pokémon capables de l'apprendre, les utilisateurs de STAB en premier.",
    "Klicke auf eine Attacke, um alle Pokémon zu sehen, die sie erlernen können – STAB-Nutzer zuerst.",
    "Clicca su una mossa per vedere tutti i Pokémon che possono impararla, prima quelli con STAB.",
    "わざをクリックすると、習得できるポケモンが表示されます（タイプ一致のポケモンが先）。",
    "기술을 클릭하면 습득할 수 있는 모든 포켓몬이 표시됩니다(자속 포켓몬 우선).",
    "点击招式查看所有可学习它的宝可梦，优先显示本系加成宝可梦。",
    "點擊招式查看所有可學習它的寶可夢，優先顯示本系加成寶可夢。"
  ),
  "champ.stabLearners": L(
    "Same type (STAB)", "Mismo tipo (STAB)", "Même type (STAB)", "Gleicher Typ (STAB)", "Stesso tipo (STAB)",
    "タイプ一致（STAB）", "자속 (STAB)", "本系加成（STAB）", "本系加成（STAB）"
  ),
  "champ.otherLearners": L(
    "Other Pokémon", "Otros Pokémon", "Autres Pokémon", "Andere Pokémon", "Altri Pokémon",
    "その他のポケモン", "그 외 포켓몬", "其他宝可梦", "其他寶可夢"
  ),
  "champ.tabMechanics": L(
    "Mechanics & Status", "Mecánicas y estados", "Mécaniques et statuts", "Mechaniken & Status", "Meccaniche e stati",
    "仕様と状態異常", "메커니즘과 상태이상", "机制与状态", "機制與狀態"
  ),
  "champ.tabCompare": L(
    "1v1 Calculator", "Calculadora 1v1", "Calculateur 1v1", "1-gegen-1-Rechner", "Calcolatore 1v1",
    "1対1計算機", "1대1 계산기", "1对1计算器", "1對1計算器"
  ),
  "champ.stabOnly": L(
    "STAB only", "Solo STAB", "STAB uniquement", "Nur STAB", "Solo STAB",
    "STABのみ", "STAB만", "仅本系加成", "僅本系加成"
  ),
  "champ.tabTeam": L(
    "Team Builder", "Creador de equipos", "Créateur d'équipe", "Teambuilder", "Team Builder",
    "チーム構築", "팀 빌더", "队伍构筑", "隊伍構築"
  ),
  "champ.tabTeamCompare": L(
    "Team Compare", "Comparar equipos", "Comparer les équipes", "Teams vergleichen", "Confronta team",
    "チーム比較", "팀 비교", "队伍对比", "隊伍對比"
  ),
  "champ.tabCommunity": L(
    "Community Teams", "Equipos de la comunidad", "Équipes de la communauté", "Community-Teams", "Team della community",
    "コミュニティチーム", "커뮤니티 팀", "社区队伍", "社群隊伍"
  ),
  "champ.cloudSyncHint": L(
    "Signed in as {name}. Save teams to sync them or share them with the community.",
    "Sesión iniciada como {name}. Guarda equipos para sincronizarlos o compartirlos con la comunidad.",
    "Connecté en tant que {name}. Enregistrez des équipes pour les synchroniser ou les partager avec la communauté.",
    "Angemeldet als {name}. Speichere Teams, um sie zu synchronisieren oder in der Community zu teilen.",
    "Accesso effettuato come {name}. Salva i team per sincronizzarli o condividerli con la community.",
    "{name}としてログイン中。チームを保存すると同期・コミュニティ共有できます。",
    "{name} 계정으로 로그인됨. 팀을 저장하면 동기화하거나 커뮤니티에 공유할 수 있습니다.",
    "已登录为 {name}。保存队伍即可同步或分享给社区。",
    "已登入為 {name}。儲存隊伍即可同步或分享給社群。"
  ),
  "champ.loginSyncHint": L(
    "Log in to save teams and share them with the community.",
    "Inicia sesión para guardar equipos y compartirlos con la comunidad.",
    "Connectez-vous pour enregistrer des équipes et les partager avec la communauté.",
    "Melde dich an, um Teams zu speichern und in der Community zu teilen.",
    "Accedi per salvare i team e condividerli con la community.",
    "ログインするとチームを保存してコミュニティに共有できます。",
    "로그인하면 팀을 저장하고 커뮤니티에 공유할 수 있습니다.",
    "登录即可保存队伍并分享给社区。",
    "登入即可儲存隊伍並分享給社群。"
  ),
  "champ.tabSavedTeams": L(
    "Saved Teams", "Equipos guardados", "Équipes enregistrées", "Gespeicherte Teams", "Team salvati",
    "保存済みチーム", "저장된 팀", "已保存队伍", "已儲存隊伍"
  ),
  "champ.savedTeamEmpty": L(
    "Empty team", "Equipo vacío", "Équipe vide", "Leeres Team", "Team vuoto",
    "空のチーム", "빈 팀", "空队伍", "空隊伍"
  ),
  "champ.saveTeamTitle": L(
    "Save current team", "Guardar equipo actual", "Enregistrer l'équipe actuelle", "Aktuelles Team speichern", "Salva team attuale",
    "現在のチームを保存", "현재 팀 저장", "保存当前队伍", "儲存目前隊伍"
  ),
  "champ.saveTeamHint": L(
    "Save the current working team under a name. Private teams are only visible to you; public teams appear in the community list.", "Guarda el equipo actual con un nombre. Los equipos privados solo los ves tú; los públicos aparecen en la lista de la comunidad.", "Enregistrez l'équipe actuelle sous un nom. Les équipes privées ne sont visibles que par vous ; les équipes publiques apparaissent dans la liste de la communauté.", "Speichere das aktuelle Team unter einem Namen. Private Teams siehst nur du; öffentliche Teams erscheinen in der Community-Liste.", "Salva il team attuale con un nome. I team privati sono visibili solo a te; quelli pubblici compaiono nella lista della community.",
    "現在のチームに名前を付けて保存します。非公開チームは自分のみ表示され、公開チームはコミュニティ一覧に表示されます。", "현재 팀에 이름을 붙여 저장합니다. 비공개 팀은 본인만 볼 수 있고, 공개 팀은 커뮤니티 목록에 표시됩니다.", "将当前队伍命名保存。私有队伍仅自己可见；公开队伍会显示在社区列表中。", "將目前隊伍命名儲存。私有隊伍僅自己可見；公開隊伍會顯示在社群列表中。"
  ),
  "champ.saveTeamLoginPrompt": L(
    "Log in to save your teams and publish them to the community.",
    "Inicia sesión para guardar tus equipos y publicarlos en la comunidad.",
    "Connectez-vous pour enregistrer vos équipes et les publier dans la communauté.",
    "Melde dich an, um deine Teams zu speichern und in der Community zu veröffentlichen.",
    "Accedi per salvare i tuoi team e pubblicarli nella community.",
    "ログインするとチームを保存し、コミュニティに公開できます。",
    "로그인하면 팀을 저장하고 커뮤니티에 공개할 수 있습니다.",
    "登录即可保存队伍并发布到社区。",
    "登入即可儲存隊伍並發佈到社群。"
  ),
  "champ.saveTeamName": L(
    "Team name", "Nombre del equipo", "Nom de l'équipe", "Teamname", "Nome del team",
    "チーム名", "팀 이름", "队伍名称", "隊伍名稱"
  ),
  "champ.saveTeamNamePlaceholder": L(
    "e.g. Sun Balance", "p. ej. Sol equilibrado", "ex. Soleil équilibré", "z. B. Sonnen-Balance", "es. Sole equilibrato",
    "例：晴れバランス", "예: 쾌청 밸런스", "例如：晴天平衡队", "例如：晴天平衡隊"
  ),
  "champ.saveTeamVisibility": L(
    "Visibility", "Visibilidad", "Visibilité", "Sichtbarkeit", "Visibilità",
    "公開設定", "공개 범위", "可见性", "可見性"
  ),
  "champ.saveTeamPrivate": L(
    "Private", "Privado", "Privé", "Privat", "Privato",
    "非公開", "비공개", "私有", "私有"
  ),
  "champ.saveTeamPublic": L(
    "Public", "Público", "Public", "Öffentlich", "Pubblico",
    "公開", "공개", "公开", "公開"
  ),
  "champ.saveTeamCurrent": L(
    "Current team", "Equipo actual", "Équipe actuelle", "Aktuelles Team", "Team attuale",
    "現在のチーム", "현재 팀", "当前队伍", "目前隊伍"
  ),
  "champ.saveTeamSubmit": L(
    "Save team", "Guardar equipo", "Enregistrer l'équipe", "Team speichern", "Salva team",
    "チームを保存", "팀 저장", "保存队伍", "儲存隊伍"
  ),
  "champ.saveTeamNeedMember": L(
    "Add at least one Pokémon to this team before saving.",
    "Añade al menos un Pokémon a este equipo antes de guardarlo.",
    "Ajoutez au moins un Pokémon à cette équipe avant de l'enregistrer.",
    "Füge diesem Team vor dem Speichern mindestens ein Pokémon hinzu.",
    "Aggiungi almeno un Pokémon a questo team prima di salvarlo.",
    "保存する前にこのチームへポケモンを1匹以上追加してください。",
    "저장하기 전에 이 팀에 포켓몬을 1마리 이상 추가하세요.",
    "保存前请先为该队伍添加至少一只宝可梦。",
    "儲存前請先為該隊伍加入至少一隻寶可夢。"
  ),
  "champ.saveTeamNameRequired": L(
    "Give the team a name.", "Dale un nombre al equipo.", "Donnez un nom à l'équipe.", "Gib dem Team einen Namen.", "Dai un nome al team.",
    "チームに名前を付けてください。", "팀에 이름을 입력하세요.", "请为队伍命名。", "請為隊伍命名。"
  ),
  "champ.saveTeamSaved": L(
    "Saved \"{name}\".", "Se guardó «{name}».", "\"{name}\" enregistrée.", "\"{name}\" gespeichert.", "\"{name}\" salvato.",
    "「{name}」を保存しました。", "\"{name}\" 저장했습니다.", "已保存“{name}”。", "已儲存「{name}」。"
  ),
  "champ.saveTeamLoaded": L(
    "Loaded {name} into the Team Builder.", "Se cargó {name} en el Creador de equipos.", "{name} chargé dans le Créateur d'équipe.", "{name} in den Teambuilder geladen.", "{name} caricato nel Team Builder.",
    "{name}をチームビルダーに読み込みました。", "{name} 팀을 팀 빌더에 불러왔습니다.", "已将 {name} 载入队伍构筑。", "已將 {name} 載入隊伍構築。"
  ),
  "champ.teamActionError": L(
    "Something went wrong. Try again.",
    "Algo salió mal. Inténtalo de nuevo.",
    "Une erreur est survenue. Réessayez.",
    "Etwas ist schiefgelaufen. Versuche es erneut.",
    "Qualcosa è andato storto. Riprova.",
    "エラーが発生しました。もう一度お試しください。",
    "문제가 발생했습니다. 다시 시도하세요.",
    "出错了，请重试。",
    "發生錯誤，請重試。"
  ),
  "champ.deleteTeamConfirm": L(
    "Delete team {name}?", "¿Eliminar el equipo {name}?", "Supprimer l'équipe {name} ?", "Team {name} löschen?", "Eliminare il team {name}?",
    "チーム「{name}」を削除しますか？", "\"{name}\" 팀을 삭제할까요?", "删除队伍 {name}？", "刪除隊伍 {name}？"
  ),
  "champ.mySavedTeams": L(
    "My saved teams", "Mis equipos guardados", "Mes équipes enregistrées", "Meine gespeicherten Teams", "I miei team salvati",
    "保存済みチーム", "내 저장된 팀", "我保存的队伍", "我儲存的隊伍"
  ),
  "champ.mySavedTeamsLogin": L(
    "Log in to see and manage your saved teams.",
    "Inicia sesión para ver y gestionar tus equipos guardados.",
    "Connectez-vous pour voir et gérer vos équipes enregistrées.",
    "Melde dich an, um deine gespeicherten Teams zu sehen und zu verwalten.",
    "Accedi per vedere e gestire i tuoi team salvati.",
    "ログインすると保存済みチームの確認・管理ができます。",
    "로그인하면 저장된 팀을 보고 관리할 수 있습니다.",
    "登录以查看和管理你保存的队伍。",
    "登入以查看和管理你儲存的隊伍。"
  ),
  "champ.noSavedTeams": L(
    "You haven't saved any teams yet.",
    "Aún no has guardado ningún equipo.",
    "Vous n'avez encore enregistré aucune équipe.",
    "Du hast noch keine Teams gespeichert.",
    "Non hai ancora salvato nessun team.",
    "まだチームを保存していません。",
    "아직 저장한 팀이 없습니다.",
    "你还没有保存任何队伍。",
    "你還沒有儲存任何隊伍。"
  ),
  "champ.makePrivate": L(
    "Make private", "Hacer privado", "Rendre privé", "Privat machen", "Rendi privato",
    "非公開にする", "비공개로 전환", "设为私有", "設為私有"
  ),
  "champ.makePublic": L(
    "Make public", "Hacer público", "Rendre public", "Öffentlich machen", "Rendi pubblico",
    "公開する", "공개로 전환", "设为公开", "設為公開"
  ),
  "champ.deleteTeam": L(
    "Delete", "Eliminar", "Supprimer", "Löschen", "Elimina",
    "削除", "삭제", "删除", "刪除"
  ),
  "champ.publicTeams": L(
    "Public community teams", "Equipos públicos de la comunidad", "Équipes publiques de la communauté", "Öffentliche Community-Teams", "Team pubblici della community",
    "コミュニティの公開チーム", "커뮤니티 공개 팀", "社区公开队伍", "社群公開隊伍"
  ),
  "champ.noPublicTeams": L(
    "No public teams yet.", "Aún no hay equipos públicos.", "Aucune équipe publique pour le moment.", "Noch keine öffentlichen Teams.", "Nessun team pubblico per ora.",
    "公開チームはまだありません。", "아직 공개된 팀이 없습니다.", "还没有公开队伍。", "還沒有公開隊伍。"
  ),
  "champ.teamAuthor": L(
    "by {name}", "por {name}", "par {name}", "von {name}", "di {name}",
    "{name}作", "{name} 작성", "作者：{name}", "作者：{name}"
  ),
  "champ.loading": L(
    "Loading Champions data…", "Cargando datos de Champions…", "Chargement des données Champions…", "Champions-Daten werden geladen…", "Caricamento dati Champions…",
    "チャンピオンズのデータを読み込み中…", "챔피언스 데이터 불러오는 중…", "正在加载冠军数据…", "正在載入冠軍資料…"
  ),
  "champ.loadError": L(
    "Could not load Champions data.", "No se pudieron cargar los datos de Champions.", "Impossible de charger les données Champions.", "Champions-Daten konnten nicht geladen werden.", "Impossibile caricare i dati Champions.",
    "チャンピオンズのデータを読み込めませんでした。", "챔피언스 데이터를 불러오지 못했습니다.", "无法加载冠军数据。", "無法載入冠軍資料。"
  ),
  "champ.footerSource": L(
    "Data: PokéPC Dataset (MIT) — Champions descriptions and learnsets mirror the game data.",
    "Datos: PokéPC Dataset (MIT): descripciones y movimientos de Champions según los datos del juego.",
    "Données : PokéPC Dataset (MIT) — descriptions et attaques Champions issues des données du jeu.",
    "Daten: PokéPC Dataset (MIT) — Champions-Beschreibungen und Attacken entsprechen den Spieldaten.",
    "Dati: PokéPC Dataset (MIT) — descrizioni e mosse di Champions riflettono i dati di gioco.",
    "データ：PokéPC Dataset（MIT）— チャンピオンズの説明とわざはゲームデータ準拠。",
    "데이터: PokéPC Dataset (MIT) — 챔피언스 설명과 기술은 게임 데이터 기준.",
    "数据：PokéPC Dataset（MIT）——冠军的说明与招式取自游戏数据。",
    "資料：PokéPC Dataset（MIT）——冠軍的說明與招式取自遊戲資料。"
  ),

  // Roster + details
  "champ.searchPlaceholder": L(
    "Search name, move or ability…", "Buscar nombre, movimiento o habilidad…", "Rechercher nom, attaque ou talent…", "Name, Attacke oder Fähigkeit suchen…", "Cerca nome, mossa o abilità…",
    "名前・わざ・特性を検索…", "이름·기술·특성 검색…", "搜索名称、招式或特性…", "搜尋名稱、招式或特性…"
  ),
  "champ.regulation": L(
    "Regulation", "Reglamento", "Règlement", "Reglement", "Regolamento",
    "レギュレーション", "규정", "规则", "規則"
  ),
  "champ.allCategories": L(
    "All categories", "Todas las categorías", "Toutes les catégories", "Alle Kategorien", "Tutte le categorie",
    "すべての分類", "모든 분류", "全部分类", "全部分類"
  ),
  "champ.catBase": L(
    "Standard", "Estándar", "Standard", "Standard", "Standard",
    "通常", "일반", "通常", "通常"
  ),
  "champ.catMega": L(
    "Mega", "Mega", "Méga", "Mega", "Mega",
    "メガ", "메가", "超级", "超級"
  ),
  "champ.catRegional": L(
    "Regional", "Regionales", "Régionaux", "Regional", "Regionali",
    "リージョン", "리전폼", "地区形态", "地區形態"
  ),
  "champ.catForm": L(
    "Other forms", "Otras formas", "Autres formes", "Andere Formen", "Altre forme",
    "その他の姿", "기타 폼", "其他形态", "其他形態"
  ),
  "champ.sortDex": L(
    "National №", "N.º Nacional", "N° National", "National-Nr.", "N. Nazionale",
    "全国No.", "전국 번호", "全国编号", "全國編號"
  ),
  "champ.sortName": L(
    "Name", "Nombre", "Nom", "Name", "Nome",
    "名前", "이름", "名称", "名稱"
  ),
  "champ.sortBst": L(
    "BST", "Total base", "Total de base", "Basis-Summe", "Totale base",
    "種族値合計", "종족값 합계", "种族值总和", "種族值總和"
  ),
  "champ.sortSpeed": L(
    "Speed", "Velocidad", "Vitesse", "Initiative", "Velocità",
    "素早さ", "스피드", "速度", "速度"
  ),
  "champ.sortMoves": L(
    "Move sort", "Ordenar movimientos", "Trier les attaques", "Attacken sortieren", "Ordina mosse",
    "わざの並び替え", "기술 정렬", "招式排序", "招式排序"
  ),
  "champ.defaultOrder": L(
    "Default", "Predeterminado", "Par défaut", "Standard", "Predefinito",
    "既定", "기본", "默认", "預設"
  ),
  "champ.noResults": L(
    "No Pokémon match your filters.", "Ningún Pokémon coincide con los filtros.", "Aucun Pokémon ne correspond à ces filtres.", "Kein Pokémon passt zu diesen Filtern.", "Nessun Pokémon corrisponde ai filtri.",
    "条件に合うポケモンがいません。", "조건에 맞는 포켓몬이 없습니다.", "没有符合筛选条件的宝可梦。", "沒有符合篩選條件的寶可夢。"
  ),
  "champ.legalIn": L(
    "Legal in", "Legal en", "Autorisé en", "Erlaubt in", "Legale in",
    "使用可能", "사용 가능", "可用规则", "可用規則"
  ),
  "champ.close": L(
    "Close", "Cerrar", "Fermer", "Schließen", "Chiudi",
    "閉じる", "닫기", "关闭", "關閉"
  ),
  "champ.backToRoster": L(
    "Back to Pokédex", "Volver a la Pokédex", "Retour au Pokédex", "Zurück zum Pokédex", "Torna al Pokédex",
    "図鑑に戻る", "도감으로 돌아가기", "返回图鉴", "返回圖鑑"
  ),
  "champ.backToMeta": L(
    "Back to Meta", "Volver a Meta", "Retour à Méta", "Zurück zu Meta", "Torna a Meta",
    "メタに戻る", "메타로 돌아가기", "返回环境", "返回環境"
  ),
  "champ.dexNo": L(
    "Dex No.", "N.º Pokédex", "N° Pokédex", "Dex-Nr.", "N. Pokédex",
    "図鑑番号", "도감 번호", "图鉴编号", "圖鑑編號"
  ),
  "champ.addToTeam": L(
    "Add to team", "Añadir al equipo", "Ajouter à l'équipe", "Zum Team hinzufügen", "Aggiungi al team",
    "チームに追加", "팀에 추가", "加入队伍", "加入隊伍"
  ),
  "champ.comparePokemon": L(
    "Compare", "Comparar", "Comparer", "Vergleichen", "Confronta",
    "比較", "비교", "对比", "對比"
  ),
  "champ.baseStats": L(
    "Base Stats", "Estadísticas base", "Stats de base", "Basiswerte", "Statistiche base",
    "種族値", "종족값", "种族值", "種族值"
  ),
  "champ.total": L(
    "Total", "Total", "Total", "Gesamt", "Totale",
    "合計", "합계", "合计", "合計"
  ),
  "champ.abilities": L(
    "Abilities", "Habilidades", "Talents", "Fähigkeiten", "Abilità",
    "特性", "특성", "特性", "特性"
  ),
  "champ.hiddenAbility": L(
    "Hidden", "Oculta", "Caché", "Versteckt", "Nascosta",
    "隠れ", "숨겨진", "隐藏", "隱藏"
  ),
  "champ.typeDefenses": L(
    "Type Defenses", "Defensas de tipo", "Défenses de type", "Typverteidigung", "Difese di tipo",
    "タイプ相性", "타입 상성", "属性防御", "屬性防禦"
  ),
  "champ.weaknesses": L(
    "Weaknesses", "Debilidades", "Faiblesses", "Schwächen", "Debolezze",
    "弱点", "약점", "弱点", "弱點"
  ),
  "champ.resistances": L(
    "Resistances", "Resistencias", "Résistances", "Resistenzen", "Resistenze",
    "耐性", "반감", "抗性", "抗性"
  ),
  "champ.immunities": L(
    "Immunities", "Inmunidades", "Immunités", "Immunitäten", "Immunità",
    "無効", "무효", "免疫", "免疫"
  ),
  "champ.learnset": L(
    "Champions Learnset", "Movimientos en Champions", "Attaques dans Champions", "Attacken in Champions", "Mosse in Champions",
    "チャンピオンズのわざ", "챔피언스 기술", "冠军可用招式", "冠軍可用招式"
  ),
  "champ.allMoves": L(
    "All", "Todos", "Toutes", "Alle", "Tutte",
    "すべて", "전체", "全部", "全部"
  ),
  "champ.physical": L(
    "Physical", "Físico", "Physique", "Physisch", "Fisico",
    "物理", "물리", "物理", "物理"
  ),
  "champ.special": L(
    "Special", "Especial", "Spécial", "Speziell", "Speciale",
    "特殊", "특수", "特殊", "特殊"
  ),
  "champ.status": L(
    "Status", "Estado", "Statut", "Status", "Stato",
    "変化", "변화", "变化", "變化"
  ),
  "champ.power": L(
    "Power", "Potencia", "Puissance", "Stärke", "Potenza",
    "威力", "위력", "威力", "威力"
  ),
  "champ.accuracy": L(
    "Accuracy", "Precisión", "Précision", "Genauigkeit", "Precisione",
    "命中", "명중", "命中", "命中"
  ),
  "champ.pp": L(
    "PP", "PP", "PP", "AP", "PP",
    "PP", "PP", "PP", "PP"
  ),
  "champ.priority": L(
    "Priority", "Prioridad", "Priorité", "Priorität", "Priorità",
    "優先度", "우선도", "优先度", "優先度"
  ),
  "champ.alwaysHits": L(
    "Always hits", "Siempre acierta", "Touche toujours", "Trifft immer", "Colpisce sempre",
    "必ず命中", "항상 명중", "必定命中", "必定命中"
  ),
  "champ.height": L(
    "Height", "Altura", "Taille", "Größe", "Altezza",
    "高さ", "키", "身高", "身高"
  ),
  "champ.weight": L(
    "Weight", "Peso", "Poids", "Gewicht", "Peso",
    "重さ", "무게", "体重", "體重"
  ),
  "champ.filterMoves": L(
    "Filter moves…", "Filtrar movimientos…", "Filtrer les attaques…", "Attacken filtern…", "Filtra mosse…",
    "わざを絞り込む…", "기술 필터…", "筛选招式…", "篩選招式…"
  ),
  "champ.noMoves": L(
    "No moves match this filter.", "Ningún movimiento coincide con el filtro.", "Aucune attaque ne correspond à ce filtre.", "Keine Attacke passt zu diesem Filter.", "Nessuna mossa corrisponde al filtro.",
    "条件に合うわざがありません。", "조건에 맞는 기술이 없습니다.", "没有符合筛选条件的招式。", "沒有符合篩選條件的招式。"
  ),
  // Move flags shown as badges in the learnset list (contact + classifications).
  "champ.moveContact": L(
    "Contact", "Contacto", "Contact", "Kontakt", "Contatto",
    "接触", "접촉", "接触", "接觸"
  ),
  "champ.movePunching": L(
    "Punching", "Puñetazo", "Poing", "Faust", "Pugno",
    "パンチ", "펀치", "拳", "拳"
  ),
  "champ.moveDance": L(
    "Dance", "Danza", "Danse", "Tanz", "Danza",
    "踊り", "춤", "舞蹈", "舞蹈"
  ),
  "champ.moveWind": L(
    "Wind", "Viento", "Vent", "Wind", "Vento",
    "風", "바람", "风", "風"
  ),
  "champ.moveBiting": L(
    "Bite", "Mordisco", "Morsure", "Biss", "Morso",
    "噛みつき", "물기", "咬", "咬"
  ),
  "champ.moveSound": L(
    "Sound", "Sonido", "Son", "Schall", "Suono",
    "音", "소리", "声音", "聲音"
  ),
  "champ.moveMental": L(
    "Mental", "Mental", "Mental", "Mental", "Mentale",
    "精神", "정신", "精神", "精神"
  ),
  "champ.movePowder": L(
    "Powder", "Polvo", "Poudre", "Puder", "Polvere",
    "粉", "가루", "粉末", "粉末"
  ),
  "champ.moveHealing": L(
    "Healing", "Curación", "Soin", "Heilung", "Cura",
    "回復", "회복", "回复", "回復"
  ),
  "champ.moveExplosive": L(
    "Explosive", "Explosivo", "Explosif", "Explosiv", "Esplosivo",
    "爆発", "폭발", "爆炸", "爆炸"
  ),
  "champ.moveSlicing": L(
    "Slicing", "Corte", "Tranchant", "Schnitt", "Taglio",
    "切断", "베기", "切割", "切割"
  ),
  "champ.moveBallBomb": L(
    "Ball / Bomb", "Bala / Bomba", "Balle / Bombe", "Ball / Bombe", "Palla / Bomba",
    "ボール / 爆弾", "공 / 폭탄", "球 / 炸弹", "球 / 炸彈"
  ),
  "champ.movePulse": L(
    "Pulse", "Pulso", "Onde", "Puls", "Pulsazione",
    "波動", "파동", "波动", "波動"
  ),

  // Mechanics & status guide
  "champ.statusConditions": L(
    "Status Conditions", "Estados alterados", "Statuts", "Statusveränderungen", "Stati",
    "状態異常", "상태이상", "异常状态", "異常狀態"
  ),
  "champ.statusNote": L(
    "Pokémon Champions changes the odds and durations of several status conditions.",
    "Pokémon Champions cambia las probabilidades y duración de varios estados.",
    "Pokémon Champions modifie les chances et la durée de plusieurs statuts.",
    "Pokémon Champions ändert die Chancen und Dauer mehrerer Statusveränderungen.",
    "Pokémon Champions cambia probabilità e durata di diversi stati.",
    "ポケモンチャンピオンズでは、一部の状態異常の確率と継続ターンが変更されています。",
    "포켓몬 챔피언스는 일부 상태이상의 확률과 지속 턴을 변경했습니다.",
    "宝可梦 冠军调整了部分异常状态的概率与持续回合。",
    "寶可夢 冠軍調整了部分異常狀態的機率與持續回合。"
  ),
  "champ.fieldConditions": L(
    "Field & Volatile Conditions", "Condiciones de campo y volatiles", "Conditions de terrain et volatiles", "Feld- & volatile Zustände", "Condizioni di campo e volatili",
    "フィールド・揮発性状態", "필드·휘발성 상태", "场地与临时状态", "場地與臨時狀態"
  ),
  "champ.searchConditions": L(
    "Search conditions…", "Buscar condiciones…", "Rechercher des conditions…", "Zustände suchen…", "Cerca condizioni…",
    "状態を検索…", "상태 검색…", "搜索状态…", "搜尋狀態…"
  ),
  "champ.coreRules": L(
    "Core Rules", "Reglas básicas", "Règles de base", "Grundregeln", "Regole base",
    "基本ルール", "기본 규칙", "核心规则", "核心規則"
  ),
  "champ.typeChart": L(
    "Type Chart", "Tabla de tipos", "Table des types", "Typentabelle", "Tabella dei tipi",
    "タイプ相性表", "타입 상성표", "属性相性表", "屬性相性表"
  ),
  "champ.attackType": L(
    "Attacking", "Atacante", "Attaquant", "Angreifend", "Attaccante",
    "攻撃側", "공격", "攻击方", "攻擊方"
  ),
  "champ.defenseType": L(
    "Defending", "Defensor", "Défenseur", "Verteidigend", "Difensore",
    "防御側", "방어", "防守方", "防守方"
  ),
  "champ.typeChartHint": L(
    "Each cell shows the damage multiplier when the row type attacks the column type.",
    "Cada celda muestra el multiplicador de daño cuando el tipo de la fila ataca al de la columna.",
    "Chaque case indique le multiplicateur de dégâts lorsque le type de la ligne attaque celui de la colonne.",
    "Jede Zelle zeigt den Schadensmultiplikator, wenn der Zeilentyp den Spaltentyp angreift.",
    "Ogni cella mostra il moltiplicatore di danno quando il tipo di riga attacca quello di colonna.",
    "行のタイプが列のタイプを攻撃したときのダメージ倍率です。",
    "행 타입이 열 타입을 공격할 때의 데미지 배율입니다.",
    "每格表示该行属性攻击该列属性时的伤害倍率。",
    "每格表示該列屬性攻擊該行屬性時的傷害倍率。"
  ),
  "champ.typeChartAxes": L(
    "Left column: attacker's move type. Top row: defender's type.",
    "Columna izquierda: tipo del movimiento del atacante. Fila superior: tipo del defensor.",
    "Colonne de gauche : type de l'attaque de l'attaquant. Ligne du haut : type du défenseur.",
    "Linke Spalte: Typ der Attacke des Angreifers. Obere Zeile: Typ des Verteidigers.",
    "Colonna di sinistra: tipo della mossa dell'attaccante. Riga superiore: tipo del difensore.",
    "左の列：攻撃側のわざのタイプ。上の行：防御側のタイプ。",
    "왼쪽 열: 공격 기술의 타입. 위쪽 행: 방어 타입.",
    "左列：攻击方招式的属性。首行：防守方的属性。",
    "左欄：攻擊方招式的屬性。首行：防守方的屬性。"
  ),
  "champ.status.burn.name": L(
    "Burn", "Quemadura", "Brûlure", "Verbrennung", "Scottatura",
    "やけど", "화상", "灼伤", "灼傷"
  ),
  "champ.status.burn.desc": L(
    "Loses 1/16 of max HP at the end of each turn. Physical moves deal half damage. Fire types cannot be burned.",
    "Pierde 1/16 del PS máximo al final de cada turno. Los movimientos físicos infligen la mitad de daño. Los tipo Fuego no pueden quemarse.",
    "Perd 1/16 des PV max à la fin de chaque tour. Les attaques physiques infligent moitié moins de dégâts. Les types Feu ne peuvent pas être brûlés.",
    "Verliert am Ende jedes Zuges 1/16 der maximalen KP. Physische Attacken verursachen halben Schaden. Feuer-Typen können nicht verbrennen.",
    "Perde 1/16 dei PS massimi a fine turno. Le mosse fisiche infliggono metà danno. I tipi Fuoco non possono bruciarsi.",
    "毎ターン終了時に最大HPの1/16を失う。物理わざのダメージは半分になる。ほのおタイプはやけどにならない。",
    "매 턴 종료 시 최대 HP의 1/16을 잃는다. 물리 기술 피해가 절반이 된다. 불꽃 타입은 화상이 되지 않는다.",
    "每回合结束时损失最大ＨＰ的1/16。物理招式伤害减半。火属性不会陷入灼伤。",
    "每回合結束時損失最大ＨＰ的1/16。物理招式傷害減半。火屬性不會陷入灼傷。"
  ),
  "champ.status.paralysis.name": L(
    "Paralysis", "Parálisis", "Paralysie", "Paralyse", "Paralisi",
    "まひ", "마비", "麻痹", "麻痺"
  ),
  "champ.status.paralysis.desc": L(
    "Speed is halved. 12.5% chance to be unable to move each turn (25% in main-series games). Electric types cannot be paralyzed.",
    "La Velocidad se reduce a la mitad. 12,5 % de probabilidad de no poder moverse cada turno (25 % en la serie principal). Los tipo Eléctrico no pueden paralizarse.",
    "La Vitesse est divisée par deux. 12,5 % de chance de ne pas pouvoir attaquer à chaque tour (25 % dans la série principale). Les types Électrik ne peuvent pas être paralysés.",
    "Die Initiative wird halbiert. 12,5 % Chance, pro Zug nicht handeln zu können (25 % in der Hauptreihe). Elektro-Typen können nicht paralysiert werden.",
    "La Velocità è dimezzata. 12,5% di probabilità di non potersi muovere ogni turno (25% nella serie principale). I tipi Elettro non possono essere paralizzati.",
    "素早さが半分になる。毎ターン12.5%の確率で動けない（本編では25%）。でんきタイプはまひにならない。",
    "스피드가 절반이 된다. 매 턴 12.5% 확률로 움직이지 못한다(본편은 25%). 전기 타입은 마비가 되지 않는다.",
    "速度减半。每回合有12.5%概率无法行动（正作中为25%）。电属性不会陷入麻痹。",
    "速度減半。每回合有12.5%機率無法行動（正作為25%）。電屬性不會陷入麻痺。"
  ),
  "champ.status.poison.name": L(
    "Poison", "Envenenamiento", "Empoisonnement", "Vergiftung", "Avvelenamento",
    "どく", "독", "中毒", "中毒"
  ),
  "champ.status.poison.desc": L(
    "Loses 1/8 of max HP at the end of each turn. Poison and Steel types cannot normally be poisoned.",
    "Pierde 1/8 del PS máximo al final de cada turno. Los tipos Veneno y Acero no suelen poder envenenarse.",
    "Perd 1/8 des PV max à la fin de chaque tour. Les types Poison et Acier ne peuvent normalement pas être empoisonnés.",
    "Verliert am Ende jedes Zuges 1/8 der maximalen KP. Gift- und Stahl-Typen können normalerweise nicht vergiftet werden.",
    "Perde 1/8 dei PS massimi a fine turno. I tipi Veleno e Acciaio normalmente non possono avvelenarsi.",
    "毎ターン終了時に最大HPの1/8を失う。どく・はがねタイプは通常どくにならない。",
    "매 턴 종료 시 최대 HP의 1/8을 잃는다. 독·강철 타입은 보통 중독되지 않는다.",
    "每回合结束时损失最大ＨＰ的1/8。毒与钢属性通常不会中毒。",
    "每回合結束時損失最大ＨＰ的1/8。毒與鋼屬性通常不會中毒。"
  ),
  "champ.status.badlyPoisoned.name": L(
    "Badly Poisoned", "Envenenamiento grave", "Empoisonnement grave", "Schwere Vergiftung", "Avvelenamento grave",
    "もうどく", "맹독", "剧毒", "劇毒"
  ),
  "champ.status.badlyPoisoned.desc": L(
    "Damage rises each turn: 1/16 of max HP, then 2/16, 3/16 and so on. Switching out resets it.",
    "El daño aumenta cada turno: 1/16 del PS máximo, luego 2/16, 3/16, etc. Cambiar de Pokémon lo reinicia.",
    "Les dégâts augmentent à chaque tour : 1/16 des PV max, puis 2/16, 3/16, etc. Le changement de Pokémon réinitialise le compteur.",
    "Der Schaden steigt pro Zug: 1/16 der maximalen KP, dann 2/16, 3/16 usw. Ein Wechsel setzt ihn zurück.",
    "Il danno aumenta ogni turno: 1/16 dei PS massimi, poi 2/16, 3/16 e così via. Il cambio azzera il conteggio.",
    "毎ターン受けるダメージが1/16、2/16、3/16…と増える。交代すると1/16に戻る。",
    "매 턴 피해가 최대 HP의 1/16, 2/16, 3/16…으로 증가한다. 교체하면 초기화된다.",
    "每回合伤害递增：最大ＨＰ的1/16、2/16、3/16……换下后重置。",
    "每回合傷害遞增：最大ＨＰ的1/16、2/16、3/16……換下後重置。"
  ),
  "champ.status.sleep.name": L(
    "Sleep", "Sueño", "Sommeil", "Schlaf", "Sonno",
    "ねむり", "잠", "睡眠", "睡眠"
  ),
  "champ.status.sleep.desc": L(
    "Cannot move. In Pokémon Champions, 33.3% chance to wake on turn 2 and guaranteed on turn 3.",
    "No puede moverse. En Pokémon Champions, 33,3 % de probabilidad de despertar en el turno 2 y despertar garantizado en el turno 3.",
    "Ne peut pas agir. Dans Pokémon Champions, 33,3 % de chance de se réveiller au tour 2 et réveil garanti au tour 3.",
    "Kann nicht handeln. In Pokémon Champions 33,3 % Chance aufzuwachen, im 3. Zug garantiert.",
    "Non può muoversi. In Pokémon Champions, 33,3% di probabilità di svegliarsi al turno 2 e sveglia garantita al turno 3.",
    "動けない。ポケモンチャンピオンズでは2ターン目に33.3%で目を覚まし、3ターン目には必ず目を覚ます。",
    "움직이지 못한다. 포켓몬 챔피언스에서는 2턴째에 33.3% 확률로 깨어나고 3턴째에는 반드시 깨어난다.",
    "无法行动。在宝可梦 冠军中，第2回合有33.3%概率醒来，第3回合必定醒来。",
    "無法行動。在寶可夢 冠軍中，第2回合有33.3%機率醒來，第3回合必定醒來。"
  ),
  "champ.status.freeze.name": L(
    "Freeze", "Congelación", "Gel", "Einfrieren", "Congelamento",
    "こおり", "얼음", "冰冻", "冰凍"
  ),
  "champ.status.freeze.desc": L(
    "Cannot move unless thawed by a move. In Pokémon Champions, 25% chance to thaw each turn and guaranteed on turn 3.",
    "No puede moverse salvo que se descongele con un movimiento. En Pokémon Champions, 25 % de probabilidad de descongelarse cada turno y garantizado en el turno 3.",
    "Ne peut pas agir sauf si une attaque le dégèle. Dans Pokémon Champions, 25 % de chance de dégeler chaque tour et dégel garanti au tour 3.",
    "Kann nicht handeln, außer eine Attacke taut es auf. In Pokémon Champions 25 % Chance pro Zug aufzutauen, im 3. Zug garantiert.",
    "Non può muoversi se non viene scongelato da una mossa. In Pokémon Champions, 25% di probabilità di scongelarsi ogni turno e scongelamento garantito al turno 3.",
    "わざで溶かされない限り動けない。ポケモンチャンピオンズでは毎ターン25%で溶け、3ターン目には必ず溶ける。",
    "기술로 해동되지 않으면 움직이지 못한다. 포켓몬 챔피언스에서는 매 턴 25% 확률로 해동되고 3턴째에는 반드시 해동된다.",
    "除非被招式解冻，否则无法行动。在宝可梦 冠军中，每回合有25%概率解冻，第3回合必定解冻。",
    "除非被招式解凍，否則無法行動。在寶可夢 冠軍中，每回合有25%機率解凍，第3回合必定解凍。"
  ),
  "champ.status.confusion.name": L(
    "Confusion", "Confusión", "Confusion", "Verwirrung", "Confusione",
    "こんらん", "혼란", "混乱", "混亂"
  ),
  "champ.status.confusion.desc": L(
    "Lasts 1–4 turns. Each turn there is a 1/3 chance the Pokémon hurts itself instead of attacking.",
    "Dura de 1 a 4 turnos. Cada turno hay 1/3 de probabilidad de que el Pokémon se golpee a sí mismo en vez de atacar.",
    "Dure 1 à 4 tours. Chaque tour, 1/3 de chance que le Pokémon se blesse lui-même au lieu d'attaquer.",
    "Dauert 1–4 Züge. Pro Zug besteht eine 1/3-Chance, dass das Pokémon sich selbst verletzt statt anzugreifen.",
    "Dura 1–4 turni. Ogni turno c'è 1/3 di probabilità che il Pokémon colpisca se stesso invece di attaccare.",
    "1〜4ターン続く。毎ターン1/3の確率で、攻撃の代わりに自分を攻撃する。",
    "1~4턴 지속된다. 매 턴 1/3 확률로 공격 대신 자신을 때린다.",
    "持续1～4回合。每回合有1/3概率攻击自己而不是出招。",
    "持續1～4回合。每回合有1/3機率攻擊自己而不是出招。"
  ),
  "champ.status.flinch.name": L(
    "Flinch", "Retroceso", "Peur", "Zurückschrecken", "Tentennamento",
    "ひるみ", "풀죽음", "畏缩", "畏縮"
  ),
  "champ.status.flinch.desc": L(
    "Cannot move for the rest of the turn. Only works if the target has not moved yet.",
    "No puede moverse durante el resto del turno. Solo funciona si el objetivo aún no se ha movido.",
    "Ne peut pas agir pour le reste du tour. Ne fonctionne que si la cible ne s'est pas encore déplacée.",
    "Kann sich für den Rest des Zuges nicht bewegen. Funktioniert nur, wenn das Ziel noch nicht gehandelt hat.",
    "Non può muoversi per il resto del turno. Funziona solo se il bersaglio non ha ancora agito.",
    "そのターンの残り行動できなくなる。相手がまだ行動していない場合にのみ有効。",
    "그 턴 남은 동안 움직이지 못한다. 대상이 아직 행동하지 않았을 때만 통한다.",
    "本回合剩余时间无法行动。仅当目标尚未行动时有效。",
    "本回合剩餘時間無法行動。僅當目標尚未行動時有效。"
  ),
  "champ.rule.sp.title": L(
    "Stat Points (SP)", "Puntos de estadística (SP)", "Points de stat (SP)", "Statuspunkte (SP)", "Punti statistica (SP)",
    "能力ポイント（SP）", "능력 포인트(SP)", "能力点数（SP）", "能力點數（SP）"
  ),
  "champ.rule.sp.desc": L(
    "Level 50 with 31 IVs. Each Pokémon has 66 SP, max 32 per stat. HP = base + SP + 75; other stats = floor((base + SP + 20) × nature).",
    "Nivel 50 con 31 IV. Cada Pokémon tiene 66 SP, máximo 32 por estadística. PS = base + SP + 75; resto = suelo((base + SP + 20) × naturaleza).",
    "Niveau 50 avec 31 IV. Chaque Pokémon a 66 SP, max 32 par stat. PV = base + SP + 75 ; autres stats = plancher((base + SP + 20) × nature).",
    "Level 50 mit 31 DV. Jedes Pokémon hat 66 SP, maximal 32 pro Wert. KP = Basis + SP + 75; andere Werte = floor((Basis + SP + 20) × Wesen).",
    "Livello 50 con 31 IV. Ogni Pokémon ha 66 SP, massimo 32 per statistica. PS = base + SP + 75; altre stat = floor((base + SP + 20) × natura).",
    "レベル50・個体値31。各ポケモンは合計66SP、1能力最大32SP。HP＝種族値＋SP＋75、他＝floor((種族値＋SP＋20)×性格補正)。",
    "레벨 50·개체값 31. 포켓몬당 총 66SP, 능력치당 최대 32SP. HP=종족값+SP+75, 그 외=floor((종족값+SP+20)×성격).",
    "50级、个体值31。每只宝可梦共有66SP，单项最多32SP。ＨＰ＝种族值＋SP＋75；其他＝floor((种族值＋SP＋20)×性格修正)。",
    "50級、個體值31。每隻寶可夢共有66SP，單項最多32SP。ＨＰ＝種族值＋SP＋75；其他＝floor((種族值＋SP＋20)×性格修正)。"
  ),
  "champ.rule.nature.title": L(
    "Natures", "Naturalezas", "Natures", "Wesen", "Nature",
    "性格", "성격", "性格", "性格"
  ),
  "champ.rule.nature.desc": L(
    "A nature raises one non-HP stat by 10% and lowers another by 10%. Neutral natures change nothing.",
    "Una naturaleza aumenta una estadística (no PS) un 10 % y reduce otra un 10 %. Las neutrales no cambian nada.",
    "Une nature augmente une stat (hors PV) de 10 % et en baisse une autre de 10 %. Les neutres ne changent rien.",
    "Ein Wesen erhöht einen Wert (außer KP) um 10 % und senkt einen anderen um 10 %. Neutrale Wesen ändern nichts.",
    "La natura aumenta una statistica (non PS) del 10% e ne riduce un'altra del 10%. Le neutrali non cambiano nulla.",
    "性格はHP以外の1能力を10%上げ、別の1能力を10%下げる。無補正の性格は変化なし。",
    "성격은 HP를 제외한 한 능력치를 10% 올리고 다른 능력치를 10% 내린다. 무보정 성격은 변화 없다.",
    "性格使一项非ＨＰ能力提高10%，另一项降低10%。无修正性格不产生变化。",
    "性格使一項非ＨＰ能力提高10%，另一項降低10%。無修正性格不產生變化。"
  ),
  "champ.rule.damage.title": L(
    "Damage & STAB", "Daño y STAB", "Dégâts et STAB", "Schaden & STAB", "Danno e STAB",
    "ダメージとタイプ一致", "데미지와 자속", "伤害与本系加成", "傷害與本系加成"
  ),
  "champ.rule.damage.desc": L(
    "Moves matching a user's type get ×1.5 STAB. Type effectiveness multiplies damage (×2, ×4, ×0.5, ×0.25, ×0). Critical hits deal ×1.5.",
    "Los movimientos del mismo tipo que el usuario reciben STAB ×1,5. La eficacia de tipo multiplica el daño (×2, ×4, ×0,5, ×0,25, ×0). Los golpes críticos infligen ×1,5.",
    "Les attaques du même type que le lanceur bénéficient du STAB ×1,5. L'efficacité de type multiplie les dégâts (×2, ×4, ×0,5, ×0,25, ×0). Les coups critiques infligent ×1,5.",
    "Attacken vom Typ des Anwenders erhalten ×1,5 STAB. Typeneffektivität multipliziert den Schaden (×2, ×4, ×0,5, ×0,25, ×0). Volltreffer verursachen ×1,5.",
    "Le mosse dello stesso tipo dell'utilizzatore hanno STAB ×1,5. L'efficacia di tipo moltiplica il danno (×2, ×4, ×0,5, ×0,25, ×0). I colpi critici infliggono ×1,5.",
    "使用者と同じタイプのわざは×1.5のタイプ一致補正。タイプ相性はダメージに倍率（×2・×4・×0.5・×0.25・×0）。急所は×1.5。",
    "사용자와 같은 타입 기술은 위력 1.5배(자속). 타입 상성은 피해에 배율(×2·×4·×0.5·×0.25·×0). 급소는 1.5배.",
    "与使用者属性相同的招式获得×1.5本系加成。属性相性会乘以伤害（×2、×4、×0.5、×0.25、×0）。击中要害为×1.5。",
    "與使用者屬性相同的招式獲得×1.5本系加成。屬性相性會乘以傷害（×2、×4、×0.5、×0.25、×0）。擊中要害為×1.5。"
  ),
  "champ.rule.crit.title": L(
    "Critical Hits", "Golpes críticos", "Coups critiques", "Volltreffer", "Colpi critici",
    "急所", "급소", "击中要害", "擊中要害"
  ),
  "champ.rule.crit.desc": L(
    "A normal move has a 1/24 chance (≈4.17%) of landing a critical hit for ×1.5 damage. High-crit-ratio moves and crit boosts raise it to 1/8 (12.5%), 1/2 (50%), then 100%.",
    "Un movimiento normal tiene 1/24 de probabilidad (≈4,17 %) de asestar un golpe crítico, que inflige ×1,5 de daño. Los movimientos con alta probabilidad de crítico y las mejoras de crítico la elevan a 1/8 (12,5 %), 1/2 (50 %) y finalmente 100 %.",
    "Une attaque normale a 1/24 de chances (≈ 4,17 %) d'infliger un coup critique, qui multiplie les dégâts par 1,5. Les attaques à fort taux de critique et les boosts de critique portent cette chance à 1/8 (12,5 %), 1/2 (50 %), puis 100 %.",
    "Eine normale Attacke hat eine 1/24-Chance (≈ 4,17 %), einen Volltreffer (×1,5 Schaden) zu landen. Attacken mit erhöhter Volltrefferquote und Volltreffer-Boni steigern sie auf 1/8 (12,5 %), 1/2 (50 %) und schließlich 100 %.",
    "Una mossa normale ha 1/24 di probabilità (≈ 4,17%) di infliggere un colpo critico, che moltiplica i danni per 1,5. Le mosse con alta probabilità di critico e i potenziamenti del critico la portano a 1/8 (12,5%), 1/2 (50%) e infine 100%.",
    "通常のわざは1/24（約4.17%）の確率で急所に当たり、ダメージが×1.5になる。急所に当たりやすいわざや急所率アップで1/8（12.5%）、1/2（50%）、さらに100%まで上昇する。",
    "일반 기술은 1/24(약 4.17%) 확률로 급소에 맞아 데미지가 ×1.5가 된다. 급소에 맞기 쉬운 기술이나 급소율 상승으로 1/8(12.5%), 1/2(50%), 최종적으로 100%까지 올라간다.",
    "普通招式有1/24（约4.17%）的概率击中要害，造成×1.5伤害。易中要害的招式和要害率提升可将概率提高到1/8（12.5%）、1/2（50%），甚至100%。",
    "普通招式有1/24（約4.17%）的機率擊中要害，造成×1.5傷害。易中要害的招式和要害率提升可將機率提高到1/8（12.5%）、1/2（50%），甚至100%。"
  ),
  "champ.rule.speed.title": L(
    "Speed & Turn Order", "Velocidad y orden de turnos", "Vitesse et ordre des tours", "Initiative & Zugreihenfolge", "Velocità e ordine di turno",
    "素早さと行動順", "스피드와 행동 순서", "速度与行动顺序", "速度與行動順序"
  ),
  "champ.rule.speed.desc": L(
    "The faster Pokémon moves first; equal Speed is a Speed tie. Paralysis halves Speed, Tailwind doubles it and Trick Room reverses the order.",
    "El Pokémon más rápido se mueve primero; a igual Velocidad hay empate. La parálisis reduce la Velocidad a la mitad, Viento Afín la duplica e Espacio Raro invierte el orden.",
    "Le Pokémon le plus rapide agit en premier ; à Vitesse égale, égalité. La paralysie divise la Vitesse par deux, Vent Arrière la double et Distorsion inverse l'ordre.",
    "Das schnellere Pokémon handelt zuerst; gleiche Initiative ergibt einen Gleichstand. Paralyse halbiert die Initiative, Rückenwind verdoppelt sie und Bizarroraum kehrt die Reihenfolge um.",
    "Il Pokémon più veloce agisce per primo; a parità di Velocità c'è un pareggio. La paralisi dimezza la Velocità, Ventoincoda la raddoppia e Distorsione inverte l'ordine.",
    "素早さが高い方が先に行動。同値なら素早さ勝負。まひで半減、おいかぜで2倍、トリックルームで順序が逆転。",
    "스피드가 높은 쪽이 먼저 행동하며 동일하면 스피드 동률. 마비는 절반, 순풍은 2배, 트릭룸은 순서를 반전.",
    "速度较高者先行动；速度相同则随机决定。麻痹使速度减半，顺风使其翻倍，戏法空间会颠倒顺序。",
    "速度較高者先行動；速度相同則隨機決定。麻痺使速度減半，順風使其翻倍，戲法空間會顛倒順序。"
  ),
  "champ.rule.regs.title": L(
    "Regulations & Forms", "Reglamentos y formas", "Règlements et formes", "Reglements & Formen", "Regolamenti e forme",
    "レギュレーションと姿", "규정과 폼", "规则与形态", "規則與形態"
  ),
  "champ.rule.regs.desc": L(
    "Pick a regulation to see only Pokémon legal in that rule set. Megas, regional forms and other forms inherit their base species' Champions learnset.",
    "Elige un reglamento para ver solo los Pokémon legales en ese conjunto. Las Megas, formas regionales y otras formas heredan los movimientos de su especie base.",
    "Choisissez un règlement pour voir uniquement les Pokémon autorisés. Les Méga-Évolutions, formes régionales et autres formes héritent des attaques de leur espèce de base.",
    "Wähle ein Reglement, um nur die dort erlaubten Pokémon zu sehen. Megas, Regionalformen und andere Formen erben die Attacken ihrer Basisart.",
    "Scegli un regolamento per vedere solo i Pokémon legali in quel formato. Mega, forme regionali e altre forme ereditano le mosse della specie base.",
    "レギュレーションを選ぶと、そのルールで使用可能なポケモンだけを表示。メガ・リージョン・その他の姿は基本種のチャンピオンズわざを引き継ぎます。",
    "규정을 선택하면 해당 규칙에서 사용 가능한 포켓몬만 표시됩니다. 메가·리전폼·기타 폼은 기본 종의 챔피언스 기술을 물려받습니다.",
    "选择规则即可只查看该规则下可用的宝可梦。超级进化、地区形态和其他形态继承基础种的冠军招式。",
    "選擇規則即可只查看該規則下可用的寶可夢。超級進化、地區形態和其他形態繼承基礎種的冠軍招式。"
  ),

  // 1v1 Calculator
  "champ.pickPokemon": L(
    "Choose a Pokémon", "Elige un Pokémon", "Choisir un Pokémon", "Pokémon wählen", "Scegli un Pokémon",
    "ポケモンを選ぶ", "포켓몬 선택", "选择宝可梦", "選擇寶可夢"
  ),
  "champ.pickOpponent": L(
    "Choose an opponent", "Elige un rival", "Choisir un adversaire", "Gegner wählen", "Scegli un avversario",
    "相手を選ぶ", "상대 선택", "选择对手", "選擇對手"
  ),
  "champ.vs": L(
    "VS", "VS", "VS", "VS", "VS",
    "VS", "VS", "VS", "VS"
  ),
  "champ.statComparison": L(
    "Stat Comparison", "Comparación de estadísticas", "Comparaison des stats", "Wertevergleich", "Confronto statistiche",
    "能力値比較", "능력치 비교", "能力值对比", "能力值對比"
  ),
  // Battle conditions in 1v1 Calculator.
  "champ.battleConditions": L(
    "Battle conditions", "Condiciones de batalla", "Conditions de combat", "Kampfbedingungen", "Condizioni di battaglia",
    "対戦条件", "배틀 조건", "对战条件", "對戰條件"
  ),
  "champ.weather": L(
    "Weather", "Clima", "Météo", "Wetter", "Meteo",
    "天気", "날씨", "天气", "天氣"
  ),
  "champ.terrain": L(
    "Terrain", "Campo", "Terrain", "Feld", "Campo",
    "フィールド", "필드", "场地", "場地"
  ),
  "champ.none": L(
    "None", "Ninguno", "Aucun", "Keine", "Nessuno",
    "なし", "없음", "无", "無"
  ),
  "champ.move": L(
    "Move", "Movimiento", "Attaque", "Attacke", "Mossa",
    "わざ", "기술", "招式", "招式"
  ),
  "champ.autoMoves": L(
    "Auto (best moves)", "Auto (mejores movimientos)", "Auto (meilleures attaques)", "Auto (beste Attacken)", "Auto (mosse migliori)",
    "自動（最適わざ）", "자동(최적 기술)", "自动（最佳招式）", "自動（最佳招式）"
  ),
  "champ.selectedMove": L(
    "Selected move", "Movimiento seleccionado", "Attaque sélectionnée", "Ausgewählte Attacke", "Mossa selezionata",
    "選択したわざ", "선택한 기술", "已选招式", "已選招式"
  ),
  "champ.statStages": L(
    "Stat stages", "Niveles de estadística", "Niveaux de stats", "Wertstufen", "Livelli statistiche",
    "能力ランク", "능력 랭크", "能力等级", "能力等級"
  ),
  "champ.speedOrder": L(
    "Speed order", "Orden de velocidad", "Ordre de vitesse", "Initiative-Reihenfolge", "Ordine di velocità",
    "素早さ順", "스피드 순서", "速度顺序", "速度順序"
  ),
  "champ.movesFirst": L(
    "moves first", "ataca primero", "agit en premier", "handelt zuerst", "agisce per primo",
    "が先に行動", "이(가) 먼저 행동", "先行动", "先行動"
  ),
  "champ.speedTie": L(
    "Speed tie", "Empate de Velocidad", "Égalité de Vitesse", "Initiative-Gleichstand", "Parità di Velocità",
    "素早さ同値", "스피드 동률", "速度相同", "速度相同"
  ),
  "champ.bestMoves": L(
    "Best moves", "Mejores movimientos", "Meilleures attaques", "Beste Attacken", "Mosse migliori",
    "おすすめわざ", "최적 기술", "最佳招式", "最佳招式"
  ),
  "champ.damageEstimate": L(
    "Estimated damage: Lv. 50, neutral, 0 SP, no items",
    "Daño estimado: Nv. 50, neutro, 0 SP, sin objetos",
    "Dégâts estimés : N. 50, neutre, 0 SP, sans objet",
    "Geschätzter Schaden: Lv. 50, neutral, 0 SP, ohne Items",
    "Danno stimato: Liv. 50, neutro, 0 SP, senza strumenti",
    "推定ダメージ：Lv.50・無補正・0SP・道具なし",
    "예상 피해: Lv.50·무보정·0SP·도구 없음",
    "预计伤害：50级、无性格修正、0SP、无道具",
    "預計傷害：50級、無性格修正、0SP、無道具"
  ),
  "champ.matchupFavors": L(
    "Matchup favors", "El enfrentamiento favorece a", "Le match favorise", "Matchup begünstigt", "Lo scontro favorisce",
    "有利なのは", "유리한 쪽", "对局有利于", "對局有利於"
  ),
  "champ.evenMatchup": L(
    "Even matchup", "Enfrentamiento parejo", "Match équilibré", "Ausgeglichenes Matchup", "Scontro equilibrato",
    "互角の対戦", "호각 승부", "势均力敌", "勢均力敵"
  ),
  "champ.matchupNote": L(
    "Rule-based estimate from stats, types and learnsets. Common Abilities, items, weather, terrain and modifiers are approximated; other interactions are ignored.",
    "Estimación por reglas a partir de estadísticas, tipos y movimientos. Se aproximan habilidades, objetos, clima, campos y modificadores comunes; se ignoran otras interacciones.",
    "Estimation basée sur les stats, types et attaques. Les talents, objets, météos, terrains et modificateurs courants sont approximés ; les autres interactions sont ignorées.",
    "Regelbasierte Schätzung aus Werten, Typen und Attacken. Häufige Fähigkeiten, Items, Wetter, Felder und Modifikatoren werden angenähert; andere Wechselwirkungen bleiben unberücksichtigt.",
    "Stima basata su statistiche, tipi e mosse. Abilità, strumenti, meteo, campi e modificatori comuni sono approssimati; altre interazioni vengono ignorate.",
    "能力値・タイプ・わざからルールベースで推定。一般的な特性・道具・天候・フィールド・補正は概算し、その他の相互作用は考慮しません。",
    "능력치·타입·기술을 바탕으로 규칙 기반 추정. 일반적인 특성·도구·날씨·필드·보정은 근사하며, 그 외 상호작용은 반영하지 않습니다.",
    "根据能力值、属性与招式按规则估算。常见特性、道具、天气、场地与修正按近似处理，其他交互未计入。",
    "根據能力值、屬性與招式按規則估算。常見特性、道具、天氣、場地與修正按近似處理，其他交互未計入。"
  ),
  "champ.damage": L(
    "Damage", "Daño", "Dégâts", "Schaden", "Danno",
    "ダメージ", "피해", "伤害", "傷害"
  ),
  "champ.defensiveProfile": L(
    "Defensive profile", "Perfil defensivo", "Profil défensif", "Defensives Profil", "Profilo difensivo",
    "防御相性", "방어 프로필", "防御配置", "防禦配置"
  ),
  "champ.selectBoth": L(
    "Choose two Pokémon to compare their stats, Speed and best moves.",
    "Elige dos Pokémon para comparar sus estadísticas, Velocidad y mejores movimientos.",
    "Choisissez deux Pokémon pour comparer leurs stats, leur Vitesse et leurs meilleures attaques.",
    "Wähle zwei Pokémon, um Werte, Initiative und beste Attacken zu vergleichen.",
    "Scegli due Pokémon per confrontare statistiche, Velocità e mosse migliori.",
    "2匹のポケモンを選ぶと、能力値・素早さ・おすすめわざを比較できます。",
    "두 포켓몬을 선택하면 능력치·스피드·최적 기술을 비교합니다.",
    "选择两只宝可梦以对比能力值、速度与最佳招式。",
    "選擇兩隻寶可夢以對比能力值、速度與最佳招式。"
  ),

  // Team Builder
  "champ.teamEditorHint": L(
    "Build up to six Pokémon with natures, 66 SP, abilities, items and four moves. Your teams are saved in this browser.",
    "Crea hasta seis Pokémon con naturaleza, 66 SP, habilidad, objeto y cuatro movimientos. Tus equipos se guardan en este navegador.",
    "Composez jusqu'à six Pokémon avec nature, 66 SP, talent, objet et quatre attaques. Vos équipes sont enregistrées dans ce navigateur.",
    "Baue bis zu sechs Pokémon mit Wesen, 66 SP, Fähigkeit, Item und vier Attacken. Deine Teams werden in diesem Browser gespeichert.",
    "Crea fino a sei Pokémon con natura, 66 SP, abilità, strumento e quattro mosse. I team vengono salvati in questo browser.",
    "性格・66SP・特性・道具・4わざを設定して最大6匹のチームを作成。チームはこのブラウザに保存されます。",
    "성격·66SP·특성·도구·기술 4개를 설정해 최대 6마리 팀을 만드세요. 팀은 이 브라우저에 저장됩니다.",
    "设置性格、66SP、特性、道具与四个招式，最多组建六只宝可梦的队伍。队伍保存在此浏览器中。",
    "設定性格、66SP、特性、道具與四個招式，最多組建六隻寶可夢的隊伍。隊伍儲存在此瀏覽器中。"
  ),
  "champ.showdownImport": L(
    "Import Showdown", "Importar Showdown", "Importer Showdown", "Showdown importieren", "Importa Showdown",
    "Showdownをインポート", "Showdown 가져오기", "导入 Showdown", "匯入 Showdown"
  ),
  "champ.showdownExport": L(
    "Copy Showdown", "Copiar Showdown", "Copier Showdown", "Showdown kopieren", "Copia Showdown",
    "Showdownをコピー", "Showdown 복사", "复制 Showdown", "複製 Showdown"
  ),
  "champ.showdownTitle": L(
    "Showdown import / export", "Importar / exportar Showdown", "Import / export Showdown", "Showdown Import / Export", "Importa / esporta Showdown",
    "Showdown のインポート / エクスポート", "Showdown 가져오기 / 내보내기", "Showdown 导入 / 导出", "Showdown 匯入 / 匯出"
  ),
  "champ.showdownClose": L(
    "Close", "Cerrar", "Fermer", "Schließen", "Chiudi",
    "閉じる", "닫기", "关闭", "關閉"
  ),
  "champ.showdownImportPlaceholder": L(
    "Paste a Pokémon Showdown team export here…",
    "Pega aquí una exportación de equipo de Pokémon Showdown…",
    "Collez ici une exportation d'équipe Pokémon Showdown…",
    "Füge hier einen Pokémon-Showdown-Teamexport ein…",
    "Incolla qui un'esportazione di squadra di Pokémon Showdown…",
    "Pokémon Showdown のチーム出力をここに貼り付けてください…",
    "Pokémon Showdown 팀 내보내기를 여기에 붙여넣으세요…",
    "在此粘贴 Pokémon Showdown 队伍导出文本…",
    "在此貼上 Pokémon Showdown 隊伍匯出文字…"
  ),
  "champ.showdownImportHint": L(
    "EVs are converted to SP (1 SP ≈ 8 EVs), capped at 32 per stat and 66 total. Levels, IVs and Tera Types are ignored.",
    "Los EV se convierten a SP (1 SP ≈ 8 EV), con un máximo de 32 por estadística y 66 en total. El nivel, los IV y el tipo Tera se ignoran.",
    "Les EV sont convertis en SP (1 SP ≈ 8 EV), avec un maximum de 32 par stat et 66 au total. Le niveau, les IV et le type Téra sont ignorés.",
    "EV werden in SP umgerechnet (1 SP ≈ 8 EV), maximal 32 pro Wert und 66 insgesamt. Level, IVs und Tera-Typen werden ignoriert.",
    "Gli EV vengono convertiti in SP (1 SP ≈ 8 EV), con un massimo di 32 per statistica e 66 in totale. Livello, IV e Tipo Tera vengono ignorati.",
    "EVはSPに変換されます（1 SP ≈ 8 EV）。1能力最大32、合計66までに制限され、レベル・個体値・テラスタイプは無視されます。",
    "EV는 SP로 변환됩니다(1 SP ≈ 8 EV). 능력치당 최대 32, 합계 66으로 제한되며 레벨·개체값·테라 타입은 무시됩니다.",
    "EV 会转换为 SP（1 SP ≈ 8 EV），每项能力最多 32、总计最多 66。等级、个体值和太晶属性会被忽略。",
    "EV 會轉換為 SP（1 SP ≈ 8 EV），每項能力最多 32、總計最多 66。等級、個體值和太晶屬性會被忽略。"
  ),
  "champ.showdownReplaceHint": L(
    "Importing replaces the current team.", "Importar reemplaza el equipo actual.", "L'import remplace l'équipe actuelle.", "Der Import ersetzt das aktuelle Team.", "L'importazione sostituisce il team attuale.",
    "インポートすると現在のチームが置き換わります。", "가져오면 현재 팀이 대체됩니다.", "导入会替换当前队伍。", "匯入會替換目前隊伍。"
  ),
  "champ.showdownImportButton": L(
    "Import team", "Importar equipo", "Importer l'équipe", "Team importieren", "Importa team",
    "チームをインポート", "팀 가져오기", "导入队伍", "匯入隊伍"
  ),
  "champ.showdownCopyButton": L(
    "Copy to clipboard", "Copiar al portapapeles", "Copier dans le presse-papiers", "In die Zwischenablage kopieren", "Copia negli appunti",
    "クリップボードにコピー", "클립보드에 복사", "复制到剪贴板", "複製到剪貼簿"
  ),
  "champ.showdownCopied": L(
    "Showdown team copied to clipboard.",
    "Equipo de Showdown copiado al portapapeles.",
    "Équipe Showdown copiée dans le presse-papiers.",
    "Showdown-Team in die Zwischenablage kopiert.",
    "Team Showdown copiato negli appunti.",
    "Showdown チームをクリップボードにコピーしました。",
    "Showdown 팀을 클립보드에 복사했습니다.",
    "Showdown 队伍已复制到剪贴板。",
    "Showdown 隊伍已複製到剪貼簿。"
  ),
  "champ.showdownCopyFailed": L(
    "Clipboard unavailable — select the text below and copy it manually.",
    "Portapapeles no disponible: selecciona el texto de abajo y cópialo manualmente.",
    "Presse-papiers indisponible — sélectionnez le texte ci-dessous et copiez-le manuellement.",
    "Zwischenablage nicht verfügbar – markiere den Text unten und kopiere ihn manuell.",
    "Appunti non disponibili: seleziona il testo qui sotto e copialo manualmente.",
    "クリップボードが利用できません。下のテキストを選択して手動でコピーしてください。",
    "클립보드를 사용할 수 없습니다. 아래 텍스트를 선택해 직접 복사하세요.",
    "无法访问剪贴板——请选择下方文本手动复制。",
    "無法存取剪貼簿——請選取下方文字手動複製。"
  ),
  "champ.showdownImported": L(
    "Imported {count} Pokémon.", "Se importaron {count} Pokémon.", "{count} Pokémon importés.", "{count} Pokémon importiert.", "Importati {count} Pokémon.",
    "{count}匹のポケモンをインポートしました。", "포켓몬 {count}마리를 가져왔습니다.", "已导入 {count} 只宝可梦。", "已匯入 {count} 隻寶可夢。"
  ),
  "champ.showdownNoSets": L(
    "No Pokémon sets were imported.",
    "No se importó ningún conjunto de Pokémon.",
    "Aucun ensemble Pokémon n'a été importé.",
    "Es wurden keine Pokémon-Sets importiert.",
    "Nessun set di Pokémon importato.",
    "ポケモンのセットはインポートされませんでした。",
    "가져온 포켓몬 세트가 없습니다.",
    "未导入任何宝可梦配置。",
    "未匯入任何寶可夢配置。"
  ),
  "champ.showdownSkippedSpecies": L(
    "Skipped {name}: not available in Pokémon Champions.",
    "Se omitió {name}: no está disponible en Pokémon Champions.",
    "{name} ignoré : indisponible dans Pokémon Champions.",
    "{name} übersprungen: in Pokémon Champions nicht verfügbar.",
    "{name} saltato: non disponibile in Pokémon Champions.",
    "{name}をスキップ：Pokémon Champions では使用できません。",
    "{name} 건너뜀: Pokémon Champions에서 사용할 수 없습니다.",
    "已跳过 {name}：在 Pokémon Champions 中不可用。",
    "已略過 {name}：在 Pokémon Champions 中無法使用。"
  ),
  "champ.showdownUnknownMove": L(
    "Skipped {move} for {name}: not found in Champions data.",
    "Se omitió {move} para {name}: no aparece en los datos de Champions.",
    "{move} ignorée pour {name} : introuvable dans les données Champions.",
    "{move} für {name} übersprungen: nicht in den Champions-Daten gefunden.",
    "{move} saltata per {name}: non trovata nei dati di Champions.",
    "{name}の{move}をスキップ：Championsデータに見つかりません。",
    "{name}의 {move} 건너뜀: Champions 데이터에서 찾을 수 없습니다.",
    "已跳过 {name} 的 {move}：Champions 数据中未找到。",
    "已略過 {name} 的 {move}：Champions 資料中未找到。"
  ),
  "champ.showdownUnknownAbility": L(
    "Skipped ability {ability} for {name}: not found in Champions data.",
    "Se omitió la habilidad {ability} de {name}: no aparece en los datos de Champions.",
    "Talent {ability} ignoré pour {name} : introuvable dans les données Champions.",
    "Fähigkeit {ability} für {name} übersprungen: nicht in den Champions-Daten gefunden.",
    "Abilità {ability} saltata per {name}: non trovata nei dati di Champions.",
    "{name}の特性{ability}をスキップ：Championsデータに見つかりません。",
    "{name}의 특성 {ability} 건너뜀: Champions 데이터에서 찾을 수 없습니다.",
    "已跳过 {name} 的特性 {ability}：Champions 数据中未找到。",
    "已略過 {name} 的特性 {ability}：Champions 資料中未找到。"
  ),
  "champ.showdownUnknownItem": L(
    "Skipped item {item} for {name}: not found in Champions data.",
    "Se omitió el objeto {item} de {name}: no aparece en los datos de Champions.",
    "Objet {item} ignoré pour {name} : introuvable dans les données Champions.",
    "Item {item} für {name} übersprungen: nicht in den Champions-Daten gefunden.",
    "Strumento {item} saltato per {name}: non trovato nei dati di Champions.",
    "{name}の道具{item}をスキップ：Championsデータに見つかりません。",
    "{name}의 도구 {item} 건너뜀: Champions 데이터에서 찾을 수 없습니다.",
    "已跳过 {name} 的道具 {item}：Champions 数据中未找到。",
    "已略過 {name} 的道具 {item}：Champions 資料中未找到。"
  ),
  "champ.showdownMoveNotLearned": L(
    "{name} can't learn {move} in Pokémon Champions.",
    "{name} no puede aprender {move} en Pokémon Champions.",
    "{name} ne peut pas apprendre {move} dans Pokémon Champions.",
    "{name} kann {move} in Pokémon Champions nicht erlernen.",
    "{name} non può imparare {move} in Pokémon Champions.",
    "{name}は Pokémon Champions で{move}を覚えられません。",
    "{name}는 Pokémon Champions에서 {move}를 배울 수 없습니다.",
    "{name} 在 Pokémon Champions 中无法学会 {move}。",
    "{name} 在 Pokémon Champions 中無法學會 {move}。"
  ),
  "champ.showdownSpreadTrimmed": L(
    "Trimmed {name}'s SP spread to the 66 SP limit.",
    "Se recortó la distribución de SP de {name} al límite de 66 SP.",
    "Répartition des SP de {name} réduite à la limite de 66 SP.",
    "SP-Verteilung von {name} auf das Limit von 66 SP gekürzt.",
    "Distribuzione SP di {name} ridotta al limite di 66 SP.",
    "{name}のSP配分を合計66SPの上限に調整しました。",
    "{name}의 SP 배분을 총 66 SP 한도에 맞게 조정했습니다.",
    "已将 {name} 的 SP 分配裁剪至 66 SP 上限。",
    "已將 {name} 的 SP 分配裁減至 66 SP 上限。"
  ),
  "champ.showdownExtraSets": L(
    "Only the first 6 Pokémon were imported.",
    "Solo se importaron los 6 primeros Pokémon.",
    "Seuls les 6 premiers Pokémon ont été importés.",
    "Nur die ersten 6 Pokémon wurden importiert.",
    "Sono stati importati solo i primi 6 Pokémon.",
    "最初の6匹のポケモンのみインポートしました。",
    "처음 6마리의 포켓몬만 가져왔습니다.",
    "仅导入了前 6 只宝可梦。",
    "僅匯入了前 6 隻寶可夢。"
  ),
  "champ.emptySlot": L(
    "Empty slot", "Ranura vacía", "Emplacement vide", "Leerer Platz", "Slot vuoto",
    "空き枠", "빈 슬롯", "空位", "空位"
  ),
  "champ.addPokemon": L(
    "Add Pokémon", "Añadir Pokémon", "Ajouter un Pokémon", "Pokémon hinzufügen", "Aggiungi Pokémon",
    "ポケモンを追加", "포켓몬 추가", "添加宝可梦", "添加寶可夢"
  ),
  "champ.remove": L(
    "Remove", "Quitar", "Retirer", "Entfernen", "Rimuovi",
    "外す", "제거", "移除", "移除"
  ),
  "champ.clear": L(
    "Clear", "Limpiar", "Effacer", "Leeren", "Pulisci",
    "クリア", "비우기", "清空", "清空"
  ),
  "champ.clearTeam": L(
    "Clear team", "Vaciar equipo", "Vider l'équipe", "Team leeren", "Svuota team",
    "チームをクリア", "팀 비우기", "清空队伍", "清空隊伍"
  ),
  "champ.nature": L(
    "Nature", "Naturaleza", "Nature", "Wesen", "Natura",
    "性格", "성격", "性格", "性格"
  ),
  "champ.stats": L(
    "Stats", "Estadísticas", "Statistiques", "Statuswerte", "Statistiche",
    "ステータス", "스탯", "能力值", "能力值"
  ),
  "champ.statPoints": L(
    "Stat Points", "Puntos de estadística", "Points de stat", "Statuspunkte", "Punti statistica",
    "能力ポイント", "능력 포인트", "能力点数", "能力點數"
  ),
  "champ.spTotal": L(
    "SP used", "SP usados", "SP utilisés", "SP verbraucht", "SP usati",
    "使用SP", "사용 SP", "已用SP", "已用SP"
  ),
  "champ.spLeft": L(
    "SP left", "SP restantes", "SP restants", "SP übrig", "SP rimasti",
    "残りSP", "남은 SP", "剩余SP", "剩餘SP"
  ),
  "champ.spHint": L(
    "1 SP adds 1 stat before nature. Max 32 per stat, 66 total.",
    "1 SP añade 1 punto antes de la naturaleza. Máx. 32 por estadística, 66 en total.",
    "1 SP ajoute 1 point avant la nature. Max 32 par stat, 66 au total.",
    "1 SP gibt 1 Punkt vor dem Wesen. Max. 32 pro Wert, 66 insgesamt.",
    "1 SP aggiunge 1 punto prima della natura. Max 32 per statistica, 66 in totale.",
    "1SPで性格補正前に1ポイント上昇。1能力最大32、合計66まで。",
    "1SP당 성격 보정 전 능력치 1 상승. 능력치당 최대 32, 총 66.",
    "1SP在性格修正前增加1点能力。单项最多32，总计66。",
    "1SP在性格修正前增加1點能力。單項最多32，總計66。"
  ),
  "champ.heldItem": L(
    "Held item", "Objeto equipado", "Objet tenu", "Getragenes Item", "Strumento",
    "持ち物", "지닌 물건", "携带道具", "攜帶道具"
  ),
  "champ.noItem": L(
    "No item", "Sin objeto", "Aucun objet", "Kein Item", "Nessuno strumento",
    "道具なし", "도구 없음", "无道具", "無道具"
  ),
  "champ.ability": L(
    "Ability", "Habilidad", "Talent", "Fähigkeit", "Abilità",
    "特性", "특성", "特性", "特性"
  ),
  "champ.moves": L(
    "Moves", "Movimientos", "Attaques", "Attacken", "Mosse",
    "わざ", "기술", "招式", "招式"
  ),
  "champ.addMove": L(
    "Add move", "Añadir movimiento", "Ajouter une attaque", "Attacke hinzufügen", "Aggiungi mossa",
    "わざを追加", "기술 추가", "添加招式", "添加招式"
  ),
  "champ.autoBuild": L(
    "Auto-suggest set", "Sugerir conjunto", "Suggérer un set", "Set vorschlagen", "Suggerisci set",
    "構成を自動提案", "세트 자동 제안", "自动推荐配置", "自動推薦配置"
  ),
  "champ.clearSlot": L(
    "Clear slot", "Vaciar ranura", "Vider l'emplacement", "Platz leeren", "Svuota slot",
    "枠をクリア", "슬롯 비우기", "清空槽位", "清空槽位"
  ),
  "champ.teamCoverage": L(
    "Team type coverage", "Cobertura de tipos del equipo", "Couverture des types de l'équipe", "Typabdeckung des Teams", "Copertura dei tipi del team",
    "チームのタイプ補完", "팀 타입 상성", "队伍属性覆盖", "隊伍屬性覆蓋"
  ),
  "champ.sharedWeaknesses": L(
    "Shared weaknesses", "Debilidades compartidas", "Faiblesses communes", "Gemeinsame Schwächen", "Debolezze condivise",
    "共通の弱点", "공통 약점", "共同弱点", "共同弱點"
  ),
  "champ.noSharedWeaknesses": L(
    "No shared weaknesses", "Sin debilidades compartidas", "Aucune faiblesse commune", "Keine gemeinsamen Schwächen", "Nessuna debolezza condivisa",
    "共通の弱点なし", "공통 약점 없음", "没有共同弱点", "沒有共同弱點"
  ),
  "champ.teamNeedPokemon": L(
    "Add at least one Pokémon to this team.", "Añade al menos un Pokémon a este equipo.", "Ajoutez au moins un Pokémon à cette équipe.", "Füge mindestens ein Pokémon zu diesem Team hinzu.", "Aggiungi almeno un Pokémon a questo team.",
    "このチームにポケモンを1匹以上追加してください。", "이 팀에 포켓몬을 하나 이상 추가하세요.", "请为该队伍至少添加一只宝可梦。", "請為該隊伍至少添加一隻寶可夢。"
  ),
  "champ.weakTo": L(
    "Weak to", "Débil a", "Faible contre", "Schwach gegen", "Debole a",
    "弱点", "약점", "弱于", "弱於"
  ),
  "champ.bestAnswer": L(
    "Best answer", "Mejor respuesta", "Meilleure réponse", "Beste Antwort", "Migliore risposta",
    "最適な受け役", "최적 대응", "最佳应对", "最佳應對"
  ),

  // Team Compare
  "champ.teamCompareHint": L(
    "Pick any two teams to compare — your saved teams or public community teams.",
    "Elige dos equipos cualesquiera para comparar: tus equipos guardados o los públicos de la comunidad.",
    "Choisissez deux équipes à comparer — vos équipes enregistrées ou les équipes publiques de la communauté.",
    "Wähle zwei beliebige Teams zum Vergleichen — deine gespeicherten Teams oder öffentliche Community-Teams.",
    "Scegli due team qualsiasi da confrontare: i tuoi team salvati o quelli pubblici della community.",
    "保存済みチームまたはコミュニティの公開チームから2チームを選んで比較します。",
    "저장된 팀 또는 커뮤니티 공개 팀 중 두 팀을 선택해 비교합니다.",
    "从已保存队伍或社区公开队伍中选择两支进行对比。",
    "從已儲存隊伍或社群公開隊伍中選擇兩支進行對比。"
  ),
  "champ.teamOverview": L(
    "Team overview", "Resumen del equipo", "Aperçu de l'équipe", "Teamübersicht", "Panoramica team",
    "チーム概要", "팀 개요", "队伍概览", "隊伍概覽"
  ),
  "champ.averageBST": L(
    "Average BST", "Total base medio", "Total de base moyen", "Durchschn. Basis-Summe", "Totale base medio",
    "平均種族値合計", "평균 종족값 합계", "平均种族值总和", "平均種族值總和"
  ),
  "champ.fastest": L(
    "Fastest", "Más rápido", "Le plus rapide", "Schnellstes", "Più veloce",
    "最速", "가장 빠름", "最快", "最快"
  ),
  "champ.matchupMatrix": L(
    "Matchup matrix", "Matriz de enfrentamientos", "Matrice des matchs", "Matchup-Matrix", "Matrice degli scontri",
    "相性マトリクス", "상성 매트릭스", "对局矩阵", "對局矩陣"
  ),
  "champ.matchupMatrixHint": L(
    "Each cell shows {teamA}'s best type multiplier against {teamB}. ▲ means {teamA} is faster, ▼ slower.", "Cada celda muestra el mejor multiplicador de tipo de {teamA} contra {teamB}. ▲ indica que {teamA} es más rápido, ▼ más lento.", "Chaque case montre le meilleur multiplicateur de type de {teamA} contre {teamB}. ▲ signifie que {teamA} est plus rapide, ▼ plus lent.", "Jede Zelle zeigt den besten Typmultiplikator von {teamA} gegen {teamB}. ▲ bedeutet {teamA} ist schneller, ▼ langsamer.", "Ogni cella mostra il miglior moltiplicatore di tipo di {teamA} contro {teamB}. ▲ indica che {teamA} è più veloce, ▼ più lento.",
    "各マスは{teamA}の{teamB}に対する最良のタイプ倍率。▲は{teamA}が速い、▼は遅い。", "각 칸은 {teamA}가 {teamB}에게 유리한 최고 타입 배율. ▲는 {teamA}가 빠름, ▼는 느림.", "每格显示 {teamA} 对 {teamB} 的最佳属性倍率。▲表示 {teamA} 更快，▼表示更慢。", "每格顯示 {teamA} 對 {teamB} 的最佳屬性倍率。▲表示 {teamA} 更快，▼表示更慢。"
  ),
  "champ.counterplay": L(
    "Counterplay plan", "Plan de contraataque", "Plan de contre-jeu", "Konterplan", "Piano di contromisura",
    "対策プラン", "대응 플랜", "应对方案", "應對方案"
  ),
  "champ.counterplayHint": L(
    "Suggested {teamA} answers for each {teamB} Pokémon, based on type matchups, damage and Speed.", "Respuestas sugeridas de {teamA} para cada Pokémon de {teamB}, según tipos, daño y Velocidad.", "Réponses suggérées de {teamA} pour chaque Pokémon de {teamB}, selon les types, les dégâts et la Vitesse.", "Vorgeschlagene Antworten von {teamA} auf jedes Pokémon von {teamB}, basierend auf Typen, Schaden und Initiative.", "Risposte suggerite di {teamA} per ogni Pokémon di {teamB}, in base a tipi, danno e Velocità.",
    "{teamB}の各ポケモンに対する{teamA}の推奨回答。タイプ相性・ダメージ・素早さを考慮。", "{teamB}의 각 포켓몬에 대한 {teamA}의 추천 대응. 타입 상성·피해·스피드 기준.", "根据属性相性、伤害与速度，为 {teamB} 的每只宝可梦推荐 {teamA} 的应对方案。", "根據屬性相性、傷害與速度，為 {teamB} 的每隻寶可夢推薦 {teamA} 的應對方案。"
  ),
  "champ.answers": L(
    "Answers", "Respuestas", "Réponses", "Antworten", "Risposte",
    "回答", "대응", "应对", "應對"
  ),
  "champ.bestMove": L(
    "Best move", "Mejor movimiento", "Meilleure attaque", "Beste Attacke", "Mossa migliore",
    "最適わざ", "최적 기술", "最佳招式", "最佳招式"
  ),
  "champ.incoming": L(
    "Incoming", "Daño recibido", "Dégâts subis", "Eingehend", "Danno subito",
    "受けるダメージ", "받는 피해", "受到伤害", "受到傷害"
  ),
  "champ.favorable": L(
    "Favorable", "Favorable", "Favorable", "Günstig", "Favorevole",
    "有利", "유리", "有利", "有利"
  ),
  "champ.unfavorable": L(
    "Unfavorable", "Desfavorable", "Défavorable", "Ungünstig", "Sfavorevole",
    "不利", "불리", "不利", "不利"
  ),
  "champ.evenMatchupShort": L(
    "Even", "Parejo", "Équilibré", "Ausgeglichen", "Equilibrato",
    "互角", "호각", "均势", "均勢"
  ),
  "champ.advantage": L(
    "Edge", "Ventaja", "Avantage", "Vorteil", "Vantaggio",
    "優位", "우위", "优势", "優勢"
  ),
  "champ.noDamagingMove": L(
    "No damaging move", "Sin movimiento ofensivo", "Aucune attaque offensive", "Keine Angriffsattacke", "Nessuna mossa offensiva",
    "攻撃わざなし", "공격 기술 없음", "没有攻击招式", "沒有攻擊招式"
  ),
  "champ.autoNature": L(
    "Neutral", "Neutro", "Neutre", "Neutral", "Neutro",
    "無補正", "무보정", "无修正", "無修正"
  ),

  // Ranked usage statistics (MetaRoll) — Meta tab + detail-view usage panel.
  "champ.tabMeta": L(
    "Meta", "Meta", "Méta", "Meta", "Meta",
    "環境", "메타", "环境", "環境"
  ),
  "champ.rankedUsage": L(
    "Ranked Usage", "Uso en ranking", "Utilisation classée", "Ranglisten-Nutzung", "Utilizzo in classifica",
    "ランキング使用率", "랭크 사용률", "排位使用率", "排位使用率"
  ),
  "champ.usageLoading": L(
    "Loading ranked usage…", "Cargando uso en ranking…", "Chargement des statistiques classées…", "Ranglisten-Nutzung wird geladen…", "Caricamento utilizzo in classifica…",
    "ランキング使用率を読み込み中…", "랭크 사용률 불러오는 중…", "正在加载排位使用率…", "正在載入排位使用率…"
  ),
  "champ.usageError": L(
    "Couldn't load usage data.", "No se pudieron cargar los datos de uso.", "Impossible de charger les statistiques d'utilisation.", "Nutzungsdaten konnten nicht geladen werden.", "Impossibile caricare i dati di utilizzo.",
    "使用率データを読み込めませんでした。", "사용률 데이터를 불러올 수 없습니다.", "无法加载使用率数据。", "無法載入使用率資料。"
  ),
  "champ.retry": L(
    "Retry", "Reintentar", "Réessayer", "Erneut versuchen", "Riprova",
    "再試行", "다시 시도", "重试", "重試"
  ),
  "champ.usageNotRanked": L(
    "Not ranked on the current in-game ladder.", "No aparece en la escalera clasificatoria actual del juego.", "Non classé sur l'échelle classée actuelle du jeu.", "Auf der aktuellen Rangliste des Spiels nicht vertreten.", "Non presente nella classifica attuale del gioco.",
    "現在のゲーム内ランキングに未登録です。", "현재 게임 내 랭킹에 없습니다.", "当前游戏排位榜中暂无数据。", "目前遊戲排位榜中暫無資料。"
  ),
  "champ.usageDataFrom": L(
    "Usage data from", "Datos de uso de", "Données d'utilisation de", "Nutzungsdaten von", "Dati di utilizzo di",
    "使用率データ提供:", "사용률 데이터 제공:", "使用率数据来源：", "使用率資料來源："
  ),
  "champ.season": L(
    "Season", "Temporada", "Saison", "Saison", "Stagione",
    "シーズン", "시즌", "赛季", "賽季"
  ),
  "champ.updated": L(
    "Updated", "Actualizado", "Mis à jour", "Aktualisiert", "Aggiornato",
    "更新", "업데이트", "更新于", "更新於"
  ),
  "champ.rank": L(
    "Rank", "Puesto", "Rang", "Platz", "Posizione",
    "順位", "순위", "排名", "排名"
  ),
  "champ.usageMoves": L(
    "Most-used moves", "Movimientos más usados", "Attaques les plus utilisées", "Meistgenutzte Attacken", "Mosse più usate",
    "採用率の高いわざ", "많이 쓰는 기술", "常用招式", "常用招式"
  ),
  "champ.usageItems": L(
    "Most-used items", "Objetos más usados", "Objets les plus utilisés", "Meistgenutzte Items", "Strumenti più usati",
    "採用率の高い道具", "많이 쓰는 도구", "常用道具", "常用道具"
  ),
  "champ.usageNatures": L(
    "Natures", "Naturalezas", "Natures", "Wesen", "Nature",
    "性格", "성격", "性格", "性格"
  ),
  "champ.usageSpreads": L(
    "Top SP spreads", "Repartos de puntos más usados", "Répartitions de stats les plus utilisées", "Häufigste SP-Verteilungen", "Distribuzioni di punti più usate",
    "主な能力ポイント配分", "주요 스탯 포인트 분배", "常见能力点分配", "常見能力點分配"
  ),
  "champ.usageTeammates": L(
    "Common teammates", "Compañeros habituales", "Coéquipiers fréquents", "Häufige Teampartner", "Compagni più frequenti",
    "よく組まれる味方", "자주 함께 쓰는 포켓몬", "常见队友", "常見隊友"
  ),
  "champ.usageBeats": L(
    "Strong against", "Fuerte contra", "Fort contre", "Stark gegen", "Forte contro",
    "有利な相手", "유리한 상대", "优势对手", "優勢對手"
  ),
  "champ.usageLosesTo": L(
    "Weak against", "Débil contra", "Faible contre", "Schwach gegen", "Debole contro",
    "不利な相手", "불리한 상대", "劣势对手", "劣勢對手"
  ),
  "champ.megaStone": L(
    "Mega stone", "Megapiedra", "Méga-Gemme", "Mega-Stein", "Megapietra",
    "メガストーン", "메가스톤", "超级石", "超級石"
  ),
  "champ.ofRankedSets": L(
    "of ranked sets", "de los sets del ranking", "des sets classés", "der Ranglisten-Sets", "dei set in classifica",
    "のランキング採用セット", "의 랭크 세트", "的排位配置", "的排位配置"
  ),
  "champ.metaTitle": L(
    "In-game ranked ladder", "Escalera clasificatoria del juego", "Échelle classée du jeu", "Rangliste im Spiel", "Classifica ranked del gioco",
    "ゲーム内ランキング", "게임 내 랭크", "游戏内排位榜", "遊戲內排位榜"
  ),
  "champ.metaHint": L(
    "Most-used Pokémon on the official Pokémon Champions ranked doubles ladder, updated daily.",
    "Pokémon más usados en la escalera clasificatoria oficial de dobles de Pokémon Champions, actualizada a diario.",
    "Les Pokémon les plus utilisés sur l'échelle classée officielle Doubles de Pokémon Champions, mise à jour chaque jour.",
    "Die meistgenutzten Pokémon auf der offiziellen Pokémon-Champions-Doppelrangliste, täglich aktualisiert.",
    "I Pokémon più usati nella classifica ufficiale doppio di Pokémon Champions, aggiornata ogni giorno.",
    "ポケモンチャンピオンズ公式のダブルランキングで最も使われているポケモン。毎日更新。",
    "포켓몬 챔피언스 공식 더블 랭크에서 가장 많이 쓰이는 포켓몬. 매일 업데이트.",
    "宝可梦 冠军官方双打排位榜中最常使用的宝可梦，每日更新。",
    "寶可夢 冠軍官方雙打排位榜中最常使用的寶可夢，每日更新。"
  ),
  "champ.doubles": L(
    "Doubles", "Dobles", "Doubles", "Doppel", "Doppio",
    "ダブル", "더블", "双打", "雙打"
  ),
  "champ.nature": L(
    "Nature", "Naturaleza", "Nature", "Wesen", "Natura",
    "性格", "성격", "性格", "性格"
  ),
  "champ.newEntry": L(
    "New", "Nuevo", "Nouveau", "Neu", "Nuovo",
    "新規", "신규", "新上榜", "新上榜"
  ),


  // Team Compare selectors + Empty state + 1v1 stat stages
  "champ.teamOne": L(
    "Team 1", "Equipo 1", "Équipe 1", "Team 1", "Team 1",
    "チーム1", "팀 1", "队伍 1", "隊伍 1"
  ),
  "champ.teamTwo": L(
    "Team 2", "Equipo 2", "Équipe 2", "Team 2", "Team 2",
    "チーム2", "팀 2", "队伍 2", "隊伍 2"
  ),
  "champ.teamThreats": L(
    "Biggest threats · {team}", "Mayores amenazas · {team}", "Principales menaces · {team}", "Größte Bedrohungen · {team}", "Principali minacce · {team}",
    "主な脅威 · {team}", "주요 위협 · {team}", "主要威胁 · {team}", "主要威脅 · {team}"
  ),
  "champ.compareEmptyTitle": L(
    "No teams to compare", "No hay equipos para comparar", "Aucune équipe à comparer", "Keine Teams zum Vergleichen", "Nessun team da confrontare",
    "比較するチームがありません", "비교할 팀이 없습니다", "暂无可对比的队伍", "暫無可對比的隊伍"
  ),
  "champ.compareEmptyDescription": L(
    "Create a team in the Team Builder or import a Showdown team code to start comparing.", "Crea un equipo en el Creador de equipos o importa un código de equipo Showdown para empezar a comparar.", "Créez une équipe dans le Créateur d'équipe ou importez un code d'équipe Showdown pour commencer à comparer.", "Erstelle ein Team im Teambuilder oder importiere einen Showdown-Teamcode, um mit dem Vergleich zu beginnen.", "Crea un team nel Team Builder o importa un codice team Showdown per iniziare a confrontare.",
    "チームビルダーでチームを作成するか、Showdownのチームコードをインポートして比較を始めましょう。", "팀 빌더에서 팀을 만들거나 Showdown 팀 코드를 가져와 비교를 시작하세요.", "在队伍构筑中创建队伍，或导入 Showdown 队伍代码以开始对比。", "在隊伍構築中建立隊伍，或匯入 Showdown 隊伍代碼以開始對比。"
  ),
  "champ.selectTwoTeams": L(
    "Select two teams to compare.", "Selecciona dos equipos para comparar.", "Sélectionnez deux équipes à comparer.", "Wähle zwei Teams zum Vergleichen.", "Seleziona due team da confrontare.",
    "比較する2チームを選択してください。", "비교할 두 팀을 선택하세요.", "请选择两支队伍进行对比。", "請選擇兩支隊伍進行對比。"
  ),
  "champ.importShowdownTeam": L(
    "Import Showdown team", "Importar equipo Showdown", "Importer une équipe Showdown", "Showdown-Team importieren", "Importa team Showdown",
    "Showdownチームをインポート", "Showdown 팀 가져오기", "导入 Showdown 队伍", "匯入 Showdown 隊伍"
  ),
  "champ.importedTeam": L(
    "Imported team {n}", "Equipo importado {n}", "Équipe importée {n}", "Importiertes Team {n}", "Team importato {n}",
    "インポートしたチーム {n}", "가져온 팀 {n}", "已导入队伍 {n}", "已匯入隊伍 {n}"
  ),
  "champ.loadingTeams": L(
    "Loading teams…", "Cargando equipos…", "Chargement des équipes…", "Teams werden geladen…", "Caricamento team…",
    "チームを読み込み中…", "팀 불러오는 중…", "正在加载队伍…", "正在載入隊伍…"
  ),
  "champ.loadIntoBuilder": L(
    "Load into Builder", "Cargar en Creador", "Charger dans le Créateur", "In Teambuilder laden", "Carica nel Team Builder",
    "チームビルダーに読み込む", "팀 빌더에 불러오기", "载入队伍构筑", "載入隊伍構築"
  ),
  "champ.statStageHint": L(
    "In-battle stat stages (-6 to +6) apply to damage and Speed.", "Los niveles de estadística en combate (-6 a +6) se aplican al daño y la Velocidad.", "Les niveaux de stats en combat (-6 à +6) s'appliquent aux dégâts et à la Vitesse.", "Wertstufen im Kampf (-6 bis +6) wirken auf Schaden und Initiative.", "I livelli statistiche in battaglia (-6 a +6) si applicano a danno e Velocità.",
    "戦闘中の能力ランク（-6～+6）はダメージと素早さに反映されます。", "배틀 중 능력 랭크(-6~+6)가 피해와 스피드에 반영됩니다.", "对战中的能力等级（-6 至 +6）会影响伤害与速度。", "對戰中的能力等級（-6 至 +6）會影響傷害與速度。"
  ),
};
