import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Compass,
  Dices,
  Download,
  Edit3,
  FilePlus2,
  ImagePlus,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  ScrollText,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserX,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import type {
  ApocalypseCharacterProfile,
  ApocalypseSubMode,
  ArkState,
  BeastTamerProfile,
  CharacterPersonalAssets,
  CharacterStartingStats,
  CyberpunkProfile,
  DifferentLifeProfile,
  DouluoEraId,
  DramaLevel,
  SandboxGodProfile,
  ShowbizRegionId,
  TycoonProfile,
  ViewName,
  WebnovelProfile,
  WorldGenreId,
  WorldLaunchMode,
  WorldLorebookEntry,
  WorldSetupNpcDraft,
  WorldSetupPayload,
} from '../types/ark';
import {
  generateWorldSetupWithAi,
  WORLD_SETUP_IDEA_MAX_CHARS,
} from '../utils/api';
import {
  buildCharacterPresetFile,
  createEmptyPersonalAssets,
  downloadCharacterPresetFile,
  normalizeCharacterHandle,
  normalizePersonalAssets,
  parseAndValidateCharacterPresetJson,
  storeImportedCharacterAvatar,
} from '../utils/characterPreset';
import { prepareChatImageFile } from '../utils/chatImageUpload';
import {
  daysInMonth,
  formatStoryClock,
  normalizeStoryClock,
} from '../utils/storyClock';
import {
  DRAMA_LEVEL_OPTIONS,
  getWorldGenrePreset,
  WORLD_GENRE_PRESETS,
} from '../utils/worldPresets';
import {
  CULTIVATION_SYSTEM_META,
  detectCultivationSystemKind,
} from '../utils/cultivation';
import {
  extractMediaKey,
  getMediaBlob,
  isMediaRef,
} from '../utils/mediaMemoryManager';
import { CharacterNameBadge } from './CharacterNameBadge';
import { CharacterPersonalAssetsEditor } from './CharacterPersonalAssetsEditor';
import { CharacterRegionAndStatsEditor } from './CharacterRegionAndStatsEditor';
import { LorebookManagerSection } from './LorebookManagerSection';
import { ResolvedAvatarImage } from './ResolvedAvatarImage';
import { ApocalypseCharacterForm } from './ApocalypseCharacterForm';
import { DifferentLifeSetupForm } from './DifferentLifeSetupForm';
import { CyberpunkSetupForm } from './CyberpunkSetupForm';
import {
  buildCyberpunkNoirOpeningScenario,
  DEFAULT_CYBERPUNK_PROFILE,
  getCyberpunkBuiltInLorebookEntries,
  mergeWithCyberpunkBuiltInLorebook,
  stripCyberpunkBuiltInLorebook,
} from '../data/cyberpunkBuiltInLorebook';
import {
  getOnePieceBuiltInLorebookEntries,
  mergeWithOnePieceBuiltInLorebook,
  ONE_PIECE_BUILTIN_LOREBOOK_META,
  stripOnePieceBuiltInLorebook,
} from '../data/onePieceBuiltInLorebook';
import {
  getTuTienBuiltInLorebookEntries,
  mergeWithTuTienBuiltInLorebook,
  stripTuTienBuiltInLorebook,
  TU_TIEN_BUILTIN_LOREBOOK_META,
} from '../data/tuTienBuiltInLorebook';
import {
  getPokemonBuiltInLorebookEntries,
  mergeWithPokemonBuiltInLorebook,
  stripPokemonBuiltInLorebook,
} from '../data/pokemonBuiltInLorebook';
import {
  getHkTriadBuiltInLorebookEntries,
  HK_TRIAD_BUILTIN_LOREBOOK_META,
  mergeWithHkTriadBuiltInLorebook,
  stripHkTriadBuiltInLorebook,
} from '../data/hkTriadBuiltInLorebook';
import {
  ESPORTS_BUILTIN_LOREBOOK_META,
  getEsportsBuiltInLorebookEntries,
  mergeWithEsportsBuiltInLorebook,
  stripEsportsBuiltInLorebook,
} from '../data/esportsBuiltInLorebook';
import {
  COURT_INTRIGUE_BUILTIN_LOREBOOK_META,
  getCourtIntrigueBuiltInLorebookEntries,
  mergeWithCourtIntrigueBuiltInLorebook,
  stripCourtIntrigueBuiltInLorebook,
} from '../data/courtIntrigueBuiltInLorebook';
import {
  DONG_KINH_BUILTIN_LOREBOOK_META,
  getDongKinhBuiltInLorebookEntries,
  mergeWithDongKinhBuiltInLorebook,
  stripDongKinhBuiltInLorebook,
} from '../data/dongKinhBuiltInLorebook';
import {
  getHunterJujutsuBuiltInLorebookEntries,
  HUNTER_JUJUTSU_BUILTIN_LOREBOOK_META,
  mergeWithHunterJujutsuBuiltInLorebook,
  stripHunterJujutsuBuiltInLorebook,
} from '../data/hunterJujutsuBuiltInLorebook';
import {
  getShowbizBuiltInLorebookEntries,
  mergeWithShowbizBuiltInLorebook,
  SHOWBIZ_BUILTIN_LOREBOOK_META,
  stripShowbizBuiltInLorebook,
} from '../data/showbizBuiltInLorebook';
import {
  FOOTBALL_BUILTIN_LOREBOOK_META,
  getFootballBuiltInLorebookEntries,
  mergeWithFootballBuiltInLorebook,
  stripFootballBuiltInLorebook,
} from '../data/footballBuiltInLorebook';
import {
  DEFAULT_APOCALYPSE_PROFILE,
  DEFAULT_APOCALYPSE_SUB_MODE,
  getApocalypseBuiltInLorebookEntries,
  mergeWithApocalypseBuiltInLorebook,
  stripApocalypseBuiltInLorebook,
} from '../data/apocalypseBuiltInLorebook';
import {
  DEFAULT_DOULUO_ERA,
  DOULUO_BUILTIN_LOREBOOK_META,
  DOULUO_ERAS,
  getDouluoBuiltInLorebookEntries,
  mergeWithDouluoBuiltInLorebook,
  stripDouluoBuiltInLorebook,
} from '../data/douluoBuiltInLorebook';
import {
  DEFAULT_DIFFERENT_LIFE_PROFILE,
  getDifferentLifeBuiltInLorebookEntries,
  getDifferentLifeBuiltInLorebookEntriesAsync,
  mergeWithDifferentLifeBuiltInLorebook,
  stripDifferentLifeBuiltInLorebook,
} from '../data/differentLifeBuiltInLorebook';
import {
  DEFAULT_WEBNOVEL_PROFILE,
  getWebnovelBuiltInLorebookEntries,
  mergeWithWebnovelBuiltInLorebook,
  normalizeWebnovelProfile,
  stripWebnovelBuiltInLorebook,
  WEBNOVEL_BUILTIN_ENTRY_PREFIX,
} from '../data/webnovelBuiltInLorebook';
import {
  DEFAULT_TYCOON_PROFILE,
  getTycoonBuiltInLorebookEntries,
  getTycoonOriginPreset,
  mergeWithTycoonBuiltInLorebook,
  normalizeTycoonProfile,
  stripTycoonBuiltInLorebook,
  TYCOON_BUILTIN_ENTRY_PREFIX,
  TYCOON_CITY_OPTIONS,
  TYCOON_MODE_OPTIONS,
  TYCOON_ORIGIN_PRESETS,
  TYCOON_YEAR_PRESETS,
} from '../data/tycoonBuiltInLorebook';
import {
  DEFAULT_SANDBOX_GOD_PROFILE,
  getSandboxCreatorBuiltInLorebookEntries,
  getSandboxGodStagePreset,
  mergeWithSandboxCreatorBuiltInLorebook,
  normalizeSandboxGodProfile,
  SANDBOX_GOD_BUILTIN_ENTRY_PREFIX,
  SANDBOX_GOD_DEFAULT_ASSETS_NOTE,
  SANDBOX_GOD_DEFAULT_CASH_RMB,
  SANDBOX_GOD_STAGE_PRESETS,
  SANDBOX_GOD_TIME_SPEED_OPTIONS,
  stripSandboxCreatorBuiltInLorebook,
} from '../data/sandboxCreatorBuiltInLorebook';
import {
  BEAST_TAMER_BEAST_IDENTITIES,
  BEAST_TAMER_BLOODLINES,
  BEAST_TAMER_BUILTIN_ENTRY_PREFIX,
  BEAST_TAMER_BUILTIN_LOREBOOK_META,
  BEAST_TAMER_ELEMENTS,
  BEAST_TAMER_HUMAN_PROFESSIONS,
  BEAST_TAMER_LOCATION_GROUPS,
  BEAST_TAMER_ROLE_OPTIONS,
  BEAST_TAMER_TALENTS,
  DEFAULT_BEAST_TAMER_PROFILE,
  getBeastTamerBuiltInLorebookEntries,
  mergeWithBeastTamerBuiltInLorebook,
  normalizeBeastTamerProfile,
  rollBeastTamerProfile,
  stripBeastTamerBuiltInLorebook,
} from '../data/beastTamerBuiltInLorebook';
import { WebnovelSetupForm } from './WebnovelSetupForm';
import {
  createDefaultPokemonStarterProfile,
  PokemonLobbyCreatorPanel,
} from './PokemonLobbyCreatorPanel';
import { clampPokemonLevel } from '../data/pokemonCatalog';
import type { PokemonStarterProfile } from '../types/ark';

type AccordionKey = 'clock' | 'rules' | 'mc' | 'npcs' | 'lorebook' | 'opening';

interface WorldSetupViewProps {
  state: ArkState;
  hasProxyConfigured: boolean;
  onStartConfiguredWorld: (payload: WorldSetupPayload) => void;
  onStartBlankSession: () => void;
  onSyncGenreProseStyle?: (ctx: {
    genre: WorldGenreId;
    enableMartialSystem?: boolean;
    worldName?: string;
    setting?: string;
    rules?: string;
    silent?: boolean;
  }) => void;
  onNavigate: (view: ViewName) => void;
  onNotify: (msg: string, type?: 'info' | 'err') => void;
  onAppendProxyLog: (line: string) => void;
}

const TIME_PRESETS = [
  { label: 'Sáng', hour: 8, minute: 0 },
  { label: 'Trưa', hour: 12, minute: 0 },
  { label: 'Chiều', hour: 15, minute: 30 },
  { label: 'Tối', hour: 20, minute: 0 },
  { label: 'Đêm', hour: 23, minute: 0 },
];

export function WorldSetupView({
  state,
  hasProxyConfigured,
  onStartConfiguredWorld,
  onStartBlankSession,
  onSyncGenreProseStyle,
  onNavigate,
  onNotify,
  onAppendProxyLog,
}: WorldSetupViewProps) {
  const initialGenre: WorldGenreId = state.world?.genre || 'slice_of_life';
  const initialPreset = getWorldGenrePreset(initialGenre);
  const didInitialStyleSyncRef = useRef(false);

  // Quick AI idea state (supports full detailed world prompts up to 12,000 chars)
  const [ideaInput, setIdeaInput] = useState('');
  const [ideaExpanded, setIdeaExpanded] = useState(false);
  const [isGeneratingWorld, setIsGeneratingWorld] = useState(false);
  const [aiStatusNote, setAiStatusNote] = useState<{
    text: string;
    isErr?: boolean;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const generatingWorldLockRef = useRef(false);

  // Core world fields
  const [genre, setGenre] = useState<WorldGenreId>(initialGenre);
  const [enableMartialSystem, setEnableMartialSystem] = useState(false);
  const [worldName, setWorldName] = useState('');
  const [setting, setSetting] = useState('');

  useEffect(() => {
    if (didInitialStyleSyncRef.current) return;
    didInitialStyleSyncRef.current = true;
    onSyncGenreProseStyle?.({
      genre: initialGenre,
      enableMartialSystem:
        initialGenre === 'ancient' &&
        state.memory?.cultivation?.systemKind === 'wuxia',
      silent: true,
    });
  }, [initialGenre, onSyncGenreProseStyle, state.memory?.cultivation?.systemKind]);

  // Clock fields
  const [clockYear, setClockYear] = useState(initialPreset.defaultClock.year);
  const [clockMonth, setClockMonth] = useState(initialPreset.defaultClock.month);
  const [clockDay, setClockDay] = useState(initialPreset.defaultClock.day);
  const [clockHour, setClockHour] = useState(initialPreset.defaultClock.hour);
  const [clockMinute, setClockMinute] = useState(
    initialPreset.defaultClock.minute,
  );
  const [eraLabel, setEraLabel] = useState(initialPreset.defaultClock.eraLabel);
  const [clockAutoAdvance, setClockAutoAdvance] = useState(true);
  const [clockTouched, setClockTouched] = useState(false);

  // Rules & atmosphere fields
  const [dramaLevel, setDramaLevel] = useState<DramaLevel>(
    initialPreset.defaultDramaLevel,
  );
  const [atmosphere, setAtmosphere] = useState('');
  const [rules, setRules] = useState('');

  // MC fields
  const isInitialShowbiz = initialGenre === 'showbiz';
  const [mcAbsentAtStart, setMcAbsentAtStart] = useState(false);
  const [mcName, setMcName] = useState(state.player?.name || '');
  const [mcPronoun, setMcPronoun] = useState(state.player?.pronoun || '');
  const [mcGender, setMcGender] = useState(state.player?.gender || '');
  const [mcAge, setMcAge] = useState(state.player?.age || '');
  const [mcHandle, setMcHandle] = useState(
    isInitialShowbiz ? state.player?.handle || '' : '',
  );
  const [mcRole, setMcRole] = useState(state.player?.role || '');
  const [mcDescription, setMcDescription] = useState(
    state.player?.description || '',
  );
  const [mcPersonalRules, setMcPersonalRules] = useState(
    state.player?.personalRules || '',
  );
  const [mcBackstory, setMcBackstory] = useState(state.player?.backstory || '');
  const [mcInitialRelationships, setMcInitialRelationships] = useState(
    state.player?.initialRelationships || '',
  );
  const [mcAvatarData, setMcAvatarData] = useState(
    state.player?.avatarData || '',
  );
  const [mcRegion, setMcRegion] = useState<ShowbizRegionId | undefined>(
    isInitialShowbiz ? state.player?.region || state.world?.region : undefined,
  );
  const [mcStartingStats, setMcStartingStats] = useState<
    CharacterStartingStats | undefined
  >(isInitialShowbiz ? state.player?.startingStats : undefined);
  const [mcAssets, setMcAssets] = useState<CharacterPersonalAssets>(() =>
    isInitialShowbiz
      ? normalizePersonalAssets(state.player?.assets)
      : createEmptyPersonalAssets(0),
  );
  const [hasExplicitShowbizPreset, setHasExplicitShowbizPreset] =
    useState(false);
  const [charPresetNotice, setCharPresetNotice] = useState<{
    text: string;
    isErr?: boolean;
  } | null>(null);
  const [isHandlingCharPreset, setIsHandlingCharPreset] = useState(false);
  const charPresetFileInputRef = useRef<HTMLInputElement | null>(null);
  const mcAvatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const mcAvatarPickedInSessionRef = useRef(false);
  const mcPersonalRulesTouchedRef = useRef(false);
  const mcBackstoryTouchedRef = useRef(false);
  const mcRelationsTouchedRef = useRef(false);

  // Starting NPCs
  const [npcs, setNpcs] = useState<WorldSetupNpcDraft[]>([]);
  const [syncPortraitsAndStates, setSyncPortraitsAndStates] = useState(true);
  const [npcComposerOpen, setNpcComposerOpen] = useState(false);
  const [editingNpcId, setEditingNpcId] = useState<string | null>(null);
  const [npcNameDraft, setNpcNameDraft] = useState('');
  const [npcRoleDraft, setNpcRoleDraft] = useState('');
  const [npcRelationshipDraft, setNpcRelationshipDraft] = useState('');
  const [npcPersonalityDraft, setNpcPersonalityDraft] = useState('');
  const [npcAppearanceDraft, setNpcAppearanceDraft] = useState('');
  const [npcLocationDraft, setNpcLocationDraft] = useState('');
  const [npcMoodDraft, setNpcMoodDraft] = useState('');
  const [npcSecretDraft, setNpcSecretDraft] = useState('');

  // Dedicated Pokémon Starter Character Creator Profile
  const [pokemonStarter, setPokemonStarter] = useState<PokemonStarterProfile>(
    () => state.world?.pokemonStarter || createDefaultPokemonStarterProfile(),
  );

  // Dedicated Apocalypse v3.1.3 Character Creation Profile (Băng Phong Toàn Cầu)
  const [apocalypseSubMode] = useState<ApocalypseSubMode>(
    () => state.world?.apocalypseSubMode || DEFAULT_APOCALYPSE_SUB_MODE,
  );
  const [apocalypseProfile, setApocalypseProfile] =
    useState<ApocalypseCharacterProfile>(() =>
      state.world?.apocalypseProfile
        ? { ...DEFAULT_APOCALYPSE_PROFILE, ...state.world.apocalypseProfile }
        : { ...DEFAULT_APOCALYPSE_PROFILE },
    );

  // Dedicated Douluo Dalu 3-Era Selector (defaults to Đấu 1 · Đấu La Đại Lục)
  const [douluoEra, setDouluoEra] = useState<DouluoEraId>(
    () => state.world?.douluoEra || DEFAULT_DOULUO_ERA,
  );

  // Dedicated Cuộc Đời Khác Biệt v1.4 Enrollment Profile
  const [differentLifeProfile, setDifferentLifeProfile] =
    useState<DifferentLifeProfile>(() =>
      state.world?.differentLifeProfile
        ? {
            ...DEFAULT_DIFFERENT_LIFE_PROFILE,
            ...state.world.differentLifeProfile,
          }
        : { ...DEFAULT_DIFFERENT_LIFE_PROFILE },
    );

  // Dedicated Cyberpunk 2099 Cyber-ID Profile
  const [cyberpunkProfile, setCyberpunkProfile] = useState<CyberpunkProfile>(
    () =>
      state.world?.cyberpunkProfile
        ? {
            ...DEFAULT_CYBERPUNK_PROFILE,
            ...state.world.cyberpunkProfile,
          }
        : { ...DEFAULT_CYBERPUNK_PROFILE },
  );

  // Dedicated Khởi Điểm 1.3 (Văn Học Mạng) Author Profile
  const [webnovelProfile, setWebnovelProfile] = useState<WebnovelProfile>(() =>
    normalizeWebnovelProfile(state.world?.webnovelProfile),
  );

  // Dedicated Thương Trường · Đế Chế Tài Chính & Công Nghệ Profile
  const [tycoonProfile, setTycoonProfile] = useState<TycoonProfile>(() =>
    normalizeTycoonProfile(state.world?.tycoonProfile),
  );

  // Dedicated Chăn Nuôi Toàn Nhân Loại · Sa Bàn Sáng Thế Profile
  const [sandboxGodProfile, setSandboxGodProfile] = useState<SandboxGodProfile>(
    () => normalizeSandboxGodProfile(state.world?.sandboxGodProfile),
  );

  // Dedicated Ngự Thú Sư · Ngự Thú Đại Lục Profile
  const [beastTamerProfile, setBeastTamerProfile] = useState<BeastTamerProfile>(
    () => normalizeBeastTamerProfile(state.world?.beastTamerProfile),
  );

  // World Lorebook entries (keyword-activated / SillyTavern compatible)
  const [lorebookEntries, setLorebookEntries] = useState<WorldLorebookEntry[]>(
    () =>
      initialGenre === 'one_piece'
        ? getOnePieceBuiltInLorebookEntries()
        : initialGenre === 'xianxia'
          ? getTuTienBuiltInLorebookEntries()
          : initialGenre === 'pokemon'
            ? getPokemonBuiltInLorebookEntries()
            : initialGenre === 'hong_kong'
              ? getHkTriadBuiltInLorebookEntries()
              : initialGenre === 'esports'
                ? getEsportsBuiltInLorebookEntries()
                : initialGenre === 'court_intrigue'
                  ? getCourtIntrigueBuiltInLorebookEntries()
                  : initialGenre === 'dong_kinh'
                    ? getDongKinhBuiltInLorebookEntries()
                    : initialGenre === 'hunter_jujutsu'
                      ? getHunterJujutsuBuiltInLorebookEntries()
                      : initialGenre === 'showbiz'
                        ? getShowbizBuiltInLorebookEntries()
                        : initialGenre === 'football'
                          ? getFootballBuiltInLorebookEntries()
                          : initialGenre === 'webnovel'
                            ? getWebnovelBuiltInLorebookEntries(
                                state.world?.webnovelProfile ||
                                  DEFAULT_WEBNOVEL_PROFILE,
                              )
                            : initialGenre === 'tycoon'
                              ? getTycoonBuiltInLorebookEntries(
                                  state.world?.tycoonProfile ||
                                    DEFAULT_TYCOON_PROFILE,
                                )
                              : initialGenre === 'sandbox_god'
                                ? getSandboxCreatorBuiltInLorebookEntries()
                                : initialGenre === 'beast_tamer'
                                  ? getBeastTamerBuiltInLorebookEntries()
                                  : initialGenre === 'apocalypse'
                                ? getApocalypseBuiltInLorebookEntries()
                                : initialGenre === 'xuanhuan'
                                  ? getDouluoBuiltInLorebookEntries()
                                  : initialGenre === 'different_life'
                                    ? getDifferentLifeBuiltInLorebookEntries(
                                        state.world?.differentLifeProfile ||
                                          DEFAULT_DIFFERENT_LIFE_PROFILE,
                                      )
                                    : initialGenre === 'scifi'
                                      ? getCyberpunkBuiltInLorebookEntries()
                                      : [],
  );

  useEffect(() => {
    if (genre !== 'webnovel') return;
    setLorebookEntries((prev) =>
      mergeWithWebnovelBuiltInLorebook(prev, webnovelProfile),
    );
  }, [genre, webnovelProfile]);

  useEffect(() => {
    if (genre !== 'tycoon') return;
    setLorebookEntries((prev) =>
      mergeWithTycoonBuiltInLorebook(prev, { mode: tycoonProfile.mode }),
    );
  }, [genre, tycoonProfile.mode]);

  // Load full 216-entry multi-zone Lorebook from /data/differentLifeLorebook.json whenever different_life or its zone toggles change
  useEffect(() => {
    if (genre !== 'different_life') return;
    let cancelled = false;
    void getDifferentLifeBuiltInLorebookEntriesAsync(differentLifeProfile).then(
      (builtInEntries) => {
        if (cancelled) return;
        setLorebookEntries((prev) => {
          const userCustom = stripDifferentLifeBuiltInLorebook(prev);
          return [...builtInEntries, ...userCustom];
        });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [
    genre,
    differentLifeProfile.lifeStage,
    differentLifeProfile.koreanHighSchoolMode,
    differentLifeProfile.enableObservationZoneG,
    differentLifeProfile.enabledIndustryDlcs,
    differentLifeProfile.enabledSchoolDlcs,
  ]);

  // Opening scenario & launch mode
  const [openingScenario, setOpeningScenario] = useState('');
  const [launchMode, setLaunchMode] = useState<WorldLaunchMode>(
    hasProxyConfigured ? 'ai_opening' : 'direct_chat',
  );

  // Accordion open state (keep compact on mobile; user expands what they need)
  const [openSections, setOpenSections] = useState<Record<AccordionKey, boolean>>(
    {
      clock: false,
      rules: false,
      mc: false,
      npcs: false,
      lorebook: false,
      opening: true,
    },
  );

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  // Auto-clean broken/orphaned idb-media:// avatar refs so they never trigger image load errors
  useEffect(() => {
    const trimmed = mcAvatarData.trim();
    if (!trimmed || !isMediaRef(trimmed)) return;
    let cancelled = false;
    void getMediaBlob(extractMediaKey(trimmed))
      .then((blob) => {
        if (!cancelled && !blob) {
          setMcAvatarData('');
          mcAvatarPickedInSessionRef.current = false;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMcAvatarData('');
          mcAvatarPickedInSessionRef.current = false;
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mcAvatarData]);

  const currentPreset = useMemo(() => getWorldGenrePreset(genre), [genre]);

  const previewClock = useMemo(() => {
    const normalized = normalizeStoryClock({
      enabled: true,
      autoAdvance: clockAutoAdvance,
      initialized: true,
      year: clockYear,
      month: clockMonth,
      day: clockDay,
      hour: clockHour,
      minute: clockMinute,
      eraLabel,
    });
    return formatStoryClock(normalized);
  }, [
    clockAutoAdvance,
    clockDay,
    clockHour,
    clockMinute,
    clockMonth,
    clockYear,
    eraLabel,
  ]);

  const toggleSection = (key: AccordionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isShowbizGenre = genre === 'showbiz';

  const clearShowbizMcFields = () => {
    setMcHandle('');
    setMcRegion(undefined);
    setMcStartingStats(undefined);
    setMcAssets(createEmptyPersonalAssets(0));
    setHasExplicitShowbizPreset(false);
  };

  const clearStaleCharacterFieldsOnContextSwitch = (opts?: {
    forceClearAvatar?: boolean;
  }) => {
    const carriedRules = (state.player?.personalRules || '').trim();
    if (
      !mcPersonalRulesTouchedRef.current &&
      carriedRules &&
      mcPersonalRules.trim() === carriedRules
    ) {
      setMcPersonalRules('');
    }
    if (
      opts?.forceClearAvatar ||
      !mcAvatarPickedInSessionRef.current ||
      isMediaRef(mcAvatarData.trim())
    ) {
      setMcAvatarData('');
      mcAvatarPickedInSessionRef.current = false;
    }
    const carriedBackstory = (state.player?.backstory || '').trim();
    if (
      !mcBackstoryTouchedRef.current &&
      carriedBackstory &&
      mcBackstory.trim() === carriedBackstory
    ) {
      setMcBackstory('');
    }
    const carriedRelations = (state.player?.initialRelationships || '').trim();
    if (
      !mcRelationsTouchedRef.current &&
      carriedRelations &&
      mcInitialRelationships.trim() === carriedRelations
    ) {
      setMcInitialRelationships('');
    }
  };

  const handleSelectGenre = (nextGenre: WorldGenreId) => {
    const genreChanged = nextGenre !== genre;
    const nextMartial = nextGenre === 'ancient' ? enableMartialSystem : false;
    setGenre(nextGenre);
    if (nextGenre !== 'ancient') {
      setEnableMartialSystem(false);
    }
    if (nextGenre !== 'showbiz') {
      clearShowbizMcFields();
    }
    onSyncGenreProseStyle?.({
      genre: nextGenre,
      enableMartialSystem: nextMartial,
    });
    const stripOtherBuiltIns = (entries: WorldLorebookEntry[]) =>
      stripBeastTamerBuiltInLorebook(
        stripSandboxCreatorBuiltInLorebook(
          stripTycoonBuiltInLorebook(
          stripWebnovelBuiltInLorebook(
            stripFootballBuiltInLorebook(
              stripCyberpunkBuiltInLorebook(
                stripDifferentLifeBuiltInLorebook(
                  stripDongKinhBuiltInLorebook(
                    stripDouluoBuiltInLorebook(
                      stripApocalypseBuiltInLorebook(
                        stripShowbizBuiltInLorebook(
                          stripHunterJujutsuBuiltInLorebook(
                            stripCourtIntrigueBuiltInLorebook(
                              stripEsportsBuiltInLorebook(
                                stripHkTriadBuiltInLorebook(
                                  stripPokemonBuiltInLorebook(
                                    stripTuTienBuiltInLorebook(
                                      stripOnePieceBuiltInLorebook(entries),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
      );
    if (nextGenre === 'one_piece') {
      setLorebookEntries((prev) =>
        mergeWithOnePieceBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'xianxia') {
      setLorebookEntries((prev) =>
        mergeWithTuTienBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'pokemon') {
      setLorebookEntries((prev) =>
        mergeWithPokemonBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'hong_kong') {
      setLorebookEntries((prev) =>
        mergeWithHkTriadBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'esports') {
      setLorebookEntries((prev) =>
        mergeWithEsportsBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'court_intrigue') {
      setLorebookEntries((prev) =>
        mergeWithCourtIntrigueBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'dong_kinh') {
      setLorebookEntries((prev) =>
        mergeWithDongKinhBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'hunter_jujutsu') {
      setLorebookEntries((prev) =>
        mergeWithHunterJujutsuBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'showbiz') {
      setLorebookEntries((prev) =>
        mergeWithShowbizBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'football') {
      setLorebookEntries((prev) =>
        mergeWithFootballBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'webnovel') {
      setLorebookEntries((prev) =>
        mergeWithWebnovelBuiltInLorebook(
          stripOtherBuiltIns(prev),
          webnovelProfile,
        ),
      );
    } else if (nextGenre === 'tycoon') {
      setLorebookEntries((prev) =>
        mergeWithTycoonBuiltInLorebook(stripOtherBuiltIns(prev), tycoonProfile),
      );
    } else if (nextGenre === 'sandbox_god') {
      setLorebookEntries((prev) =>
        mergeWithSandboxCreatorBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'beast_tamer') {
      setLorebookEntries((prev) =>
        mergeWithBeastTamerBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'apocalypse') {
      setLorebookEntries((prev) =>
        mergeWithApocalypseBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'xuanhuan') {
      setLorebookEntries((prev) =>
        mergeWithDouluoBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else if (nextGenre === 'different_life') {
      setLorebookEntries((prev) =>
        mergeWithDifferentLifeBuiltInLorebook(stripOtherBuiltIns(prev), {
          profile: differentLifeProfile,
        }),
      );
    } else if (nextGenre === 'scifi') {
      setLorebookEntries((prev) =>
        mergeWithCyberpunkBuiltInLorebook(stripOtherBuiltIns(prev)),
      );
    } else {
      setLorebookEntries((prev) => stripOtherBuiltIns(prev));
    }
    if (genreChanged) {
      clearStaleCharacterFieldsOnContextSwitch({ forceClearAvatar: true });
    }
    const preset = getWorldGenrePreset(nextGenre);
    if (!clockTouched) {
      setClockYear(preset.defaultClock.year);
      setClockMonth(preset.defaultClock.month);
      setClockDay(preset.defaultClock.day);
      setClockHour(preset.defaultClock.hour);
      setClockMinute(preset.defaultClock.minute);
      setEraLabel(preset.defaultClock.eraLabel);
    }
    if (!rules.trim() && !atmosphere.trim()) {
      setDramaLevel(preset.defaultDramaLevel);
    }
  };

  const updateClockNumber = (
    field: 'day' | 'month' | 'year' | 'hour' | 'minute',
    rawVal: string,
  ) => {
    const parsed = parseInt(rawVal, 10);
    if (Number.isNaN(parsed)) return;
    setClockTouched(true);
    let y = clockYear;
    let mo = clockMonth;
    let d = clockDay;
    let h = clockHour;
    let min = clockMinute;
    if (field === 'year') y = Math.min(99999, Math.max(1, parsed));
    if (field === 'month') mo = Math.min(12, Math.max(1, parsed));
    if (field === 'day') d = parsed;
    if (field === 'hour') h = Math.min(23, Math.max(0, parsed));
    if (field === 'minute') min = Math.min(59, Math.max(0, parsed));
    const maxD = daysInMonth(y, mo);
    d = Math.min(maxD, Math.max(1, d));
    setClockYear(y);
    setClockMonth(mo);
    setClockDay(d);
    setClockHour(h);
    setClockMinute(min);
  };

  const handleApplyStarterTemplate = () => {
    const tpl = currentPreset.starterTemplate;
    setWorldName(tpl.worldName);
    setSetting(tpl.setting);
    setRules(tpl.rules);
    setAtmosphere(tpl.atmosphere);
    setDramaLevel(tpl.dramaLevel);
    setClockYear(currentPreset.defaultClock.year);
    setClockMonth(currentPreset.defaultClock.month);
    setClockDay(currentPreset.defaultClock.day);
    setClockHour(currentPreset.defaultClock.hour);
    setClockMinute(currentPreset.defaultClock.minute);
    setEraLabel(currentPreset.defaultClock.eraLabel);
    setClockTouched(true);
    setMcName(tpl.mc.name);
    setMcPronoun(tpl.mc.pronoun);
    setMcRole(tpl.mc.role);
    setMcDescription(tpl.mc.description);
    setMcAbsentAtStart(tpl.mc.absentAtStart);
    clearStaleCharacterFieldsOnContextSwitch({ forceClearAvatar: true });
    if (genre !== 'showbiz') {
      clearShowbizMcFields();
    }
    const nowTs = Date.now();
    setNpcs(
      tpl.npcs.map((n, i) => ({
        ...n,
        id: `tpl_npc_${nowTs}_${i}`,
      })),
    );
    setOpeningScenario(tpl.openingScenario);
    setOpenSections((prev) => ({ ...prev, npcs: true, opening: true }));
    setAiStatusNote({
      text: `Đã điền mẫu gợi ý cho thể loại ${currentPreset.label}. Bạn có thể chỉnh sửa lại trước khi bắt đầu.`,
    });
  };

  const handleAiGenerateWorld = async (overrideIdea?: string) => {
    if (generatingWorldLockRef.current) return;
    const enabledLorebookCount = lorebookEntries.filter(
      (e) => e && e.enabled !== false && Boolean(e.content?.trim()),
    ).length;
    const rawQuery = (overrideIdea ?? ideaInput).trim();
    const query =
      rawQuery ||
      (enabledLorebookCount > 0
        ? 'Dựng thế giới hoàn chỉnh bám sát toàn bộ Từ điển Thế giới (Lorebook) đã nạp.'
        : '');
    if (!query) {
      setAiStatusNote({
        text: 'Hãy nhập ý tưởng ngắn (hoặc nạp Lorebook đang bật) trước khi bấm AI dựng thế giới.',
        isErr: true,
      });
      return;
    }

    generatingWorldLockRef.current = true;
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGeneratingWorld(true);
    setAiStatusNote(null);

    try {
      const res = await generateWorldSetupWithAi({
        state,
        idea: query,
        preferredGenre: genre,
        ...(genre === 'apocalypse' ? { apocalypseSubMode } : {}),
        ...(genre === 'xuanhuan' ? { douluoEra } : {}),
        lorebookEntries,
        signal: controller.signal,
        onLog: onAppendProxyLog,
      });

      if (abortRef.current === controller) {
        abortRef.current = null;
      }

      if (!res.ok || !res.data) {
        setAiStatusNote({
          text: res.error || 'Không thể dựng thế giới bằng AI lúc này.',
          isErr: true,
        });
        return;
      }

      const d = res.data;
      setGenre(d.genre);
      if (d.genre !== 'showbiz') {
        clearShowbizMcFields();
      }
      onSyncGenreProseStyle?.({
        genre: d.genre,
        worldName: d.worldName,
        setting: d.setting,
        rules: d.rules,
      });
      clearStaleCharacterFieldsOnContextSwitch({ forceClearAvatar: true });
      setWorldName(d.worldName);
      setSetting(d.setting);
      setRules(d.rules);
      setAtmosphere(d.atmosphere);
      setDramaLevel(d.dramaLevel);
      setClockYear(d.startClock.year);
      setClockMonth(d.startClock.month);
      setClockDay(d.startClock.day);
      setClockHour(d.startClock.hour);
      setClockMinute(d.startClock.minute);
      setEraLabel(d.startClock.eraLabel);
      setClockTouched(true);
      setMcName(d.mc.name);
      setMcPronoun(d.mc.pronoun);
      setMcRole(d.mc.role);
      setMcDescription(d.mc.description);
      setMcAbsentAtStart(d.mc.absentAtStart);
      setNpcs(d.npcs);
      setOpeningScenario(d.openingScenario);
      setOpenSections((prev) => ({
        ...prev,
        clock: Boolean(d.startClock.eraLabel),
        rules: Boolean(d.rules || d.atmosphere),
        mc: Boolean(d.mc.name || d.mc.role || d.mc.description),
        npcs: d.npcs.length > 0,
        opening: true,
      }));

      const matchedGenre = getWorldGenrePreset(d.genre);
      const lorebookTag =
        enabledLorebookCount > 0
          ? ` (bám sát ${enabledLorebookCount} mục Lorebook)`
          : '';
      setAiStatusNote({
        text: `AI đã dựng xong "${d.worldName}" (${matchedGenre.label})${lorebookTag} với ${d.npcs.length} NPC khởi đầu. Kiểm tra hoặc chỉnh sửa bên dưới rồi bấm "Bắt đầu truyện".`,
      });
    } finally {
      generatingWorldLockRef.current = false;
      setIsGeneratingWorld(false);
    }
  };

  const handleCancelAiGenerate = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    generatingWorldLockRef.current = false;
    setIsGeneratingWorld(false);
    setAiStatusNote({ text: 'Đã dừng yêu cầu AI dựng thế giới.' });
  };

  const resetNpcDraft = () => {
    setEditingNpcId(null);
    setNpcNameDraft('');
    setNpcRoleDraft('');
    setNpcRelationshipDraft('');
    setNpcPersonalityDraft('');
    setNpcAppearanceDraft('');
    setNpcLocationDraft('');
    setNpcMoodDraft('');
    setNpcSecretDraft('');
  };

  const handleSaveNpcDraft = () => {
    const cleanName = npcNameDraft.trim();
    if (!cleanName) {
      onNotify('Hãy nhập tên nhân vật / NPC.', 'err');
      return;
    }
    const entry: WorldSetupNpcDraft = {
      id: editingNpcId || `setup_npc_${Date.now()}`,
      name: cleanName,
      role: npcRoleDraft.trim() || 'NPC',
      ...(npcRelationshipDraft.trim()
        ? { relationshipToMc: npcRelationshipDraft.trim() }
        : {}),
      personality: npcPersonalityDraft.trim(),
      appearance: npcAppearanceDraft.trim(),
      initialLocation: npcLocationDraft.trim(),
      initialMood: npcMoodDraft.trim(),
      ...(npcSecretDraft.trim()
        ? { privateSecret: npcSecretDraft.trim() }
        : {}),
    };
    if (editingNpcId) {
      setNpcs((prev) => prev.map((n) => (n.id === editingNpcId ? entry : n)));
    } else {
      setNpcs((prev) => [...prev, entry]);
    }
    resetNpcDraft();
    setNpcComposerOpen(false);
  };

  const handleEditNpc = (npc: WorldSetupNpcDraft) => {
    setEditingNpcId(npc.id);
    setNpcNameDraft(npc.name);
    setNpcRoleDraft(npc.role);
    setNpcRelationshipDraft(npc.relationshipToMc || '');
    setNpcPersonalityDraft(npc.personality);
    setNpcAppearanceDraft(npc.appearance);
    setNpcLocationDraft(npc.initialLocation || '');
    setNpcMoodDraft(npc.initialMood || '');
    setNpcSecretDraft(npc.privateSecret || '');
    setNpcComposerOpen(true);
  };

  const handleRemoveNpc = (id: string) => {
    setNpcs((prev) => prev.filter((n) => n.id !== id));
    if (editingNpcId === id) {
      resetNpcDraft();
      setNpcComposerOpen(false);
    }
  };

  const handleResetForm = () => {
    const preset = getWorldGenrePreset(genre);
    setIdeaInput('');
    setWorldName('');
    setSetting('');
    setRules('');
    setAtmosphere('');
    setDramaLevel(preset.defaultDramaLevel);
    setClockYear(preset.defaultClock.year);
    setClockMonth(preset.defaultClock.month);
    setClockDay(preset.defaultClock.day);
    setClockHour(preset.defaultClock.hour);
    setClockMinute(preset.defaultClock.minute);
    setEraLabel(preset.defaultClock.eraLabel);
    setClockTouched(false);
    setMcAbsentAtStart(false);
    setMcName('');
    setMcPronoun('');
    setMcGender('');
    setMcAge('');
    setMcHandle('');
    setMcRole('');
    setMcDescription('');
    setMcPersonalRules('');
    setMcBackstory('');
    setMcInitialRelationships('');
    mcPersonalRulesTouchedRef.current = false;
    mcBackstoryTouchedRef.current = false;
    mcRelationsTouchedRef.current = false;
    setMcAvatarData('');
    mcAvatarPickedInSessionRef.current = false;
    setMcRegion(undefined);
    setMcStartingStats(undefined);
    setMcAssets(createEmptyPersonalAssets(0));
    setHasExplicitShowbizPreset(false);
    setCharPresetNotice(null);
    setNpcs([]);
    resetNpcDraft();
    setNpcComposerOpen(false);
    setApocalypseProfile({ ...DEFAULT_APOCALYPSE_PROFILE });
    setDouluoEra(DEFAULT_DOULUO_ERA);
    setTycoonProfile({ ...DEFAULT_TYCOON_PROFILE });
    setSandboxGodProfile({ ...DEFAULT_SANDBOX_GOD_PROFILE });
    setBeastTamerProfile({ ...DEFAULT_BEAST_TAMER_PROFILE });
    setLorebookEntries(
      genre === 'tycoon'
        ? getTycoonBuiltInLorebookEntries(DEFAULT_TYCOON_PROFILE)
        : genre === 'sandbox_god'
          ? getSandboxCreatorBuiltInLorebookEntries()
          : genre === 'beast_tamer'
            ? getBeastTamerBuiltInLorebookEntries()
            : [],
    );
    setOpeningScenario('');
    setAiStatusNote(null);
  };

  const handleExportCharacterPreset = async () => {
    if (isHandlingCharPreset) return;
    if (!mcName.trim() && !mcAbsentAtStart) {
      const msg = 'Nhập tên nhân vật chính trước khi tải file nhân vật.';
      setCharPresetNotice({ text: msg, isErr: true });
      onNotify(msg, 'err');
      return;
    }
    setIsHandlingCharPreset(true);
    setCharPresetNotice(null);
    try {
      const includeShowbizForExport =
        isShowbizGenre || hasExplicitShowbizPreset;
      const preset = await buildCharacterPresetFile({
        name: mcName,
        pronoun: mcPronoun,
        gender: mcGender,
        age: mcAge,
        handle: includeShowbizForExport ? mcHandle : '',
        role: mcRole,
        description: mcDescription,
        personalRules: mcPersonalRules,
        backstory: mcBackstory,
        initialRelationships: mcInitialRelationships,
        absentAtStart: mcAbsentAtStart,
        avatarData: mcAvatarData,
        region: includeShowbizForExport ? mcRegion : undefined,
        startingStats: includeShowbizForExport ? mcStartingStats : undefined,
        assets: includeShowbizForExport
          ? mcAssets
          : createEmptyPersonalAssets(0),
        startingNpcs: npcs,
        worldName,
        genre,
        genreLabel: currentPreset.label,
      });
      const filename = downloadCharacterPresetFile(preset);
      const msg = `Đã tải file nhân vật "${filename}".`;
      setCharPresetNotice({ text: msg });
      onNotify(msg, 'info');
    } catch {
      const msg = 'Không thể xuất file nhân vật. Vui lòng thử lại.';
      setCharPresetNotice({ text: msg, isErr: true });
      onNotify(msg, 'err');
    } finally {
      setIsHandlingCharPreset(false);
    }
  };

  const handleImportCharacterPresetFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsHandlingCharPreset(true);
    setCharPresetNotice(null);
    try {
      const text = await file.text();
      const parsed = parseAndValidateCharacterPresetJson(text);
      if (!parsed.ok) {
        setCharPresetNotice({ text: parsed.error, isErr: true });
        onNotify(parsed.error, 'err');
        return;
      }
      const { character, startingNpcs } = parsed.preset;
      const safeAvatar = character.avatarData
        ? await storeImportedCharacterAvatar(
            character.avatarData,
            character.name || 'mc',
          )
        : '';

      const importedAssets = normalizePersonalAssets(character.assets);
      const importedHasShowbizData = Boolean(
        parsed.preset.meta?.genre === 'showbiz' ||
          character.handle?.trim() ||
          character.region ||
          character.startingStats ||
          importedAssets.cashUsd > 0 ||
          importedAssets.realEstate.length > 0 ||
          importedAssets.garage.length > 0 ||
          importedAssets.equipmentCatalog.length > 0 ||
          importedAssets.netWorthUsd ||
          importedAssets.assetNotes,
      );

      setMcAbsentAtStart(Boolean(character.absentAtStart));
      setMcName(character.name || '');
      setMcPronoun(character.pronoun || '');
      setMcGender(character.gender || '');
      setMcAge(character.age || '');
      setMcHandle(character.handle || '');
      setMcRole(character.role || '');
      setMcDescription(character.description || '');
      setMcPersonalRules(character.personalRules || '');
      setMcBackstory(character.backstory || '');
      setMcInitialRelationships(character.initialRelationships || '');
      mcPersonalRulesTouchedRef.current = Boolean(character.personalRules?.trim());
      mcBackstoryTouchedRef.current = Boolean(character.backstory?.trim());
      mcRelationsTouchedRef.current = Boolean(character.initialRelationships?.trim());
      setMcAvatarData(safeAvatar || '');
      mcAvatarPickedInSessionRef.current = Boolean(safeAvatar);
      setMcRegion(character.region || parsed.preset.meta?.region);
      setMcStartingStats(character.startingStats);
      setMcAssets(importedAssets);
      setHasExplicitShowbizPreset(importedHasShowbizData);
      if (Array.isArray(startingNpcs) && startingNpcs.length > 0) {
        setNpcs(startingNpcs);
      }
      setOpenSections((prev) => ({ ...prev, mc: true }));

      const assetBits: string[] = [];
      if (character.assets.realEstate.length > 0) {
        assetBits.push(`${character.assets.realEstate.length} BĐS`);
      }
      if (character.assets.garage.length > 0) {
        assetBits.push(`${character.assets.garage.length} xe`);
      }
      if (startingNpcs && startingNpcs.length > 0) {
        assetBits.push(`${startingNpcs.length} NPC`);
      }
      const msg = `Đã nạp hồ sơ "${character.name || 'Nhân vật'}"${assetBits.length ? ` (${assetBits.join(' · ')})` : ''}.`;
      setCharPresetNotice({ text: msg });
      onNotify(msg, 'info');
    } catch {
      const msg = 'Không thể đọc file nhân vật. Kiểm tra lại định dạng .json.';
      setCharPresetNotice({ text: msg, isErr: true });
      onNotify(msg, 'err');
    } finally {
      setIsHandlingCharPreset(false);
    }
  };

  const handlePickMcAvatarFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const prepared = await prepareChatImageFile(file, {
        maxDimension: 512,
        quality: 0.82,
      });
      const stored = await storeImportedCharacterAvatar(
        prepared.dataUrl,
        mcName || 'mc',
      );
      if (stored) {
        setMcAvatarData(stored);
        mcAvatarPickedInSessionRef.current = true;
        onNotify('Đã cập nhật ảnh đại diện nhân vật chính.', 'info');
      }
    } catch {
      onNotify('Không thể xử lý ảnh đại diện. Hãy chọn ảnh JPG/PNG/WebP hợp lệ.', 'err');
    }
  };

  const handleSubmitWorld = () => {
    const cleanWorldName =
      worldName.trim() ||
      ideaInput.trim().slice(0, 48) ||
      `Thế giới ${currentPreset.label}`;
    const includeShowbizData = isShowbizGenre || hasExplicitShowbizPreset;
    const cleanHandle = includeShowbizData
      ? normalizeCharacterHandle(mcHandle)
      : '';
    const normalizedAssets = includeShowbizData
      ? normalizePersonalAssets(mcAssets)
      : createEmptyPersonalAssets(0);
    const hasAssets =
      includeShowbizData &&
      (normalizedAssets.cashUsd > 0 ||
        normalizedAssets.realEstate.length > 0 ||
        normalizedAssets.garage.length > 0 ||
        normalizedAssets.equipmentCatalog.length > 0 ||
        Boolean(normalizedAssets.netWorthUsd) ||
        Boolean(normalizedAssets.assetNotes));

    const normalizedPokemonStarter =
      genre === 'pokemon'
        ? {
            ...pokemonStarter,
            starterLevel: clampPokemonLevel(pokemonStarter.starterLevel, 5),
          }
        : undefined;
    const starterLv = normalizedPokemonStarter?.starterLevel ?? 5;

    const pokemonAutoSetting =
      genre === 'pokemon' && !setting.trim()
        ? `Đại lục Liên Minh thống nhất (5 Đại Khu Hành Chính, mở khóa Gen 1–9). Xuất phát tại ${pokemonStarter.startingCity} thuộc ${pokemonStarter.regionName}.`
        : setting.trim();
    const pokemonAutoRole =
      genre === 'pokemon' && !mcRole.trim()
        ? `${pokemonStarter.careerPath} · ${pokemonStarter.ageStage}`
        : mcRole.trim();
    const pokemonAutoBackstory =
      genre === 'pokemon' && !mcBackstory.trim()
        ? [
            `Xuất thân: ${pokemonStarter.familyBackground}.`,
            `Giai đoạn: ${pokemonStarter.ageStage}.`,
            pokemonStarter.auraTalent && !/^không\s*có/i.test(pokemonStarter.auraTalent)
              ? `Thiên phú Aura: ${pokemonStarter.auraTalent}.`
              : '',
            `Pokémon đồng hành đầu tiên: ${pokemonStarter.starterSpecies} (Lv. ${starterLv}, ${pokemonStarter.starterGender}${pokemonStarter.starterNickname ? `, biệt danh "${pokemonStarter.starterNickname}"` : ''}${pokemonStarter.starterShiny ? ', Shiny' : ''}).`,
          ]
            .filter(Boolean)
            .join(' ')
        : mcBackstory.trim();
    const pokemonAutoOpening =
      genre === 'pokemon' && !openingScenario.trim()
        ? `Buổi sáng nắng trong tại ${pokemonStarter.startingCity} (${pokemonStarter.regionName}). ${mcName.trim() || 'Bạn'} (${pokemonStarter.ageStage}, xuất thân ${pokemonStarter.familyBackground}, định hướng ${pokemonStarter.careerPath}) kiểm tra chiếc Máy Pokédex Rotom vừa đồng bộ Thẻ Liên Đoàn, bên cạnh là cộng sự ${pokemonStarter.starterNickname ? `${pokemonStarter.starterNickname} (${pokemonStarter.starterSpecies})` : pokemonStarter.starterSpecies} ở cấp độ Lv. ${starterLv} ${starterLv >= 30 ? 'dày dạn kinh nghiệm chiến đấu, phong thái tự tin sẵn sàng cho các thử thách lớn' : starterLv >= 16 ? 'đã qua rèn luyện thực chiến vững vàng' : 'đang hào hứng chờ bước vào hành trình mới'}.`
        : openingScenario.trim();

    // Never allow default sub-form placeholders to overwrite explicit user inputs in MC fields
    const pickUserOverDefault = (
      subValue: string,
      defaultValue: string,
      mcValue: string,
    ): string => {
      const s = subValue.trim();
      const d = defaultValue.trim();
      const m = mcValue.trim();
      if (s && s !== d) return s;
      if (m) return m;
      return s || d;
    };

    const parsedMcAgeNum = Number(mcAge.trim().replace(/[^\d]/g, ''));
    const normalizedApocalypseProfile: ApocalypseCharacterProfile | undefined =
      genre === 'apocalypse'
        ? {
            ...apocalypseProfile,
            name: pickUserOverDefault(
              apocalypseProfile.name,
              DEFAULT_APOCALYPSE_PROFILE.name,
              mcName,
            ),
            gender:
              apocalypseProfile.gender !== DEFAULT_APOCALYPSE_PROFILE.gender
                ? apocalypseProfile.gender
                : mcGender.trim() === 'Nữ' || mcGender.trim() === 'Nam' || mcGender.trim() === 'Khác'
                  ? (mcGender.trim() as ApocalypseCharacterProfile['gender'])
                  : apocalypseProfile.gender,
            age:
              apocalypseProfile.age !== DEFAULT_APOCALYPSE_PROFILE.age
                ? apocalypseProfile.age
                : Number.isFinite(parsedMcAgeNum) && parsedMcAgeNum >= 10 && parsedMcAgeNum <= 99
                  ? parsedMcAgeNum
                  : apocalypseProfile.age,
            occupation: pickUserOverDefault(
              apocalypseProfile.occupation,
              DEFAULT_APOCALYPSE_PROFILE.occupation,
              mcRole,
            ),
            goldenFinger:
              apocalypseProfile.familyTier === 'top'
                ? 'Không'
                : apocalypseProfile.goldenFinger,
            snowpiercerDlc:
              apocalypseProfile.entryId === 3 || apocalypseProfile.entryId === 4,
          }
        : undefined;

    const normalizedDifferentLifeProfile: DifferentLifeProfile | undefined =
      genre === 'different_life'
        ? {
            ...differentLifeProfile,
            fullName: pickUserOverDefault(
              differentLifeProfile.fullName,
              DEFAULT_DIFFERENT_LIFE_PROFILE.fullName,
              mcName,
            ),
            gender:
              differentLifeProfile.gender !== DEFAULT_DIFFERENT_LIFE_PROFILE.gender
                ? differentLifeProfile.gender
                : mcGender.trim() === 'Nữ' || mcGender.trim() === 'Nam' || mcGender.trim() === 'Khác'
                  ? (mcGender.trim() as DifferentLifeProfile['gender'])
                  : differentLifeProfile.gender,
            schoolOrCompany:
              differentLifeProfile.schoolOrCompany.trim() ||
              DEFAULT_DIFFERENT_LIFE_PROFILE.schoolOrCompany,
            majorOrRole: pickUserOverDefault(
              differentLifeProfile.majorOrRole,
              DEFAULT_DIFFERENT_LIFE_PROFILE.majorOrRole,
              mcRole,
            ),
          }
        : undefined;

    const normalizedCyberpunkProfile: CyberpunkProfile | undefined =
      genre === 'scifi'
        ? {
            ...cyberpunkProfile,
            alias: pickUserOverDefault(
              cyberpunkProfile.alias,
              DEFAULT_CYBERPUNK_PROFILE.alias,
              mcName,
            ),
            gender:
              cyberpunkProfile.gender !== DEFAULT_CYBERPUNK_PROFILE.gender
                ? cyberpunkProfile.gender
                : mcGender.trim() === 'Nữ' || mcGender.trim() === 'Nam' || mcGender.trim() === 'Phi nhị nguyên'
                  ? (mcGender.trim() as CyberpunkProfile['gender'])
                  : cyberpunkProfile.gender,
          }
        : undefined;

    const normalizedWebnovelProfile: WebnovelProfile | undefined =
      genre === 'webnovel'
        ? normalizeWebnovelProfile({
            ...webnovelProfile,
            penName: pickUserOverDefault(
              webnovelProfile.penName,
              DEFAULT_WEBNOVEL_PROFILE.penName,
              mcName,
            ),
            gender:
              webnovelProfile.gender !== DEFAULT_WEBNOVEL_PROFILE.gender
                ? webnovelProfile.gender
                : mcGender.trim() || webnovelProfile.gender,
            age:
              webnovelProfile.age !== DEFAULT_WEBNOVEL_PROFILE.age
                ? webnovelProfile.age
                : Number.isFinite(parsedMcAgeNum) &&
                    parsedMcAgeNum >= 12 &&
                    parsedMcAgeNum <= 80
                  ? parsedMcAgeNum
                  : webnovelProfile.age,
          })
        : undefined;

    const normalizedTycoonProfile: TycoonProfile | undefined =
      genre === 'tycoon'
        ? normalizeTycoonProfile({
            ...tycoonProfile,
            startYear: clockTouched ? clockYear : tycoonProfile.startYear,
          })
        : undefined;

    const normalizedSandboxGodProfile: SandboxGodProfile | undefined =
      genre === 'sandbox_god'
        ? normalizeSandboxGodProfile(sandboxGodProfile)
        : undefined;

    const normalizedBeastTamerProfile: BeastTamerProfile | undefined =
      genre === 'beast_tamer'
        ? normalizeBeastTamerProfile(beastTamerProfile)
        : undefined;

    const effectiveMcName =
      genre === 'different_life' && normalizedDifferentLifeProfile
        ? normalizedDifferentLifeProfile.fullName
        : genre === 'webnovel' && normalizedWebnovelProfile
          ? normalizedWebnovelProfile.penName
          : genre === 'scifi' && normalizedCyberpunkProfile
            ? normalizedCyberpunkProfile.alias
            : genre === 'apocalypse' && normalizedApocalypseProfile
              ? normalizedApocalypseProfile.name
              : mcName.trim();
    const effectiveMcGender =
      mcGender.trim() ||
      (genre === 'different_life' && normalizedDifferentLifeProfile
        ? normalizedDifferentLifeProfile.gender
        : genre === 'webnovel' && normalizedWebnovelProfile
          ? normalizedWebnovelProfile.gender
          : genre === 'scifi' && normalizedCyberpunkProfile
            ? normalizedCyberpunkProfile.gender
            : genre === 'apocalypse' && normalizedApocalypseProfile
              ? normalizedApocalypseProfile.gender
              : '');
    const effectiveMcAge =
      mcAge.trim() ||
      (genre === 'webnovel' && normalizedWebnovelProfile
        ? String(normalizedWebnovelProfile.age)
        : genre === 'apocalypse' && normalizedApocalypseProfile
          ? String(normalizedApocalypseProfile.age)
          : '');
    const effectiveMcRole =
      genre === 'different_life' && normalizedDifferentLifeProfile
        ? `${normalizedDifferentLifeProfile.lifeStage} · ${normalizedDifferentLifeProfile.majorOrRole}`
        : genre === 'webnovel' && normalizedWebnovelProfile
          ? `Tác giả ${normalizedWebnovelProfile.platform} · ${normalizedWebnovelProfile.novelGenre}`
          : genre === 'tycoon' && normalizedTycoonProfile
            ? mcRole.trim() ||
              `${normalizedTycoonProfile.identityTitle || 'Founder'} · ${normalizedTycoonProfile.companyName || ''}`
            : genre === 'sandbox_god' && normalizedSandboxGodProfile
              ? mcRole.trim() ||
                `Chủ Nhân Trùng Sào · ${getSandboxGodStagePreset(normalizedSandboxGodProfile.stageId).label}`
              : genre === 'beast_tamer' && normalizedBeastTamerProfile
                ? mcRole.trim() ||
                  `${normalizedBeastTamerProfile.tamerRole === 'beast' ? 'Dị Thú Bản Thể' : 'Ngự Thú Sư'} · ${normalizedBeastTamerProfile.profession}`
                : genre === 'scifi' && normalizedCyberpunkProfile
                ? mcRole.trim()
                  ? `${mcRole.trim()} · ${normalizedCyberpunkProfile.originLabel} (${normalizedCyberpunkProfile.districtTier})`
                  : `${normalizedCyberpunkProfile.originLabel} · ${normalizedCyberpunkProfile.districtTier}`
                : genre === 'apocalypse' && normalizedApocalypseProfile
                  ? normalizedApocalypseProfile.occupation
                  : pokemonAutoRole;
    const subFormMetaDesc =
      genre === 'different_life' && normalizedDifferentLifeProfile
        ? `${normalizedDifferentLifeProfile.gender}, sinh ${normalizedDifferentLifeProfile.birthDate} (${normalizedDifferentLifeProfile.hometown}) · ${normalizedDifferentLifeProfile.schoolOrCompany} (${normalizedDifferentLifeProfile.gradeOrRank}) · Ngoại hình: ${normalizedDifferentLifeProfile.appearance} · Kinh tế: ${normalizedDifferentLifeProfile.familyEconomy}`
        : genre === 'webnovel' && normalizedWebnovelProfile
          ? `Họ tên thật: ${normalizedWebnovelProfile.fullName} · Nền tảng: ${normalizedWebnovelProfile.platform} · Tiểu thuyết: 《${normalizedWebnovelProfile.novelTitle}》 · ${normalizedWebnovelProfile.appearance}`
          : genre === 'tycoon' && normalizedTycoonProfile
            ? `Chế độ: ${normalizedTycoonProfile.mode === 'system' ? 'Hệ Thống Dắt Mối' : 'Thực Chiến'} · Xuất thân: ${normalizedTycoonProfile.originLabel} · Chiến trường: ${normalizedTycoonProfile.city} (${normalizedTycoonProfile.startYear}) · Tổ chức: ${normalizedTycoonProfile.companyName}`
            : genre === 'sandbox_god' && normalizedSandboxGodProfile
              ? `Giai đoạn: ${getSandboxGodStagePreset(normalizedSandboxGodProfile.stageId).label} · Đại Sa Bàn: ${normalizedSandboxGodProfile.sandboxName} (Gia tốc ${normalizedSandboxGodProfile.timeSpeed}) · Vốn thực tế: ¥${normalizedSandboxGodProfile.startingCashRmb.toLocaleString('en-US')} tệ · Tài sản: ${normalizedSandboxGodProfile.realAssetsNote}`
              : genre === 'beast_tamer' && normalizedBeastTamerProfile
                ? `Vai trò: ${normalizedBeastTamerProfile.tamerRole === 'beast' ? `Dị Thú Bản Thể (${normalizedBeastTamerProfile.beastContractStatus === 'contracted' ? `Khế ước · ${normalizedBeastTamerProfile.masterName || 'Chủ nhân'}` : 'Hoang dã tự do'})` : 'Ngự Thú Sư'} · Đổ bộ: ${normalizedBeastTamerProfile.locationName} (${normalizedBeastTamerProfile.locationZone}) · Hệ ${normalizedBeastTamerProfile.spiritAffinity} · Thiên phú: ${normalizedBeastTamerProfile.talent} · Huyết mạch: ${normalizedBeastTamerProfile.bloodline}`
                : genre === 'scifi' && normalizedCyberpunkProfile
                ? `${normalizedCyberpunkProfile.gender} · Xuất thân: ${normalizedCyberpunkProfile.originLabel} · Tầng: ${normalizedCyberpunkProfile.districtTier} · Cấy ghép khởi đầu: ${normalizedCyberpunkProfile.starterCyberwareName} · ${normalizedCyberpunkProfile.appearance}`
                : genre === 'apocalypse' && normalizedApocalypseProfile
                  ? `${normalizedApocalypseProfile.gender}, ${normalizedApocalypseProfile.age} tuổi · Gia cảnh: ${normalizedApocalypseProfile.familyLabel} · Lối vào: ${normalizedApocalypseProfile.entryName} · Bàn Tay Vàng: ${normalizedApocalypseProfile.goldenFinger}`
                  : '';
    const effectiveMcDesc =
      mcDescription.trim() && subFormMetaDesc
        ? `${mcDescription.trim()} | ${subFormMetaDesc}`
        : mcDescription.trim() || subFormMetaDesc;

    const effectiveOpeningScenario =
      genre === 'scifi' &&
      normalizedCyberpunkProfile &&
      !openingScenario.trim()
        ? buildCyberpunkNoirOpeningScenario(normalizedCyberpunkProfile)
        : pokemonAutoOpening;

    const effectiveClockYear =
      genre === 'different_life' && normalizedDifferentLifeProfile
        ? normalizedDifferentLifeProfile.startYear
        : genre === 'tycoon' && normalizedTycoonProfile
          ? normalizedTycoonProfile.startYear
          : clockYear;
    const effectiveClockMonth =
      genre === 'different_life' && normalizedDifferentLifeProfile
        ? normalizedDifferentLifeProfile.startMonth
        : clockMonth;
    const effectiveClockDay =
      genre === 'different_life' && normalizedDifferentLifeProfile
        ? normalizedDifferentLifeProfile.startDay
        : clockDay;

    const payload: WorldSetupPayload = {
      worldName: cleanWorldName,
      genre,
      genreLabel: currentPreset.label,
      ...(includeShowbizData && mcRegion ? { region: mcRegion } : {}),
      setting: pokemonAutoSetting,
      rules: rules.trim(),
      atmosphere: atmosphere.trim(),
      dramaLevel,
      startClock: {
        year: effectiveClockYear,
        month: effectiveClockMonth,
        day: effectiveClockDay,
        hour: clockHour,
        minute: clockMinute,
        eraLabel: eraLabel.trim(),
        autoAdvance: clockAutoAdvance,
      },
      mc: {
        name: effectiveMcName,
        pronoun: mcPronoun.trim(),
        ...(effectiveMcGender ? { gender: effectiveMcGender } : {}),
        ...(effectiveMcAge ? { age: effectiveMcAge } : {}),
        ...(cleanHandle ? { handle: cleanHandle } : {}),
        role: effectiveMcRole,
        description: effectiveMcDesc,
        ...(mcPersonalRules.trim()
          ? { personalRules: mcPersonalRules.trim() }
          : {}),
        ...(pokemonAutoBackstory ? { backstory: pokemonAutoBackstory } : {}),
        ...(mcInitialRelationships.trim()
          ? { initialRelationships: mcInitialRelationships.trim() }
          : {}),
        ...(mcAvatarData.trim() ? { avatarData: mcAvatarData.trim() } : {}),
        ...(includeShowbizData && mcRegion ? { region: mcRegion } : {}),
        ...(includeShowbizData && mcStartingStats
          ? { startingStats: mcStartingStats }
          : {}),
        ...(hasAssets ? { assets: normalizedAssets } : {}),
        absentAtStart: mcAbsentAtStart,
      },
      npcs,
      syncPortraitsAndStates,
      openingScenario: effectiveOpeningScenario,
      launchMode,
      ...(genre === 'ancient' && enableMartialSystem
        ? { enableMartialSystem: true }
        : {}),
      ...(lorebookEntries.length > 0 ? { lorebook: lorebookEntries } : {}),
      ...(normalizedPokemonStarter ? { pokemonStarter: normalizedPokemonStarter } : {}),
      ...(genre === 'apocalypse' ? { apocalypseSubMode } : {}),
      ...(normalizedApocalypseProfile
        ? { apocalypseProfile: normalizedApocalypseProfile }
        : {}),
      ...(normalizedDifferentLifeProfile
        ? { differentLifeProfile: normalizedDifferentLifeProfile }
        : {}),
      ...(normalizedCyberpunkProfile
        ? { cyberpunkProfile: normalizedCyberpunkProfile }
        : {}),
      ...(normalizedWebnovelProfile
        ? { webnovelProfile: normalizedWebnovelProfile }
        : {}),
      ...(normalizedTycoonProfile
        ? { tycoonProfile: normalizedTycoonProfile }
        : {}),
      ...(normalizedSandboxGodProfile
        ? { sandboxGodProfile: normalizedSandboxGodProfile }
        : {}),
      ...(normalizedBeastTamerProfile
        ? { beastTamerProfile: normalizedBeastTamerProfile }
        : {}),
      ...(genre === 'xuanhuan' ? { douluoEra } : {}),
    };

    onStartConfiguredWorld(payload);
  };

  const detectedCultivationKind = useMemo(
    () =>
      detectCultivationSystemKind({
        genre,
        genreLabel: currentPreset.label,
        worldName,
        setting,
        rules,
        mcRole,
        mcDesc: mcDescription,
        openingScenario,
        enableMartialSystem: genre === 'ancient' ? enableMartialSystem : false,
      }),
    [
      currentPreset.label,
      enableMartialSystem,
      genre,
      mcDescription,
      mcRole,
      openingScenario,
      rules,
      setting,
      worldName,
    ],
  );

  const dramaSummaryLabel =
    DRAMA_LEVEL_OPTIONS.find((d) => d.id === dramaLevel)?.label || 'Cân bằng';

  const mcSummaryText = mcAbsentAtStart
    ? 'Không có mặt từ đầu · Tập trung dàn NPC'
    : mcName.trim()
      ? `${mcName.trim()}${mcRole.trim() ? ` · ${mcRole.trim()}` : ''}`
      : 'Để trống (AI tự linh hoạt)';

  const npcSummaryText =
    npcs.length > 0
      ? `${npcs.length} nhân vật${syncPortraitsAndStates ? ' · Đồng bộ Ảnh & Trạng thái' : ''}`
      : 'Chưa thêm · AI tự giới thiệu theo diễn biến';

  const lorebookSummaryText =
    lorebookEntries.length > 0
      ? `${lorebookEntries.length} mục · ${lorebookEntries.filter((e) => e.enabled).length} đang bật`
      : 'Tùy chọn · Hỗ trợ nhập JSON Lorebook SillyTavern';

  const openingSummaryText =
    launchMode === 'ai_opening'
      ? openingScenario.trim()
        ? 'AI viết mở màn từ tình huống đã nhập'
        : 'AI tự viết cảnh mở màn từ bối cảnh'
      : 'Vào thẳng trang truyện (tự nhập lượt đầu)';

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('lobby')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/[0.055] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4 text-slate-300" />
            <span>Sảnh</span>
          </button>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-50 sm:text-lg">
              Khởi tạo thế giới mới
            </h1>
            <p className="text-xs text-slate-400">
              Dựng bối cảnh, mốc thời gian, nhân vật và tình huống mở màn
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartBlankSession}
          title="Mở ngay trang truyện trống mà không điền biểu mẫu"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white/[0.055] px-3 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] whitespace-nowrap"
        >
          <FilePlus2 className="h-3.5 w-3.5 text-sky-300" />
          <span>Vào trang trống</span>
        </button>
      </div>

      {/* Block 1: AI Worldbuilder (Short idea or Full detailed world prompt up to 12,000 chars) */}
      <div className="rounded-2xl bg-[#162032]/88 p-4 sm:p-5 ring-1 ring-white/[0.08] shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)] backdrop-blur-md">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 shrink-0 text-sky-300" />
            <h2 className="text-sm font-bold text-slate-50">
              AI dựng nhanh từ ý tưởng / thiết lập chi tiết
            </h2>
          </div>
          {!hasProxyConfigured && (
            <button
              type="button"
              onClick={() => onNavigate('config')}
              className="text-xs font-semibold text-amber-300 underline decoration-amber-400/40 underline-offset-2 hover:text-amber-200 whitespace-nowrap"
            >
              Chưa cài Proxy
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="relative">
            <textarea
              value={ideaInput}
              maxLength={WORLD_SETUP_IDEA_MAX_CHARS}
              rows={ideaExpanded ? 11 : 4}
              onChange={(e) =>
                setIdeaInput(e.target.value.slice(0, WORLD_SETUP_IDEA_MAX_CHARS))
              }
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isGeneratingWorld) {
                  e.preventDefault();
                  void handleAiGenerateWorld();
                }
              }}
              placeholder='Nhập ý tưởng ngắn hoặc dán trọn bộ thiết lập thế giới (nhiều dòng thời gian, bản đồ địa lý, môn phái, cảnh giới, luật chơi, xuất thân MC...). Kéo góc dưới để giãn khung.'
              className={`w-full resize-y rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20 ${
                ideaExpanded ? 'min-h-[240px]' : 'min-h-[108px]'
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`tabular-nums font-medium ${
                  ideaInput.length >= WORLD_SETUP_IDEA_MAX_CHARS - 200
                    ? 'text-amber-300'
                    : 'text-slate-400'
                }`}
              >
                {ideaInput.length.toLocaleString('vi-VN')} /{' '}
                {WORLD_SETUP_IDEA_MAX_CHARS.toLocaleString('vi-VN')} ký tự
              </span>
              <button
                type="button"
                onClick={() => setIdeaExpanded((v) => !v)}
                className="inline-flex min-h-[26px] items-center gap-1 rounded-lg bg-white/[0.05] px-2 text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.1] hover:text-white"
              >
                {ideaExpanded ? (
                  <>
                    <ChevronUp className="h-3 w-3" />
                    <span>Thu gọn khung</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3" />
                    <span>Mở rộng khung</span>
                  </>
                )}
              </button>
              {ideaInput.length > 0 && !isGeneratingWorld && (
                <button
                  type="button"
                  onClick={() => setIdeaInput('')}
                  className="inline-flex min-h-[26px] items-center gap-1 rounded-lg bg-white/[0.04] px-2 text-[11px] text-slate-400 hover:bg-white/[0.09] hover:text-slate-200"
                >
                  <X className="h-3 w-3" />
                  <span>Xóa</span>
                </button>
              )}
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              {isGeneratingWorld ? (
                <button
                  type="button"
                  onClick={handleCancelAiGenerate}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500/16 px-4 text-xs font-semibold text-rose-200 ring-1 ring-inset ring-rose-400/32 transition-all hover:bg-rose-500/24 sm:flex-none whitespace-nowrap"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang dựng · Hủy</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleAiGenerateWorld()}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-4 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(14,165,233,0.45)] transition-all hover:from-sky-400 hover:to-blue-500 active:scale-[0.985] sm:flex-none whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 text-sky-100" />
                  <span>AI dựng thế giới</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleApplyStarterTemplate}
                disabled={isGeneratingWorld}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-white/[0.055] px-3.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.98] disabled:opacity-50 whitespace-nowrap"
              >
                Điền mẫu
              </button>
            </div>
          </div>
        </div>

        {/* Clickable quick idea suggestions */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 mr-0.5">Gợi ý:</span>
          {currentPreset.quickIdeas.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setIdeaInput(idea)}
              className="rounded-lg bg-white/[0.045] px-2.5 py-1 text-[11px] text-slate-300 ring-1 ring-inset ring-white/[0.07] transition-colors hover:bg-sky-500/14 hover:text-sky-100 hover:ring-sky-400/30"
            >
              {idea}
            </button>
          ))}
        </div>

        {aiStatusNote && (
          <div
            className={`mt-3 flex items-start justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs ring-1 ring-inset ${
              aiStatusNote.isErr
                ? 'bg-rose-500/12 text-rose-100 ring-rose-400/30'
                : 'bg-emerald-500/12 text-emerald-100 ring-emerald-400/28'
            }`}
          >
            <span className="leading-relaxed">{aiStatusNote.text}</span>
            <button
              type="button"
              onClick={() => setAiStatusNote(null)}
              aria-label="Đóng thông báo"
              className="shrink-0 rounded-lg p-0.5 hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Block 2: Core World Information (always visible) */}
      <div className="space-y-4 rounded-2xl bg-[#162032]/88 p-4 sm:p-5 ring-1 ring-white/[0.08] shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)] backdrop-blur-md">
        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-50">
              <Compass className="h-4 w-4 text-sky-300" />
              <span>Kiểu thế giới / Thể loại</span>
            </label>
            <span className="text-[11px] text-slate-400">
              {currentPreset.shortDesc}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {WORLD_GENRE_PRESETS.map((item) => {
              const active = item.id === genre;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectGenre(item.id)}
                  className={`flex min-h-[56px] flex-col items-start justify-center rounded-xl px-3 py-2 text-left ring-1 ring-inset transition-all active:scale-[0.985] ${
                    active
                      ? 'bg-sky-500/18 text-sky-50 ring-sky-400/50 shadow-[0_6px_16px_-8px_rgba(14,165,233,0.45)]'
                      : 'bg-white/[0.04] text-slate-200 ring-white/[0.07] hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="text-xs font-semibold leading-snug">
                    {item.label}
                  </span>
                  <span
                    className={`mt-0.5 line-clamp-1 text-[11px] ${
                      active ? 'text-sky-200/90' : 'text-slate-400'
                    }`}
                  >
                    {item.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Automatic Cultivation / Martial Arts notice ONLY for Tiên Hiệp, Huyền Huyễn, or Cổ đại (Kiếm Hiệp) */}
          {(detectedCultivationKind || genre === 'ancient') && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0e1625]/75 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-white/[0.07]">
              <div className="min-w-0">
                {detectedCultivationKind ? (
                  <>
                    <div className="font-semibold text-amber-200">
                      Tự khởi tạo Hồ sơ{' '}
                      {CULTIVATION_SYSTEM_META[detectedCultivationKind].label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      Gồm Cảnh giới,{' '}
                      {
                        CULTIVATION_SYSTEM_META[detectedCultivationKind]
                          .techniqueSectionLabel
                      }{' '}
                      &amp;{' '}
                      {CULTIVATION_SYSTEM_META[detectedCultivationKind].bagName}{' '}
                      tự tăng theo đồng hồ truyện.
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-semibold text-slate-200">
                      Bối cảnh Cổ đại — Tùy chọn Võ học Kiếm Hiệp
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      Bật nếu muốn tự tạo Cảnh giới nội công, Kiếm pháp &amp;
                      Hành trang giang hồ.
                    </div>
                  </>
                )}
              </div>

              {genre === 'ancient' && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={
                    enableMartialSystem || detectedCultivationKind === 'wuxia'
                  }
                  onClick={() => {
                    const nextMartial = !enableMartialSystem;
                    setEnableMartialSystem(nextMartial);
                    onSyncGenreProseStyle?.({
                      genre: 'ancient',
                      enableMartialSystem: nextMartial,
                    });
                  }}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold ring-1 ring-inset transition-colors whitespace-nowrap shrink-0 ${
                    enableMartialSystem || detectedCultivationKind === 'wuxia'
                      ? 'bg-amber-500/16 text-amber-100 ring-amber-400/35'
                      : 'bg-white/[0.05] text-slate-300 ring-white/[0.09] hover:bg-white/[0.09]'
                  }`}
                >
                  <span>
                    Kiếm Hiệp:{' '}
                    {enableMartialSystem || detectedCultivationKind === 'wuxia'
                      ? 'Bật'
                      : 'Tắt'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Built-in Tu Tiên / Huyền Huyễn Lorebook + Ngọc Giản Tu Chân MVU notice */}
          {genre === 'xianxia' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0d1f1d]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-teal-400/35">
              <div className="min-w-0">
                <div className="font-semibold text-teal-200">
                  Đã nhúng sẵn Từ điển Tu Tiên / Huyền Huyễn ({TU_TIEN_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Ngọc Giản Tu Chân
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt Cửu Đại Cảnh Giới Phàm → Tiên Đế, Linh Căn, Thể Chất, Dị Hỏa, Thọ Nguyên, Thiên Cơ Bảng, 16 Linh Khí Bí Thuật &amp; Hệ Thống Xuyên Không. Bạn vẫn có thể nạp thêm file JSON Lorebook ngoài bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-teal-500/18 px-2.5 text-[11px] font-semibold text-teal-100 ring-1 ring-inset ring-teal-400/40 transition-colors hover:bg-teal-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in One Piece Lorebook + World Economic Journal MVU notice */}
          {genre === 'one_piece' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0e1625]/80 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-sky-400/28">
              <div className="min-w-0">
                <div className="font-semibold text-sky-200">
                  Đã nhúng sẵn Lorebook One Piece ({ONE_PIECE_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Thời Báo Kinh Tế Thế Giới
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                  Tự kích hoạt đầy đủ Từ điển Đại Hải Trình (Trái Ác Quỷ, Haki, Tứ Hoàng, Đảo &amp; Nhân vật) theo từ khóa. Bạn vẫn có thể nhập thêm file Lorebook JSON riêng ở mục bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/16 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/25 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in HK Triad 80-90 Lorebook + Hong Kong Triad MVU notice */}
          {genre === 'hong_kong' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1a1118]/85 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-rose-400/30">
              <div className="min-w-0">
                <div className="font-semibold text-rose-200">
                  Đã nhúng sẵn Lorebook Giang Hồ Hồng Kông 80–90 ({HK_TRIAD_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Cổ Hoặc Tử
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt Hội Tam Hoàng (Tân Nghĩa An, 14K, Hòa Thắng Hòa, Thủy Phòng, Đại Quyển Bang), địa bàn HK–Ma Cao, vũ khí, xe cộ &amp; dàn mỹ nhân thập niên 80–90. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng ở mục bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-rose-500/18 px-2.5 text-[11px] font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/35 transition-colors hover:bg-rose-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in LoL Esports 2026 Lorebook (Player & Head Coach) notice */}
          {genre === 'esports' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0c1629]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-sky-400/30">
              <div className="min-w-0">
                <div className="font-semibold text-sky-200">
                  Đã nhúng sẵn Lorebook LoL Esports 2026 ({ESPORTS_BUILTIN_LOREBOOK_META.entryCount} mục) · Tuyển Thủ &amp; Head Coach
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt đầy đủ mùa giải 2026: LCK, LPL, LEC, LCP/VCS, LCS, CBLOL, Fearless Draft, First Stand · MSI 2026 (HLE) · CKTG 2026 (BLG), cùng bảng MVU 5v5 có ảnh tướng LMHT. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-sky-500/18 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 transition-colors hover:bg-sky-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Court Intrigue & Beauty Board Lorebook notice */}
          {genre === 'court_intrigue' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1c1311]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-amber-400/30">
              <div className="min-w-0">
                <div className="font-semibold text-amber-200">
                  Đã nhúng sẵn Lorebook Quyền Mưu &amp; Mỹ Nhân Bảng ({COURT_INTRIGUE_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Cung Đấu
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-stone-300/90">
                  Tự kích hoạt 4 nhóm Mỹ Nhân Bảng (Mẫu Nghi, Khuynh Quốc, Thanh Lan, Dị Vực Tài Nữ), thang phẩm hàm – tước vị, sản nghiệp &amp; mưu lược cổ phong thanh nhã. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/35 transition-colors hover:bg-amber-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Đông Kinh Mộng Hoa Lục (Bắc Tống 1124) Lorebook & Sổ Hành Tung notice */}
          {genre === 'dong_kinh' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#221712]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-[#b79b5c]/45">
              <div className="min-w-0">
                <div className="font-semibold text-[#f3d9a4]">
                  Đã nhúng sẵn Lorebook Đông Kinh Mộng Hoa Lục ({DONG_KINH_BUILTIN_LOREBOOK_META.entryCount} mục) · Cảnh mở màn cầu Kim Lương &amp; Sổ Hành Tung
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-stone-300/90">
                  Khởi tạo trực tiếp vào sáng sớm canh năm ngày 15 tháng Hai năm Tuyên Hòa thứ sáu (1124) cùng Yến Nhi, Mạnh Nguyên Lão, 2.400 văn tiền mặt và bảng MVU 7 nhóm biến cổ phong. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-[#9e2b25]/25 px-2.5 text-[11px] font-semibold text-[#fbe9c8] ring-1 ring-inset ring-[#b79b5c]/45 transition-colors hover:bg-[#9e2b25]/40 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Hunter & Urban Jujutsu V2 Lorebook notice */}
          {genre === 'hunter_jujutsu' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#131126]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-violet-400/35">
              <div className="min-w-0">
                <div className="font-semibold text-violet-200">
                  Đã nhúng sẵn Lorebook Thợ Săn &amp; Chú Thuật Đô Thị V2 ({HUNTER_JUJUTSU_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Chú Thuật
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt quy tắc sáng tạo thuật thức tự chế 3 tầng, 4 hệ thuật thức mẫu, Hắc Thiểm / Khế Ước Ràng Buộc / Triển Khai Lãnh Địa, kho Ma Cụ Đặc Cấp và 5 thế lực ngầm &amp; chính thống. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-violet-500/18 px-2.5 text-[11px] font-semibold text-violet-100 ring-1 ring-inset ring-violet-400/40 transition-colors hover:bg-violet-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Showbiz & Real Stars Lorebook notice */}
          {genre === 'showbiz' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1b1224]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-fuchsia-400/35">
              <div className="min-w-0">
                <div className="font-semibold text-fuchsia-200">
                  Đã nhúng sẵn Lorebook Showbiz &amp; Creator Đời Thật ({SHOWBIZ_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Showbiz
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt quy tắc dùng 100% sao đời thật (US-UK, K-Pop, C-Biz, V-Pop/Rap Việt, Streamer/TikToker, Tiểu Hồng Thư, NBA/F1/Bóng đá), BXH Billboard/Melon/QQ, Fashion Week &amp; quy trình Drop Brand Streetwear. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-fuchsia-500/18 px-2.5 text-[11px] font-semibold text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/40 transition-colors hover:bg-fuchsia-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in EA SPORTS FC 26 World Football Lorebook notice */}
          {genre === 'football' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0c1d18]/90 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-emerald-400/35">
              <div className="min-w-0">
                <div className="font-semibold text-emerald-200">
                  Đã nhúng sẵn Lorebook EA SPORTS FC 26 ({FOOTBALL_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; Bảng HUD Cầu Thủ
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                  Tự kích hoạt đầy đủ 18 mục thế giới bóng đá đời thật 2026: Premier League, La Liga, Champions League, World Cup 48 đội, FIFA Days, Fabrizio Romano, Nike/Adidas, hệ thống OVR/XP/Sharpness, PlayStyles+, FC IQ Roles &amp; khóa 100% chế tên giả.
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenSections((prev) => ({ ...prev, lorebook: true }))
                }
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500/18 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/28 whitespace-nowrap"
              >
                <BookMarked className="h-3.5 w-3.5" />
                <span>Xem Lorebook</span>
              </button>
            </div>
          )}

          {/* Built-in Theo Đuổi Ước Mơ Tại Khởi Điểm 1.3 (Văn Học Mạng) Setup Form */}
          {genre === 'webnovel' && (
            <WebnovelSetupForm
              profile={webnovelProfile}
              activeLoreCount={
                lorebookEntries.filter(
                  (e) =>
                    e.id.startsWith(WEBNOVEL_BUILTIN_ENTRY_PREFIX) && e.enabled,
                ).length
              }
              onChange={(next) => {
                setWebnovelProfile(next);
                if (next.penName.trim() || next.fullName.trim()) {
                  setMcName(next.penName.trim() || next.fullName.trim());
                }
                setMcRole(`Tác giả ${next.platform} · ${next.novelGenre}`);
                setMcGender(next.gender);
                setMcAge(String(next.age));
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Thương Trường · Đế Chế Tài Chính & Công Nghệ Setup Form */}
          {genre === 'tycoon' && (
            <div className="mt-3 space-y-3 rounded-2xl border border-amber-400/30 bg-[#0d1524]/95 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-amber-200">
                    Cấu Hình Khởi Nghiệp · Thương Trường &amp; Đế Chế Tài Chính
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {
                      lorebookEntries.filter(
                        (e) =>
                          e.id.startsWith(TYCOON_BUILTIN_ENTRY_PREFIX) && e.enabled,
                      ).length
                    }
                    /10 mục Lorebook đang bật{' '}
                    {tycoonProfile.mode === 'system'
                      ? '(Đã mở UID 3: Hệ Thống Dắt Mối)'
                      : '(Chế độ Thực Chiến · Tắt UID 3)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/28 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Xem Lorebook</span>
                </button>
              </div>

              {/* 2 Independent Play Modes */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  1. Chọn Chế Độ Chơi
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TYCOON_MODE_OPTIONS.map((opt) => {
                    const active = tycoonProfile.mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setTycoonProfile((prev) => ({ ...prev, mode: opt.id }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? opt.id === 'system'
                              ? 'bg-amber-500/18 text-amber-100 ring-amber-400/60'
                              : 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-bold">{opt.label}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold">
                            {opt.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4 Starting Origins */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  2. Xuất Thân &amp; Vốn Khởi Đầu
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TYCOON_ORIGIN_PRESETS.map((origin) => {
                    const active = tycoonProfile.originId === origin.id;
                    return (
                      <button
                        key={origin.id}
                        type="button"
                        onClick={() => {
                          const preset = getTycoonOriginPreset(origin.id);
                          setTycoonProfile((prev) => ({
                            ...prev,
                            originId: preset.id,
                            originLabel: preset.label,
                            companyName: preset.defaultCompanyName,
                            identityTitle: preset.defaultIdentityTitle,
                          }));
                          setMcRole(
                            `${preset.defaultIdentityTitle} · ${preset.defaultCompanyName}`,
                          );
                        }}
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-sky-500/18 text-sky-100 ring-sky-400/55'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-semibold">{origin.label}</span>
                          <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                            {origin.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed text-slate-400">
                          {origin.shortDesc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* City, Year, Company & Identity */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    3. Chiến Trường Khởi Đầu
                  </label>
                  <select
                    value={tycoonProfile.city}
                    onChange={(e) =>
                      setTycoonProfile((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#0b111e] px-3 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
                  >
                    {TYCOON_CITY_OPTIONS.map((cityName) => (
                      <option key={cityName} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    4. Năm Khởi Đầu (Sóng Vàng Công Nghệ)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <div className="flex flex-wrap gap-1">
                      {TYCOON_YEAR_PRESETS.map((yr) => {
                        const active = tycoonProfile.startYear === yr;
                        return (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => {
                              setTycoonProfile((prev) => ({
                                ...prev,
                                startYear: yr,
                              }));
                              setClockYear(yr);
                              setClockTouched(true);
                            }}
                            className={`min-h-[36px] rounded-lg px-2.5 text-[11px] font-bold ring-1 ring-inset tabular-nums ${
                              active
                                ? 'bg-amber-500/22 text-amber-100 ring-amber-400/55'
                                : 'bg-white/[0.04] text-slate-300 ring-white/[0.08] hover:bg-white/[0.08]'
                            }`}
                          >
                            {yr}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="number"
                      min={1980}
                      max={2050}
                      value={tycoonProfile.startYear}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10);
                        if (!Number.isFinite(parsed)) return;
                        const clamped = Math.min(2050, Math.max(1980, parsed));
                        setTycoonProfile((prev) => ({
                          ...prev,
                          startYear: clamped,
                        }));
                        setClockYear(clamped);
                        setClockTouched(true);
                      }}
                      className="min-h-[36px] w-20 rounded-lg border border-white/[0.1] bg-[#0b111e] px-2 text-center text-xs font-semibold text-slate-100 tabular-nums focus:border-amber-400/70 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Tên Công ty / Quỹ riêng
                  </label>
                  <input
                    type="text"
                    value={tycoonProfile.companyName || ''}
                    onChange={(e) =>
                      setTycoonProfile((prev) => ({
                        ...prev,
                        companyName: e.target.value,
                      }))
                    }
                    placeholder="VD: Aetheris Labs / Apex Capital..."
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#0b111e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Chức danh ban đầu
                  </label>
                  <input
                    type="text"
                    value={tycoonProfile.identityTitle || ''}
                    onChange={(e) =>
                      setTycoonProfile((prev) => ({
                        ...prev,
                        identityTitle: e.target.value,
                      }))
                    }
                    placeholder="VD: Founder & CEO / Managing Partner..."
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#0b111e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Built-in Chăn Nuôi Toàn Nhân Loại · Sa Bàn Sáng Thế Setup Form */}
          {genre === 'sandbox_god' && (
            <div className="mt-3 space-y-3 rounded-2xl border border-emerald-400/30 bg-[#081512]/95 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-emerald-200">
                    Cấu Hình Sáng Thế Sa Bàn &amp; Trùng Sào Phó Não
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {
                      lorebookEntries.filter(
                        (e) =>
                          e.id.startsWith(SANDBOX_GOD_BUILTIN_ENTRY_PREFIX) &&
                          e.enabled,
                      ).length
                    }
                    /7 mục Lorebook đang bật (Giới hạn 5 Slot Gene · Thang Cấp 1–12)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500/18 px-2.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/28 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Xem Lorebook</span>
                </button>
              </div>

              {/* 3 Starting Stages */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  1. Chọn Giai Đoạn Khởi Đầu
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {SANDBOX_GOD_STAGE_PRESETS.map((stage) => {
                    const active = sandboxGodProfile.stageId === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() =>
                          setSandboxGodProfile((prev) => ({
                            ...prev,
                            stageId: stage.id,
                          }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-emerald-500/18 text-emerald-100 ring-emerald-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-bold">{stage.label}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                            {stage.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {stage.shortDesc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Time Acceleration Modes */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  2. Chế Độ Gia Tốc Thời Gian Sa Bàn
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {SANDBOX_GOD_TIME_SPEED_OPTIONS.map((opt) => {
                    const active = sandboxGodProfile.timeSpeed === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setSandboxGodProfile((prev) => ({
                            ...prev,
                            timeSpeed: opt.id,
                          }))
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-cyan-500/18 text-cyan-100 ring-cyan-400/55'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span className="font-bold">{opt.shortBadge}</span>
                          <span className="text-[10px] opacity-80">
                            {opt.id}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-snug text-slate-400">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sandbox Name & Real-life Capital */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    3. Tên Đại Sa Bàn
                  </label>
                  <input
                    type="text"
                    value={sandboxGodProfile.sandboxName}
                    onChange={(e) =>
                      setSandboxGodProfile((prev) => ({
                        ...prev,
                        sandboxName: e.target.value,
                      }))
                    }
                    placeholder="VD: Đại Sa Bàn Khởi Nguyên"
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#07110e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    4. Tiền mặt thực tế ban đầu (¥ tệ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={sandboxGodProfile.startingCashRmb}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setSandboxGodProfile((prev) => ({
                        ...prev,
                        startingCashRmb: Number.isFinite(val)
                          ? Math.max(0, val)
                          : SANDBOX_GOD_DEFAULT_CASH_RMB,
                      }));
                    }}
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#07110e] px-3 text-xs text-slate-100 tabular-nums focus:border-emerald-400/70 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  5. Bất động sản &amp; Tài sản thực tế (Đồng Thành)
                </label>
                <input
                  type="text"
                  value={sandboxGodProfile.realAssetsNote}
                  onChange={(e) =>
                    setSandboxGodProfile((prev) => ({
                      ...prev,
                      realAssetsNote: e.target.value,
                    }))
                  }
                  placeholder={SANDBOX_GOD_DEFAULT_ASSETS_NOTE}
                  className="min-h-[38px] w-full rounded-xl border border-white/[0.1] bg-[#07110e] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Built-in Ngự Thú Sư · Ngự Thú Đại Lục Setup Form */}
          {genre === 'beast_tamer' && (
            <div className="mt-3 space-y-3 rounded-2xl border border-cyan-400/30 bg-[#07121a]/95 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-cyan-200">
                    Cấu Hình Ngự Thú Đại Lục &amp; Hệ Thống Minh Kính
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {
                      lorebookEntries.filter(
                        (e) =>
                          e.id.startsWith(BEAST_TAMER_BUILTIN_ENTRY_PREFIX) &&
                          e.enabled,
                      ).length
                    }
                    /{BEAST_TAMER_BUILTIN_LOREBOOK_META.entryCount} mục Lorebook đang bật (Kỷ Nguyên Sinh Tồn · Năm 30001)
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setBeastTamerProfile((prev) => rollBeastTamerProfile(prev))
                    }
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/20 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/45 transition-colors hover:bg-amber-500/30 whitespace-nowrap"
                  >
                    <Dices className="h-3.5 w-3.5" />
                    <span>Roll ngẫu nhiên</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSections((prev) => ({ ...prev, lorebook: true }))
                    }
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500/18 px-2.5 text-[11px] font-semibold text-cyan-100 ring-1 ring-inset ring-cyan-400/40 transition-colors hover:bg-cyan-500/28 whitespace-nowrap"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    <span>Xem Lorebook</span>
                  </button>
                </div>
              </div>

              {/* 1. Body Role (Tamer vs Beast) */}
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-300">
                  1. Chọn Vai Trò Thể Xác
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BEAST_TAMER_ROLE_OPTIONS.map((opt) => {
                    const active = beastTamerProfile.tamerRole === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setBeastTamerProfile((prev) => {
                            const nextProf =
                              opt.id === 'beast'
                                ? BEAST_TAMER_BEAST_IDENTITIES.includes(prev.profession)
                                  ? prev.profession
                                  : BEAST_TAMER_BEAST_IDENTITIES[0]
                                : BEAST_TAMER_HUMAN_PROFESSIONS.includes(prev.profession)
                                  ? prev.profession
                                  : BEAST_TAMER_HUMAN_PROFESSIONS[0];
                            const nextTalent =
                              opt.id === 'beast'
                                ? prev.talent.startsWith('Tự Thân Minh Giám')
                                  ? prev.talent
                                  : `Tự Thân Minh Giám · ${BEAST_TAMER_TALENTS[0]}`
                                : prev.talent.replace(/^Tự Thân Minh Giám\s*·\s*/i, '') ||
                                  BEAST_TAMER_TALENTS[0];
                            return {
                              ...prev,
                              tamerRole: opt.id,
                              profession: nextProf,
                              talent: nextTalent,
                            };
                          })
                        }
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${
                          active
                            ? opt.id === 'beast'
                              ? 'bg-fuchsia-500/18 text-fuchsia-100 ring-fuchsia-400/60'
                              : 'bg-cyan-500/18 text-cyan-100 ring-cyan-400/60'
                            : 'bg-white/[0.03] text-slate-300 ring-white/[0.08] hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-bold">{opt.label}</span>
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200">
                            {opt.badge}
                          </span>
                        </div>
                        <span className="mt-1 text-[11px] leading-relaxed opacity-85">
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Extra Contract Status when playing Beast role */}
              {beastTamerProfile.tamerRole === 'beast' && (
                <div className="rounded-xl border border-fuchsia-400/25 bg-fuchsia-500/[0.07] p-2.5 space-y-2">
                  <div className="text-[11px] font-semibold text-fuchsia-200">
                    Trạng Thái Khế Ước Bản Thể Dị Thú
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          beastContractStatus: 'wild',
                        }))
                      }
                      className={`rounded-lg px-2.5 py-2 text-left text-[11px] ring-1 ring-inset transition-all ${
                        beastTamerProfile.beastContractStatus === 'wild'
                          ? 'bg-fuchsia-500/25 font-bold text-white ring-fuchsia-400/60'
                          : 'bg-black/25 text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                      }`}
                    >
                      Hoang Dã tự do (Tự săn mồi tiến hóa)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          beastContractStatus: 'contracted',
                        }))
                      }
                      className={`rounded-lg px-2.5 py-2 text-left text-[11px] ring-1 ring-inset transition-all ${
                        beastTamerProfile.beastContractStatus === 'contracted'
                          ? 'bg-fuchsia-500/25 font-bold text-white ring-fuchsia-400/60'
                          : 'bg-black/25 text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                      }`}
                    >
                      Đã ký khế ước (Có Chủ nhân)
                    </button>
                  </div>

                  {beastTamerProfile.beastContractStatus === 'contracted' && (
                    <div>
                      <label className="mb-1 block text-[11px] text-fuchsia-200/90">
                        Tên Chủ Nhân Khế Ước (tùy chọn)
                      </label>
                      <input
                        type="text"
                        value={beastTamerProfile.masterName || ''}
                        onChange={(e) =>
                          setBeastTamerProfile((prev) => ({
                            ...prev,
                            masterName: e.target.value,
                          }))
                        }
                        placeholder="VD: Tiểu thư nhà Von Draco / Học viên Tinh Thần..."
                        className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#09121a] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-400/70 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* 2. Landing Location */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-300">
                  2. Địa Điểm Đổ Bộ Khởi Đầu
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BEAST_TAMER_LOCATION_GROUPS.map((grp) => {
                    const active = beastTamerProfile.locationZone === grp.zone;
                    return (
                      <button
                        key={grp.zone}
                        type="button"
                        onClick={() =>
                          setBeastTamerProfile((prev) => ({
                            ...prev,
                            locationZone: grp.zone,
                            locationName: grp.locations.includes(prev.locationName)
                              ? prev.locationName
                              : grp.locations[0],
                          }))
                        }
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-cyan-500/22 text-cyan-100 ring-cyan-400/55'
                            : 'bg-white/[0.03] text-slate-400 ring-white/[0.08] hover:bg-white/[0.06] hover:text-slate-200'
                        }`}
                      >
                        {grp.zone}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    BEAST_TAMER_LOCATION_GROUPS.find(
                      (g) => g.zone === beastTamerProfile.locationZone,
                    ) || BEAST_TAMER_LOCATION_GROUPS[0]
                  ).locations.map((loc) => {
                    const active = beastTamerProfile.locationName === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() =>
                          setBeastTamerProfile((prev) => ({
                            ...prev,
                            locationName: loc,
                          }))
                        }
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] ring-1 ring-inset transition-all ${
                          active
                            ? 'bg-emerald-500/20 font-semibold text-emerald-100 ring-emerald-400/50'
                            : 'bg-black/25 text-slate-300 ring-white/[0.08] hover:bg-white/[0.05]'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Profession, Element, Talent & Bloodline */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    3. Thân phận khởi đầu
                  </label>
                  <select
                    value={
                      (beastTamerProfile.tamerRole === 'beast'
                        ? BEAST_TAMER_BEAST_IDENTITIES
                        : BEAST_TAMER_HUMAN_PROFESSIONS
                      ).includes(beastTamerProfile.profession)
                        ? beastTamerProfile.profession
                        : '__custom__'
                    }
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          profession: e.target.value,
                        }));
                      }
                    }}
                    className="mb-1.5 min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-2.5 text-xs text-slate-100 focus:border-cyan-400/70 focus:outline-none"
                  >
                    {(beastTamerProfile.tamerRole === 'beast'
                      ? BEAST_TAMER_BEAST_IDENTITIES
                      : BEAST_TAMER_HUMAN_PROFESSIONS
                    ).map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value="__custom__">Tùy chỉnh bên dưới...</option>
                  </select>
                  <input
                    type="text"
                    value={beastTamerProfile.profession}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        profession: e.target.value,
                      }))
                    }
                    placeholder="Nhập thân phận khởi đầu..."
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    4. Hệ Hồn Hỏa / Nguyên Tố (17 Hệ)
                  </label>
                  <select
                    value={beastTamerProfile.spiritAffinity}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        spiritAffinity: e.target.value,
                      }))
                    }
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-2.5 text-xs text-slate-100 focus:border-cyan-400/70 focus:outline-none"
                  >
                    {BEAST_TAMER_ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        Hệ {el}
                      </option>
                    ))}
                  </select>

                  <label className="mb-1 mt-2 block text-[11px] font-semibold text-slate-300">
                    5. Huyết mạch mẫu nhanh (Cổ Long / Phượng Hoàng / Sói...)
                  </label>
                  <select
                    value={
                      BEAST_TAMER_BLOODLINES.some(
                        (b) => b.bloodline === beastTamerProfile.bloodline,
                      )
                        ? beastTamerProfile.bloodline
                        : '__custom__'
                    }
                    onChange={(e) => {
                      const found = BEAST_TAMER_BLOODLINES.find(
                        (b) => b.bloodline === e.target.value,
                      );
                      if (found) {
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          bloodline: found.bloodline,
                          starterPetSpecies: found.species,
                          starterPetName: found.defaultPetName,
                        }));
                      }
                    }}
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-2.5 text-xs text-slate-100 focus:border-cyan-400/70 focus:outline-none"
                  >
                    {BEAST_TAMER_BLOODLINES.map((b) => (
                      <option key={b.bloodline} value={b.bloodline}>
                        {b.species} · {b.bloodline}
                      </option>
                    ))}
                    <option value="__custom__">Huyết mạch tùy chỉnh...</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  6. Thiên Phú Linh Hồn
                </label>
                <input
                  type="text"
                  value={beastTamerProfile.talent}
                  onChange={(e) =>
                    setBeastTamerProfile((prev) => ({
                      ...prev,
                      talent: e.target.value,
                    }))
                  }
                  placeholder="VD: Lò Ấp Linh Hồn / Bàn Tay Thân Thiện..."
                  className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {beastTamerProfile.tamerRole === 'tamer' && (
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                      Tên Sủng thú khởi đầu
                    </label>
                    <input
                      type="text"
                      value={beastTamerProfile.starterPetName || ''}
                      onChange={(e) =>
                        setBeastTamerProfile((prev) => ({
                          ...prev,
                          starterPetName: e.target.value,
                        }))
                      }
                      placeholder="VD: Thanh Lân"
                      className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                    />
                  </div>
                )}

                <div
                  className={
                    beastTamerProfile.tamerRole === 'beast'
                      ? 'sm:col-span-2'
                      : ''
                  }
                >
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    {beastTamerProfile.tamerRole === 'beast'
                      ? 'Chủng tộc Dị Thú Bản Thể'
                      : 'Chủng tộc Sủng thú'}
                  </label>
                  <input
                    type="text"
                    value={beastTamerProfile.starterPetSpecies || ''}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        starterPetSpecies: e.target.value,
                      }))
                    }
                    placeholder="VD: Thủy Long Ấu Thú"
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Huyết mạch chi tiết
                  </label>
                  <input
                    type="text"
                    value={beastTamerProfile.bloodline}
                    onChange={(e) =>
                      setBeastTamerProfile((prev) => ({
                        ...prev,
                        bloodline: e.target.value,
                      }))
                    }
                    placeholder="VD: Cổ Long Tàn Huyết"
                    className="min-h-[36px] w-full rounded-xl border border-white/[0.1] bg-[#081520] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Built-in Cuộc Đời Khác Biệt v1.4 Interactive 4-Step Enrollment Form */}
          {genre === 'different_life' && (
            <DifferentLifeSetupForm
              profile={differentLifeProfile}
              activeLoreCount={
                lorebookEntries.filter((e) =>
                  e.id.startsWith('builtin_difflife_'),
                ).length
              }
              onChange={(next) => {
                setDifferentLifeProfile(next);
                if (next.fullName.trim()) setMcName(next.fullName);
                if (next.majorOrRole.trim()) {
                  setMcRole(`${next.lifeStage} · ${next.majorOrRole}`);
                }
                setClockYear(next.startYear);
                setClockMonth(next.startMonth);
                setClockDay(next.startDay);
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Cyberpunk 2099 Cyber-ID Setup Form */}
          {genre === 'scifi' && (
            <CyberpunkSetupForm
              profile={cyberpunkProfile}
              onChange={(next) => {
                setCyberpunkProfile(next);
                if (next.alias.trim()) setMcName(next.alias);
                setMcRole(`${next.originLabel} · ${next.districtTier}`);
              }}
              onApplyNoirOpening={(openingText) => {
                setOpeningScenario(openingText);
                setOpenSections((prev) => ({ ...prev, opening: true }));
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Apocalypse v3.1.3 Băng Phong Toàn Cầu Character Creation Form */}
          {genre === 'apocalypse' && (
            <ApocalypseCharacterForm
              profile={apocalypseProfile}
              onChange={(next) => {
                setApocalypseProfile(next);
                if (next.name.trim()) setMcName(next.name);
                if (next.occupation.trim()) setMcRole(next.occupation);
              }}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}

          {/* Built-in Douluo Dalu 3-Era Lorebook notice + 3-Era Quick Selector */}
          {genre === 'xuanhuan' && (
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#11172a]/92 px-3.5 py-2.5 text-xs ring-1 ring-inset ring-amber-400/35">
                <div className="min-w-0">
                  <div className="font-semibold text-amber-200">
                    Đã nhúng sẵn Lorebook Vũ Trụ Đấu La 3 Phần ({DOULUO_BUILTIN_LOREBOOK_META.entryCount} mục) &amp; MVU Hồn Sư Chuẩn Mira
                  </div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-slate-300/90">
                    Tự kích hoạt thang Hồn Lực 1–150+, Võ Hồn (đơn/song sinh/cực hạn), Hồn Hoàn (Trắng → Đỏ vân vàng → Cam Kim → Thần Kim), Hồn Cốt 6 vị trí + Ngoại Phụ, Đấu Khải 1–4 chữ, Cơ Giáp 5 màu, Thần Vị/Cửu Khảo &amp; Hiệu ứng Hồ Điệp. Bạn vẫn có thể nhập thêm file JSON Lorebook riêng bên dưới.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, lorebook: true }))
                  }
                  className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg bg-amber-500/18 px-2.5 text-[11px] font-semibold text-amber-100 ring-1 ring-inset ring-amber-400/40 transition-colors hover:bg-amber-500/28 whitespace-nowrap"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Xem Lorebook</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#0e1424]/92 p-3 ring-1 ring-inset ring-white/[0.08]">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90">
                    Chọn Phần Thời Đại Đấu La Đại Lục (3 Thời Đại)
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Tự động đồng bộ vào Prompt AI &amp; Bảng MVU Đấu La
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {DOULUO_ERAS.map((era) => {
                    const isActive = douluoEra === era.id;
                    const accentClass =
                      era.id === 'douluo_1'
                        ? isActive
                          ? 'bg-amber-500/18 ring-amber-400/65 text-amber-100 shadow-[0_0_18px_-6px_rgba(251,191,36,0.45)]'
                          : 'bg-white/[0.025] ring-white/[0.08] text-slate-200 hover:bg-white/[0.05] hover:ring-amber-400/35'
                        : era.id === 'douluo_2'
                          ? isActive
                            ? 'bg-sky-500/18 ring-sky-400/65 text-sky-100 shadow-[0_0_18px_-6px_rgba(56,189,248,0.45)]'
                            : 'bg-white/[0.025] ring-white/[0.08] text-slate-200 hover:bg-white/[0.05] hover:ring-sky-400/35'
                          : isActive
                            ? 'bg-purple-500/18 ring-purple-400/65 text-purple-100 shadow-[0_0_18px_-6px_rgba(192,132,252,0.45)]'
                            : 'bg-white/[0.025] ring-white/[0.08] text-slate-200 hover:bg-white/[0.05] hover:ring-purple-400/35';
                    const badgeClass =
                      era.id === 'douluo_1'
                        ? 'bg-amber-500/20 text-amber-200 ring-amber-400/35'
                        : era.id === 'douluo_2'
                          ? 'bg-sky-500/20 text-sky-200 ring-sky-400/35'
                          : 'bg-purple-500/20 text-purple-200 ring-purple-400/35';
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => {
                          setDouluoEra(era.id);
                          if (!clockTouched) {
                            setEraLabel(era.defaultEraDate);
                          }
                        }}
                        className={`flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset transition-all ${accentClass}`}
                      >
                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                            {era.shortLabel}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${badgeClass}`}
                          >
                            {isActive ? 'Đang chọn' : era.badge}
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs font-bold leading-snug">
                          {era.title}
                        </div>
                        <div className="mt-1 text-[11px] leading-relaxed text-slate-300/85">
                          {era.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Dedicated Pokémon World Starter Character Creator Panel */}
          {genre === 'pokemon' && (
            <PokemonLobbyCreatorPanel
              profile={pokemonStarter}
              onChange={setPokemonStarter}
              onOpenLorebook={() =>
                setOpenSections((prev) => ({ ...prev, lorebook: true }))
              }
            />
          )}
        </div>

        <div className="space-y-3 border-t border-white/[0.07] pt-4">
          <div>
            <label
              htmlFor="world-setup-name"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Tên thế giới / Tên phiên chơi
            </label>
            <input
              id="world-setup-name"
              type="text"
              value={worldName}
              onChange={(e) => setWorldName(e.target.value)}
              placeholder={currentPreset.placeholders.worldName}
              className="min-h-[44px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="world-setup-setting"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Bối cảnh chính
            </label>
            <textarea
              id="world-setup-setting"
              rows={setting.length > 350 ? 6 : 3}
              value={setting}
              onChange={(e) => setSetting(e.target.value)}
              placeholder={currentPreset.placeholders.setting}
              className="w-full resize-y rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
            />
          </div>
        </div>
      </div>

      {/* Block 3: Collapsible Detailed Accordions (single clean surface, hairline dividers) */}
      <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl bg-[#162032]/88 ring-1 ring-white/[0.08] shadow-[0_12px_32px_-16px_rgba(2,8,23,0.68)] backdrop-blur-md">
        {/* Accordion 1: Starting Timeline & Clock */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('clock')}
            aria-expanded={openSections.clock}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <CalendarClock className="h-4 w-4 shrink-0 text-amber-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Mốc thời gian khởi đầu
                </div>
                <div className="truncate text-xs text-slate-400 tabular-nums">
                  {previewClock.eraLabel
                    ? `${previewClock.eraLabel} · ${previewClock.timeStr}`
                    : `${previewClock.timeStr} · ${previewClock.weekday}, ${previewClock.dateStr} · ${previewClock.period}`}
                </div>
              </div>
            </div>
            {openSections.clock ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.clock && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              <p className="text-xs text-slate-400">{currentPreset.timeHint}</p>

              {/* Era / Ancient / Custom Calendar Label */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {currentPreset.usesEraLabel
                    ? 'Niên đại / Lịch bối cảnh / Giờ canh'
                    : 'Nhãn mốc thời điểm (tùy chọn)'}
                </label>
                <input
                  type="text"
                  value={eraLabel}
                  onChange={(e) => {
                    setEraLabel(e.target.value);
                    setClockTouched(true);
                  }}
                  placeholder={currentPreset.placeholders.eraLabel}
                  className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
              </div>

              {/* Numeric Calendar & Time inputs */}
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Ngày
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={clockDay}
                    onChange={(e) => updateClockNumber('day', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Tháng
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={clockMonth}
                    onChange={(e) => updateClockNumber('month', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Năm
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99999}
                    value={clockYear}
                    onChange={(e) => updateClockNumber('year', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Giờ (0–23)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={clockHour}
                    onChange={(e) => updateClockNumber('hour', e.target.value)}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Phút
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={clockMinute}
                    onChange={(e) =>
                      updateClockNumber('minute', e.target.value)
                    }
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-2.5 py-1.5 text-sm text-slate-100 tabular-nums focus:border-amber-400/75 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />
                </div>
              </div>

              {/* Quick time-of-day buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                {TIME_PRESETS.map((tp) => {
                  const active =
                    clockHour === tp.hour && clockMinute === tp.minute;
                  return (
                    <button
                      key={tp.label}
                      type="button"
                      onClick={() => {
                        setClockHour(tp.hour);
                        setClockMinute(tp.minute);
                        setClockTouched(true);
                      }}
                      className={`min-h-[34px] rounded-xl px-2.5 text-xs font-medium tabular-nums ring-1 ring-inset transition-colors ${
                        active
                          ? 'bg-amber-500/18 text-amber-200 ring-amber-400/38'
                          : 'bg-white/[0.045] text-slate-300 ring-white/[0.07] hover:bg-white/[0.09]'
                      }`}
                    >
                      {tp.label} {String(tp.hour).padStart(2, '0')}:
                      {String(tp.minute).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>

              <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={clockAutoAdvance}
                  onChange={(e) => setClockAutoAdvance(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0e1625] accent-amber-400"
                />
                <span>
                  Tự động cộng thời gian trôi liên tục sau mỗi lượt truyện (đồng
                  bộ cùng Đồng hồ truyện)
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Accordion 2: World Rules & Atmosphere */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('rules')}
            aria-expanded={openSections.rules}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <ScrollText className="h-4 w-4 shrink-0 text-sky-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Luật lệ &amp; Không khí thế giới
                </div>
                <div className="truncate text-xs text-slate-400">
                  Kịch tính: {dramaSummaryLabel}
                  {atmosphere.trim() ? ` · ${atmosphere.trim()}` : ''}
                </div>
              </div>
            </div>
            {openSections.rules ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.rules && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Mức độ kịch tính &amp; nhịp kể
                </label>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#0e1625]/85 p-1 ring-1 ring-inset ring-white/[0.06]">
                  {DRAMA_LEVEL_OPTIONS.map((opt) => {
                    const active = dramaLevel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDramaLevel(opt.id)}
                        className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-sky-500/20 text-sky-100 ring-1 ring-inset ring-sky-400/40'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {
                    DRAMA_LEVEL_OPTIONS.find((d) => d.id === dramaLevel)?.hint
                  }
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Không khí &amp; tông màu chủ đạo
                </label>
                <input
                  type="text"
                  value={atmosphere}
                  onChange={(e) => setAtmosphere(e.target.value)}
                  placeholder={currentPreset.placeholders.atmosphere}
                  className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Luật lệ, chuẩn mực &amp; giới hạn thế giới
                </label>
                <textarea
                  rows={rules.length > 350 ? 6 : 3}
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                  placeholder={currentPreset.placeholders.rules}
                  className="w-full resize-y rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>
            </div>
          )}
        </div>

        {/* Accordion 3: Main Character */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('mc')}
            aria-expanded={openSections.mc}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {mcAbsentAtStart ? (
                <UserX className="h-4 w-4 shrink-0 text-amber-300" />
              ) : (
                <UserCheck className="h-4 w-4 shrink-0 text-blue-300" />
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Nhân vật chính
                </div>
                <div className="truncate text-xs text-slate-400">
                  {mcSummaryText}
                </div>
              </div>
            </div>
            {openSections.mc ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.mc && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              {/* Character Preset File Export / Import Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/20 bg-sky-950/20 px-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-sky-200">
                    File hồ sơ Nhân vật riêng (.json)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Lưu hoặc nạp nhanh hồ sơ NV, quy tắc riêng, tài sản BĐS/Garage &amp; ảnh đại diện.
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    ref={charPresetFileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleImportCharacterPresetFile(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isHandlingCharPreset}
                    onClick={() => void handleExportCharacterPreset()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 text-[11.5px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/40 transition-colors hover:bg-sky-500/30 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>Lưu / Tải file nhân vật</span>
                  </button>
                  <button
                    type="button"
                    disabled={isHandlingCharPreset}
                    onClick={() => charPresetFileInputRef.current?.click()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 text-[11.5px] font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-400/40 transition-colors hover:bg-emerald-500/30 disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    <span>Nạp file nhân vật</span>
                  </button>
                </div>
              </div>

              {charPresetNotice && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-medium ring-1 ring-inset ${
                    charPresetNotice.isErr
                      ? 'bg-rose-500/12 text-rose-200 ring-rose-400/35'
                      : 'bg-emerald-500/12 text-emerald-200 ring-emerald-400/35'
                  }`}
                >
                  {charPresetNotice.text}
                </div>
              )}

              {/* Absent at start toggle */}
              <label
                className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl px-3.5 py-2.5 ring-1 ring-inset transition-colors ${
                  mcAbsentAtStart
                    ? 'bg-amber-500/12 text-amber-100 ring-amber-400/35'
                    : 'bg-white/[0.04] text-slate-200 ring-white/[0.07] hover:bg-white/[0.07]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={mcAbsentAtStart}
                  onChange={(e) => setMcAbsentAtStart(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-[#0e1625] accent-amber-400"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold">
                    Không có mặt / Không tham gia ngay từ đầu
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Bật nếu bạn muốn tập trung vào dàn NPC và bối cảnh trước — AI
                    sẽ không tự ý đưa nhân vật chính vào cảnh cho đến khi bạn chủ
                    động xuất hiện.
                  </div>
                </div>
              </label>

              <div
                className={`space-y-3 transition-opacity ${
                  mcAbsentAtStart ? 'opacity-60' : 'opacity-100'
                }`}
              >
                <div
                  className={`grid grid-cols-1 gap-2.5 ${
                    isShowbizGenre ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                  }`}
                >
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Tên nhân vật chính
                    </label>
                    <input
                      type="text"
                      value={mcName}
                      onChange={(e) => setMcName(e.target.value)}
                      placeholder="Để trống nếu muốn AI tự chọn"
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Xưng hô
                    </label>
                    <input
                      type="text"
                      value={mcPronoun}
                      onChange={(e) => setMcPronoun(e.target.value)}
                      placeholder="VD: tôi, anh, cô, ta..."
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  {isShowbizGenre && (
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-300">
                        @Tag / Handle MXH
                      </label>
                      <input
                        type="text"
                        value={mcHandle}
                        onChange={(e) => setMcHandle(e.target.value)}
                        placeholder="VD: @tranthien.official"
                        className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Giới tính (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={mcGender}
                      onChange={(e) => setMcGender(e.target.value)}
                      placeholder="VD: Nam, Nữ, Phi nhị nguyên..."
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Tuổi (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={mcAge}
                      onChange={(e) => setMcAge(e.target.value)}
                      placeholder="VD: 22, 25 tuổi..."
                      className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Vai trò / Vị trí ban đầu
                  </label>
                  <input
                    type="text"
                    value={mcRole}
                    onChange={(e) => setMcRole(e.target.value)}
                    placeholder={currentPreset.placeholders.mcRole}
                    className="min-h-[40px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Mô tả ngắn (ngoại hình, thần thái, khí chất &amp; tính cách)
                  </label>
                  <textarea
                    rows={2}
                    value={mcDescription}
                    onChange={(e) => setMcDescription(e.target.value)}
                    placeholder={currentPreset.placeholders.mcDesc}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Quy tắc riêng / Ngôn ngữ nhân vật (Bắt buộc AI tuân thủ mọi lượt)
                  </label>
                  <textarea
                    rows={2}
                    value={mcPersonalRules}
                    onChange={(e) => {
                      mcPersonalRulesTouchedRef.current = true;
                      setMcPersonalRules(e.target.value);
                    }}
                    placeholder={
                      isShowbizGenre
                        ? 'VD: Nhạc 100% tiếng Anh kể cả khi nhập lyric tiếng Việt; giao tiếp tiếng Anh với nghệ sĩ quốc tế; giữ phong thái điềm tĩnh...'
                        : 'VD: Giữ phong thái điềm tĩnh, ít nói, trọng chữ tín; quy tắc ngôn ngữ tiếng Anh hoặc cách xưng hô riêng...'
                    }
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Lịch sử cuộc đời &amp; Tiểu sử tiền truyện (Tiền đề bất biến)
                  </label>
                  <textarea
                    rows={4}
                    value={mcBackstory}
                    onChange={(e) => {
                      mcBackstoryTouchedRef.current = true;
                      setMcBackstory(e.target.value);
                    }}
                    placeholder="VD: Xuất thân, dấu mốc sự nghiệp trước khi bắt đầu truyện, quá khứ từng trải, biến cố định hình tính cách, studio / công ty / cơ ngơi đang nắm giữ..."
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Mối quan hệ ban đầu của nhân vật chính (Mỗi dòng 1 người: Tên · Quan hệ · Thái độ)
                  </label>
                  <textarea
                    rows={3}
                    value={mcInitialRelationships}
                    onChange={(e) => {
                      mcRelationsTouchedRef.current = true;
                      setMcInitialRelationships(e.target.value);
                    }}
                    placeholder={'VD:\nMinh Khôi - Quản lý ruột & bạn từ thời đại học - Tin cậy tuyệt đối (85/100)\nKhánh Vy - Người yêu cũ / Ca sĩ hạng A - Lạnh nhạt nhưng còn vướng bận (-15/100)'}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                {/* Avatar Picker */}
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0e1625]/70 p-2.5">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-800/80 flex items-center justify-center">
                    {mcAvatarData ? (
                      <ResolvedAvatarImage
                        src={mcAvatarData}
                        keyHint={`mc_setup_${mcName || 'main'}`}
                        alt={mcName || 'Avatar'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserCheck className="h-5 w-5 text-slate-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <input
                      type="text"
                      value={
                        mcAvatarData.startsWith('data:') ||
                        mcAvatarData.startsWith('media:') ||
                        mcAvatarData.startsWith('blob:') ||
                        isMediaRef(mcAvatarData)
                          ? ''
                          : mcAvatarData
                      }
                      onChange={(e) => {
                        setMcAvatarData(e.target.value);
                        mcAvatarPickedInSessionRef.current = Boolean(
                          e.target.value.trim(),
                        );
                      }}
                      placeholder={
                        mcAvatarData.startsWith('data:') ||
                        mcAvatarData.startsWith('media:') ||
                        mcAvatarData.startsWith('blob:') ||
                        isMediaRef(mcAvatarData)
                          ? 'Đã chọn ảnh đại diện cục bộ (hoặc dán URL https:// mới)'
                          : 'Dán URL ảnh đại diện (https://...) hoặc chọn ảnh từ máy'
                      }
                      className="w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 py-1.5 text-[11.5px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={mcAvatarFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePickMcAvatarFile(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => mcAvatarFileInputRef.current?.click()}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/[0.07] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.12]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Chọn ảnh</span>
                    </button>
                    {mcAvatarData && (
                      <button
                        type="button"
                        onClick={() => {
                          setMcAvatarData('');
                          mcAvatarPickedInSessionRef.current = false;
                        }}
                        className="inline-flex min-h-[32px] items-center rounded-lg bg-rose-500/15 px-2 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
                        title="Xóa ảnh đại diện"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Showbiz-only editors: Region/Market (BXH 1-100), Starting Fame/Follow/Sub/Spotify, Starting Track & USD Assets/Garage */}
                {isShowbizGenre && (
                  <>
                    <CharacterRegionAndStatsEditor
                      region={mcRegion}
                      onChangeRegion={setMcRegion}
                      startingStats={mcStartingStats}
                      onChangeStartingStats={setMcStartingStats}
                    />

                    <CharacterPersonalAssetsEditor
                      value={mcAssets}
                      onChange={setMcAssets}
                    />
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Accordion 4: Starting NPC Cast */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('npcs')}
            aria-expanded={openSections.npcs}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Users className="h-4 w-4 shrink-0 text-emerald-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Dàn nhân vật / NPC khởi đầu
                </div>
                <div className="truncate text-xs text-slate-400">
                  {npcSummaryText}
                </div>
              </div>
            </div>
            {openSections.npcs ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.npcs && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              {/* NPC list */}
              {npcs.length > 0 ? (
                <div className="divide-y divide-white/[0.07] rounded-xl bg-[#162032]/90 ring-1 ring-inset ring-white/[0.07]">
                  {npcs.map((npc) => (
                    <div
                      key={npc.id}
                      className="flex items-start justify-between gap-2.5 px-3.5 py-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <CharacterNameBadge name={npc.name} variant="list" />
                          {npc.role && (
                            <span className="text-xs text-slate-400">
                              {npc.role}
                            </span>
                          )}
                        </div>
                        {npc.relationshipToMc && (
                          <p className="text-xs leading-relaxed text-sky-200">
                            <span className="text-slate-400">Quan hệ với Main: </span>
                            {npc.relationshipToMc}
                          </p>
                        )}
                        {npc.personality && (
                          <p className="text-xs leading-relaxed text-slate-200">
                            <span className="text-slate-400">Tính cách: </span>
                            {npc.personality}
                          </p>
                        )}
                        {npc.appearance && (
                          <p className="text-xs leading-relaxed text-slate-200">
                            <span className="text-slate-400">Ngoại hình: </span>
                            {npc.appearance}
                          </p>
                        )}
                        {(npc.initialLocation || npc.initialMood || npc.privateSecret) && (
                          <p className="text-[11px] text-slate-400">
                            {[
                              npc.initialLocation
                                ? `Vị trí hiện tại: ${npc.initialLocation}`
                                : '',
                              npc.initialMood
                                ? `Tâm trạng: ${npc.initialMood}`
                                : '',
                              npc.privateSecret
                                ? `Bí mật riêng: ${npc.privateSecret}`
                                : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditNpc(npc)}
                          aria-label={`Sửa ${npc.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-sky-300"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveNpc(npc.id)}
                          aria-label={`Xóa ${npc.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/16 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Chưa có NPC khởi đầu. Bạn có thể thêm nhanh bên dưới hoặc dùng
                  nút &quot;AI dựng thế giới&quot; ở trên.
                </p>
              )}

              {/* Quick Add / Edit NPC Composer */}
              {npcComposerOpen ? (
                <div className="space-y-2.5 rounded-xl bg-[#162032]/90 p-3.5 ring-1 ring-inset ring-white/[0.08]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-sky-200">
                      {editingNpcId ? 'Chỉnh sửa NPC' : 'Thêm NPC khởi đầu'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        resetNpcDraft();
                        setNpcComposerOpen(false);
                      }}
                      className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.08] hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={npcNameDraft}
                      onChange={(e) => setNpcNameDraft(e.target.value)}
                      placeholder="Tên nhân vật *"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                    <input
                      type="text"
                      value={npcRoleDraft}
                      onChange={(e) => setNpcRoleDraft(e.target.value)}
                      placeholder="Vai trò / Nghề nghiệp"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <input
                    type="text"
                    value={npcRelationshipDraft}
                    onChange={(e) => setNpcRelationshipDraft(e.target.value)}
                    placeholder="Mối quan hệ & thái độ ban đầu với Main (VD: Bạn thân · Thân thiết 80/100, Đối thủ cũ · Cảnh giác)"
                    className="min-h-[38px] w-full rounded-xl border border-sky-400/20 bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                  <input
                    type="text"
                    value={npcPersonalityDraft}
                    onChange={(e) => setNpcPersonalityDraft(e.target.value)}
                    placeholder="Tính cách & khí chất ngắn gọn"
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                  <input
                    type="text"
                    value={npcAppearanceDraft}
                    onChange={(e) => setNpcAppearanceDraft(e.target.value)}
                    placeholder="Ngoại hình & trang phục (dùng để tạo ảnh chân dung)"
                    className="min-h-[38px] w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={npcLocationDraft}
                      onChange={(e) => setNpcLocationDraft(e.target.value)}
                      placeholder="Vị trí hiện tại (VD: Tửu quán Thập Lý Pha)"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                    <input
                      type="text"
                      value={npcMoodDraft}
                      onChange={(e) => setNpcMoodDraft(e.target.value)}
                      placeholder="Tâm trạng ban đầu (tùy chọn)"
                      className="min-h-[38px] rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>
                  <input
                    type="text"
                    value={npcSecretDraft}
                    onChange={(e) => setNpcSecretDraft(e.target.value)}
                    placeholder="Bí mật riêng của NPC (chỉ mình họ biết, cấm NPC khác tự đoán)..."
                    className="min-h-[38px] w-full rounded-xl border border-amber-400/20 bg-[#0e1625]/85 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  />

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        resetNpcDraft();
                        setNpcComposerOpen(false);
                      }}
                      className="min-h-[36px] rounded-xl bg-white/[0.055] px-3 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.10]"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNpcDraft}
                      className="min-h-[36px] rounded-xl bg-gradient-to-b from-sky-500 to-blue-600 px-3.5 text-xs font-semibold text-white hover:from-sky-400 hover:to-blue-500"
                    >
                      {editingNpcId ? 'Cập nhật' : 'Lưu NPC'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    resetNpcDraft();
                    setNpcComposerOpen(true);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/[0.055] px-3.5 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-sky-300" />
                  <span>Thêm NPC khởi đầu</span>
                </button>
              )}

              <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={syncPortraitsAndStates}
                  onChange={(e) => setSyncPortraitsAndStates(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0e1625] accent-emerald-400"
                />
                <span>
                  Đồng bộ ngay sang Hồ sơ nhân vật, Trạng thái &amp; Thư viện Ảnh
                  NV
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Accordion 4b: World Lorebook (SillyTavern JSON compatible) */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('lorebook')}
            aria-expanded={openSections.lorebook}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <BookMarked className="h-4 w-4 shrink-0 text-sky-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Lorebook · Từ điển Thế giới
                </div>
                <div className="truncate text-xs text-slate-400">
                  {lorebookSummaryText}
                </div>
              </div>
            </div>
            {openSections.lorebook ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.lorebook && (
            <div className="border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              <LorebookManagerSection
                entries={lorebookEntries}
                onChange={setLorebookEntries}
                worldName={worldName}
                embedded
                onNotify={onNotify}
              />
            </div>
          )}
        </div>

        {/* Accordion 5: Opening Scenario & Launch Mode */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('opening')}
            aria-expanded={openSections.opening}
            className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.035]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <BookOpen className="h-4 w-4 shrink-0 text-violet-300" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-50">
                  Tình huống mở đầu &amp; Lượt gọi đầu tiên
                </div>
                <div className="truncate text-xs text-slate-400">
                  {openingSummaryText}
                </div>
              </div>
            </div>
            {openSections.opening ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {openSections.opening && (
            <div className="space-y-3 border-t border-white/[0.06] bg-[#111b2c]/70 px-4 py-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Tình huống mở màn / Lượt gọi đầu tiên (tùy chọn)
                </label>
                <textarea
                  rows={3}
                  value={openingScenario}
                  onChange={(e) => setOpeningScenario(e.target.value)}
                  placeholder={currentPreset.placeholders.openingScenario}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0e1625]/85 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/75 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Cách mở màn khi bấm &quot;Bắt đầu truyện&quot;
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setLaunchMode('ai_opening')}
                    className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl px-3.5 py-2.5 text-left ring-1 ring-inset transition-all ${
                      launchMode === 'ai_opening'
                        ? 'bg-sky-500/18 text-sky-50 ring-sky-400/45'
                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="text-xs font-semibold">
                      AI tự viết cảnh mở màn
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      Tạo ngay Trang 1 và gọi AI dẫn nhập bối cảnh
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLaunchMode('direct_chat')}
                    className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl px-3.5 py-2.5 text-left ring-1 ring-inset transition-all ${
                      launchMode === 'direct_chat'
                        ? 'bg-sky-500/18 text-sky-50 ring-sky-400/45'
                        : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="text-xs font-semibold">
                      Vào thẳng trang truyện
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-400">
                      Lưu đầy đủ thế giới &amp; chờ bạn tự nhập lượt đầu
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="space-y-2.5 pb-2 pt-1">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleSubmitWorld}
            disabled={isGeneratingWorld}
            className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-sky-500 to-blue-600 px-5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(14,165,233,0.52)] transition-all hover:from-sky-400 hover:to-blue-500 active:scale-[0.985] disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-white text-white" />
            <span>Bắt đầu truyện</span>
          </button>

          <button
            type="button"
            onClick={handleResetForm}
            disabled={isGeneratingWorld}
            className="inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl bg-white/[0.055] px-4 text-xs font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.08] transition-all hover:bg-white/[0.10] hover:text-white active:scale-[0.985] disabled:opacity-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại biểu mẫu</span>
          </button>
        </div>

        <p className="text-center text-[11px] text-slate-400">
          Phiên truyện cũ sẽ tự động lưu vào Checkpoint — bạn luôn có thể Hoàn
          tác trong mục Dữ liệu.
        </p>
      </div>
    </section>
  );
}
