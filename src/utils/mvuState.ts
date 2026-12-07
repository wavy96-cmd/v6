import type {
  ApocalypseCharacterProfile,
  ArkState,
  CharacterPortrait,
  CharacterStateSnapshot,
  CompanionNpc,
  MemoryEntry,
  MvuDestinyProfile,
  MvuEquipmentLoadout,
  MvuEquipmentSlotKey,
  MvuEquippedItem,
  MvuFantasyMeta,
  MvuInventoryItem,
  MvuModernLifeMeta,
  MvuObjectiveItem,
  MvuOnePieceJournalMeta,
  MvuPvcCombatBonuses,
  MvuPvcQualityTier,
  MvuPvcStatBonuses,
  MvuRelationItem,
  MvuRumorItem,
  MvuShowbizAssetCategory,
  MvuShowbizAssetItem,
  MvuShowbizBrand,
  MvuShowbizChartEntry,
  MvuShowbizChild,
  MvuShowbizCompany,
  MvuShowbizCompanyArtist,
  MvuShowbizCompanyProject,
  MvuShowbizContract,
  MvuShowbizFamily,
  MvuShowbizFanCampaign,
  MvuShowbizFandom,
  MvuShowbizFandomPlatform,
  MvuShowbizHotSearchItem,
  MvuShowbizLookbookItem,
  MvuShowbizMeta,
  MvuShowbizRegionalStar,
  MvuShowbizRelease,
  MvuShowbizRelative,
  MvuShowbizSkill,
  MvuShowbizSpouse,
  MvuSnapshot,
  MvuSystemQuestItem,
  MvuSystemShopItem,
  MvuSystemStorageItem,
  MvuTechniqueItem,
  MvuTechniqueMove,
  MvuVitalStat,
  MvuVitals,
  MvuXianxiaMeta,
  MvuXianxiaSystemPanel,
  PlayerInfo,
  ShowbizPhoneState,
  Turn,
  WorldInfo,
  WorldLorebookEntry,
  WorldSetupPayload,
} from '../types/ark';
import { getStoryBoundCompanionFromState } from './storage';
import { repairTruncatedJson } from './saveParser';
import {
  classifyShowbizStarRegion,
  isValidShowbizLookbookItem,
  sanitizeAndSyncShowbizMvuSnapshot,
  sanitizeShowbizLookbookItems,
} from './showbizLookbookCapture';
import {
  buildActiveMountPetPromptSummary,
  isWuxiaMountName,
  isWuxiaPetName,
} from '../data/wuxiaMountPetCatalog';
import {
  reconcileMvuSnapshotJianghuRealm,
} from './wuxiaJianghuRank';
import {
  aggregateEquippedWuxiaPvcBonuses,
  formatPvcCombatChips,
  formatPvcStatChips,
  formatPvcSummaryLineForPrompt,
  normalizePvcTierValue,
  reconcileMvuSnapshotWuxiaPvc,
} from './wuxiaPvcEngine';

import type {
  ApocalypseSubMode,
  CyberpunkProfile,
  DifferentLifeProfile,
  DouluoEraId,
  MvuApocalypseMeta,
  MvuCourtMeta,
  MvuCyberpunkMeta,
  MvuDifferentLifeMeta,
  MvuDongKinhMeta,
  MvuDouluoMeta,
  MvuEsportsMeta,
  MvuFootballMeta,
  MvuHongKongMeta,
  MvuHunterMeta,
  BeastTamerProfile,
  MvuBeastTamerMeta,
  MvuPokemonMeta,
  MvuSandboxGodMeta,
  MvuTycoonMeta,
  MvuWebnovelMeta,
  PokemonStarterProfile,
  SandboxGodProfile,
  TycoonProfile,
  WebnovelProfile,
} from '../types/ark';
import {
  createDefaultBeastTamerMeta,
  formatBeastTamerSpiritStones,
  mergeMvuBeastTamerMeta,
  parseBeastTamerHudFromText,
  sanitizeMvuBeastTamerMeta,
  syncBeastTamerSnapshotFromMeta,
} from './beastTamerMvuHelper';
import { normalizeBeastTamerProfile } from '../data/beastTamerBuiltInLorebook';
import {
  createDefaultSandboxGodMeta,
  formatSandboxGodRmb,
  mergeMvuSandboxGodMeta,
  parseSandboxGodHudFromText,
  sanitizeMvuSandboxGodMeta,
  syncSandboxGodSnapshotFromMeta,
} from './sandboxGodMvuHelper';
import {
  getSandboxGodStagePreset,
  normalizeSandboxGodProfile,
} from '../data/sandboxCreatorBuiltInLorebook';
import {
  createDefaultTycoonMeta,
  formatTycoonCompactUsd,
  formatTycoonCurrencyLabel,
  formatTycoonUsd,
  mergeMvuTycoonMeta,
  parseTycoonHudFromText,
  sanitizeMvuTycoonMeta,
  syncTycoonSnapshotFromMeta,
} from './tycoonMvuHelper';
import {
  getTycoonOriginPreset,
  normalizeTycoonProfile,
} from '../data/tycoonBuiltInLorebook';
import {
  createDefaultWebnovelMeta,
  mergeMvuWebnovelMeta,
  parseWebnovelHudFromText,
  sanitizeMvuWebnovelMeta,
  syncWebnovelSnapshotFromMeta,
} from './webnovelMvuHelper';
import {
  getWebnovelAssistantMeta,
  getWebnovelStylePackage,
} from '../data/webnovelBuiltInLorebook';
import {
  computeDefaultFootballCashBalance,
  createDefaultFootballMeta,
  enforceFootballLevelUpConsistency,
  formatFootballCashEur,
  formatFootballWageEurK,
  mergeMvuFootballMeta,
  parseFootballCareerHudFromText,
  sanitizeMvuFootballMeta,
} from './footballMvuHelper';
import {
  buildStarterPokemonMetaFromProfile,
  enforceStarterPokemonLevelOnInitialMeta,
  mergeMvuPokemonMeta,
  sanitizeMvuPokemonMeta,
} from './pokemonMvuHelper';
import {
  mergeMvuHongKongMeta,
  sanitizeMvuHongKongMeta,
} from './hongKongMvuHelper';
import {
  mergeMvuEsportsMeta,
  sanitizeMvuEsportsMeta,
} from './esportsMvuHelper';
import {
  mergeMvuHunterMeta,
  sanitizeMvuHunterMeta,
} from './hunterMvuHelper';
import {
  mergeMvuCourtMeta,
  sanitizeMvuCourtMeta,
} from './courtMvuHelper';
import {
  applyApocalypseJsonPatch,
  buildApocalypseV3PromptDirective,
  createDefaultFrozenGlobalState,
  extractApocalypseJsonPatchFromText,
  isApocalypseJsonPatchOps,
  mergeMvuApocalypseMeta,
  sanitizeMvuApocalypseMeta,
  syncApocalypseSnapshotFromFrozenState,
} from './apocalypseMvuHelper';
import {
  mergeMvuDouluoMeta,
  sanitizeMvuDouluoMeta,
} from './douluoMvuHelper';
import {
  applyDongKinhJsonPatch,
  buildDongKinhMvuPromptDirective,
  createDefaultDongKinhMeta,
  extractDongKinhJsonPatchFromText,
  isDongKinhJsonPatchOps,
  mergeMvuDongKinhMeta,
  sanitizeMvuDongKinhMeta,
  syncDongKinhSnapshotFromMeta,
} from './dongKinhMvuHelper';
import {
  applyDifferentLifeJsonPatch,
  buildDifferentLifeMvuPromptDirective,
  createDefaultDifferentLifeMeta,
  extractDifferentLifeJsonPatchFromText,
  isDifferentLifeJsonPatchOps,
  mergeMvuDifferentLifeMeta,
  sanitizeMvuDifferentLifeMeta,
  syncDifferentLifeSnapshotFromMeta,
} from './differentLifeMvuHelper';
import {
  applyCyberpunkJsonPatch,
  buildCyberpunkMvuPromptDirective,
  createDefaultCyberpunkMeta,
  extractCyberpunkJsonPatchFromText,
  isCyberpunkJsonPatchOps,
  mergeMvuCyberpunkMeta,
  sanitizeMvuCyberpunkMeta,
  syncCyberpunkSnapshotFromMeta,
} from './cyberpunkMvuHelper';
import { getApocalypseSubModeMeta } from '../data/apocalypseBuiltInLorebook';
import { getDouluoEraMeta } from '../data/douluoBuiltInLorebook';
import {
  clampPokemonLevel,
  computePokemonPowerRank,
  estimateDefaultPokemonStats,
  resolvePokemonMovesForLevel,
  resolvePokemonSpeciesMeta,
} from '../data/pokemonCatalog';

export { reconcileMvuSnapshotJianghuRealm } from './wuxiaJianghuRank';
export { reconcileMvuSnapshotWuxiaPvc } from './wuxiaPvcEngine';

export type MvuGenreFlavor =
  | 'xianxia'
  | 'wuxia'
  | 'one_piece'
  | 'showbiz'
  | 'pokemon'
  | 'hong_kong'
  | 'esports'
  | 'hunter_jujutsu'
  | 'court_intrigue'
  | 'dong_kinh'
  | 'apocalypse'
  | 'douluo'
  | 'different_life'
  | 'cyberpunk'
  | 'football'
  | 'webnovel'
  | 'tycoon'
  | 'sandbox_god'
  | 'beast_tamer'
  | 'modern_life'
  | 'western_fantasy';

export interface MvuEligibility {
  eligible: boolean;
  flavor: MvuGenreFlavor;
}

export type MvuRumorStatusTone = 'hot' | 'verified' | 'unverified';

export function resolveMvuRumorStatusTone(status?: string): MvuRumorStatusTone {
  const s = String(status || '').trim().toLowerCase();
  if (
    /nóng|nong|khẩn|khan|gấp|gap|chấn\s*động|chan\s*dong|sắp\s*mở|sap\s*mo|hot|urgent|breaking/.test(
      s,
    )
  ) {
    return 'hot';
  }
  if (
    /tin\s*thật|tin\s*that|xác\s*thực|xac\s*thuc|đã\s*xác\s*nhận|da\s*xac\s*nhan|chắc\s*chắn|chac\s*chan|chính\s*xác|chinh\s*xac|verified|confirmed|true/.test(
      s,
    ) &&
    !/chưa|chua|không|khong|unverified|chưa\s*rõ|chua\s*ro/.test(s)
  ) {
    return 'verified';
  }
  return 'unverified';
}

export function normalizeMvuRumorStatusLabel(status?: string): string {
  const raw = String(status || '').replace(/\s+/g, ' ').trim();
  if (!raw) return 'Chưa xác thực';
  const tone = resolveMvuRumorStatusTone(raw);
  if (/^(?:hot|urgent|breaking|tin\s*nóng|nóng|nong)$/i.test(raw)) {
    return 'Nóng';
  }
  if (/^(?:verified|confirmed|true|tin\s*thật|tin\s*that|xác\s*thực|xac\s*thuc)$/i.test(raw)) {
    return 'Tin thật';
  }
  if (/^(?:unverified|rumor|pending|chưa\s*xác\s*thực|chua\s*xac\s*thuc|chưa\s*rõ|chua\s*ro)$/i.test(raw)) {
    return 'Chưa xác thực';
  }
  if (raw.length <= 24) return raw;
  return tone === 'hot'
    ? 'Nóng'
    : tone === 'verified'
      ? 'Tin thật'
      : 'Chưa xác thực';
}

export type MvuAffinityTone =
  | 'hostile'
  | 'wary'
  | 'neutral'
  | 'friendly'
  | 'devoted';

export function parseMvuVitalStat(raw: unknown): MvuVitalStat | undefined {
  if (raw === null || raw === undefined) return undefined;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const clamped = Math.max(0, Math.round(raw));
    return { current: clamped, max: Math.max(100, clamped) };
  }
  if (typeof raw === 'string') {
    const s = raw.trim();
    if (!s) return undefined;
    const ratio = /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/.exec(s);
    if (ratio) {
      const cur = Math.max(0, Math.round(Number(ratio[1])));
      const max = Math.max(1, Math.round(Number(ratio[2])));
      return { current: Math.min(cur, max), max };
    }
    const pct = /(\d+(?:\.\d+)?)\s*%/.exec(s);
    if (pct) {
      const cur = Math.max(0, Math.min(100, Math.round(Number(pct[1]))));
      return { current: cur, max: 100 };
    }
    const plain = /^(\d+(?:\.\d+)?)$/.exec(s);
    if (plain) {
      const cur = Math.max(0, Math.round(Number(plain[1])));
      return { current: cur, max: Math.max(100, cur) };
    }
    return undefined;
  }
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const rec = raw as Record<string, unknown>;
    const curVal =
      rec.current ?? rec.cur ?? rec.value ?? rec.hienTai ?? rec.hien_tai;
    const maxVal = rec.max ?? rec.total ?? rec.toiDa ?? rec.toi_da;
    const label =
      typeof rec.label === 'string' && rec.label.trim()
        ? rec.label.trim().slice(0, 48)
        : undefined;
    const curNum = Number(curVal);
    const maxNum = Number(maxVal);
    if (Number.isFinite(curNum) && Number.isFinite(maxNum) && maxNum > 0) {
      const safeMax = Math.max(1, Math.round(maxNum));
      const safeCur = Math.max(0, Math.min(safeMax, Math.round(curNum)));
      return { current: safeCur, max: safeMax, ...(label ? { label } : {}) };
    }
    if (Number.isFinite(curNum)) {
      const safeCur = Math.max(0, Math.round(curNum));
      return {
        current: safeCur,
        max: Math.max(100, safeCur),
        ...(label ? { label } : {}),
      };
    }
  }
  return undefined;
}

export function getMvuVitalPercent(stat?: MvuVitalStat): number {
  if (!stat || stat.max <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((stat.current / stat.max) * 100)));
}

export function isMvuVitalDanger(
  vitals?: MvuVitals,
  bodyStatus?: string,
): boolean {
  const hpPct = vitals?.hp ? getMvuVitalPercent(vitals.hp) : 100;
  if (hpPct < 25) return true;
  const combined = `${vitals?.condition || ''} ${bodyStatus || ''}`.toLowerCase();
  return /trọng\s*thương|trong\s*thuong|nguy\s*kịch|nguy\s*kich|trúng\s*độc|trung\s*doc|tẩu\s*hỏa|tau\s*hoa|nhập\s*ma|nhap\s*ma|hấp\s*hối|hap\s*hoi|phế\s*võ|phe\s*vo|suy\s*kiệt|suy\s*kiet|bạo\s*tẩu|bao\s*tau|tổn\s*hại\s*căn\s*cơ|ton\s*hai\s*can\s*co/.test(
    combined,
  );
}

export function parseMvuAffinity(
  rawValue: unknown,
  attitudeText?: string,
): number | undefined {
  if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
    return Math.max(-100, Math.min(100, Math.round(rawValue)));
  }
  if (typeof rawValue === 'string') {
    const m = /([+-]?\d{1,3})/.exec(rawValue.trim());
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n)) {
        return Math.max(-100, Math.min(100, Math.round(n)));
      }
    }
  }
  const att = String(attitudeText || '').trim().toLowerCase();
  if (!att) return undefined;
  const embedded = /([+-]?\d{1,3})/.exec(att);
  if (embedded) {
    const n = Number(embedded[1]);
    if (Number.isFinite(n) && n >= -100 && n <= 100) {
      return Math.round(n);
    }
  }
  if (
    /sinh\s*tử|tri\s*kỷ|đạo\s*lữ|tuyệt\s*đối\s*trung\s*thành|tình\s*sâu|yêu\s*thương/.test(
      att,
    )
  ) {
    return 85;
  }
  if (/thân\s*thiết|tin\s*cậy|đồng\s*đội|kính\s*trọng|cảm\s*kích|ái\s*mộ/.test(att)) {
    return 60;
  }
  if (/thân\s*thiện|thiện\s*cảm|hòa\s*nhã|tò\s*mò|quan\s*tâm|ủng\s*hộ/.test(att)) {
    return 30;
  }
  if (
    /thù\s*không\s*đội\s*trời\s*chung|huyết\s*hải|tử\s*địch|sát\s*ý|truy\s*sát/.test(
      att,
    )
  ) {
    return -80;
  }
  if (/thù\s*địch|địch\s*ý|căm\s*ghét|oán\s*hận|đối\s*địch|truy\s*bắt/.test(att)) {
    return -50;
  }
  if (/cảnh\s*giác|dè\s*chừng|lạnh\s*nhạt|nghi\s*ngờ|khó\s*chịu|kiêng\s*kỵ/.test(att)) {
    return -15;
  }
  if (/trung\s*lập|bình\s*thường|xã\s*giao|chưa\s*rõ/.test(att)) {
    return 0;
  }
  return undefined;
}

export function getMvuAffinityMeta(score: number): {
  label: string;
  tone: MvuAffinityTone;
} {
  if (score <= -60) {
    return { label: 'Thù địch tử chiến', tone: 'hostile' };
  }
  if (score <= -25) {
    return { label: 'Địch ý / Oán hận', tone: 'hostile' };
  }
  if (score <= -5) {
    return { label: 'Cảnh giác / Lạnh nhạt', tone: 'wary' };
  }
  if (score < 20) {
    return { label: 'Trung lập', tone: 'neutral' };
  }
  if (score < 50) {
    return { label: 'Thiện cảm', tone: 'friendly' };
  }
  if (score < 80) {
    return { label: 'Thân thiết / Tin cậy', tone: 'friendly' };
  }
  return { label: 'Sinh tử chi giao', tone: 'devoted' };
}

export function detectMvuRelationDeceased(
  rec?: Record<string, unknown>,
  statusNote?: string,
  attitude?: string,
  location?: string,
): boolean {
  if (rec) {
    const explicitDead =
      rec.isDeceased ??
      rec.is_deceased ??
      rec.deceased ??
      rec.dead ??
      rec.daTuVong ??
      rec.da_tu_vong ??
      rec.daChet ??
      rec.da_chet;
    if (explicitDead === true || explicitDead === 'true' || explicitDead === 1) {
      return true;
    }
    const explicitAlive = rec.alive ?? rec.isAlive ?? rec.is_alive;
    if (explicitAlive === false || explicitAlive === 'false' || explicitAlive === 0) {
      return true;
    }
    const lifeStatus = String(
      rec.lifeStatus ?? rec.life_status ?? rec.status ?? rec.trangThai ?? '',
    )
      .trim()
      .toLowerCase();
    if (
      /^(?:dead|deceased|đã\s*chết|đã\s*tử\s*vong|tử\s*vong|vẫn\s*lạc|đã\s*vẫn\s*lạc|tọa\s*hóa|bỏ\s*mạng)$/.test(
        lifeStatus,
      )
    ) {
      return true;
    }
  }
  const combined = `${statusNote || ''} ${attitude || ''} ${location || ''}`.toLowerCase();
  if (
    /chưa\s*chết|chua\s*chet|suýt\s*chết|suyt\s*chet|không\s*chết|khong\s*chet|cận\s*kề\s*cái\s*chết|sống\s*sót|cứu\s*sống|giả\s*chết/.test(
      combined,
    )
  ) {
    return false;
  }
  return /(?:đã\s*tử\s*vong|da\s*tu\s*vong|đã\s*chết|da\s*chet|đã\s*vẫn\s*lạc|da\s*van\s*lac|vẫn\s*lạc|tử\s*trận|bỏ\s*mạng|tọa\s*hóa|bị\s*chém\s*chết|chết\s*dưới\s*tay|đã\s*hy\s*sinh|thân\s*tử\s*đạo\s*tiêu|hồn\s*phi\s*phách\s*tán|cố\s*nhân)/.test(
    combined,
  );
}

export function resolveTechniqueLayerProgress(
  item: MvuTechniqueItem,
): { current: number; max: number; pct: number } | null {
  if (
    typeof item.layerCurrent === 'number' &&
    typeof item.layerMax === 'number' &&
    item.layerMax > 0
  ) {
    const cur = Math.max(0, Math.min(item.layerMax, Math.round(item.layerCurrent)));
    const max = Math.max(1, Math.round(item.layerMax));
    return { current: cur, max, pct: Math.round((cur / max) * 100) };
  }
  const src = `${item.mastery || ''} ${item.description || ''}`;
  const m =
    /(?:tầng|tang|cấp|cap|trọng|trong|tầng\s*thứ)\s*(\d{1,3})\s*\/\s*(\d{1,3})/i.exec(
      src,
    );
  if (m) {
    const cur = Math.max(0, Math.round(Number(m[1])));
    const max = Math.max(1, Math.round(Number(m[2])));
    if (max >= cur && max <= 999) {
      return { current: cur, max, pct: Math.round((cur / max) * 100) };
    }
  }
  return null;
}

export function resolveTechniqueFragmentProgress(
  item: MvuTechniqueItem,
): { current: number; max: number; pct: number; stage: string } | null {
  const inferStage = (cur: number, max: number, explicit?: string): string => {
    if (explicit?.trim()) return explicit.trim();
    const ratio = max > 0 ? cur / max : 0;
    if (ratio >= 1) return 'Đại Thành · Hoàn chỉnh';
    if (ratio >= 0.65) return 'Tiểu Thành';
    if (ratio >= 0.3) return 'Sơ Nhập';
    return 'Tàn Khuyết';
  };

  if (
    typeof item.fragmentsCurrent === 'number' &&
    typeof item.fragmentsMax === 'number' &&
    item.fragmentsMax > 0
  ) {
    const cur = Math.max(
      0,
      Math.min(item.fragmentsMax, Math.round(item.fragmentsCurrent)),
    );
    const max = Math.max(1, Math.round(item.fragmentsMax));
    return {
      current: cur,
      max,
      pct: Math.round((cur / max) * 100),
      stage: inferStage(cur, max, item.fragmentStage),
    };
  }

  const src = `${item.mastery || ''} ${item.description || ''}`;
  const m =
    /(\d{1,2})\s*\/\s*(\d{1,2})\s*(?:mảnh|manh|tàn\s*quyển|tan\s*quyen|tờ|quyển)/i.exec(
      src,
    );
  if (m) {
    const cur = Math.max(0, Math.round(Number(m[1])));
    const max = Math.max(1, Math.round(Number(m[2])));
    if (max >= cur && max > 0) {
      return {
        current: cur,
        max,
        pct: Math.round((cur / max) * 100),
        stage: inferStage(cur, max, item.fragmentStage),
      };
    }
  }
  return null;
}

export type MvuMoveStatusTone = 'learned' | 'training' | 'locked';

export function normalizeMvuMoveKind(
  rawKind?: string,
  hintText?: string,
): string {
  const s = String(rawKind || '').trim();
  const low = `${s} ${hintText || ''}`.toLowerCase();
  if (/nộ\s*chiêu|no\s*chieu|tuyệt\s*chiêu|tuyet\s*chieu|đại\s*chiêu|sát\s*chiêu|thần\s*thông|ultimate/.test(low)) {
    return 'Nộ chiêu';
  }
  if (/giá\s*chiêu|gia\s*chieu|hộ\s*thể|phòng\s*ngự|đỡ\s*đòn|phản\s*kích|parry|guard/.test(low)) {
    return 'Giá chiêu';
  }
  if (/hư\s*chiêu|hu\s*chieu|phá\s*phòng|phá\s*giá|biến\s*chiêu|feint|break/.test(low)) {
    return 'Hư chiêu';
  }
  if (/khinh\s*công|khinh\s*cong|thân\s*pháp|than\s*phap|độn\s*thuật|don\s*thuat|bộ\s*pháp/.test(low)) {
    return 'Khinh công';
  }
  if (/tâm\s*pháp|tam\s*phap|nội\s*công|noi\s*cong|vận\s*khí|công\s*pháp|tu\s*luyện/.test(low)) {
    return 'Tâm pháp';
  }
  if (/thực\s*chiêu|thuc\s*chieu|công\s*kích|chính\s*chiêu|kiếm\s*chiêu|đao\s*chiêu|chưởng\s*chiêu/.test(low)) {
    return 'Thực chiêu';
  }
  if (s && s.length <= 28) return s;
  return 'Thực chiêu';
}

export function resolveMvuMoveStatusTone(status?: string): MvuMoveStatusTone {
  const s = String(status || '').trim().toLowerCase();
  if (
    /chưa\s*mở|chua\s*mo|chưa\s*lĩnh\s*ngộ|chua\s*linh\s*ngo|chưa\s*học|khóa|khoa|locked|phong\s*ấn/.test(
      s,
    )
  ) {
    return 'locked';
  }
  if (
    /đang\s*rèn|dang\s*ren|đang\s*luyện|dang\s*luyen|sơ\s*nhập|so\s*nhap|đang\s*ngộ|training|learning/.test(
      s,
    )
  ) {
    return 'training';
  }
  return 'learned';
}

export function normalizeMvuMoveStatus(rawStatus?: string): string {
  const s = String(rawStatus || '').replace(/\s+/g, ' ').trim();
  if (!s) return 'Đã lĩnh ngộ';
  const tone = resolveMvuMoveStatusTone(s);
  if (tone === 'locked') return 'Chưa mở';
  if (tone === 'training') return 'Đang rèn luyện';
  return 'Đã lĩnh ngộ';
}

function cleanLoreMoveDescription(raw: string): string {
  return String(raw || '')
    .replace(/^\s*[:：\-–—·•]+\s*/, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 360);
}

function isLikelyNextMoveOrSectionHeader(line: string): boolean {
  const t = line.trim();
  if (!t) return true;
  if (/^#{1,6}\s+/.test(t)) return true;
  if (
    /^(?:[-*•·+]\s*)?(?:\d+[.)]\s*)?[^:\n]{2,48}\s*[([【]\s*(?:Thực\s*chiêu|Hư\s*chiêu|Giá\s*chiêu|Nộ\s*chiêu|Tâm\s*pháp|Khinh\s*công|Thần\s*thông|Pháp\s*quyết)/i.test(
      t,
    )
  ) {
    return true;
  }
  if (
    /^(?:[-*•·+]\s*)?(?:Thực\s*chiêu|Hư\s*chiêu|Giá\s*chiêu|Nộ\s*chiêu|Tâm\s*pháp|Khinh\s*công|Thần\s*thông|Pháp\s*quyết)\s*[:：\-–]/i.test(
      t,
    )
  ) {
    return true;
  }
  return false;
}

function collectLoreMoveDetailBlock(
  lines: string[],
  startLineIdx: number,
  inlineRest: string,
): string {
  const parts: string[] = [];
  const cleanInline = cleanLoreMoveDescription(inlineRest);
  if (cleanInline.length >= 6) {
    parts.push(cleanInline);
  }
  // Collect up to 3 immediate continuation / stat lines belonging to this move
  for (let k = startLineIdx + 1; k < Math.min(lines.length, startLineIdx + 4); k += 1) {
    const ln = lines[k].trim();
    if (!ln || isLikelyNextMoveOrSectionHeader(ln)) break;
    // Stop if a new top-level bullet starts another move name without stat keywords
    if (
      /^[-*•·+]\s+\*\*[^*]{2,40}\*\*/.test(ln) &&
      !/(?:tầm|hồi\s*chiêu|sát\s*thương|hiệu\s*ứng|mô\s*tả|trạng\s*thái|công\s*dụng|nội\s*lực|linh\s*lực|khống\s*chế|buff|cooldown|range)/i.test(
        ln,
      )
    ) {
      break;
    }
    const cleanedLine = cleanLoreMoveDescription(
      ln.replace(/^[-*•·+\s]+/, ''),
    );
    if (cleanedLine.length >= 4) {
      parts.push(cleanedLine);
    }
  }
  return parts.join(' · ').slice(0, 360);
}

function extractMoveDescriptionFromLorebook(
  moveName: string,
  techName: string,
  lorebook?: WorldLorebookEntry[],
): string {
  if (!lorebook || lorebook.length === 0) return '';
  const cleanMove = moveName.trim();
  const cleanTech = techName.trim();
  const foldedMove = foldForMatch(cleanMove);
  const foldedTech = foldForMatch(stripParentheticalName(cleanTech));
  if (foldedMove.length < 2) return '';

  // Also check short core move name after "·" (e.g. "Mị Ảnh · Diệt Ảnh" -> "Diệt Ảnh")
  const afterDot = cleanMove.includes('·')
    ? cleanMove.split('·').slice(1).join('·').trim()
    : '';
  const foldedShort = afterDot.length >= 3 ? foldForMatch(afterDot) : '';

  // Rank entries mentioning the parent technique first
  const enabledEntries = lorebook.filter((e) => e && e.enabled !== false && e.content);
  const sortedEntries = [...enabledEntries].sort((a, b) => {
    const aHasTech = foldedTech
      ? foldForMatch(`${a.name || ''} ${a.content || ''}`).includes(foldedTech)
      : false;
    const bHasTech = foldedTech
      ? foldForMatch(`${b.name || ''} ${b.content || ''}`).includes(foldedTech)
      : false;
    return Number(bHasTech) - Number(aHasTech);
  });

  for (const entry of sortedEntries) {
    const content = String(entry.content || '');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const foldedLine = foldForMatch(line);
      const matchedNeedle = foldedLine.includes(foldedMove)
        ? cleanMove
        : foldedShort && foldedLine.includes(foldedShort)
          ? afterDot
          : '';
      if (!matchedNeedle) continue;

      // Find text after the move name (and optional "(Loại chiêu)" / "[Loại chiêu]") on this line
      const escaped = matchedNeedle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const afterNameRe = new RegExp(
        `${escaped}\\s*(?:\\*\\*)?\\s*(?:[([【][^)\\]】]{1,40}[)\\]】])?\\s*[:：\\-–—]?\\s*(.*)$`,
        'i',
      );
      const m = afterNameRe.exec(line);
      const inlineRest = m ? m[1] || '' : '';
      const detail = collectLoreMoveDetailBlock(lines, i, inlineRest);
      if (detail.length >= 10) {
        return detail;
      }
    }
  }

  return '';
}

function buildFallbackMoveDescription(
  move: { name: string; kind?: string },
  item: MvuTechniqueItem,
  flavor: MvuGenreFlavor,
): string {
  const kind = normalizeMvuMoveKind(move.kind, move.name);
  const elem = item.element?.trim() ? ` hệ ${item.element.trim()}` : '';
  const isXianxia = flavor === 'xianxia';

  switch (kind) {
    case 'Hư chiêu':
      return isXianxia
        ? `Chiêu thức phá phòng${elem} thuộc ${item.name}, chuyên xuyên phá hộ thuẫn/giá đỡ của đối thủ và tạo sơ hở phản công.`
        : `Hư chiêu phá giá${elem} thuộc bộ ${item.name}, ra chiêu biến ảo nhằm đánh tan thế thủ/giá chiêu và mở nhịp khống chế đối phương.`;
    case 'Giá chiêu':
      return isXianxia
        ? `Thế thủ hộ thân${elem} của ${item.name}, vận chuyển linh lực hóa giải đòn công kích và phản chấn kình lực về phía địch.`
        : `Giá chiêu phòng thủ${elem} của ${item.name}, mượn lực hóa kình giúp giảm sát thương khi đỡ đòn và tích thế phản kích.`;
    case 'Nộ chiêu':
      return isXianxia
        ? `Sát chiêu bộc phát${elem} mạnh nhất trong ${item.name}, tiêu hao linh lực lớn để gây sát thương uy lực cao kèm áp chế mạnh.`
        : `Nộ chiêu tất sát${elem} của bộ ${item.name}, dồn toàn bộ chân khí bộc phát liên kích uy lực lớn, dễ xoay chuyển cục diện giao tranh.`;
    case 'Tâm pháp':
      return isXianxia
        ? `Pháp môn vận khí${elem} của ${item.name}, giúp tuần hoàn linh lực, gia tăng tu vi và củng cố nội tình khi giao chiến.`
        : `Khẩu quyết vận công${elem} của ${item.name}, điều hòa nội tức dọc theo kinh mạch, nâng cao sức bền và uy lực xuất chiêu.`;
    case 'Khinh công':
      return isXianxia
        ? `Thân pháp độn hành${elem} thuộc ${item.name}, tăng tốc độ di chuyển, né tránh công kích và chuyển vị linh hoạt trong chiến đấu.`
        : `Thân pháp khinh công${elem} thuộc ${item.name}, đề khí lướt nhanh né đòn hiểm, rút ngắn khoảng cách hoặc thoát vây tức thì.`;
    default:
      return isXianxia
        ? `Chiêu thức công kích chủ lực${elem} của ${item.name}, vận linh lực đánh thẳng vào mục tiêu với uy lực ổn định.`
        : `Thực chiêu công kích chủ lực${elem} trong bộ ${item.name}, xuất thủ dứt khoát gây sát thương trực diện và áp lực lên đối phương.`;
  }
}

function extractMovesFromLorebook(
  techName: string,
  lorebook?: WorldLorebookEntry[],
): MvuTechniqueMove[] {
  if (!lorebook || lorebook.length === 0) return [];
  const cleanName = techName.trim().toLowerCase();
  const foldedTech = foldForMatch(stripParentheticalName(techName));
  if (cleanName.length < 2) return [];

  const found: MvuTechniqueMove[] = [];
  const seen = new Set<string>();

  const pushMove = (rawName: string, rawKind?: string, rawDesc?: string) => {
    const cleaned = rawName
      .replace(/^[\s\-*•+·\d.)]+/, '')
      .replace(/["'“”‘’*`[\]()]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned || cleaned.length < 2 || cleaned.length > 64) return;
    if (cleaned.toLowerCase() === cleanName) return;
    const key = foldForMatch(cleaned);
    if (!key || seen.has(key)) return;
    seen.add(key);
    const cleanedDesc = rawDesc ? cleanLoreMoveDescription(rawDesc) : '';
    found.push({
      name: cleaned,
      kind: normalizeMvuMoveKind(rawKind, cleaned),
      status: 'Đã lĩnh ngộ',
      ...(cleanedDesc.length >= 8 ? { description: cleanedDesc } : {}),
    });
  };

  for (const entry of lorebook) {
    if (!entry?.enabled || !entry.content) continue;
    const haystack = `${entry.name || ''}\n${(entry.keywords || []).join(' ')}\n${entry.content}`;
    const lowerHay = haystack.toLowerCase();
    let hitIdx = lowerHay.indexOf(cleanName);
    if (hitIdx < 0 && foldedTech.length >= 2) {
      const hayLines = haystack.split(/\r?\n/);
      let offset = 0;
      for (const ln of hayLines) {
        if (foldForMatch(ln).includes(foldedTech)) {
          hitIdx = offset;
          break;
        }
        offset += ln.length + 1;
      }
    }
    if (hitIdx < 0) continue;

    // Inspect a generous 2200-char window around the technique mention to capture full move sets & effects
    const windowText = haystack.slice(
      Math.max(0, hitIdx - 80),
      Math.min(haystack.length, hitIdx + 2200),
    );
    const lines = windowText.split(/\r?\n/);

    for (let li = 0; li < lines.length; li += 1) {
      const trimmed = lines[li].trim();
      if (!trimmed) continue;

      // Pattern 1: "- Mị Ảnh Túng (Thực chiêu): Tầm 5m, hồi 6s — ..." or "**Quan Hỏa** [Hư chiêu] - ..."
      const nameFirst =
        /^(?:[-*•·+]\s*)?(?:\d+[.)]\s*)?(?:\*\*)?([A-ZÀ-Ỹ][^\n:()[\]【】]{1,48}?)(?:\*\*)?\s*[([【]\s*(Thực\s*chiêu|Hư\s*chiêu|Giá\s*chiêu|Nộ\s*chiêu|Tâm\s*pháp|Khinh\s*công|Thần\s*thông|Pháp\s*quyết)\s*[)\]】]\s*[:：\-–—]?\s*(.*)$/i;
      const mNameFirst = nameFirst.exec(trimmed);
      if (mNameFirst) {
        const desc = collectLoreMoveDetailBlock(lines, li, mNameFirst[3] || '');
        pushMove(mNameFirst[1], mNameFirst[2], desc);
        if (found.length >= 8) return found;
        continue;
      }

      // Pattern 2: "Thực chiêu: Thanh Phong Phất Liễu — gây sát thương..." or "Nộ chiêu - Độc Cô Cửu Kiếm: ..."
      const kindFirst =
        /(?:^|[-*•·+]\s*)(?:\*\*)?(Thực\s*chiêu|Hư\s*chiêu|Giá\s*chiêu|Nộ\s*chiêu|Tâm\s*pháp|Khinh\s*công|Thần\s*thông|Pháp\s*quyết)(?:\*\*)?\s*[:：\-–]\s*([^\n]{2,260})/i;
      const mKindFirst = kindFirst.exec(trimmed);
      if (mKindFirst) {
        const rhs = mKindFirst[2].trim();
        // Check if RHS is "MoveName — description" or "MoveName: description"
        const splitDesc = /^([^:：\-–—;,]{2,48}?)\s*(?:[:：]|[-–—]\s+)(.{8,})$/.exec(rhs);
        if (splitDesc) {
          const desc = collectLoreMoveDetailBlock(lines, li, splitDesc[2]);
          pushMove(splitDesc[1], mKindFirst[1], desc);
          if (found.length >= 8) return found;
        } else {
          const subNames = rhs.split(/[,/|·]+/);
          for (const sub of subNames) {
            if (sub.trim().length <= 44) {
              pushMove(sub, mKindFirst[1]);
              if (found.length >= 8) return found;
            }
          }
        }
      }
    }
  }

  return found;
}

/**
 * Resolves the move list for a technique in Wuxia / Xianxia modes.
 * - Preserves persisted moves and auto-enriches missing descriptions from active Lorebook.
 * - If an older save's technique has no `moves` yet, seeds a fitting move list from
 *   the active Lorebook first (including effect descriptions), then falls back to attribute/weapon-matched moves.
 */
export function resolveTechniqueMoves(
  item: MvuTechniqueItem,
  flavor: MvuGenreFlavor,
  lorebook?: WorldLorebookEntry[],
): { moves: MvuTechniqueMove[]; isSeeded: boolean } {
  if (item.moves && item.moves.length > 0) {
    const enriched = item.moves.map((mv) => {
      const existingDesc = (mv.description || '').trim();
      if (existingDesc.length >= 6) return mv;
      const loreDesc = extractMoveDescriptionFromLorebook(
        mv.name,
        item.name,
        lorebook,
      );
      if (loreDesc) {
        return { ...mv, description: loreDesc };
      }
      return {
        ...mv,
        description: buildFallbackMoveDescription(mv, item, flavor),
      };
    });
    return { moves: enriched, isSeeded: false };
  }
  if (flavor !== 'wuxia' && flavor !== 'xianxia') {
    return { moves: [], isSeeded: false };
  }

  const combined = `${item.name} ${item.category || ''} ${item.element || ''} ${item.description || ''}`.toLowerCase();
  const masteryLow = `${item.mastery || ''}`.toLowerCase();
  const layerProg = resolveTechniqueLayerProgress(item);
  const fragProg = resolveTechniqueFragmentProgress(item);

  const progressRatio =
    fragProg !== null
      ? fragProg.pct / 100
      : layerProg !== null
        ? layerProg.pct / 100
        : /đại\s*thành|viên\s*mãn|đỉnh\s*phong|tông\s*sư/.test(masteryLow)
          ? 0.9
          : /tiểu\s*thành|thuần\s*thục|tầng\s*[4-9]/.test(masteryLow)
            ? 0.6
            : /nhập\s*môn|sơ\s*nhập|tầng\s*[2-3]/.test(masteryLow)
              ? 0.35
              : 0.2;

  const assignProgressiveStatuses = (
    rawList: Array<{ name: string; kind: string; description?: string }>,
  ): MvuTechniqueMove[] =>
    rawList.map((mv, idx) => {
      let status: string;
      if (progressRatio >= 0.85) {
        status = 'Đã lĩnh ngộ';
      } else if (progressRatio >= 0.55) {
        status =
          idx <= 1
            ? 'Đã lĩnh ngộ'
            : idx === rawList.length - 1
              ? 'Đang rèn luyện'
              : 'Đã lĩnh ngộ';
      } else if (progressRatio >= 0.3) {
        status =
          idx === 0
            ? 'Đã lĩnh ngộ'
            : idx === 1
              ? 'Đang rèn luyện'
              : 'Chưa mở';
      } else {
        status = idx === 0 ? 'Đang rèn luyện' : 'Chưa mở';
      }
      const desc =
        mv.description?.trim() ||
        extractMoveDescriptionFromLorebook(mv.name, item.name, lorebook) ||
        buildFallbackMoveDescription(mv, item, flavor);
      return {
        name: mv.name,
        kind: mv.kind,
        status,
        ...(desc ? { description: desc } : {}),
      };
    });

  // 1. Try active Lorebook first for authentic named moves + effect descriptions
  const loreMoves = extractMovesFromLorebook(item.name, lorebook);
  if (loreMoves.length > 0) {
    return {
      moves: assignProgressiveStatuses(
        loreMoves.map((m) => ({
          name: m.name,
          kind: m.kind || 'Thực chiêu',
          description: m.description,
        })),
      ),
      isSeeded: true,
    };
  }

  // 2. Synthesize fitting move kit from technique name, category, and element
  const coreRoot = item.name
    .replace(
      /\b(?:tâm\s*pháp|nội\s*công|công\s*pháp|kiếm\s*pháp|đao\s*pháp|thương\s*pháp|chưởng\s*pháp|quyền\s*pháp|chỉ\s*pháp|côn\s*pháp|bộ\s*pháp|khinh\s*công|thân\s*pháp|pháp\s*quyết|bí\s*tịch|cổ\s*phổ|thần\s*công|tàn\s*quyển|chân\s*kinh)\b/gi,
      '',
    )
    .replace(/\s+/g, ' ')
    .trim();
  const rootPrefix =
    coreRoot && coreRoot.length >= 2 && coreRoot.length <= 22
      ? coreRoot
      : item.name.split(/\s+/).slice(0, 2).join(' ');

  const isInternal =
    /tâm\s*pháp|nội\s*công|chân\s*kinh|đạo\s*kinh|công\s*pháp\s*tu\s*luyện/.test(
      combined,
    ) && !/kiếm|đao|thương|chưởng|quyền|chỉ|côn|tiêu|trảo/.test(combined);
  const isMovement =
    /khinh\s*công|thân\s*pháp|độn\s*thuật|bộ\s*pháp|phi\s*hành/.test(combined);

  if (isInternal) {
    const elemTag = item.element?.trim()
      ? ` (${item.element.trim()})`
      : '';
    const seeded =
      flavor === 'xianxia'
        ? [
            { name: `${rootPrefix} · Dẫn Khí Nhập Thể${elemTag}`, kind: 'Tâm pháp' },
            { name: `${rootPrefix} · Hộ Thể Linh Cương`, kind: 'Giá chiêu' },
            { name: `${rootPrefix} · Linh Khí Quy Nguyên`, kind: 'Nộ chiêu' },
          ]
        : [
            { name: `${rootPrefix} · Vận Khí Chu Thiên${elemTag}`, kind: 'Tâm pháp' },
            { name: `${rootPrefix} · Hộ Thể Chân Khí`, kind: 'Giá chiêu' },
            { name: `${rootPrefix} · Bộc Phát Nội Kình`, kind: 'Nộ chiêu' },
          ];
    return { moves: assignProgressiveStatuses(seeded), isSeeded: true };
  }

  if (isMovement) {
    const seeded =
      flavor === 'xianxia'
        ? [
            { name: `${rootPrefix} · Đạp Hư Khởi Bộ`, kind: 'Khinh công' },
            { name: `${rootPrefix} · Huyễn Ảnh Na Di`, kind: 'Hư chiêu' },
            { name: `${rootPrefix} · Súc Địa Thành Thốn`, kind: 'Khinh công' },
          ]
        : [
            { name: `${rootPrefix} · Đề Khí Khinh Thân`, kind: 'Khinh công' },
            { name: `${rootPrefix} · Lăng Không Đổi Hướng`, kind: 'Khinh công' },
            { name: `${rootPrefix} · Tàn Ảnh Vô Ngân`, kind: 'Hư chiêu' },
          ];
    return { moves: assignProgressiveStatuses(seeded), isSeeded: true };
  }

  // Martial art / Combat technique (Sword, Saber, Spear, Palm, Fist, Xianxia Spell)
  const weaponKind = /kiếm/.test(combined)
    ? 'Kiếm'
    : /đao/.test(combined)
      ? 'Đao'
      : /thương|mâu/.test(combined)
        ? 'Thương'
        : /chưởng/.test(combined)
          ? 'Chưởng'
          : /quyền/.test(combined)
            ? 'Quyền'
            : /chỉ/.test(combined)
              ? 'Chỉ'
              : /côn|bổng/.test(combined)
                ? 'Côn'
                : /tiêu|ám\s*khí|phi\s*đao/.test(combined)
                  ? 'Tiêu'
                  : flavor === 'xianxia'
                    ? 'Quyết'
                    : 'Thức';

  const seeded =
    flavor === 'xianxia'
      ? [
          { name: `${rootPrefix} · Khởi ${weaponKind}`, kind: 'Thực chiêu' },
          { name: `${rootPrefix} · Phá Trận ${weaponKind}`, kind: 'Hư chiêu' },
          { name: `${rootPrefix} · Ngự Linh Hộ Thân`, kind: 'Giá chiêu' },
          { name: `${rootPrefix} · Tuyệt Ảnh Chân ${weaponKind}`, kind: 'Nộ chiêu' },
        ]
      : [
          { name: `${rootPrefix} · Trực Phá ${weaponKind}`, kind: 'Thực chiêu' },
          { name: `${rootPrefix} · Hư Ảnh Phá Giá`, kind: 'Hư chiêu' },
          { name: `${rootPrefix} · Hoành ${weaponKind} Thủ Thế`, kind: 'Giá chiêu' },
          { name: `${rootPrefix} · Nộ Phá Thương Khung`, kind: 'Nộ chiêu' },
        ];

  return { moves: assignProgressiveStatuses(seeded), isSeeded: true };
}

export interface MvuFlavorMeta {
  panelTitle: string;
  badgeLabel: string;
  buttonTitle: string;
  buttonAriaLabel: string;
  techUnit: string;
  itemUnit: string;
  relUnit: string;
}

export const MVU_EQUIPMENT_SLOT_KEYS: MvuEquipmentSlotKey[] = [
  'outfit',
  'weapon',
  'mount',
  'pet',
  'accessory',
];

export function getMvuEquipmentSlotMeta(
  slot: MvuEquipmentSlotKey,
  flavor: MvuGenreFlavor,
): { label: string; shortLabel: string; emptyHint: string } {
  if (flavor === 'xianxia') {
    switch (slot) {
      case 'outfit':
        return {
          label: 'Pháp Y / Đạo Bào PVC',
          shortLabel: 'Y Phục',
          emptyHint: 'Chưa mặc Pháp Y / PVC (đang dùng thường phục)',
        };
      case 'weapon':
        return {
          label: 'Vũ Khí PVC / Thần Binh',
          shortLabel: 'Vũ Khí',
          emptyHint: 'Chưa trang bị Pháp Bảo / Thần Binh PVC',
        };
      case 'mount':
        return {
          label: 'Tọa Kỵ / Linh Thú PVC',
          shortLabel: 'Tọa Kỵ',
          emptyHint: 'Chưa triệu gọi Tọa Kỵ / Phi Kiếm PVC',
        };
      case 'pet':
        return {
          label: 'Linh Sủng PVC',
          shortLabel: 'Linh Sủng',
          emptyHint: 'Chưa mang theo Linh Sủng đồng hành',
        };
      case 'accessory':
        return {
          label: 'Trân Ngoạn / Bối Sức / Động Phủ PVC',
          shortLabel: 'Trân Ngoạn',
          emptyHint: 'Chưa đeo Ngọc Bội / Trân Ngoạn PVC',
        };
    }
  }
  if (flavor === 'one_piece') {
    switch (slot) {
      case 'outfit':
        return {
          label: 'Y Phục / Áo Choàng Đặc Trưng',
          shortLabel: 'Y Phục',
          emptyHint: 'Chưa thay trang phục / áo choàng đặc trưng',
        };
      case 'weapon':
        return {
          label: 'Vũ Khí / Danh Kiếm Chính',
          shortLabel: 'Vũ Khí',
          emptyHint: 'Chưa trang bị Danh Kiếm / Vũ Khí chính',
        };
      case 'mount':
        return {
          label: 'Chiến Thuyền / Tọa Kỵ Biển',
          shortLabel: 'Chiến Thuyền',
          emptyHint: 'Chưa có chiến thuyền / tọa kỵ riêng',
        };
      case 'pet':
        return {
          label: 'Linh Sủng / Thú Cưng Đồng Hành',
          shortLabel: 'Linh Sủng',
          emptyHint: 'Chưa có linh vật / thú cưng đi cùng',
        };
      case 'accessory':
        return {
          label: 'Trân Ngoạn / Bảo Vật Đeo Người',
          shortLabel: 'Bảo Vật',
          emptyHint: 'Chưa đeo mũ / bảo vật / phụ kiện biểu tượng',
        };
    }
  }
  switch (slot) {
    case 'outfit':
      return {
        label: 'Y Phục PVC / Giáp Trụ',
        shortLabel: 'Y Phục',
        emptyHint: 'Chưa mặc Y Phục PVC (đang dùng thường phục)',
      };
    case 'weapon':
      return {
        label: 'Vũ Khí PVC / Thần Binh',
        shortLabel: 'Vũ Khí',
        emptyHint: 'Chưa trang bị Vũ Khí PVC / Thần Binh',
      };
    case 'mount':
      return {
        label: 'Tọa Kỵ PVC',
        shortLabel: 'Tọa Kỵ',
        emptyHint: 'Chưa cưỡi / triệu gọi Tọa Kỵ PVC',
      };
    case 'pet':
      return {
        label: 'Linh Sủng PVC',
        shortLabel: 'Linh Sủng',
        emptyHint: 'Chưa mang theo Linh Sủng PVC',
      };
    case 'accessory':
      return {
        label: 'Trân Ngoạn / Bối Sức / Gia Viên PVC',
        shortLabel: 'Trân Ngoạn',
        emptyHint: 'Chưa đeo Trân Ngoạn / Bối Sức / Gia Viên PVC',
      };
  }
}

export type MvuItemQualityTier =
  | 'pham'
  | 'thuong_pham'
  | 'tuyet_the'
  | 'than_thoai';

const LOW_QUALITY_LABEL_RE =
  /^(?:phàm|phàm\s*phẩm|pham|pham\s*pham|hạ\s*phẩm|ha\s*pham|thường|bình\s*thường|sơ\s*cấp|nhập\s*môn|common|normal|basic)$/i;

export function isLowQualityLabel(quality?: string): boolean {
  const q = (quality || '').trim();
  return !q || LOW_QUALITY_LABEL_RE.test(q);
}

function qualityTierRank(tier: MvuItemQualityTier): number {
  if (tier === 'than_thoai') return 3;
  if (tier === 'tuyet_the') return 2;
  if (tier === 'thuong_pham') return 1;
  return 0;
}

export function resolveMvuQualityTier(
  quality?: string,
  textHint?: string,
): { tier: MvuItemQualityTier; label: string } {
  const cleanQ = (quality || '').trim();
  const lowQ = isLowQualityLabel(cleanQ);
  const raw = `${cleanQ} ${textHint || ''}`.toLowerCase();

  if (
    /tuyệt\s*thế\s*thần\s*công|bắc\s*minh\s*thần\s*công|cửu\s*âm\s*chân\s*kinh|cửu\s*dương\s*thần\s*công|dịch\s*cân\s*kinh|độc\s*cô\s*cửu\s*kiếm|quỳ\s*hoa\s*bảo\s*điển|thái\s*huyền\s*kinh|lục\s*mạch\s*thần\s*kiếm|lăng\s*ba\s*vi\s*bộ|tiên\s*thiên\s*công|hàng\s*long\s*thập\s*bát\s*chưởng|giáng\s*long\s*thập\s*bát\s*chưởng|thần\s*công|đế\s*kinh|tiên\s*kinh|tiên\s*quyết|thánh\s*công|thiên\s*giai|thần\s*thoại|chi\s*tôn|chí\s*tôn|vô\s*thượng|tiên\s*khí|thánh\s*khí|hồng\s*hoang|thái\s*cổ|cực\s*phẩm\s*tối\s*thượng|mythic|legendary|đồ\s*long|ỷ\s*thiên|bá\s*vương\s*thương|thiên\s*y\s*vô\s*phùng|xích\s*thố|cửu\s*vĩ|thanh\s*loan|thực\s*thiết\s*thú/i.test(
      raw,
    )
  ) {
    let fallbackLabel = 'Thần Thoại';
    if (
      /tuyệt\s*thế\s*thần\s*công|bắc\s*minh\s*thần\s*công|cửu\s*âm\s*chân\s*kinh|cửu\s*dương\s*thần\s*công|dịch\s*cân\s*kinh|độc\s*cô\s*cửu\s*kiếm|quỳ\s*hoa\s*bảo\s*điển|thái\s*huyền\s*kinh|lục\s*mạch\s*thần\s*kiếm|hàng\s*long\s*thập\s*bát\s*chưởng|giáng\s*long\s*thập\s*bát\s*chưởng/i.test(
        raw,
      )
    ) {
      fallbackLabel = 'Tuyệt Thế Thần Công';
    } else if (/thần\s*công/i.test(raw)) {
      fallbackLabel = 'Thần Công';
    } else if (/đế\s*kinh/i.test(raw)) {
      fallbackLabel = 'Đế Kinh';
    } else if (/tiên\s*quyết|tiên\s*kinh/i.test(raw)) {
      fallbackLabel = 'Tiên Quyết';
    } else if (/thiên\s*giai/i.test(raw)) {
      fallbackLabel = 'Thiên Giai';
    }
    return {
      tier: 'than_thoai',
      label: !lowQ ? cleanQ : fallbackLabel,
    };
  }

  if (
    /cổ\s*phổ|mị\s*ảnh\s*kiếm\s*pháp|đả\s*cẩu\s*bổng|huyết\s*hải\s*ma\s*đao|tuyết\s*trai\s*kiếm\s*pháp|đoạn\s*tình\s*thất\s*tuyệt|tham\s*hợp\s*chỉ|tịch\s*tà\s*kiếm\s*phổ|hấp\s*tinh\s*đại\s*pháp|trấn\s*phái|trấn\s*tông|trấn\s*sơn|tuyệt\s*học|tuyệt\s*thế|tuyệt\s*kỹ|thất\s*truyền|địa\s*giai|thần\s*thông|bảo\s*điển|thần\s*binh|cực\s*phẩm|bảo\s*khí|linh\s*bảo|phi\s*ngư|nghê\s*thường|lịch\s*tuyền|thần\s*điêu|bạch\s*hổ|cửu\s*long\s*ngọc\s*bội|thiên\s*cơ\s*tán|ngọc\s*tiêu|epic/i.test(
      raw,
    )
  ) {
    let fallbackLabel = 'Tuyệt Thế';
    if (
      /cổ\s*phổ|mị\s*ảnh\s*kiếm\s*pháp|đả\s*cẩu\s*bổng|huyết\s*hải\s*ma\s*đao|tuyết\s*trai\s*kiếm\s*pháp|đoạn\s*tình\s*thất\s*tuyệt/i.test(
        raw,
      )
    ) {
      fallbackLabel = 'Cổ Phổ';
    } else if (/trấn\s*phái|trấn\s*tông|trấn\s*sơn/i.test(raw)) {
      fallbackLabel = /trấn\s*tông/i.test(raw) ? 'Trấn Tông' : 'Trấn Phái';
    } else if (/tuyệt\s*học/i.test(raw)) {
      fallbackLabel = 'Tuyệt Học';
    } else if (/địa\s*giai/i.test(raw)) {
      fallbackLabel = 'Địa Giai';
    }
    return {
      tier: 'tuyet_the',
      label: !lowQ ? cleanQ : fallbackLabel,
    };
  }

  if (
    /thượng\s*phẩm|trung\s*phẩm|cao\s*cấp|cao\s*giai|huyền\s*giai|trân\s*phẩm|tinh\s*chế|trường\s*phong\s*y|kiếm\s*hạp|thính\s*vũ\s*hiên|pvc|phong\s*vật\s*chí|rare|danh\s*kiếm|tàn\s*quyển|ẩn\s*thế/i.test(
      raw,
    )
  ) {
    const fallbackLabel = /trung\s*phẩm/i.test(raw)
      ? 'Trung Phẩm'
      : /huyền\s*giai/i.test(raw)
        ? 'Huyền Giai'
        : 'Thượng Phẩm';
    return {
      tier: 'thuong_pham',
      label: !lowQ ? cleanQ : fallbackLabel,
    };
  }

  return { tier: 'pham', label: cleanQ || 'Phàm Phẩm' };
}

export interface ResolvedTechniqueQuality {
  tier: MvuItemQualityTier;
  label: string;
  correctedFromMismatch: boolean;
  fromLorebook: boolean;
}

function foldForMatch(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function stripParentheticalName(name: string): string {
  return String(name || '')
    .replace(/\s*[([【「][^)\]】」]*[)\]】」]\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractLorebookContextForTechnique(
  techName: string,
  lorebook?: WorldLorebookEntry[],
): string {
  if (!lorebook || lorebook.length === 0) return '';
  const rawName = techName.trim();
  const strippedName = stripParentheticalName(rawName);
  const needles = Array.from(
    new Set(
      [rawName, strippedName]
        .map((n) => n.trim().toLowerCase())
        .filter((n) => n.length >= 2),
    ),
  );
  const foldedNeedles = Array.from(
    new Set(needles.map((n) => foldForMatch(n)).filter((n) => n.length >= 2)),
  );
  if (needles.length === 0) return '';

  const contexts: string[] = [];

  for (const entry of lorebook) {
    if (!entry || entry.enabled === false) continue;
    const titleStr = String(entry.name || '');
    const kwStr = Array.isArray(entry.keywords) ? entry.keywords.join(' ') : '';
    const contentStr = String(entry.content || '');

    const titleAndKw = `${titleStr} ${kwStr}`;
    const lowerTitleKw = titleAndKw.toLowerCase();
    const foldedTitleKw = foldForMatch(titleAndKw);

    let matchedInEntry =
      needles.some((n) => lowerTitleKw.includes(n)) ||
      foldedNeedles.some((n) => foldedTitleKw.includes(n));

    if (contentStr) {
      const lowerContent = contentStr.toLowerCase();
      let hitIdx = -1;
      for (const n of needles) {
        const idx = lowerContent.indexOf(n);
        if (idx >= 0) {
          hitIdx = idx;
          break;
        }
      }

      if (hitIdx < 0 && foldedNeedles.length > 0) {
        // Line-by-line diacritic-insensitive fallback so indices remain accurate
        const lines = contentStr.split(/\r?\n/);
        let offset = 0;
        for (const line of lines) {
          const foldedLine = foldForMatch(line);
          if (foldedNeedles.some((n) => foldedLine.includes(n))) {
            hitIdx = offset;
            break;
          }
          offset += line.length + 1;
        }
      }

      if (hitIdx >= 0) {
        matchedInEntry = true;
        // Capture nearest preceding heading within 1600 chars to catch sections like "### Võ Học Cổ Phổ" or "## Tuyệt Thế Thần Công"
        const beforeChunk = contentStr.slice(
          Math.max(0, hitIdx - 1600),
          hitIdx,
        );
        const beforeLines = beforeChunk.split(/\r?\n/);
        let nearestHeading = '';
        for (let i = beforeLines.length - 1; i >= 0; i -= 1) {
          const ln = beforeLines[i].trim();
          if (!ln) continue;
          if (
            /^(?:#{1,6}\s+|\[[^\]]{2,60}\]|\*\*[^*]{2,70}\*\*|[IVX]+\.\s+|\d+\.\s+|===|---)/i.test(
              ln,
            ) ||
            (/(?:cổ\s*phổ|thần\s*công|tuyệt\s*thế|tuyệt\s*học|trấn\s*phái|trấn\s*tông|thượng\s*phẩm|trung\s*phẩm|phàm\s*phẩm|tiên\s*quyết|đế\s*kinh|thiên\s*giai|địa\s*giai|huyền\s*giai|nội\s*công|võ\s*học)/i.test(
              ln,
            ) &&
              ln.length <= 90 &&
              /:$|】$|\]$|\*\*$/.test(ln))
          ) {
            nearestHeading = ln;
            break;
          }
        }

        const localSnippet = contentStr.slice(
          Math.max(0, hitIdx - 180),
          Math.min(contentStr.length, hitIdx + 360),
        );
        contexts.push(
          [titleStr, kwStr, nearestHeading, localSnippet]
            .filter(Boolean)
            .join(' | '),
        );
        continue;
      }
    }

    if (matchedInEntry) {
      contexts.push(
        [titleStr, kwStr, contentStr.slice(0, 420)].filter(Boolean).join(' | '),
      );
    }
  }

  return contexts.join('\n');
}

function classifyTechniqueGradeFromSignalText(
  signalText: string,
  flavor: MvuGenreFlavor,
  hasFragments: boolean,
): { tier: MvuItemQualityTier; label: string } | null {
  const s = String(signalText || '').toLowerCase();
  if (!s.trim()) return null;

  // 1. Tuyệt Thế Thần Công / Thần Công / Đế Kinh / Tiên Quyết (Tier: than_thoai)
  if (
    /tuyệt\s*thế\s*thần\s*công|bắc\s*minh\s*thần\s*công|cửu\s*âm\s*chân\s*kinh|cửu\s*dương\s*thần\s*công|dịch\s*cân\s*kinh|độc\s*cô\s*cửu\s*kiếm|quỳ\s*hoa\s*bảo\s*điển|thái\s*huyền\s*kinh|lục\s*mạch\s*thần\s*kiếm|lăng\s*ba\s*vi\s*bộ|tiên\s*thiên\s*công|hàng\s*long\s*thập\s*bát\s*chưởng|giáng\s*long\s*thập\s*bát\s*chưởng|vô\s*thượng\s*thần\s*công|thần\s*công\s*cái\s*thế/i.test(
      s,
    )
  ) {
    return { tier: 'than_thoai', label: 'Tuyệt Thế Thần Công' };
  }
  if (/đế\s*kinh/i.test(s)) {
    return { tier: 'than_thoai', label: 'Đế Kinh' };
  }
  if (/tiên\s*quyết|tiên\s*kinh|tiên\s*pháp/i.test(s)) {
    return { tier: 'than_thoai', label: 'Tiên Quyết' };
  }
  if (/thần\s*công|thánh\s*công|thần\s*điển/i.test(s)) {
    return {
      tier: 'than_thoai',
      label: /thánh\s*công/i.test(s) ? 'Thánh Công' : 'Thần Công',
    };
  }
  if (/thiên\s*giai/i.test(s)) {
    return { tier: 'than_thoai', label: 'Thiên Giai' };
  }
  if (/thần\s*thoại|chí\s*tôn|vô\s*thượng|hồng\s*hoang|thái\s*cổ/i.test(s)) {
    return { tier: 'than_thoai', label: 'Thần Thoại' };
  }

  // 2. Cổ Phổ / Trấn Phái / Tuyệt Học / Tuyệt Thế (Tier: tuyet_the)
  if (
    /cổ\s*phổ|võ\s*học\s*cổ\s*phổ|cổ\s*kiếm\s*phổ|cổ\s*đao\s*phổ|mị\s*ảnh\s*kiếm\s*pháp|đả\s*cẩu\s*bổng|huyết\s*hải\s*ma\s*đao|tuyết\s*trai\s*kiếm\s*pháp|đoạn\s*tình\s*thất\s*tuyệt|long\s*trảo\s*thủ|tham\s*hợp\s*chỉ|thái\s*cực\s*quyền\s*cổ/i.test(
      s,
    )
  ) {
    return { tier: 'tuyet_the', label: 'Cổ Phổ' };
  }
  if (/trấn\s*phái|trấn\s*tông|trấn\s*sơn|chí\s*bảo\s*môn\s*phái/i.test(s)) {
    return {
      tier: 'tuyet_the',
      label:
        flavor === 'xianxia' || /trấn\s*tông/i.test(s)
          ? 'Trấn Tông'
          : 'Trấn Phái',
    };
  }
  if (/địa\s*giai/i.test(s)) {
    return { tier: 'tuyet_the', label: 'Địa Giai' };
  }
  if (
    /tuyệt\s*học|tuyệt\s*kỹ|tuyệt\s*thế|thất\s*truyền|tịch\s*tà\s*kiếm\s*phổ|hấp\s*tinh\s*đại\s*pháp|bảo\s*điển|thần\s*thông|cực\s*phẩm/i.test(
      s,
    )
  ) {
    if (/thần\s*thông/i.test(s) && flavor === 'xianxia') {
      return { tier: 'tuyet_the', label: 'Thần Thông' };
    }
    if (/tuyệt\s*học/i.test(s)) {
      return { tier: 'tuyet_the', label: 'Tuyệt Học' };
    }
    if (/thất\s*truyền/i.test(s) && flavor === 'wuxia') {
      return { tier: 'tuyet_the', label: 'Cổ Phổ' };
    }
    return { tier: 'tuyet_the', label: 'Tuyệt Thế' };
  }

  // 3. Thượng Phẩm / Trung Phẩm / Huyền Giai / Tàn Quyển (Tier: thuong_pham)
  if (hasFragments && flavor === 'wuxia') {
    return { tier: 'tuyet_the', label: 'Cổ Phổ' };
  }
  if (/huyền\s*giai/i.test(s)) {
    return { tier: 'thuong_pham', label: 'Huyền Giai' };
  }
  if (
    /thượng\s*phẩm|cao\s*giai|cao\s*cấp|trân\s*phẩm|ẩn\s*thế|tàn\s*quyển|nhất\s*lưu/i.test(
      s,
    ) ||
    hasFragments
  ) {
    return {
      tier: 'thuong_pham',
      label: 'Thượng Phẩm',
    };
  }
  if (/trung\s*phẩm|trung\s*giai|trung\s*cấp|nhị\s*lưu/i.test(s)) {
    return { tier: 'thuong_pham', label: 'Trung Phẩm' };
  }

  return null;
}

/**
 * Resolves the accurate quality tier and Vietnamese classification label for a technique
 * by cross-checking active Lorebook entries and intrinsic martial-art properties.
 * Prevents Cổ Phổ / Thần Công / Trấn Phái techniques from ever being mislabeled as "Phàm Phẩm".
 */
export function resolveTechniqueQuality(
  item: MvuTechniqueItem,
  flavor: MvuGenreFlavor,
  lorebook?: WorldLorebookEntry[],
): ResolvedTechniqueQuality | null {
  const cleanQ = (item.quality || '').trim();
  const hasFragments = Boolean(
    (typeof item.fragmentsMax === 'number' && item.fragmentsMax > 0) ||
      resolveTechniqueFragmentProgress(item),
  );

  // One Piece keeps standard behavior
  if (flavor === 'one_piece') {
    const hasSpecial =
      Boolean(cleanQ) ||
      /tuyệt\s*thế|thần\s*thoại|thượng\s*phẩm|bá\s*vương|thức\s*tỉnh/i.test(
        `${item.name} ${item.category || ''} ${item.description || ''}`,
      );
    if (!hasSpecial) return null;
    const resolved = resolveMvuQualityTier(
      cleanQ,
      `${item.name} ${item.category || ''} ${item.description || ''}`,
    );
    return {
      tier: resolved.tier,
      label: resolved.label,
      correctedFromMismatch: false,
      fromLorebook: false,
    };
  }

  const loreContext = extractLorebookContextForTechnique(item.name, lorebook);
  const fromLore = loreContext
    ? classifyTechniqueGradeFromSignalText(loreContext, flavor, hasFragments)
    : null;
  const ownSignal = `${item.name} ${item.category || ''} ${item.description || ''}`;
  const fromOwn = classifyTechniqueGradeFromSignalText(
    ownSignal,
    flavor,
    hasFragments,
  );

  // Prefer the highest authoritative signal between Lorebook and intrinsic technique text
  let authoritative: { tier: MvuItemQualityTier; label: string; fromLorebook: boolean } | null =
    null;
  if (fromLore && fromOwn) {
    if (qualityTierRank(fromLore.tier) >= qualityTierRank(fromOwn.tier)) {
      authoritative = { ...fromLore, fromLorebook: true };
    } else {
      authoritative = { ...fromOwn, fromLorebook: false };
    }
  } else if (fromLore) {
    authoritative = { ...fromLore, fromLorebook: true };
  } else if (fromOwn) {
    authoritative = { ...fromOwn, fromLorebook: false };
  }

  const storedResolved = cleanQ ? resolveMvuQualityTier(cleanQ) : null;
  const storedIsLow = isLowQualityLabel(cleanQ);

  if (authoritative) {
    const storedRank = storedResolved ? qualityTierRank(storedResolved.tier) : -1;
    const authRank = qualityTierRank(authoritative.tier);

    // Fix if stored quality is missing, mistakenly "Phàm Phẩm"/"Phàm", or strictly lower than Lorebook/intrinsic grade
    if (storedIsLow || storedRank < authRank) {
      return {
        tier: authoritative.tier,
        label: authoritative.label,
        correctedFromMismatch: true,
        fromLorebook: authoritative.fromLorebook,
      };
    }

    // Stored quality already matches or exceeds tier with a valid non-low label
    return {
      tier: storedResolved ? storedResolved.tier : authoritative.tier,
      label: cleanQ || authoritative.label,
      correctedFromMismatch: false,
      fromLorebook: authoritative.fromLorebook,
    };
  }

  // No high-tier Lorebook or intrinsic signal: only show Phàm Phẩm (or explicit quality) if explicitly set
  if (cleanQ && storedResolved) {
    return {
      tier: storedResolved.tier,
      label: storedResolved.label,
      correctedFromMismatch: false,
      fromLorebook: false,
    };
  }

  return null;
}

/**
 * Reconciles all techniques inside an MVU snapshot against the active Lorebook &
 * intrinsic martial-art grades, fixing any mislabeled "Phàm Phẩm" entries in-place
 * while preserving layer progress, fragments, mastery, description, and moves.
 */
export function reconcileMvuSnapshotTechniquesWithLorebook(
  snapshot: MvuSnapshot | null,
  flavor: MvuGenreFlavor,
  lorebook?: WorldLorebookEntry[],
): { snapshot: MvuSnapshot | null; changed: boolean } {
  if (!snapshot) {
    return { snapshot, changed: false };
  }

  let changed = false;
  let nextTechniques = snapshot.techniques || [];

  if (
    (flavor === 'wuxia' || flavor === 'xianxia') &&
    Array.isArray(snapshot.techniques) &&
    snapshot.techniques.length > 0
  ) {
    nextTechniques = snapshot.techniques.map((tech) => {
      const resolved = resolveTechniqueQuality(tech, flavor, lorebook);
      if (!resolved || !resolved.correctedFromMismatch) {
        return tech;
      }
      const prevQ = (tech.quality || '').trim();
      if (prevQ === resolved.label) {
        return tech;
      }
      changed = true;
      return {
        ...tech,
        quality: resolved.label,
      };
    });
  }

  let nextInventory = snapshot.inventory || [];
  if (
    (flavor === 'wuxia' || flavor === 'xianxia' || flavor === 'one_piece') &&
    Array.isArray(snapshot.inventory) &&
    snapshot.inventory.length > 0
  ) {
    const cleanedInv = cleanAndConsolidateMvuInventory(snapshot.inventory, {
      techniques: nextTechniques,
      deletedKeys: new Set(snapshot.deletedInventoryKeys || []),
    });
    if (cleanedInv.changed) {
      nextInventory = cleanedInv.items;
      changed = true;
    }
  }

  let nextSnapshot: MvuSnapshot = changed
    ? {
        ...snapshot,
        techniques: nextTechniques,
        inventory: nextInventory,
      }
    : snapshot;

  // Auto-reconcile Jianghu High-Tier Internal Art realm rank (Wuxia / Xianxia only)
  if (flavor === 'wuxia' || flavor === 'xianxia') {
    const realmReconciled = reconcileMvuSnapshotJianghuRealm(nextSnapshot);
    if (realmReconciled.changed && realmReconciled.snapshot) {
      nextSnapshot = realmReconciled.snapshot;
      changed = true;
    }
  }

  // Auto-reconcile Wuxia PVC stats, passives & Bảo Y Kháng Rách durability
  if (flavor === 'wuxia') {
    const pvcReconciled = reconcileMvuSnapshotWuxiaPvc(nextSnapshot);
    if (pvcReconciled.changed && pvcReconciled.snapshot) {
      nextSnapshot = pvcReconciled.snapshot;
      changed = true;
    }
  }

  if (!changed) {
    return { snapshot, changed: false };
  }

  return {
    snapshot: nextSnapshot,
    changed: true,
  };
}

export type MvuTitleTier =
  | 'pham'
  | 'tan_tu'
  | 'cao_thu'
  | 'tuyet_the'
  | 'than_thoai'
  | 'ma_dau';

export function resolveMvuTitleTier(
  title?: string,
  explicitTier?: string,
): MvuTitleTier {
  const cleanTitle = (title || '').trim();
  if (
    !cleanTitle ||
    /^(?:chưa\s*có|không|none|n\/a|-|—)$/i.test(cleanTitle)
  ) {
    return 'pham';
  }
  const combined = `${explicitTier || ''} ${cleanTitle}`.toLowerCase();
  if (
    /ma\s*đầu|truy\s*nã\s*đỏ|ác\s*nhân|huyết\s*ma|sát\s*thần|ma\s*tôn|ác\s*ma|tội\s*phạm|ma_dau|red/i.test(
      combined,
    )
  ) {
    return 'ma_dau';
  }
  if (
    /thần\s*thoại|minh\s*chủ|võ\s*lâm\s*minh\s*chủ|chí\s*tôn|đại\s*đế|tiên\s*đế|tứ\s*hoàng|vua\s*hải\s*tặc|thiên\s*hạ\s*đệ\s*nhất|than_thoai|gold/i.test(
      combined,
    )
  ) {
    return 'than_thoai';
  }
  if (
    /tuyệt\s*thế|tông\s*sư|đại\s*tông\s*sư|thánh\s*nhân|chân\s*quân|thương\s*thánh|kiếm\s*thánh|đô\s*đốc|thất\s*vũ\s*hải|tuyet_the|purple/i.test(
      combined,
    )
  ) {
    return 'tuyet_the';
  }
  if (
    /cao\s*thủ|thương\s*khách|kiếm\s*khách|đao\s*khách|bá\s*vương|chưởng\s*môn|trưởng\s*lão|siêu\s*tân\s*tinh|phó\s*đô\s*đốc|cao_thu|blue/i.test(
      combined,
    )
  ) {
    return 'cao_thu';
  }
  if (
    /tân\s*tú|hiệp\s*nghĩa|hiệp\s*khách|thiếu\s*hiệp|nữ\s*hiệp|tuấn\s*kiệt|trường\s*phong|tan_tu|green/i.test(
      combined,
    )
  ) {
    return 'tan_tu';
  }
  return 'pham';
}

export type MvuFactionAlignment = 'hiep' | 'trung_lap' | 'ac';

export function resolveMvuFactionAlignment(
  faction?: string,
  explicitAlignment?: string,
): MvuFactionAlignment {
  const combined = `${explicitAlignment || ''} ${faction || ''}`.toLowerCase();
  if (
    /tà\s*đạo|phe\s*ác|ma\s*giáo|ma\s*tông|huyết\s*đao|cực\s*lạc\s*cốc|cẩm\s*y\s*vệ|triều\s*đình|đông\s*xưởng|tây\s*xưởng|ngũ\s*độc|minh\s*giáo|tứ\s*hoàng\s*hắc|chính\s*quyền\s*thế\s*giới|cp0|cp9|evil|ac/i.test(
      combined,
    )
  ) {
    return 'ac';
  }
  if (
    /chính\s*đạo|phe\s*hiệp|bát\s*đại\s*phái|thiếu\s*lâm|võ\s*đang|nga\s*mi|cái\s*bang|hoa\s*sơn|quân\s*tử\s*đường|thiên\s*sách|hải\s*quân|quân\s*cách\s*mạng|chính\s*tông|thánh\s*địa|hiep|righteous/i.test(
      combined,
    )
  ) {
    return 'hiep';
  }
  return 'trung_lap';
}

export function inferEquipmentSlotFromItem(
  item: Pick<MvuInventoryItem, 'name' | 'category' | 'slot'>,
): MvuEquipmentSlotKey | null {
  if (
    item.slot &&
    MVU_EQUIPMENT_SLOT_KEYS.includes(item.slot)
  ) {
    return item.slot;
  }
  const combined = `${item.category || ''} ${item.name}`.toLowerCase();
  if (
    /y\s*phục|giáp\s*trụ|trang\s*phục|ngoại\s*trang|pháp\s*y|đạo\s*bào|cẩm\s*tú\s*bào|vũ\s*y|trường\s*phong\s*y|thiên\s*y|thanh\s*sam|áo\s*choàng|chiến\s*giáp|y\s*trang|\báo\b|\bbào\b/i.test(
      combined,
    )
  ) {
    return 'outfit';
  }
  if (
    /tọa\s*kỵ|bảo\s*mã|chiến\s*mã|xích\s*thố|bạch\s*hổ\s*vương|thần\s*điêu|cửu\s*vĩ\s*linh\s*hồ|phi\s*kiếm\s*tọa|chiến\s*thuyền|tàu\s*hải\s*tặc|tuấn\s*mã|bạch\s*mã|hắc\s*mã|xích\s*mã|lạc\s*đà|tuyệt\s*địa|bôn\s*tiêu|hãn\s*huyết|ô\s*chuy|hắc\s*bảo\s*câu|lư\s*vĩ|lừa\s*(?:vui\s*vẻ|cưỡi\s*ngược)|song\s*kỵ|chó\s*kéo\s*xe/i.test(
      combined,
    ) ||
    isWuxiaMountName(combined)
  ) {
    return 'mount';
  }
  if (
    /linh\s*sủng|yêu\s*sủng|thú\s*cưng|tiểu\s*bạch\s*hầu|xích\s*linh\s*hồ|thanh\s*loan|thực\s*thiết\s*thú|linh\s*vật|bạch\s*linh\s*nhi|xích\s*hỏa\s*điểu|bạch\s*ưng|cú\s*đêm|điêu\s*bạc|thiểm\s*điện\s*điêu|tiểu\s*dương\s*mị\s*mị|tiểu\s*thú\s*manh\s*manh|hoàng\s*điêu|thổ\s*khuyển|kim\s*mao\s*thử|hầu\s*tử\s*giang\s*nam|hống\s*thiên\s*kỳ\s*lân|sóc\s*nhỏ\s*quả\s*quả/i.test(
      combined,
    ) ||
    isWuxiaPetName(combined)
  ) {
    return 'pet';
  }
  if (
    /trân\s*ngoạn|bối\s*sức|gia\s*viên|động\s*phủ|ngọc\s*bội|thiên\s*cơ\s*tán|kiếm\s*hạp|ngọc\s*tiêu|thính\s*vũ\s*hiên|hương\s*nang|trâm\s*ngọc|nhẫn\s*trữ\s*vật|mũ\s*rơm/i.test(
      combined,
    )
  ) {
    return 'accessory';
  }
  if (
    /binh\s*khí|vũ\s*khí|thần\s*binh|pháp\s*bảo|linh\s*khí|danh\s*kiếm|trường\s*thương|bá\s*vương\s*thương|lịch\s*tuyền\s*thương|ỷ\s*thiên|đồ\s*long|kiếm|đao|thương|kích|côn|trượng|cung|chủy\s*thủ|ám\s*khí|súng|chùy/i.test(
      combined,
    ) &&
    !/bí\s*kíp|tàn\s*quyển|kiếm\s*phổ|đao\s*phổ|thương\s*phổ|ngọc\s*giản|tâm\s*pháp/i.test(
      combined,
    )
  ) {
    return 'weapon';
  }
  return null;
}

export function getMvuFlavorMeta(flavor: MvuGenreFlavor): MvuFlavorMeta {
  if (flavor === 'wuxia') {
    return {
      panelTitle: 'MVU · Giang Hồ & Võ Học',
      badgeLabel: 'Kiếm Hiệp',
      buttonTitle:
        'Mở bảng MVU · Giang Hồ & Võ Học (đồng bộ 1 chiều từ chính văn)',
      buttonAriaLabel: 'Mở MVU Giang Hồ và Võ Học',
      techUnit: 'võ học',
      itemUnit: 'vật phẩm',
      relUnit: 'nhân mạch',
    };
  }
  if (flavor === 'one_piece') {
    return {
      panelTitle: 'World Economic Journal · Thời Báo Biển Cả',
      badgeLabel: 'One Piece',
      buttonTitle:
        'Mở Thời Báo Kinh Tế Thế Giới · World Economic Journal (đồng bộ 1 chiều từ chính văn)',
      buttonAriaLabel: 'Mở World Economic Journal One Piece MVU',
      techUnit: 'tuyệt kỹ',
      itemUnit: 'vật phẩm',
      relUnit: 'đồng đội & quan hệ',
    };
  }
  if (flavor === 'showbiz') {
    return {
      panelTitle: 'VOGUE / BILLBOARD · Artist & Empire Dossier',
      badgeLabel: 'Showbiz',
      buttonTitle:
        'Mở Hồ Sơ Đỉnh Lưu & Đế Chế Showbiz (VOGUE / BILLBOARD Artist & Empire Dossier)',
      buttonAriaLabel: 'Mở MVU Hồ Sơ Đỉnh Lưu Showbiz',
      techUnit: 'kỹ năng',
      itemUnit: 'tài sản',
      relUnit: 'nhân mạch',
    };
  }
  if (flavor === 'pokemon') {
    return {
      panelTitle: 'MÁY POKÉDEX ROTOM · ROTOM POKÉDEX OS',
      badgeLabel: 'Pokédex',
      buttonTitle:
        'Mở Máy Pokédex Rotom (Đội hình 6 con 2D, Kho PC, Pokédex Gen 1–9, Huy Hiệu & Ruy Băng)',
      buttonAriaLabel: 'Mở Máy Pokédex Rotom MVU',
      techUnit: 'Pokémon',
      itemUnit: 'vật phẩm',
      relUnit: 'nhân mạch',
    };
  }
  if (flavor === 'hong_kong') {
    return {
      panelTitle: 'HỒ SƠ GIANG HỒ · CẢNG THƠM 80–90',
      badgeLabel: 'Hồng Kông',
      buttonTitle:
        'Mở Bảng MVU Giang Hồ Hồng Kông (Thứ bậc Xã đoàn, Địa bàn & Sản nghiệp HK$, Huynh đệ & Bang hội, O记 / ICAC)',
      buttonAriaLabel: 'Mở MVU Giang Hồ Hồng Kông',
      techUnit: 'kỹ năng',
      itemUnit: 'sản nghiệp',
      relUnit: 'huynh đệ',
    };
  }
  if (flavor === 'esports') {
    return {
      panelTitle: 'HỒ SƠ TUYỂN THỦ · ESPORTS TOÀN CHỨC',
      badgeLabel: 'Esports',
      buttonTitle:
        'Mở Bảng MVU Esports (Hồ sơ tuyển thủ, 4 chỉ số, Mùa giải & BXH, Đội hình & Chuyển nhượng)',
      buttonAriaLabel: 'Mở MVU Esports Toàn Chức',
      techUnit: 'tướng tủ',
      itemUnit: 'trang bị',
      relUnit: 'đồng đội',
    };
  }
  if (flavor === 'hunter_jujutsu') {
    return {
      panelTitle: 'HỒ SƠ THỢ SĂN · CHÚ THUẬT ĐÔ THỊ',
      badgeLabel: 'Thợ Săn',
      buttonTitle:
        'Mở Bảng MVU Thợ Săn / Chú Thuật (Cấp bậc E→Đặc Cấp, Ma lực & Ô nhiễm, Cổng Hầm Ngục, Ma cụ & Tổ đội)',
      buttonAriaLabel: 'Mở MVU Thợ Săn và Chú Thuật',
      techUnit: 'thuật thức',
      itemUnit: 'ma cụ',
      relUnit: 'tổ đội',
    };
  }
  if (flavor === 'court_intrigue') {
    return {
      panelTitle: 'HỒ SƠ QUYỀN MƯU · CUNG ĐẤU GIA TỘC',
      badgeLabel: 'Quyền Mưu',
      buttonTitle:
        'Mở Bảng MVU Quyền Mưu & Cung Đấu (Phẩm hàm & Thánh sủng/Uy tín, Phe phái & Tâm phúc, Sản nghiệp & Mưu cục)',
      buttonAriaLabel: 'Mở MVU Quyền Mưu và Cung Đấu',
      techUnit: 'mưu cục',
      itemUnit: 'sản nghiệp',
      relUnit: 'phe phái',
    };
  }
  if (flavor === 'apocalypse') {
    return {
      panelTitle: 'BĂNG PHONG TOÀN CẦU v3.1.3 · BẢNG TRẠNG THÁI SINH TỒN',
      badgeLabel: 'Băng Phong',
      buttonTitle:
        'Mở Bảng MVU Băng Phong Toàn Cầu v3.1.3 (7 tab: Thế Giới, Người Chơi, Khu Tị Nạn & 18 Thống Kê Thần Dân, Vật Tư 8 nhóm, Thế Lực, Hậu Cung, Sự Kiện)',
      buttonAriaLabel: 'Mở MVU Băng Phong Toàn Cầu',
      techUnit: 'công nghệ',
      itemUnit: 'vật tư',
      relUnit: 'nhân vật',
    };
  }
  if (flavor === 'douluo') {
    return {
      panelTitle: 'VŨ TRỤ ĐẤU LA ĐẠI LỤC · HỒ SƠ HỒN SƯ',
      badgeLabel: 'Đấu La',
      buttonTitle:
        'Mở Bảng MVU Đấu La Đại Lục (Tu Vi Hồn Lực, Võ Hồn & Hồn Hoàn, Hồn Cốt 6 vị trí, Đấu Khải/Cơ Giáp/Thần Vị & Hiệu ứng Hồ Điệp)',
      buttonAriaLabel: 'Mở MVU Vũ Trụ Đấu La Đại Lục',
      techUnit: 'hồn kỹ',
      itemUnit: 'hồn đạo khí',
      relUnit: 'thế lực',
    };
  }
  if (flavor === 'dong_kinh') {
    return {
      panelTitle: 'SỔ HÀNH TUNG · ĐÔNG KINH MỘNG HOA LỤC',
      badgeLabel: 'Biện Kinh',
      buttonTitle:
        'Mở Sổ Hành Tung — Đông Kinh Mộng Hoa Lục (Thời gian & Thiên thời, Thế sự, Hành tung, Túi tiền văn/bạc, Sổ Quan hệ, Danh tiếng 6 thế lực & Việc cần làm)',
      buttonAriaLabel: 'Mở Sổ Hành Tung Đông Kinh Mộng Hoa Lục',
      techUnit: 'việc làm',
      itemUnit: 'tài sản',
      relUnit: 'quan hệ',
    };
  }
  if (flavor === 'different_life') {
    return {
      panelTitle: 'CỔNG THÔNG TIN HỌC ĐƯỜNG & CUỘC ĐỜI · v1.4',
      badgeLabel: 'Cuộc Đời',
      buttonTitle:
        'Mở Cổng Thông Tin Học Đường & Cuộc Đời (Hồ sơ, Học tập/Thời khóa biểu, Tài chính, Nhân mạch, Lý lịch & Sự nghiệp, Ghi nhớ & Định hướng)',
      buttonAriaLabel: 'Mở Cổng Thông Tin Cuộc Đời Khác Biệt',
      techUnit: 'môn học',
      itemUnit: 'tài sản',
      relUnit: 'nhân mạch',
    };
  }
  if (flavor === 'cyberpunk') {
    return {
      panelTitle: 'THIẾT BỊ ĐẦU CUỐI NEURAL-LINK · CYBERPUNK 2099',
      badgeLabel: 'Neural-Link',
      buttonTitle:
        'Mở Thiết Bị Đầu Cuối Neural-Link (Tầng đô thị, Credits, Nhân Tính, 4 khe Cyberware, Hợp đồng Fixer & Danh vọng 5 Đại Tập Đoàn)',
      buttonAriaLabel: 'Mở Thiết Bị Đầu Cuối Neural-Link MVU',
      techUnit: 'cấy ghép',
      itemUnit: 'trang bị',
      relUnit: 'liên lạc',
    };
  }
  if (flavor === 'football') {
    return {
      panelTitle: 'EA SPORTS FC 26 · PLAYER CAREER DOSSIER',
      badgeLabel: 'FC 26',
      buttonTitle:
        'Mở Hồ Sơ Sự Nghiệp Cầu Thủ EA SPORTS FC 26 (OVR, 6 Chỉ Số, PlayStyles+, Hype, Hợp Đồng & Quan Hệ)',
      buttonAriaLabel: 'Mở MVU EA SPORTS FC 26 Career',
      techUnit: 'PlayStyles+',
      itemUnit: 'tài sản',
      relUnit: 'quan hệ',
    };
  }
  if (flavor === 'webnovel') {
    return {
      panelTitle: 'KHỞI ĐIỂM · HỒ SƠ TÁC GIẢ & SÁNG TÁC',
      badgeLabel: 'Khởi Điểm',
      buttonTitle:
        'Mở Hồ Sơ Tác Giả & Sáng Tác Văn Học Mạng (Bút danh, Nền tảng, Thu nhập ¥, Tiến độ chương & Ghi chú phục bút)',
      buttonAriaLabel: 'Mở MVU Theo Đuổi Ước Mơ Tại Khởi Điểm',
      techUnit: 'tác phẩm',
      itemUnit: 'ghi chú',
      relUnit: 'nhân mạch',
    };
  }
  if (flavor === 'tycoon') {
    return {
      panelTitle: 'THƯƠNG TRƯỜNG · ĐẾ CHẾ TÀI CHÍNH & CÔNG NGHỆ',
      badgeLabel: 'Tycoon',
      buttonTitle:
        'Mở Hồ Sơ Đế Chế Tài Chính & Công Nghệ (Tiền mặt $, Net Worth, Định giá Doanh nghiệp, Danh mục M&A, Tài sản thượng lưu & Kèo Hệ Thống)',
      buttonAriaLabel: 'Mở MVU Thương Trường Đế Chế Tài Chính & Công Nghệ',
      techUnit: 'thương vụ',
      itemUnit: 'tài sản',
      relUnit: 'nhân mạch',
    };
  }
  if (flavor === 'sandbox_god') {
    return {
      panelTitle: 'TRÙNG SÀO PHÓ NÃO · SÁNG THẾ SA BÀN',
      badgeLabel: 'Sáng Thế',
      buttonTitle:
        'Mở Giao Diện Trùng Sào Phó Não & Sáng Thế Sa Bàn (Ký chủ, 5 Slot Gene, Đại Sa Bàn, Kỷ Nguyên Chi Tử, Tiểu Sa Bàn Game Bào Tử & Thu hoạch)',
      buttonAriaLabel: 'Mở MVU Trùng Sào Phó Não & Sáng Thế Sa Bàn',
      techUnit: 'gen / công pháp',
      itemUnit: 'thu hoạch',
      relUnit: 'kỷ nguyên chi tử',
    };
  }
  if (flavor === 'beast_tamer') {
    return {
      panelTitle: 'MINH KÍNH · NGỰ THÚ ĐẠI LỤC',
      badgeLabel: 'Minh Kính',
      buttonTitle:
        'Mở Giao Diện Minh Kính Ngự Thú Đại Lục (Bản thể & Chỉ số, Đội hình Sủng thú & Lộ trình Diễn hóa, Kho Tinh Thạch & Tài sản)',
      buttonAriaLabel: 'Mở MVU Minh Kính Ngự Thú Đại Lục',
      techUnit: 'hệ / thiên phú',
      itemUnit: 'tài sản / lõi',
      relUnit: 'sủng thú / khế ước',
    };
  }
  if (flavor === 'modern_life') {
    return {
      panelTitle: 'HỒ SƠ ĐỜI SỐNG & TÀI SẢN · ĐÔ THỊ HIỆN ĐẠI',
      badgeLabel: 'Đời Sống',
      buttonTitle:
        'Mở Hồ Sơ Đời Sống & Tài Sản (Số dư tiền mặt, thu nhập, tài sản sở hữu, đồ dùng & nhân mạch)',
      buttonAriaLabel: 'Mở MVU Đời Sống Hiện Đại',
      techUnit: 'kỹ năng',
      itemUnit: 'vật dụng',
      relUnit: 'nhân mạch',
    };
  }
  if (flavor === 'western_fantasy') {
    return {
      panelTitle: 'BIÊN NIÊN KÝ KỲ ẢO · HỒ SƠ MẠO HIỂM GIẢ',
      badgeLabel: 'Kỳ Ảo',
      buttonTitle:
        'Mở Biên Niên Ký Kỳ Ảo (Tiền vàng/Ma tinh, Cấp bậc, Ma pháp, Tài sản & Trang bị)',
      buttonAriaLabel: 'Mở MVU Thế Giới Kỳ Ảo',
      techUnit: 'ma pháp',
      itemUnit: 'vật phẩm',
      relUnit: 'đồng hành',
    };
  }
  return {
    panelTitle: 'Ngọc Giản Tu Chân · Tu Tiên & Huyền Huyễn',
    badgeLabel: 'Ngọc Giản',
    buttonTitle:
      'Mở Ngọc Giản Tu Chân & Hệ Thống Xuyên Không (đồng bộ 1 chiều từ chính văn)',
    buttonAriaLabel: 'Mở Ngọc Giản Tu Chân MVU',
    techUnit: 'công pháp',
    itemUnit: 'vật phẩm',
    relUnit: 'nhân quả',
  };
}

const DOULUO_HINT_RE =
  /(?:đấu\s*la\s*đại\s*lục|đấu\s*la|douluo|võ\s*hồn|hồn\s*hoàn|hồn\s*cốt|hồn\s*lực|phong\s*hào\s*đấu\s*la|đấu\s*khải|sử\s*lai\s*khắc|võ\s*hồn\s*điện|tuyệt\s*thế\s*đường\s*môn|long\s*vương\s*truyền\s*thuyết|truyền\s*linh\s*tháp)/i;

const APOCALYPSE_HINT_RE =
  /(?:mạt\s*thế|tận\s*thế|tang\s*thi|zombie|tinh\s*hạch|đêm\s*sương\s*đỏ|mưa\s*axit|mùa\s*đông\s*vĩnh\s*cửu|không\s*gian\s*trữ\s*vật|xe\s*bọc\s*thép|căn\s*cứ\s*sinh\s*tồn|thi\s*triều)/i;

const DONG_KINH_HINT_RE =
  /(?:đông\s*kinh\s*mộng\s*hoa\s*lục|phủ\s*khai\s*phong|biện\s*kinh|tuyên\s*hòa\s*thứ\s*sáu|mạnh\s*nguyên\s*lão|cầu\s*kim\s*lương|chùa\s*(?:đại\s*)?tương\s*quốc|chợ\s*đêm\s*châu\s*kiều|phố\s*mã\s*hành|hồ\s*kim\s*minh|sổ\s*hành\s*tung)/i;

const DIFFERENT_LIFE_HINT_RE =
  /(?:cuộc\s*đời\s*khác\s*biệt|cổng\s*thông\s*tin\s*học\s*đường|hồ\s*sơ\s*nhập\s*học|tuyến\s*quan\s*sát|điểm\s*học\s*lực|độ\s*nóng\s*mập\s*mờ|thẻ\s*sinh\s*viên\s*đại\s*học)/i;

const COURT_INTRIGUE_HINT_RE =
  /(?:quyền\s*mưu|cung\s*đấu|trạch\s*đấu|hậu\s*trạch|hậu\s*cung|nội\s*trạch|thứ\s*nữ|thứ\s*tử|đích\s*mẫu|phi\s*tần|đông\s*cung|quốc\s*công|lang\s*gia\s*bảng|minh\s*lan\s*truyện|của\s*hồi\s*môn|thánh\s*sủng|chốn\s*quan\s*trường|triều\s*đình)/i;

const HUNTER_HINT_RE =
  /(?:thợ\s*săn\s*(?:hầm\s*ngục|cấp\s*[edcbas]|đặc\s*cấp)|chú\s*thuật|chú\s*linh|thuật\s*thức|triển\s*khai\s*lãnh\s*địa|hầm\s*ngục\s*kép|cổng\s*hầm\s*ngục|cổng\s*nứt\s*không\s*gian|ma\s*cụ|chú\s*cụ|hiệp\s*hội\s*thợ\s*săn|cao\s*chuyên\s*chú\s*thuật)/i;

const ESPORTS_HINT_RE =
  /(?:\besports?\b|toàn\s*chức\s*cao\s*thủ|đại\s*chiến\s*toàn\s*chức|tuyển\s*thủ\s*chuyên\s*nghiệp|chiến\s*đội|thách\s*đấu|leo\s*rank|\bplayoff\b|\bbo5\b|\bapm\b|liên\s*minh\s*huyền\s*thoại|\blpl\b|\blck\b|\bvcs\b|chung\s*kết\s*thế\s*giới)/i;

const HONG_KONG_HINT_RE =
  /(?:giang\s*hồ\s*hồng\s*kông|hồng\s*kông|hong\s*kong|cổ\s*hoặc\s*tử|hồng\s*hưng|đông\s*tinh|hòa\s*liên\s*thắng|vượng\s*giác|đồng\s*la\s*loan|tiêm\s*sa\s*chủy|du\s*ma\s*địa|tứ\s*cửu|bạch\s*chỉ\s*phiến|hồng\s*côn|phó\s*sơn\s*chủ|long\s*đầu|o记|\bicac\b)/i;

const POKEMON_HINT_RE =
  /(?:pok[eé]mon|pok[eé]dex|pok[eé]ball|rotom|đại\s*lục\s*liên\s*minh|huấn\s*luyện\s*viên\s*pok[eé]mon|hội\s*quán\s*gym)/i;

const SHOWBIZ_HINT_RE =
  /(?:showbiz|giải\s*trí\s*&\s*showbiz|giải\s*trí\s*showbiz|\bidol\b|rapper|ca\s*sĩ|làng\s*giải\s*trí)/i;

const CYBERPUNK_HINT_RE =
  /(?:cyberpunk\s*2099|tân\s*cửu\s*long|neural-?link|cyberware|loạn\s*thần\s*cyber|sandevistan|cyberdeck|ripperdoc|aether\s*corp|kurosawa\s*heavy|nexus\s*net|omnibank|biosyn)/i;

const FOOTBALL_HINT_RE =
  /(?:ea\s*sports?\s*fc\s*26|\bfc\s*26\b|player\s*career\s*hud|premier\s*league|la\s*liga|champions\s*league|ballon\s*d['’]?or|golden\s*boy|bóng\s*đá\s*chuyên\s*nghiệp|sự\s*nghiệp\s*cầu\s*thủ|playstyles\+|fc\s*iq)/i;

const WEBNOVEL_HINT_RE =
  /(?:theo\s*đuổi\s*ước\s*mơ\s*tại\s*khởi\s*điểm|khởi\s*điểm\s*trung\s*văn\s*võng|tấn\s*giang\s*văn\s*học\s*thành|phiên\s*xoay\s*tiểu\s*thuyết|thất\s*miêu\s*tiểu\s*thuyết|phi\s*lư\s*tiểu\s*thuyết|túng\s*hoành\s*trung\s*văn\s*võng|biên\s*tập\s*viên\s*mật\s*ong|hồ\s*sơ\s*tác\s*giả\s*&\s*sáng\s*tác|văn\s*học\s*mạng)/i;

const TYCOON_HINT_RE =
  /(?:thương\s*trường\s*[·|]\s*đế\s*chế|đế\s*chế\s*tài\s*chính|cá\s*mập\s*quỹ\s*đầu\s*tư|chaebol|kỳ\s*lân\s*công\s*nghệ|tài\s*sản\s*ròng|net\s*worth|thâu\s*tóm\s*m&a|bán\s*khống|hệ\s*thống\s*dắt\s*mối)/i;

const SANDBOX_GOD_HINT_RE =
  /(?:chăn\s*nuôi\s*toàn\s*nhân\s*loại|sa\s*bàn\s*sáng\s*thế|trùng\s*sào\s*phó\s*não|bào\s*tử\s*tiến\s*hóa|tiểu\s*sa\s*bàn|đại\s*sa\s*bàn|màn\s*chắn\s*sinh\s*học|5\s*slot\s*gene|tạp\s*chất\s*hương\s*hỏa|đệ\s*tứ\s*thiên\s*tai|vườn\s*đồi\s*100\s*mẫu|đồng\s*thành)/i;

const BEAST_TAMER_HINT_RE =
  /(?:ngự\s*thú\s*đại\s*lục|ngự\s*thú\s*sư|dị\s*thú\s*bản\s*thể|hệ\s*thống\s*minh\s*kính|tự\s*thân\s*minh\s*giám|hồn\s*ấn|hồn\s*hỏa|sủng\s*thú|hoang\s*khu|vạn\s*bảo\s*các|quy\s*giáp\s*thành|von\s*draco|vùng\s*zero|năm\s*30001)/i;

const MODERN_NON_MVU_GENRES = new Set([
  'slice_of_life',
  'urban',
  'fantasy',
]);

/** Unmistakable One Piece universe markers (even if genre was left on another non-Showbiz preset). */
const ONE_PIECE_STRONG_HINT_RE =
  /(?:one\s*piece|đại\s*hải\s*trình|dai\s*hai\s*trinh|trái\s*ác\s*quỷ|trai\s*ac\s*quy|\bhaki\b|devil\s*fruit|grand\s*line|hải\s*lâu\s*thạch|den\s*den\s*mushi|poneglyph)/i;

/** Full One Piece / Pirate trigger set (matches user spec: One Piece, Hải tặc, Đại Hải Trình, Trái Ác Quỷ, Haki). */
const ONE_PIECE_ANY_HINT_RE =
  /(?:one\s*piece|hải\s*tặc|hai\s*tac|đại\s*hải\s*trình|dai\s*hai\s*trinh|trái\s*ác\s*quỷ|trai\s*ac\s*quy|\bhaki\b|devil\s*fruit|grand\s*line|tứ\s*hoàng|thất\s*vũ\s*hải|hải\s*lâu\s*thạch|den\s*den\s*mushi|poneglyph)/i;

const XIANXIA_HINT_RE =
  /(?:tiên\s*hiệp|tien\s*hiep|tu\s*tiên|tu\s*chân|huyền\s*huyễn|xianxia|xuanhuan|linh\s*căn|linh\s*khí|kim\s*đan|trúc\s*cơ|luyện\s*khí|nguyên\s*anh|độ\s*kiếp|tông\s*môn|pháp\s*bảo)/i;

const WUXIA_HINT_RE =
  /(?:kiếm\s*hiệp|kiem\s*hiep|võ\s*hiệp|vo\s*hiep|wuxia|giang\s*hồ|võ\s*lâm|nội\s*công|tâm\s*pháp|tuyệt\s*học|võ\s*công|môn\s*phái|hiệp\s*khách|trung\s*nguyên|cửu\s*đại\s*môn\s*phái|cổ\s*đại)/i;

const DRAFT_STRIP_RE =
  /<(thinking|thought|reasoning|analysis|plan|outline|scratchpad|draft)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;

function collectEnabledLorebookText(state: ArkState): string {
  const entries = state.world?.lorebook;
  if (!Array.isArray(entries) || entries.length === 0) return '';
  const chunks: string[] = [];
  for (const entry of entries) {
    if (!entry || entry.enabled === false) continue;
    if (entry.name) chunks.push(entry.name);
    if (Array.isArray(entry.keywords) && entry.keywords.length > 0) {
      chunks.push(entry.keywords.join(' '));
    }
    if (entry.content) chunks.push(entry.content);
  }
  return chunks.join(' ');
}

function detectMvuFlavorFromTurns(
  turns?: Turn[] | null,
): MvuGenreFlavor | null {
  if (!Array.isArray(turns) || turns.length === 0) return null;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const snap = turns[i]?.mvuState;
    if (!snap || typeof snap !== 'object') continue;
    if (snap.showbiz) return 'showbiz';
    if (snap.beastTamer) return 'beast_tamer';
    if (snap.sandboxGod) return 'sandbox_god';
    if (snap.tycoon) return 'tycoon';
    if (snap.webnovel) return 'webnovel';
    if (snap.football) return 'football';
    if (snap.pokemon) return 'pokemon';
    if (snap.douluo) return 'douluo';
    if (snap.apocalypse) return 'apocalypse';
    if (snap.dongKinh) return 'dong_kinh';
    if (snap.differentLife) return 'different_life';
    if (snap.cyberpunk) return 'cyberpunk';
    if (snap.court) return 'court_intrigue';
    if (snap.hunter) return 'hunter_jujutsu';
    if (snap.esports) return 'esports';
    if (snap.hongKong) return 'hong_kong';
    if (snap.journal) return 'one_piece';
    if (snap.modernLife) return 'modern_life';
    if (snap.fantasy) return 'western_fantasy';
    if (snap.xianxia) return 'xianxia';
    if (
      snap.destiny?.realm ||
      snap.destiny?.title ||
      (Array.isArray(snap.techniques) && snap.techniques.length > 0) ||
      (Array.isArray(snap.inventory) && snap.inventory.length > 0) ||
      (Array.isArray(snap.relations) && snap.relations.length > 0)
    ) {
      return 'xianxia';
    }
  }
  return null;
}

/**
 * Determines whether MVU should be active and which genre flavor applies.
 */
export function getMvuEligibility(state?: ArkState | null): MvuEligibility {
  if (!state) return { eligible: false, flavor: 'xianxia' };

  const genre = state.world?.genre;
  const genreLabel = String(state.world?.genreLabel || '').trim();

  if (
    genre === 'different_life' ||
    (!genre && DIFFERENT_LIFE_HINT_RE.test(genreLabel))
  ) {
    return { eligible: true, flavor: 'different_life' };
  }

  if (genre === 'scifi' || (!genre && CYBERPUNK_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'cyberpunk' };
  }

  if (genre === 'xuanhuan' || (!genre && DOULUO_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'douluo' };
  }

  if (genre === 'apocalypse' || (!genre && APOCALYPSE_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'apocalypse' };
  }

  if (genre === 'dong_kinh' || (!genre && DONG_KINH_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'dong_kinh' };
  }

  if (genre === 'court_intrigue' || (!genre && COURT_INTRIGUE_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'court_intrigue' };
  }

  if (genre === 'hunter_jujutsu' || (!genre && HUNTER_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'hunter_jujutsu' };
  }

  if (genre === 'esports' || (!genre && ESPORTS_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'esports' };
  }

  if (genre === 'hong_kong' || (!genre && HONG_KONG_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'hong_kong' };
  }

  if (genre === 'pokemon' || (!genre && POKEMON_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'pokemon' };
  }

  if (genre === 'beast_tamer' || (!genre && BEAST_TAMER_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'beast_tamer' };
  }

  if (genre === 'sandbox_god' || (!genre && SANDBOX_GOD_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'sandbox_god' };
  }

  if (genre === 'tycoon' || (!genre && TYCOON_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'tycoon' };
  }

  if (genre === 'webnovel' || (!genre && WEBNOVEL_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'webnovel' };
  }

  if (genre === 'football' || (!genre && FOOTBALL_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'football' };
  }

  if (genre === 'showbiz' || (!genre && SHOWBIZ_HINT_RE.test(genreLabel))) {
    return { eligible: true, flavor: 'showbiz' };
  }

  if (genre === 'one_piece') {
    return { eligible: true, flavor: 'one_piece' };
  }

  const activeComp = getStoryBoundCompanionFromState(state);
  const activeMemory =
    (activeComp?.id && state.companionMemories?.[activeComp.id]) ||
    state.memory;
  const cultKind = activeMemory?.cultivation?.enabled
    ? activeMemory.cultivation.systemKind
    : undefined;

  const worldCoreText = [
    genreLabel,
    state.world?.name,
    state.world?.setting,
    state.world?.rules,
    activeComp?.worldSetting,
  ]
    .filter(Boolean)
    .join(' ');

  const enabledLorebookText = collectEnabledLorebookText(state);
  const fullScanText = enabledLorebookText
    ? `${worldCoreText} ${enabledLorebookText}`
    : worldCoreText;

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    DOULUO_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'douluo' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    APOCALYPSE_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'apocalypse' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    DIFFERENT_LIFE_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'different_life' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    CYBERPUNK_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'cyberpunk' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    DONG_KINH_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'dong_kinh' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    COURT_INTRIGUE_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'court_intrigue' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    HUNTER_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'hunter_jujutsu' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    ESPORTS_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'esports' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    HONG_KONG_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'hong_kong' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    POKEMON_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'pokemon' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    BEAST_TAMER_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'beast_tamer' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    SANDBOX_GOD_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'sandbox_god' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    TYCOON_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'tycoon' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    WEBNOVEL_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'webnovel' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    FOOTBALL_HINT_RE.test(worldCoreText)
  ) {
    return { eligible: true, flavor: 'football' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    (SHOWBIZ_HINT_RE.test(worldCoreText) ||
      hasSubstantialShowbizPhoneForMvu(state.showbizPhone))
  ) {
    return { eligible: true, flavor: 'showbiz' };
  }

  if (ONE_PIECE_STRONG_HINT_RE.test(fullScanText)) {
    return { eligible: true, flavor: 'one_piece' };
  }

  if (
    (!genre || MODERN_NON_MVU_GENRES.has(genre)) &&
    ONE_PIECE_ANY_HINT_RE.test(fullScanText)
  ) {
    return { eligible: true, flavor: 'one_piece' };
  }

  if (genre === 'xianxia') {
    return { eligible: true, flavor: 'xianxia' };
  }

  if (genre === 'ancient') {
    if (/(?:tiên\s*hiệp|tien\s*hiep|tu\s*tiên)/i.test(genreLabel)) {
      return { eligible: true, flavor: 'xianxia' };
    }
    return { eligible: true, flavor: 'wuxia' };
  }

  // If the save already contains MVU data in turns, NEVER revoke MVU eligibility (e.g. after editing/truncating turns).
  const turnMvuFlavor = detectMvuFlavorFromTurns(state.turns);
  if (turnMvuFlavor) {
    return { eligible: true, flavor: turnMvuFlavor };
  }

  if (genre === 'slice_of_life' || genre === 'urban') {
    return { eligible: true, flavor: 'modern_life' };
  }
  if (genre === 'fantasy') {
    return { eligible: true, flavor: 'western_fantasy' };
  }

  if (cultKind === 'xuanhuan') {
    return { eligible: true, flavor: 'douluo' };
  }
  if (cultKind === 'xianxia') {
    return { eligible: true, flavor: 'xianxia' };
  }
  if (cultKind === 'wuxia') {
    return { eligible: true, flavor: 'wuxia' };
  }

  if (
    SHOWBIZ_HINT_RE.test(worldCoreText) ||
    hasSubstantialShowbizPhoneForMvu(state.showbizPhone)
  ) {
    return { eligible: true, flavor: 'showbiz' };
  }

  const enabledModules = (state.tawaPreset?.modules || []).filter(
    (m) => m && m.enabled,
  );
  const hasEnabledDongKinhModule = enabledModules.some(
    (m) =>
      m.id === 'm_style_dong_kinh' ||
      /đông\s*kinh\s*mộng\s*hoa\s*lục/i.test(m.name || ''),
  );
  const hasEnabledCourtModule = enabledModules.some(
    (m) =>
      m.id === 'm_style_court_intrigue' ||
      /quyền\s*mưu|cung\s*đấu/i.test(m.name || ''),
  );
  const hasEnabledHunterModule = enabledModules.some(
    (m) =>
      m.id === 'm_style_hunter_jujutsu' ||
      /thợ\s*săn|chú\s*thuật/i.test(m.name || ''),
  );
  const hasEnabledEsportsModule = enabledModules.some(
    (m) =>
      m.id === 'm_style_esports' ||
      /esports|toàn\s*chức/i.test(m.name || ''),
  );
  const hasEnabledHongKongModule = enabledModules.some(
    (m) =>
      m.id === 'm_style_hong_kong' ||
      /hồng\s*kông|cổ\s*hoặc\s*tử/i.test(m.name || ''),
  );
  const hasEnabledXianxiaModule = enabledModules.some((m) =>
    /(?:tiên\s*hiệp|tu\s*tiên|xianxia|tu\s*chân)/i.test(m.name || ''),
  );
  const hasEnabledWuxiaModule = enabledModules.some((m) =>
    /(?:kiếm\s*hiệp|võ\s*lâm|wuxia)/i.test(m.name || ''),
  );

  if (DONG_KINH_HINT_RE.test(worldCoreText) || hasEnabledDongKinhModule) {
    return { eligible: true, flavor: 'dong_kinh' };
  }
  if (COURT_INTRIGUE_HINT_RE.test(worldCoreText) || hasEnabledCourtModule) {
    return { eligible: true, flavor: 'court_intrigue' };
  }
  if (HUNTER_HINT_RE.test(worldCoreText) || hasEnabledHunterModule) {
    return { eligible: true, flavor: 'hunter_jujutsu' };
  }
  if (ESPORTS_HINT_RE.test(worldCoreText) || hasEnabledEsportsModule) {
    return { eligible: true, flavor: 'esports' };
  }
  if (HONG_KONG_HINT_RE.test(worldCoreText) || hasEnabledHongKongModule) {
    return { eligible: true, flavor: 'hong_kong' };
  }
  if (XIANXIA_HINT_RE.test(worldCoreText) || hasEnabledXianxiaModule) {
    return { eligible: true, flavor: 'xianxia' };
  }
  if (WUXIA_HINT_RE.test(worldCoreText) || hasEnabledWuxiaModule) {
    return { eligible: true, flavor: 'wuxia' };
  }

  return { eligible: false, flavor: 'xianxia' };
}

function hasSubstantialShowbizPhoneForMvu(
  phone?: ShowbizPhoneState | null,
): boolean {
  if (!phone || typeof phone !== 'object') return false;
  if (phone.customDisplayName?.trim()) return true;
  if (Array.isArray(phone.musicReleases) && phone.musicReleases.length > 0) return true;
  if (Array.isArray(phone.posts) && phone.posts.length > 0) return true;
  if (Array.isArray(phone.newsArticles) && phone.newsArticles.length > 0) return true;
  if (Array.isArray(phone.threadsPosts) && phone.threadsPosts.length > 0) return true;
  if (Array.isArray(phone.xPosts) && phone.xPosts.length > 0) return true;
  if (Array.isArray(phone.redditPosts) && phone.redditPosts.length > 0) return true;
  if (Array.isArray(phone.contacts) && phone.contacts.length > 0) return true;
  if (
    phone.dmThreads &&
    Object.values(phone.dmThreads).some((list) => Array.isArray(list) && list.length > 0)
  ) {
    return true;
  }
  const eco = phone.economy;
  if (
    eco &&
    ((typeof eco.personalBalanceUsd === 'number' && eco.personalBalanceUsd > 0) ||
      (Array.isArray(eco.ventures) && eco.ventures.length > 0) ||
      (Array.isArray(eco.contracts) && eco.contracts.length > 0))
  ) {
    return true;
  }
  return false;
}

const ANCIENT_LEAK_TEXT_RE =
  /(?:phủ\s*khai\s*phong|cầu\s*kim\s*lương|biện\s*kinh|năm\s*tuyên\s*hòa|tuyên\s*hòa\s*thứ\s*sáu|2\.?400\s*văn|khách\s*trú\s*cầu\s*kim\s*lương|ngọc\s*giản\s*tu\s*chân|chùa\s*đại\s*tương\s*quốc|chợ\s*đêm\s*châu\s*kiều|cư\s*sĩ\s*u\s*lan|người\s*hầu\s*gái\s*trong\s*nhà)/i;

const ANCIENT_LEAK_NPC_NAME_RE = /^(?:yến\s*nhi|mạnh\s*nguyên\s*lão|khách\s*trú\s*cầu\s*kim\s*lương)$/i;

function scrubAncientLeaksFromSnapshot(
  snapshot: MvuSnapshot,
  options?: { isShowbiz?: boolean; defaultLocation?: string },
): { snapshot: MvuSnapshot; changed: boolean } {
  let changed = false;
  const isShowbiz = Boolean(options?.isShowbiz || snapshot.showbiz);
  const fallbackLoc =
    options?.defaultLocation || (isShowbiz ? 'Los Angeles, USA' : '');

  const nextDestiny = { ...snapshot.destiny };
  if (nextDestiny.location && ANCIENT_LEAK_TEXT_RE.test(nextDestiny.location)) {
    nextDestiny.location = fallbackLoc;
    changed = true;
  } else if (isShowbiz && !nextDestiny.location?.trim() && fallbackLoc) {
    nextDestiny.location = fallbackLoc;
    changed = true;
  }
  if (nextDestiny.faction && ANCIENT_LEAK_TEXT_RE.test(nextDestiny.faction)) {
    delete nextDestiny.faction;
    changed = true;
  }
  if (nextDestiny.title && ANCIENT_LEAK_TEXT_RE.test(nextDestiny.title)) {
    nextDestiny.title = '';
    changed = true;
  }
  if (nextDestiny.fortune && ANCIENT_LEAK_TEXT_RE.test(nextDestiny.fortune)) {
    nextDestiny.fortune = '';
    changed = true;
  }
  if (nextDestiny.realm && ANCIENT_LEAK_TEXT_RE.test(nextDestiny.realm)) {
    nextDestiny.realm = '';
    changed = true;
  }
  if (nextDestiny.aptitude && ANCIENT_LEAK_TEXT_RE.test(nextDestiny.aptitude)) {
    nextDestiny.aptitude = '';
    changed = true;
  }

  let nextVitals = snapshot.vitals;
  if (nextVitals) {
    const vCopy = { ...nextVitals };
    let vChanged = false;
    if (vCopy.currency && ANCIENT_LEAK_TEXT_RE.test(vCopy.currency)) {
      delete vCopy.currency;
      vChanged = true;
    }
    if (vCopy.reputation && ANCIENT_LEAK_TEXT_RE.test(vCopy.reputation)) {
      delete vCopy.reputation;
      vChanged = true;
    }
    if (vCopy.condition && ANCIENT_LEAK_TEXT_RE.test(vCopy.condition)) {
      vCopy.condition = '';
      vChanged = true;
    }
    if (vChanged) {
      nextVitals = vCopy;
      changed = true;
    }
  }

  const prevRels = snapshot.relations || [];
  const nextRels = prevRels.filter((r) => {
    const name = (r?.name || '').trim();
    const note = `${r?.kind || ''} ${r?.faction || ''} ${r?.statusNote || ''}`;
    if (ANCIENT_LEAK_NPC_NAME_RE.test(name) && ANCIENT_LEAK_TEXT_RE.test(`${name} ${note}`)) {
      return false;
    }
    if (ANCIENT_LEAK_TEXT_RE.test(note)) return false;
    return true;
  });
  if (nextRels.length !== prevRels.length) changed = true;

  const working: MvuSnapshot = {
    ...snapshot,
    destiny: nextDestiny,
    ...(nextVitals ? { vitals: nextVitals } : {}),
    relations: nextRels,
  };

  if (isShowbiz) {
    const offGenreKeys: Array<keyof MvuSnapshot> = [
      'dongKinh',
      'court',
      'xianxia',
      'douluo',
      'apocalypse',
      'hongKong',
      'esports',
      'hunter',
      'pokemon',
      'journal',
      'differentLife',
      'cyberpunk',
    ];
    for (const k of offGenreKeys) {
      if (working[k] !== undefined) {
        delete working[k];
        changed = true;
      }
    }
    if (working.equipment) {
      delete working.equipment;
      changed = true;
    }
  }

  return changed ? { snapshot: working, changed: true } : { snapshot, changed: false };
}

function cleanStr(val: unknown, maxLen = 280): string {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return String(val);
  }
  if (typeof val !== 'string') return '';
  return val
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function pickStr(
  obj: Record<string, unknown>,
  keys: string[],
  maxLen = 280,
): string {
  for (const k of keys) {
    if (k in obj) {
      const s = cleanStr(obj[k], maxLen);
      if (s) return s;
    }
  }
  return '';
}

function pickArray(
  obj: Record<string, unknown>,
  keys: string[],
): unknown[] {
  for (const k of keys) {
    const val = obj[k];
    if (Array.isArray(val)) return val;
  }
  return [];
}

function pickRecord(
  obj: Record<string, unknown>,
  keys: string[],
): Record<string, unknown> | null {
  for (const k of keys) {
    const val = obj[k];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      return val as Record<string, unknown>;
    }
  }
  return null;
}

function parsePositiveStatInt(raw: unknown, max = 500): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const rounded = Math.round(raw);
    return rounded > 0 ? Math.min(max, rounded) : undefined;
  }
  if (typeof raw === 'string') {
    const m = /(\d{1,4})/.exec(raw.trim());
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > 0) return Math.min(max, Math.round(n));
    }
  }
  return undefined;
}

function sanitizePvcStatBonuses(
  raw: unknown,
): MvuPvcStatBonuses | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  const pickStat = (keys: string[]) => {
    for (const k of keys) {
      if (k in r) {
        const val = parsePositiveStatInt(r[k], 400);
        if (val !== undefined) return val;
      }
    }
    return undefined;
  };
  const lucTay = pickStat(['lucTay', 'luc_tay', 'lực_tay', 'lực tay', 'str', 'strength']);
  const thanPhap = pickStat(['thanPhap', 'than_phap', 'thân_pháp', 'thân pháp', 'agi', 'agility']);
  const noiTuc = pickStat(['noiTuc', 'noi_tuc', 'nội_tức', 'nội tức', 'qi', 'inner']);
  const canhKhi = pickStat(['canhKhi', 'canh_khi', 'canh_khí', 'canh khí', 'dex', 'critStat']);
  const thePhach = pickStat(['thePhach', 'the_phach', 'thể_phách', 'thể phách', 'vit', 'vitality']);
  if (
    lucTay === undefined &&
    thanPhap === undefined &&
    noiTuc === undefined &&
    canhKhi === undefined &&
    thePhach === undefined
  ) {
    return undefined;
  }
  return {
    ...(lucTay !== undefined ? { lucTay } : {}),
    ...(thanPhap !== undefined ? { thanPhap } : {}),
    ...(noiTuc !== undefined ? { noiTuc } : {}),
    ...(canhKhi !== undefined ? { canhKhi } : {}),
    ...(thePhach !== undefined ? { thePhach } : {}),
  };
}

function sanitizePvcCombatBonuses(
  raw: unknown,
): MvuPvcCombatBonuses | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  const pickPct = (keys: string[]) => {
    for (const k of keys) {
      if (k in r) {
        const val = parsePositiveStatInt(r[k], 100);
        if (val !== undefined) return val;
      }
    }
    return undefined;
  };
  const skillDamagePct = pickPct([
    'skillDamagePct',
    'skill_damage_pct',
    'satThuongPct',
    'sat_thuong_pct',
    'damagePct',
  ]);
  const damageReductionPct = pickPct([
    'damageReductionPct',
    'damage_reduction_pct',
    'hoThePct',
    'ho_the_pct',
    'khangDonPct',
    'defensePct',
  ]);
  const critPct = pickPct(['critPct', 'crit_pct', 'baoKichPct', 'bao_kich_pct']);
  const armorPenPct = pickPct([
    'armorPenPct',
    'armor_pen_pct',
    'xuyenGiapPct',
    'xuyen_giap_pct',
  ]);
  const evasionPct = pickPct([
    'evasionPct',
    'evasion_pct',
    'neTranhPct',
    'ne_tranh_pct',
  ]);
  if (
    skillDamagePct === undefined &&
    damageReductionPct === undefined &&
    critPct === undefined &&
    armorPenPct === undefined &&
    evasionPct === undefined
  ) {
    return undefined;
  }
  return {
    ...(skillDamagePct !== undefined ? { skillDamagePct } : {}),
    ...(damageReductionPct !== undefined ? { damageReductionPct } : {}),
    ...(critPct !== undefined ? { critPct } : {}),
    ...(armorPenPct !== undefined ? { armorPenPct } : {}),
    ...(evasionPct !== undefined ? { evasionPct } : {}),
  };
}

function sanitizePvcPassives(raw: unknown): string[] | undefined {
  if (!raw) return undefined;
  if (typeof raw === 'string') {
    const cleaned = cleanStr(raw, 280);
    return cleaned ? [cleaned] : undefined;
  }
  if (!Array.isArray(raw)) return undefined;
  const out: string[] = [];
  for (const entry of raw) {
    if (typeof entry === 'string') {
      const cleaned = cleanStr(entry, 280);
      if (cleaned) out.push(cleaned);
    } else if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const r = entry as Record<string, unknown>;
      const title = pickStr(r, ['name', 'ten', 'title'], 80);
      const desc = pickStr(r, ['effect', 'description', 'desc', 'moTa'], 220);
      const combined = title && desc ? `${title} — ${desc}` : title || desc;
      if (combined) out.push(combined);
    }
    if (out.length >= 3) break;
  }
  return out.length > 0 ? out : undefined;
}

function sanitizeEquippedItem(raw: unknown): MvuEquippedItem | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    const name = cleanStr(raw, 120);
    if (
      !name ||
      /^(?:chưa\s*có|trống|không|none|null|n\/a|-|—)$/i.test(name)
    ) {
      return null;
    }
    return { name };
  }
  if (typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  const name = pickStr(rec, ['name', 'ten', 'tên', 'item', 'title'], 120);
  if (
    !name ||
    /^(?:chưa\s*có|trống|không|none|null|n\/a|-|—)$/i.test(name)
  ) {
    return null;
  }
  const quality = pickStr(
    rec,
    ['quality', 'phamCap', 'pham_cap', 'phẩm_cấp', 'tier', 'rarity', 'grade'],
    48,
  );
  const effect = pickStr(
    rec,
    [
      'effect',
      'hieuUng',
      'hieu_ung',
      'hiệu_ứng',
      'description',
      'desc',
      'congDung',
      'note',
    ],
    420,
  );
  const isPvc =
    typeof rec.isPvc === 'boolean'
      ? rec.isPvc
      : typeof rec.pvc === 'boolean'
        ? rec.pvc
        : /pvc|phong\s*vật\s*chí/i.test(`${name} ${quality} ${effect}`);
  const pvcTier: MvuPvcQualityTier | undefined = normalizePvcTierValue(
    pickStr(rec, ['pvcTier', 'pvc_tier', 'pvcGrade'], 32),
  );
  const statBonuses = sanitizePvcStatBonuses(
    rec.statBonuses ?? rec.stat_bonuses ?? rec.stats ?? rec.chiSo,
  );
  const combatBonuses = sanitizePvcCombatBonuses(
    rec.combatBonuses ?? rec.combat_bonuses ?? rec.chienDau,
  );
  const passives = sanitizePvcPassives(
    rec.passives ?? rec.passive ?? rec.dacHieu ?? rec.dac_hieu ?? rec.specialEffects,
  );
  const durability = pickStr(
    rec,
    ['durability', 'doBen', 'do_ben', 'độ_bền', 'baoY'],
    140,
  );
  const tearResistant =
    typeof rec.tearResistant === 'boolean'
      ? rec.tearResistant
      : typeof rec.khangRach === 'boolean'
        ? rec.khangRach
        : /kháng\s*rách|bảo\s*y/i.test(durability)
          ? true
          : undefined;
  return {
    name,
    ...(quality ? { quality } : {}),
    ...(effect ? { effect } : {}),
    ...(isPvc ? { isPvc: true } : {}),
    ...(pvcTier ? { pvcTier } : {}),
    ...(statBonuses ? { statBonuses } : {}),
    ...(combatBonuses ? { combatBonuses } : {}),
    ...(passives ? { passives } : {}),
    ...(durability ? { durability } : {}),
    ...(tearResistant ? { tearResistant: true } : {}),
  };
}

function sanitizeEquipmentLoadout(raw: unknown): MvuEquipmentLoadout | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const rec = raw as Record<string, unknown>;

  const pickSlot = (keys: string[]): MvuEquippedItem | null => {
    for (const k of keys) {
      if (k in rec) {
        const parsed = sanitizeEquippedItem(rec[k]);
        if (parsed) return parsed;
      }
    }
    return null;
  };

  const outfit = pickSlot([
    'outfit',
    'yPhuc',
    'y_phuc',
    'y_phục',
    'armor',
    'giapTru',
    'giap_tru',
    'costume',
  ]);
  const weapon = pickSlot([
    'weapon',
    'vuKhi',
    'vu_khi',
    'vũ_khí',
    'binhKhi',
    'binh_khi',
    'thanBinh',
  ]);
  const mount = pickSlot([
    'mount',
    'toaKy',
    'toa_ky',
    'tọa_kỵ',
    'steed',
    'ship',
  ]);
  const pet = pickSlot([
    'pet',
    'linhSung',
    'linh_sung',
    'linh_sủng',
    'companionPet',
  ]);
  const accessory = pickSlot([
    'accessory',
    'tranNgoan',
    'tran_ngoan',
    'trân_ngoạn',
    'boiSuc',
    'boi_suc',
    'giaVien',
    'gia_vien',
    'ornament',
  ]);

  if (!outfit && !weapon && !mount && !pet && !accessory) {
    return undefined;
  }

  return {
    ...(outfit ? { outfit } : {}),
    ...(weapon ? { weapon } : {}),
    ...(mount ? { mount } : {}),
    ...(pet ? { pet } : {}),
    ...(accessory ? { accessory } : {}),
  };
}

function normalizeSlotKey(raw: string): MvuEquipmentSlotKey | undefined {
  const s = (raw || '').trim().toLowerCase();
  if (!s) return undefined;
  if (/^(?:outfit|y_?phuc|armor|giap)$/.test(s)) return 'outfit';
  if (/^(?:weapon|vu_?khi|binh_?khi)$/.test(s)) return 'weapon';
  if (/^(?:mount|toa_?ky|ship)$/.test(s)) return 'mount';
  if (/^(?:pet|linh_?sung)$/.test(s)) return 'pet';
  if (/^(?:accessory|tran_?ngoan|boi_?suc|gia_?vien)$/.test(s)) {
    return 'accessory';
  }
  return undefined;
}

function cleanStringArrayField(raw: unknown, limit = 15, maxLen = 100): string[] {
  const candidates = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(/[\n,;•|]+/)
      : [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of candidates) {
    const text =
      typeof item === 'string'
        ? cleanStr(item, maxLen)
        : item && typeof item === 'object'
          ? cleanStr(
              `${(item as Record<string, unknown>).name ?? (item as Record<string, unknown>).title ?? ''}${(item as Record<string, unknown>).value || (item as Record<string, unknown>).valuation ? ` (${(item as Record<string, unknown>).value ?? (item as Record<string, unknown>).valuation})` : ''}`,
              maxLen,
            )
          : '';
    if (!text) continue;
    const key = text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= limit) break;
  }
  return out;
}

function mergeStringArrayField(
  prev?: string[],
  inc?: string[],
  limit = 15,
): string[] | undefined {
  const combined = [...(prev || []), ...(inc || [])];
  if (combined.length === 0) return undefined;
  const map = new Map<string, string>();
  for (const s of combined) {
    const clean = cleanStr(s, 110);
    if (!clean) continue;
    const key = clean
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    if (key) map.set(key, clean);
  }
  const out = Array.from(map.values()).slice(0, limit);
  return out.length > 0 ? out : undefined;
}

function sanitizeMvuModernLifeMeta(
  raw: Record<string, unknown>,
): MvuModernLifeMeta | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const storyDate =
    pickStr(raw, ['storyDate', 'story_date', 'date', 'thoiGian', 'ngay'], 90) ||
    undefined;
  const cashLabel =
    pickStr(
      raw,
      ['cashLabel', 'cashBalance', 'cash', 'balance', 'money', 'taiKhoan', 'soDu', 'tienMat'],
      90,
    ) || undefined;
  const monthlyIncomeLabel =
    pickStr(
      raw,
      ['monthlyIncomeLabel', 'monthlyIncome', 'income', 'salary', 'luongThang', 'thuNhap'],
      90,
    ) || undefined;
  const debtLabel =
    pickStr(raw, ['debtLabel', 'debt', 'loan', 'khoanNo', 'no'], 90) || undefined;
  const occupationOrSchool =
    pickStr(
      raw,
      ['occupationOrSchool', 'occupation', 'job', 'school', 'career', 'ngheNghiep'],
      110,
    ) || undefined;
  const assets = cleanStringArrayField(
    raw.assets ?? raw.properties ?? raw.holdings ?? raw.realEstate ?? raw.vehicles ?? raw.taiSan,
    15,
    100,
  );
  const headline =
    pickStr(raw, ['headline', 'summary', 'news', 'tinTuc', 'suKien'], 200) ||
    undefined;

  if (
    !storyDate &&
    !cashLabel &&
    !monthlyIncomeLabel &&
    !debtLabel &&
    !occupationOrSchool &&
    assets.length === 0 &&
    !headline
  ) {
    return undefined;
  }

  return {
    ...(storyDate ? { storyDate } : {}),
    ...(cashLabel ? { cashLabel } : {}),
    ...(monthlyIncomeLabel ? { monthlyIncomeLabel } : {}),
    ...(debtLabel ? { debtLabel } : {}),
    ...(occupationOrSchool ? { occupationOrSchool } : {}),
    ...(assets.length > 0 ? { assets } : {}),
    ...(headline ? { headline } : {}),
  };
}

function mergeMvuModernLifeMeta(
  prev?: MvuModernLifeMeta,
  inc?: MvuModernLifeMeta,
): MvuModernLifeMeta | undefined {
  if (!prev && !inc) return undefined;
  if (!prev) return inc;
  if (!inc) return prev;
  const mergedAssets = mergeStringArrayField(prev.assets, inc.assets, 15);
  return {
    ...(inc.storyDate || prev.storyDate
      ? { storyDate: inc.storyDate || prev.storyDate }
      : {}),
    ...(inc.cashLabel || prev.cashLabel
      ? { cashLabel: inc.cashLabel || prev.cashLabel }
      : {}),
    ...(inc.monthlyIncomeLabel || prev.monthlyIncomeLabel
      ? { monthlyIncomeLabel: inc.monthlyIncomeLabel || prev.monthlyIncomeLabel }
      : {}),
    ...(inc.debtLabel !== undefined
      ? inc.debtLabel
        ? { debtLabel: inc.debtLabel }
        : {}
      : prev.debtLabel
        ? { debtLabel: prev.debtLabel }
        : {}),
    ...(inc.occupationOrSchool || prev.occupationOrSchool
      ? { occupationOrSchool: inc.occupationOrSchool || prev.occupationOrSchool }
      : {}),
    ...(mergedAssets ? { assets: mergedAssets } : {}),
    ...(inc.headline || prev.headline
      ? { headline: inc.headline || prev.headline }
      : {}),
  };
}

function sanitizeMvuFantasyMeta(
  raw: Record<string, unknown>,
): MvuFantasyMeta | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const storyDate =
    pickStr(raw, ['storyDate', 'story_date', 'date', 'eraDate', 'thoiGian'], 90) ||
    undefined;
  const currencyLabel =
    pickStr(
      raw,
      ['currencyLabel', 'currency', 'gold', 'coins', 'manaStones', 'tienTe', 'dongVang'],
      90,
    ) || undefined;
  const rankOrClass =
    pickStr(
      raw,
      ['rankOrClass', 'rank', 'class', 'adventurerRank', 'capBac', 'chucNghiep'],
      100,
    ) || undefined;
  const magicSystem =
    pickStr(
      raw,
      ['magicSystem', 'magic', 'element', 'manaSystem', 'phepThuat', 'heMaPhap'],
      110,
    ) || undefined;
  const assets = cleanStringArrayField(
    raw.assets ?? raw.properties ?? raw.estates ?? raw.holdings ?? raw.taiSan,
    15,
    100,
  );
  const headline =
    pickStr(raw, ['headline', 'summary', 'news', 'tinTuc', 'suKien'], 200) ||
    undefined;

  if (
    !storyDate &&
    !currencyLabel &&
    !rankOrClass &&
    !magicSystem &&
    assets.length === 0 &&
    !headline
  ) {
    return undefined;
  }

  return {
    ...(storyDate ? { storyDate } : {}),
    ...(currencyLabel ? { currencyLabel } : {}),
    ...(rankOrClass ? { rankOrClass } : {}),
    ...(magicSystem ? { magicSystem } : {}),
    ...(assets.length > 0 ? { assets } : {}),
    ...(headline ? { headline } : {}),
  };
}

function mergeMvuFantasyMeta(
  prev?: MvuFantasyMeta,
  inc?: MvuFantasyMeta,
): MvuFantasyMeta | undefined {
  if (!prev && !inc) return undefined;
  if (!prev) return inc;
  if (!inc) return prev;
  const mergedAssets = mergeStringArrayField(prev.assets, inc.assets, 15);
  return {
    ...(inc.storyDate || prev.storyDate
      ? { storyDate: inc.storyDate || prev.storyDate }
      : {}),
    ...(inc.currencyLabel || prev.currencyLabel
      ? { currencyLabel: inc.currencyLabel || prev.currencyLabel }
      : {}),
    ...(inc.rankOrClass || prev.rankOrClass
      ? { rankOrClass: inc.rankOrClass || prev.rankOrClass }
      : {}),
    ...(inc.magicSystem || prev.magicSystem
      ? { magicSystem: inc.magicSystem || prev.magicSystem }
      : {}),
    ...(mergedAssets ? { assets: mergedAssets } : {}),
    ...(inc.headline || prev.headline
      ? { headline: inc.headline || prev.headline }
      : {}),
  };
}

export function sanitizeMvuSnapshot(raw: unknown): MvuSnapshot | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const root = raw as Record<string, unknown>;

  const destinyRec =
    pickRecord(root, [
      'destiny',
      'menhCach',
      'menh_cach',
      'profile',
      'character',
      'mc',
      'mệnh_cách',
    ]) || {};

  const bodyStatus = pickStr(
    destinyRec,
    [
      'bodyStatus',
      'body_status',
      'kinhMach',
      'kinh_mach',
      'kinh_mạch',
      'trangThaiCoThe',
      'trang_thai_co_the',
      'trạng_thái_cơ_thể',
      'theChat',
      'the_chat',
      'thể_chất',
      'daoThe',
      'dao_the',
      'condition',
      'body',
      'health',
    ],
    220,
  );

  const faction = pickStr(
    destinyRec,
    [
      'faction',
      'monPhai',
      'mon_phai',
      'môn_phái',
      'theLuc',
      'the_luc',
      'thế_lực',
      'anThe',
      'an_the',
      'tongMon',
      'tong_mon',
      'tông_môn',
      'crew',
      'bangHaiTac',
      'bang_hai_tac',
      'băng_hải_tặc',
      'sect',
      'organization',
      'affiliation',
    ],
    200,
  );

  const factionAlignment = pickStr(
    destinyRec,
    [
      'factionAlignment',
      'faction_alignment',
      'alignment',
      'phePhai',
      'phe_phai',
      'phe',
    ],
    48,
  );

  const guild = pickStr(
    destinyRec,
    [
      'guild',
      'bangHoi',
      'bang_hoi',
      'bang_hội',
      'lienMinh',
      'lien_minh',
      'liên_minh',
      'hamDoi',
      'ham_doi',
      'hạm_đội',
      'clan',
    ],
    180,
  );

  const titleTier = pickStr(
    destinyRec,
    ['titleTier', 'title_tier', 'titleRank', 'capDanhHieu', 'cap_danh_hieu'],
    48,
  );

  const destiny: MvuDestinyProfile = {
    name: pickStr(destinyRec, ['name', 'ten', 'tên', 'hoTen', 'ho_ten'], 80),
    title: pickStr(
      destinyRec,
      [
        'title',
        'danhHieu',
        'danh_hieu',
        'danh_hiệu',
        'daoHieu',
        'dao_hieu',
        'xungHieu',
        'bietDanh',
        'biet_danh',
        'biệt_danh',
        'epithet',
      ],
      120,
    ),
    ...(titleTier ? { titleTier } : {}),
    realm: pickStr(
      destinyRec,
      [
        'realm',
        'canhGioi',
        'canh_gioi',
        'cảnh_giới',
        'tuVi',
        'tu_vi',
        'thucLuc',
        'thuc_luc',
        'thực_lực',
        'bounty',
        'tienTruyNa',
        'tien_truy_na',
        'truyNa',
        'level',
      ],
      150,
    ),
    aptitude: pickStr(
      destinyRec,
      [
        'aptitude',
        'linhCan',
        'linh_can',
        'linh_căn',
        'tuChat',
        'tu_chat',
        'tư_chất',
        'noiCong',
        'noi_cong',
        'thuocTinhNoiCong',
        'thuoc_tinh_noi_cong',
        'devilFruit',
        'devil_fruit',
        'traiAcQuy',
        'trai_ac_quy',
        'haki',
        'powerSource',
        'root',
        'talent',
      ],
      200,
    ),
    ...(bodyStatus ? { bodyStatus } : {}),
    ...(faction ? { faction } : {}),
    ...(factionAlignment ? { factionAlignment } : {}),
    ...(guild ? { guild } : {}),
    fortune: pickStr(
      destinyRec,
      [
        'fortune',
        'khiVan',
        'khi_van',
        'khí_vận',
        'danhVong',
        'danh_vong',
        'danh_vọng',
        'danhTieng',
        'danh_tieng',
        'hiepNghia',
        'acDanh',
        'reputation',
        'fame',
        'luck',
      ],
      180,
    ),
    location: pickStr(
      destinyRec,
      [
        'location',
        'diaDiem',
        'dia_diem',
        'địa_điểm',
        'viTri',
        'vi_tri',
        'vungBien',
        'vung_bien',
        'island',
        'sea',
        'place',
      ],
      180,
    ),
  };

  const vitalsRec =
    pickRecord(root, [
      'vitals',
      'survival',
      'chiSo',
      'chi_so',
      'chỉ_số',
      'sinhTon',
      'sinh_ton',
      'sinh_tồn',
      'stats',
    ]) || {};

  const parsedHp =
    parseMvuVitalStat(
      vitalsRec.hp ??
        vitalsRec.khiHuyet ??
        vitalsRec.khi_huyet ??
        vitalsRec.health ??
        destinyRec.hp ??
        destinyRec.khiHuyet ??
        destinyRec.khi_huyet,
    ) || undefined;

  const parsedQi =
    parseMvuVitalStat(
      vitalsRec.qi ??
        vitalsRec.mp ??
        vitalsRec.noiLuc ??
        vitalsRec.noi_luc ??
        vitalsRec.linhLuc ??
        vitalsRec.linh_luc ??
        vitalsRec.theLuc ??
        vitalsRec.the_luc ??
        vitalsRec.stamina ??
        vitalsRec.mana ??
        destinyRec.qi ??
        destinyRec.mp ??
        destinyRec.noiLuc ??
        destinyRec.linhLuc,
    ) || undefined;

  const vitalCondition =
    pickStr(
      vitalsRec,
      [
        'condition',
        'status',
        'trangThai',
        'trang_thai',
        'trạng_thái',
        'state',
        'bodyCondition',
      ],
      120,
    ) || '';

  const vitalCurrency =
    pickStr(
      vitalsRec,
      [
        'currency',
        'money',
        'tienTe',
        'tien_te',
        'tiền_tệ',
        'nganLuong',
        'ngan_luong',
        'quanNgan',
        'linhThach',
        'linh_thach',
        'berry',
        'wealth',
      ],
      160,
    ) ||
    pickStr(
      destinyRec,
      ['currency', 'tienTe', 'tien_te', 'nganLuong', 'linhThach', 'berry'],
      160,
    ) ||
    '';

  const vitalReputation =
    pickStr(
      vitalsRec,
      [
        'reputation',
        'karma',
        'danhVong',
        'danh_vong',
        'nghiepLuc',
        'nghiep_luc',
        'bounty',
        'tienTruyNa',
        'daoTam',
        'hiepNghia',
        'acDanh',
      ],
      180,
    ) || '';

  const vitals: MvuVitals | undefined =
    parsedHp || parsedQi || vitalCondition || vitalCurrency || vitalReputation
      ? {
          ...(parsedHp ? { hp: parsedHp } : {}),
          ...(parsedQi ? { qi: parsedQi } : {}),
          ...(vitalCondition ? { condition: vitalCondition } : {}),
          ...(vitalCurrency ? { currency: vitalCurrency } : {}),
          ...(vitalReputation ? { reputation: vitalReputation } : {}),
        }
      : undefined;

  const equipment = sanitizeEquipmentLoadout(
    pickRecord(root, [
      'equipment',
      'pvc',
      'trangBi',
      'trang_bi',
      'phongVatChi',
      'phong_vat_chi',
      'loadout',
      'equipped',
    ]),
  );

  const rawTechniques = pickArray(root, [
    'techniques',
    'congPhap',
    'cong_phap',
    'công_pháp',
    'skills',
    'martialArts',
    'abilities',
    'voHoc',
    'vo_hoc',
  ]);
  const techniques: MvuTechniqueItem[] = [];
  const techSeen = new Set<string>();
  const parseOptionalInt = (val: unknown, min = 0, max = 999): number | undefined => {
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Math.max(min, Math.min(max, Math.round(val)));
    }
    if (typeof val === 'string') {
      const m = /(\d{1,3})/.exec(val.trim());
      if (m) {
        const n = Number(m[1]);
        if (Number.isFinite(n)) return Math.max(min, Math.min(max, Math.round(n)));
      }
    }
    return undefined;
  };
  for (const entry of rawTechniques) {
    if (!entry) continue;
    if (typeof entry === 'string') {
      const name = cleanStr(entry, 120);
      if (!name) continue;
      const key = name.toLowerCase();
      if (techSeen.has(key)) continue;
      techSeen.add(key);
      techniques.push({ name, mastery: '', description: '' });
      continue;
    }
    if (typeof entry !== 'object' || Array.isArray(entry)) continue;
    const rec = entry as Record<string, unknown>;
    const name = pickStr(rec, ['name', 'ten', 'tên', 'title'], 120);
    if (!name) continue;
    const key = name.toLowerCase();
    if (techSeen.has(key)) continue;
    techSeen.add(key);
    const category = pickStr(rec, ['category', 'type', 'loai', 'loại'], 64);
    const element = pickStr(
      rec,
      [
        'element',
        'attribute',
        'thuocTinh',
        'thuoc_tinh',
        'thuộc_tính',
        'he',
        'hệ',
        'nature',
      ],
      64,
    );
    const quality = pickStr(
      rec,
      ['quality', 'phamCap', 'pham_cap', 'phẩm_cấp', 'grade', 'rarity', 'rank'],
      48,
    );
    const mastery = pickStr(
      rec,
      [
        'mastery',
        'tier',
        'stage',
        'tang',
        'tầng',
        'hoaHau',
        'mucDo',
        'level',
        'proficiency',
      ],
      88,
    );
    const layerCurrent = parseOptionalInt(
      rec.layerCurrent ?? rec.layer_current ?? rec.tangHienTai ?? rec.tang_hien_tai,
      0,
      999,
    );
    const layerMax = parseOptionalInt(
      rec.layerMax ?? rec.layer_max ?? rec.tangToiDa ?? rec.tang_toi_da,
      1,
      999,
    );
    const fragmentsCurrent = parseOptionalInt(
      rec.fragmentsCurrent ??
        rec.fragments_current ??
        rec.manhHienTai ??
        rec.manh_hien_tai ??
        rec.soManh,
      0,
      99,
    );
    const fragmentsMax = parseOptionalInt(
      rec.fragmentsMax ??
        rec.fragments_max ??
        rec.manhToiDa ??
        rec.manh_toi_da ??
        rec.tongManh,
      1,
      99,
    );
    const fragmentStage = pickStr(
      rec,
      ['fragmentStage', 'fragment_stage', 'mocManh', 'moc_manh', 'tanQuyenStage'],
      48,
    );
    const description = pickStr(
      rec,
      ['description', 'desc', 'moTa', 'mo_ta', 'mô_tả', 'effect', 'note'],
      260,
    );
    const rawMoves = pickArray(rec, [
      'moves',
      'chieuThuc',
      'chieu_thuc',
      'chiêu_thức',
      'skills',
      'subMoves',
      'sub_moves',
      'forms',
      'boChieu',
      'bo_chieu',
    ]);
    const moves: MvuTechniqueMove[] = [];
    const moveSeen = new Set<string>();
    for (const mv of rawMoves) {
      if (!mv) continue;
      if (typeof mv === 'string') {
        const trimmed = cleanStr(mv, 380);
        if (!trimmed) continue;
        // Support "Mị Ảnh Túng (Thực chiêu): Hiệu ứng chi tiết..." shorthand
        const fullMatch = /^(.+?)\s*\(([^)]+)\)\s*(?:[:：\-–—]\s*(.+))?$/.exec(trimmed);
        const colonMatch = !fullMatch
          ? /^([^:：\-–—]{2,56})\s*[:：\-–—]\s*(.{6,})$/.exec(trimmed)
          : null;
        const mvName = (
          fullMatch ? fullMatch[1] : colonMatch ? colonMatch[1] : trimmed
        ).trim();
        const mvKind = normalizeMvuMoveKind(
          fullMatch ? fullMatch[2] : undefined,
          trimmed,
        );
        const mvDesc = (
          fullMatch ? fullMatch[3] || '' : colonMatch ? colonMatch[2] || '' : ''
        ).trim();
        const mKey = mvName.toLowerCase();
        if (!mvName || moveSeen.has(mKey)) continue;
        moveSeen.add(mKey);
        moves.push({
          name: mvName,
          kind: mvKind,
          status: 'Đã lĩnh ngộ',
          ...(mvDesc ? { description: mvDesc.slice(0, 360) } : {}),
        });
        if (moves.length >= 12) break;
        continue;
      }
      if (typeof mv !== 'object' || Array.isArray(mv)) continue;
      const mRec = mv as Record<string, unknown>;
      const mvName = pickStr(
        mRec,
        ['name', 'ten', 'tên', 'tenChieu', 'ten_chieu', 'title'],
        96,
      );
      if (!mvName) continue;
      const mKey = mvName.toLowerCase();
      if (moveSeen.has(mKey)) continue;
      moveSeen.add(mKey);
      const rawKind = pickStr(
        mRec,
        ['kind', 'type', 'loai', 'loại', 'loaiChieu', 'loai_chieu', 'tag'],
        40,
      );
      const rawStatus = pickStr(
        mRec,
        ['status', 'trangThai', 'trang_thai', 'trạng_thái', 'state'],
        40,
      );
      const rawDesc = pickStr(
        mRec,
        [
          'description',
          'mo_ta',
          'moTa',
          'mô_tả',
          'effect',
          'hieu_ung',
          'hieuUng',
          'hiệu_ứng',
          'detail',
          'chi_tiet',
          'chiTiet',
          'desc',
        ],
        360,
      );
      moves.push({
        name: mvName,
        kind: normalizeMvuMoveKind(rawKind, mvName),
        status: normalizeMvuMoveStatus(rawStatus),
        ...(rawDesc ? { description: rawDesc } : {}),
      });
      if (moves.length >= 12) break;
    }
    techniques.push({
      name,
      ...(category ? { category } : {}),
      ...(element ? { element } : {}),
      ...(quality ? { quality } : {}),
      mastery,
      ...(layerCurrent !== undefined ? { layerCurrent } : {}),
      ...(layerMax !== undefined ? { layerMax } : {}),
      ...(fragmentsCurrent !== undefined ? { fragmentsCurrent } : {}),
      ...(fragmentsMax !== undefined ? { fragmentsMax } : {}),
      ...(fragmentStage ? { fragmentStage } : {}),
      description,
      ...(moves.length > 0 ? { moves } : {}),
    });
    if (techniques.length >= 28) break;
  }

  const rawInventory = pickArray(root, [
    'inventory',
    'hanhTrang',
    'hanh_trang',
    'hành_trang',
    'items',
    'bag',
    'gear',
  ]);
  const inventory: MvuInventoryItem[] = [];
  const invSeen = new Set<string>();
  for (const entry of rawInventory) {
    if (!entry) continue;
    if (typeof entry === 'string') {
      const name = cleanStr(entry, 120);
      if (!name) continue;
      const key = name.toLowerCase();
      if (invSeen.has(key)) continue;
      invSeen.add(key);
      inventory.push({ name, quantity: '1', effect: '' });
      continue;
    }
    if (typeof entry !== 'object' || Array.isArray(entry)) continue;
    const rec = entry as Record<string, unknown>;
    const name = pickStr(rec, ['name', 'ten', 'tên', 'item'], 120);
    if (!name) continue;
    const key = name.toLowerCase();
    if (invSeen.has(key)) continue;
    invSeen.add(key);
    const category = pickStr(rec, ['category', 'type', 'loai', 'loại'], 64);
    const quality = pickStr(
      rec,
      ['quality', 'phamCap', 'pham_cap', 'phẩm_cấp', 'rarity', 'grade'],
      48,
    );
    const slot = normalizeSlotKey(
      pickStr(rec, ['slot', 'equipSlot', 'equip_slot', 'viTriDeo'], 32),
    );
    const quantity = pickStr(
      rec,
      ['quantity', 'qty', 'count', 'soLuong', 'so_luong', 'số_lượng', 'amount'],
      64,
    );
    const effect = pickStr(
      rec,
      [
        'effect',
        'congDung',
        'cong_dung',
        'công_dụng',
        'description',
        'desc',
        'moTa',
        'note',
      ],
      420,
    );
    const isPvc =
      typeof rec.isPvc === 'boolean'
        ? rec.isPvc
        : typeof rec.pvc === 'boolean'
          ? rec.pvc
          : undefined;
    const pvcTier = normalizePvcTierValue(
      pickStr(rec, ['pvcTier', 'pvc_tier', 'pvcGrade'], 32),
    );
    const statBonuses = sanitizePvcStatBonuses(
      rec.statBonuses ?? rec.stat_bonuses ?? rec.stats ?? rec.chiSo,
    );
    const combatBonuses = sanitizePvcCombatBonuses(
      rec.combatBonuses ?? rec.combat_bonuses ?? rec.chienDau,
    );
    const passives = sanitizePvcPassives(
      rec.passives ?? rec.passive ?? rec.dacHieu ?? rec.dac_hieu ?? rec.specialEffects,
    );
    const durability = pickStr(
      rec,
      ['durability', 'doBen', 'do_ben', 'độ_bền', 'baoY'],
      140,
    );
    const tearResistant =
      typeof rec.tearResistant === 'boolean'
        ? rec.tearResistant
        : typeof rec.khangRach === 'boolean'
          ? rec.khangRach
          : /kháng\s*rách|bảo\s*y/i.test(durability)
            ? true
            : undefined;
    inventory.push({
      name,
      ...(category ? { category } : {}),
      ...(quality ? { quality } : {}),
      ...(slot ? { slot } : {}),
      quantity: quantity || '1',
      effect,
      ...(isPvc ? { isPvc: true } : {}),
      ...(pvcTier ? { pvcTier } : {}),
      ...(statBonuses ? { statBonuses } : {}),
      ...(combatBonuses ? { combatBonuses } : {}),
      ...(passives ? { passives } : {}),
      ...(durability ? { durability } : {}),
      ...(tearResistant ? { tearResistant: true } : {}),
    });
    if (inventory.length >= 36) break;
  }

  const rawRelations = pickArray(root, [
    'relations',
    'nhanMach',
    'nhan_mach',
    'nhân_mạch',
    'npcs',
    'factions',
    'relationships',
    'crew',
  ]);
  const rawDeceasedRelations = pickArray(root, [
    'deceasedRelations',
    'deceased_relations',
    'deceased',
    'coNhan',
    'co_nhan',
    'cố_nhân',
    'daTuVong',
    'da_tu_vong',
  ]);
  const relations: MvuRelationItem[] = [];
  const relSeen = new Set<string>();
  const ingestRelationEntry = (entry: unknown, forceDeceased: boolean) => {
    if (!entry) return;
    if (typeof entry === 'string') {
      const name = cleanStr(entry, 120);
      if (!name) return;
      const key = name.toLowerCase();
      if (relSeen.has(key)) return;
      relSeen.add(key);
      relations.push({
        name,
        realm: '',
        attitude: '',
        statusNote: forceDeceased ? 'Đã tử vong' : '',
        ...(forceDeceased ? { isDeceased: true } : {}),
      });
      return;
    }
    if (typeof entry !== 'object' || Array.isArray(entry)) return;
    const rec = entry as Record<string, unknown>;
    const name = pickStr(rec, ['name', 'ten', 'tên', 'npc'], 120);
    if (!name) return;
    const key = name.toLowerCase();
    if (relSeen.has(key)) return;
    relSeen.add(key);
    const kind = pickStr(rec, ['kind', 'type', 'loai', 'loại', 'role'], 56);
    const faction = pickStr(
      rec,
      [
        'faction',
        'phePhai',
        'phe_phai',
        'monPhai',
        'mon_phai',
        'tongMon',
        'tong_mon',
        'identity',
        'thanPhan',
        'than_phan',
        'thân_phận',
        'affiliation',
      ],
      96,
    );
    const realm = pickStr(
      rec,
      [
        'realm',
        'canhGioi',
        'canh_gioi',
        'cảnh_giới',
        'strength',
        'thucLuc',
        'tuVi',
        'bounty',
        'tienTruyNa',
      ],
      120,
    );
    const location = pickStr(
      rec,
      [
        'location',
        'viTri',
        'vi_tri',
        'vị_trí',
        'diaDiem',
        'dia_diem',
        'currentLocation',
        'whereabouts',
      ],
      110,
    );
    const attitude = pickStr(
      rec,
      [
        'attitude',
        'thaiDo',
        'thai_do',
        'thái_độ',
        'haoCamLabel',
        'relation',
      ],
      100,
    );
    const affinity = parseMvuAffinity(
      rec.affinity ?? rec.haoCam ?? rec.hao_cam ?? rec.hảo_cảm ?? rec.favor,
      attitude,
    );
    const statusNote = pickStr(
      rec,
      [
        'statusNote',
        'status_note',
        'status',
        'note',
        'ghiChu',
        'ghi_chu',
        'ghi_chú',
        'tamTu',
        'tam_tu',
        'summary',
      ],
      260,
    );
    const isDeceased =
      forceDeceased ||
      detectMvuRelationDeceased(rec, statusNote, attitude, location);
    relations.push({
      name,
      ...(kind ? { kind } : {}),
      ...(faction ? { faction } : {}),
      realm,
      ...(location ? { location } : {}),
      attitude,
      ...(affinity !== undefined ? { affinity } : {}),
      statusNote,
      ...(isDeceased ? { isDeceased: true } : {}),
    });
  };

  for (const entry of rawRelations) {
    ingestRelationEntry(entry, false);
  }
  for (const entry of rawDeceasedRelations) {
    ingestRelationEntry(entry, true);
  }

  const rawObjectives = pickArray(root, [
    'objectives',
    'quests',
    'mucTieu',
    'muc_tieu',
    'mục_tiêu',
    'kyNgo',
    'ky_ngo',
    'kỳ_ngộ',
    'nhiemVu',
    'nhiem_vu',
    'nhiệm_vụ',
    'anOan',
    'an_oan',
    'activeQuests',
  ]);
  const objectives: MvuObjectiveItem[] = [];
  const objSeen = new Set<string>();
  for (const entry of rawObjectives) {
    if (!entry) continue;
    if (typeof entry === 'string') {
      const title = cleanStr(entry, 180);
      if (!title) continue;
      const key = title.toLowerCase();
      if (objSeen.has(key)) continue;
      objSeen.add(key);
      objectives.push({ title, status: 'active' });
      if (objectives.length >= 5) break;
      continue;
    }
    if (typeof entry !== 'object' || Array.isArray(entry)) continue;
    const rec = entry as Record<string, unknown>;
    const title = pickStr(
      rec,
      ['title', 'tieuDe', 'tieu_de', 'name', 'ten', 'goal', 'content', 'noiDung'],
      180,
    );
    if (!title) continue;
    const key = title.toLowerCase();
    if (objSeen.has(key)) continue;
    objSeen.add(key);
    const kind = pickStr(rec, ['kind', 'type', 'loai', 'loại', 'tag'], 40);
    const progress = pickStr(
      rec,
      ['progress', 'tienDo', 'tien_do', 'tiến_độ', 'detail', 'note'],
      120,
    );
    const location = pickStr(
      rec,
      ['location', 'diaDiem', 'dia_diem', 'place'],
      96,
    );
    const rawObjStatus = pickStr(
      rec,
      ['status', 'trangThai', 'trang_thai', 'state'],
      40,
    ).toLowerCase();
    const status: 'active' | 'completed' | 'failed' =
      /completed|done|xong|hoàn\s*thành|hoan\s*thanh|đã\s*xong|thành\s*công/.test(
        rawObjStatus,
      )
        ? 'completed'
        : /failed|fail|thất\s*bại|that\s*bai|hủy|huy|đã\s*bỏ/.test(rawObjStatus)
          ? 'failed'
          : 'active';
    objectives.push({
      title,
      ...(kind ? { kind } : {}),
      ...(progress ? { progress } : {}),
      ...(location ? { location } : {}),
      status,
    });
    if (objectives.length >= 5) break;
  }

  const rawRumors = pickArray(root, [
    'rumors',
    'tin_don',
    'tinDon',
    'tin_đồn',
    'phongThanh',
    'phong_thanh',
    'tinTuc',
    'tin_tuc',
    'giangHoTinDon',
    'tuChanTinTuc',
    'news',
  ]);
  const rumors: MvuRumorItem[] = [];
  const rumorSeen = new Set<string>();
  for (const entry of rawRumors) {
    if (!entry) continue;
    if (typeof entry === 'string') {
      const title = cleanStr(entry, 180);
      if (!title) continue;
      const key = title.toLowerCase();
      if (rumorSeen.has(key)) continue;
      rumorSeen.add(key);
      rumors.push({
        title,
        source: 'Giang hồ truyền tai',
        status: 'Chưa xác thực',
      });
      if (rumors.length >= 6) break;
      continue;
    }
    if (typeof entry !== 'object' || Array.isArray(entry)) continue;
    const rec = entry as Record<string, unknown>;
    const rawTitle = pickStr(
      rec,
      [
        'title',
        'tieuDe',
        'tieu_de',
        'tiêu_đề',
        'headline',
        'name',
        'ten',
        'tên',
      ],
      160,
    );
    const rawContent = pickStr(
      rec,
      [
        'content',
        'noiDung',
        'noi_dung',
        'nội_dung',
        'detail',
        'chiTiet',
        'chi_tiet',
        'moTa',
        'mo_ta',
        'summary',
        'description',
      ],
      280,
    );
    const title = rawTitle || rawContent;
    if (!title) continue;
    const key = title.toLowerCase();
    if (rumorSeen.has(key)) continue;
    rumorSeen.add(key);
    const content =
      rawContent && rawContent.toLowerCase() !== title.toLowerCase()
        ? rawContent
        : '';
    const source =
      pickStr(
        rec,
        [
          'source',
          'nguon',
          'nguồn',
          'nguonTin',
          'nguon_tin',
          'nguồn_tin',
          'diaDiem',
          'dia_diem',
          'địa_điểm',
          'location',
          'place',
          'origin',
        ],
        120,
      ) || 'Truyền ngôn chưa rõ nguồn';
    const rawStatus = pickStr(
      rec,
      [
        'status',
        'reliability',
        'doTinCay',
        'do_tin_cay',
        'độ_tin_cậy',
        'mucDoTinCay',
        'muc_do_tin_cay',
        'trangThai',
        'trang_thai',
        'trạng_thái',
        'level',
        'tag',
      ],
      40,
    );
    const status = normalizeMvuRumorStatusLabel(rawStatus);
    rumors.push({
      title,
      ...(content ? { content } : {}),
      source,
      status,
    });
    if (rumors.length >= 6) break;
  }

  // Optional One Piece World Economic Journal metadata (ignored by Wuxia/Xianxia)
  const rawJournal =
    root.journal && typeof root.journal === 'object' && !Array.isArray(root.journal)
      ? (root.journal as Record<string, unknown>)
      : root.worldEconomicJournal &&
          typeof root.worldEconomicJournal === 'object' &&
          !Array.isArray(root.worldEconomicJournal)
        ? (root.worldEconomicJournal as Record<string, unknown>)
        : null;
  let journal: MvuOnePieceJournalMeta | undefined;
  if (rawJournal) {
    const storyDate = pickStr(
      rawJournal,
      ['storyDate', 'story_date', 'date', 'ngay', 'ngayHaiTrinh', 'ngay_hai_trinh'],
      96,
    );
    const weather = pickStr(
      rawJournal,
      ['weather', 'thoiTiet', 'thoi_tiet', 'thời_tiết', 'climate'],
      96,
    );
    const headline = pickStr(
      rawJournal,
      ['headline', 'tieuDeNong', 'tieu_de_nong', 'titNong', 'tit_nong', 'breakingNews'],
      220,
    );
    const wantedStamp = pickStr(
      rawJournal,
      ['wantedStamp', 'wanted_stamp', 'stamp', 'conDau', 'con_dau', 'statusStamp'],
      48,
    );
    const bounty = pickStr(
      rawJournal,
      ['bounty', 'tienTruyNa', 'tien_truy_na', 'mucTruyNa', 'muc_truy_na'],
      64,
    );
    const crewRole = pickStr(
      rawJournal,
      ['crewRole', 'crew_role', 'role', 'chucVu', 'chuc_vu', 'chức_vụ', 'position'],
      80,
    );

    const dfRaw =
      rawJournal.devilFruit &&
      typeof rawJournal.devilFruit === 'object' &&
      !Array.isArray(rawJournal.devilFruit)
        ? (rawJournal.devilFruit as Record<string, unknown>)
        : rawJournal.devil_fruit &&
            typeof rawJournal.devil_fruit === 'object' &&
            !Array.isArray(rawJournal.devil_fruit)
          ? (rawJournal.devil_fruit as Record<string, unknown>)
          : null;
    const devilFruit = dfRaw
      ? (() => {
          const name = pickStr(dfRaw, ['name', 'ten', 'tên', 'fruit'], 96);
          const type = pickStr(dfRaw, ['type', 'he', 'hệ', 'category'], 48);
          const masteryPct = parseOptionalInt(
            dfRaw.masteryPct ?? dfRaw.mastery_pct ?? dfRaw.mastery ?? dfRaw.doThuanThuc,
            0,
            100,
          );
          const note = pickStr(dfRaw, ['note', 'moTa', 'mo_ta', 'detail', 'ability'], 180);
          return name || type || masteryPct !== undefined || note
            ? {
                ...(name ? { name } : {}),
                ...(type ? { type } : {}),
                ...(masteryPct !== undefined ? { masteryPct } : {}),
                ...(note ? { note } : {}),
              }
            : undefined;
        })()
      : undefined;

    const hakiRaw =
      rawJournal.haki &&
      typeof rawJournal.haki === 'object' &&
      !Array.isArray(rawJournal.haki)
        ? (rawJournal.haki as Record<string, unknown>)
        : null;
    const haki = hakiRaw
      ? (() => {
          const armament = pickStr(
            hakiRaw,
            ['armament', 'vuTrang', 'vu_trang', 'vũ_trang', 'busoshoku'],
            72,
          );
          const observation = pickStr(
            hakiRaw,
            ['observation', 'quanSat', 'quan_sat', 'quan_sát', 'kenbunshoku'],
            72,
          );
          const conqueror = pickStr(
            hakiRaw,
            ['conqueror', 'baVuong', 'ba_vuong', 'bá_vương', 'haoshoku'],
            72,
          );
          return armament || observation || conqueror
            ? {
                ...(armament ? { armament } : {}),
                ...(observation ? { observation } : {}),
                ...(conqueror ? { conqueror } : {}),
              }
            : undefined;
        })()
      : undefined;

    const statsRaw =
      rawJournal.physicalStats &&
      typeof rawJournal.physicalStats === 'object' &&
      !Array.isArray(rawJournal.physicalStats)
        ? (rawJournal.physicalStats as Record<string, unknown>)
        : rawJournal.physical_stats &&
            typeof rawJournal.physical_stats === 'object' &&
            !Array.isArray(rawJournal.physical_stats)
          ? (rawJournal.physical_stats as Record<string, unknown>)
          : rawJournal.stats &&
              typeof rawJournal.stats === 'object' &&
              !Array.isArray(rawJournal.stats)
            ? (rawJournal.stats as Record<string, unknown>)
            : null;
    const physicalStats = statsRaw
      ? (() => {
          const strength = pickStr(statsRaw, ['strength', 'sucManh', 'suc_manh', 'sức_mạnh'], 48);
          const speed = pickStr(statsRaw, ['speed', 'tocDo', 'toc_do', 'tốc_độ'], 48);
          const endurance = pickStr(statsRaw, ['endurance', 'sucBen', 'suc_ben', 'sức_bền', 'durability'], 48);
          const intelligence = pickStr(statsRaw, ['intelligence', 'triTue', 'tri_tue', 'trí_tuệ', 'iq'], 48);
          return strength || speed || endurance || intelligence
            ? {
                ...(strength ? { strength } : {}),
                ...(speed ? { speed } : {}),
                ...(endurance ? { endurance } : {}),
                ...(intelligence ? { intelligence } : {}),
              }
            : undefined;
        })()
      : undefined;

    if (
      storyDate ||
      weather ||
      headline ||
      wantedStamp ||
      bounty ||
      crewRole ||
      devilFruit ||
      haki ||
      physicalStats
    ) {
      journal = {
        ...(storyDate ? { storyDate } : {}),
        ...(weather ? { weather } : {}),
        ...(headline ? { headline } : {}),
        ...(wantedStamp ? { wantedStamp } : {}),
        ...(bounty ? { bounty } : {}),
        ...(crewRole ? { crewRole } : {}),
        ...(devilFruit ? { devilFruit } : {}),
        ...(haki ? { haki } : {}),
        ...(physicalStats ? { physicalStats } : {}),
      };
    }
  }

  // Optional Tu Tiên / Huyền Huyễn Ngọc Giản Tu Chân & Hệ Thống Xuyên Không metadata
  const rawXianxia =
    root.xianxia && typeof root.xianxia === 'object' && !Array.isArray(root.xianxia)
      ? (root.xianxia as Record<string, unknown>)
      : root.jadeSlip && typeof root.jadeSlip === 'object' && !Array.isArray(root.jadeSlip)
        ? (root.jadeSlip as Record<string, unknown>)
        : null;
  const rawRootSystemPanel =
    (rawXianxia?.systemPanel &&
    typeof rawXianxia.systemPanel === 'object' &&
    !Array.isArray(rawXianxia.systemPanel)
      ? (rawXianxia.systemPanel as Record<string, unknown>)
      : rawXianxia?.system &&
          typeof rawXianxia.system === 'object' &&
          !Array.isArray(rawXianxia.system)
        ? (rawXianxia.system as Record<string, unknown>)
        : root.systemPanel &&
            typeof root.systemPanel === 'object' &&
            !Array.isArray(root.systemPanel)
          ? (root.systemPanel as Record<string, unknown>)
          : root.system &&
              typeof root.system === 'object' &&
              !Array.isArray(root.system)
            ? (root.system as Record<string, unknown>)
            : null);

  let xianxia: MvuXianxiaMeta | undefined;
  if (rawXianxia || rawRootSystemPanel) {
    const src = rawXianxia || {};
    const eraDate = pickStr(
      src,
      ['eraDate', 'era_date', 'nienLich', 'nien_lich', 'storyDate', 'date'],
      110,
    );
    const lifespanCurrent = parseOptionalInt(
      src.lifespanCurrent ?? src.lifespan_current ?? src.age ?? src.tuoi,
      0,
      9999999,
    );
    const lifespanMax = parseOptionalInt(
      src.lifespanMax ?? src.lifespan_max ?? src.maxLifespan ?? src.thoNguyenMax,
      1,
      9999999,
    );
    const lifespanLabel = pickStr(
      src,
      ['lifespanLabel', 'lifespan', 'thoNguyen', 'tho_nguyen', 'thọ_nguyên'],
      64,
    );
    const spiritSense = parseMvuVitalStat(
      src.spiritSense ?? src.spirit_sense ?? src.thanThuc ?? src.than_thuc,
    );
    const spiritRoot = pickStr(
      src,
      ['spiritRoot', 'spirit_root', 'linhCan', 'linh_can', 'linh_căn'],
      96,
    );
    const physique = pickStr(
      src,
      ['physique', 'theChat', 'the_chat', 'thể_chất', 'daoThe', 'dao_the'],
      96,
    );
    const heavenlyFlame = pickStr(
      src,
      ['heavenlyFlame', 'heavenly_flame', 'diHoa', 'di_hoa', 'dị_hỏa', 'flame'],
      96,
    );
    const heavenlyRank = pickStr(
      src,
      ['heavenlyRank', 'heavenly_rank', 'thienCoBang', 'thien_co_bang', 'ranking'],
      96,
    );

    let systemPanel: MvuXianxiaSystemPanel | undefined;
    if (rawRootSystemPanel) {
      const sp = rawRootSystemPanel;
      const systemName = pickStr(
        sp,
        ['systemName', 'system_name', 'name', 'tenHeThong', 'ten_he_thong'],
        96,
      );
      const level = pickStr(sp, ['level', 'capDo', 'cap_do', 'tier', 'rank'], 48);
      const points = parseOptionalInt(
        sp.points ?? sp.diem ?? sp.diemHeThong ?? sp.diem_he_thong ?? sp.balance,
        0,
        999999999,
      );
      const gachaTickets = parseOptionalInt(
        sp.gachaTickets ??
          sp.gacha_tickets ??
          sp.tickets ??
          sp.veRutThuong ??
          sp.ve_rut_thuong,
        0,
        999999,
      );
      const hostNote = pickStr(
        sp,
        ['hostNote', 'host_note', 'status', 'notice', 'thongBao'],
        180,
      );

      const rawQuests = Array.isArray(sp.quests)
        ? sp.quests
        : Array.isArray(sp.nhiemVu)
          ? sp.nhiemVu
          : [];
      const quests: MvuSystemQuestItem[] = [];
      for (const qRaw of rawQuests) {
        if (!qRaw || typeof qRaw !== 'object') continue;
        const q = qRaw as Record<string, unknown>;
        const title = pickStr(q, ['title', 'name', 'ten', 'tieuDe'], 120);
        if (!title) continue;
        const kind = pickStr(q, ['kind', 'type', 'loai'], 48);
        const condition = pickStr(
          q,
          ['condition', 'dieuKien', 'dieu_kien', 'detail', 'description'],
          200,
        );
        const reward = pickStr(q, ['reward', 'phanThuong', 'phan_thuong'], 160);
        const choices = Array.isArray(q.choices)
          ? q.choices
              .map((c) => String(c || '').trim())
              .filter(Boolean)
              .slice(0, 4)
          : undefined;
        const rawStatus = pickStr(q, ['status', 'trangThai'], 24).toLowerCase();
        const status: 'active' | 'completed' | 'failed' =
          /comp|xong|hoàn\s*thành|hoan\s*thanh|done/.test(rawStatus)
            ? 'completed'
            : /fail|thất\s*bại|that\s*bai|hủy/.test(rawStatus)
              ? 'failed'
              : 'active';
        quests.push({
          id: pickStr(q, ['id'], 48) || undefined,
          title,
          ...(kind ? { kind } : {}),
          ...(condition ? { condition } : {}),
          ...(reward ? { reward } : {}),
          ...(choices && choices.length > 0 ? { choices } : {}),
          status,
        });
        if (quests.length >= 8) break;
      }

      const rawShop = Array.isArray(sp.shop)
        ? sp.shop
        : Array.isArray(sp.cuaHang)
          ? sp.cuaHang
          : [];
      const shop: MvuSystemShopItem[] = [];
      for (const sRaw of rawShop) {
        if (!sRaw || typeof sRaw !== 'object') continue;
        const s = sRaw as Record<string, unknown>;
        const name = pickStr(s, ['name', 'title', 'ten'], 100);
        if (!name) continue;
        const price =
          parseOptionalInt(s.price ?? s.cost ?? s.gia ?? s.points, 0, 999999999) ?? 0;
        const category = pickStr(s, ['category', 'type', 'loai'], 48);
        const effect = pickStr(
          s,
          ['effect', 'congDung', 'description', 'detail'],
          180,
        );
        const stock = pickStr(s, ['stock', 'tonKho', 'quantity'], 32);
        shop.push({
          id: pickStr(s, ['id'], 48) || undefined,
          name,
          price,
          ...(category ? { category } : {}),
          ...(effect ? { effect } : {}),
          ...(stock ? { stock } : {}),
        });
        if (shop.length >= 12) break;
      }

      const rawStorage = Array.isArray(sp.storage)
        ? sp.storage
        : Array.isArray(sp.kho)
          ? sp.kho
          : [];
      const storage: MvuSystemStorageItem[] = [];
      for (const stRaw of rawStorage) {
        if (!stRaw || typeof stRaw !== 'object') continue;
        const st = stRaw as Record<string, unknown>;
        const name = pickStr(st, ['name', 'title', 'ten'], 100);
        if (!name) continue;
        const category = pickStr(st, ['category', 'type', 'loai'], 48);
        const quantity = pickStr(st, ['quantity', 'qty', 'soLuong'], 32) || '1';
        const effect = pickStr(
          st,
          ['effect', 'congDung', 'description', 'detail'],
          180,
        );
        const source = pickStr(st, ['source', 'nguon'], 64);
        storage.push({
          name,
          quantity,
          ...(category ? { category } : {}),
          ...(effect ? { effect } : {}),
          ...(source ? { source } : {}),
        });
        if (storage.length >= 16) break;
      }

      const explicitActive =
        typeof sp.active === 'boolean'
          ? sp.active
          : typeof sp.enabled === 'boolean'
            ? sp.enabled
            : Boolean(
                systemName ||
                  (points !== undefined && points > 0) ||
                  (gachaTickets !== undefined && gachaTickets > 0) ||
                  quests.length > 0 ||
                  shop.length > 0 ||
                  storage.length > 0,
              );

      if (
        explicitActive ||
        systemName ||
        level ||
        points !== undefined ||
        gachaTickets !== undefined ||
        quests.length > 0 ||
        shop.length > 0 ||
        storage.length > 0
      ) {
        systemPanel = {
          active: explicitActive,
          ...(systemName ? { systemName } : {}),
          ...(level ? { level } : {}),
          ...(points !== undefined ? { points } : {}),
          ...(gachaTickets !== undefined ? { gachaTickets } : {}),
          ...(hostNote ? { hostNote } : {}),
          ...(quests.length > 0 ? { quests } : {}),
          ...(shop.length > 0 ? { shop } : {}),
          ...(storage.length > 0 ? { storage } : {}),
        };
      }
    }

    if (
      eraDate ||
      lifespanCurrent !== undefined ||
      lifespanMax !== undefined ||
      lifespanLabel ||
      spiritSense ||
      spiritRoot ||
      physique ||
      heavenlyFlame ||
      heavenlyRank ||
      systemPanel
    ) {
      xianxia = {
        ...(eraDate ? { eraDate } : {}),
        ...(lifespanCurrent !== undefined ? { lifespanCurrent } : {}),
        ...(lifespanMax !== undefined ? { lifespanMax } : {}),
        ...(lifespanLabel ? { lifespanLabel } : {}),
        ...(spiritSense ? { spiritSense } : {}),
        ...(spiritRoot ? { spiritRoot } : {}),
        ...(physique ? { physique } : {}),
        ...(heavenlyFlame ? { heavenlyFlame } : {}),
        ...(heavenlyRank ? { heavenlyRank } : {}),
        ...(systemPanel ? { systemPanel } : {}),
      };
    }
  }

  // Optional Showbiz Artist & Empire Dossier metadata (VOGUE / BILLBOARD MVU)
  let showbiz: MvuShowbizMeta | undefined;
  const rawShowbiz =
    (root.showbiz && typeof root.showbiz === 'object'
      ? (root.showbiz as Record<string, unknown>)
      : null) ||
    (root.dossier && typeof root.dossier === 'object'
      ? (root.dossier as Record<string, unknown>)
      : null);

  if (rawShowbiz) {
    const storyDate = pickStr(rawShowbiz, ['storyDate', 'date', 'ngay'], 80);
    const schedule = pickStr(rawShowbiz, ['schedule', 'lichTrinh', 'lich_trinh'], 140);
    const headline = pickStr(rawShowbiz, ['headline', 'tieuDe', 'coverHeadline'], 180);
    const stageName = pickStr(rawShowbiz, ['stageName', 'ngheDanh', 'artistName'], 80);
    const rawRoles = Array.isArray(rawShowbiz.roles)
      ? rawShowbiz.roles
      : typeof rawShowbiz.roles === 'string'
        ? rawShowbiz.roles.split(/[,/·•|]+/)
        : typeof rawShowbiz.role === 'string'
          ? rawShowbiz.role.split(/[,/·•|]+/)
          : [];
    const roles = rawRoles
      .map((r) => String(r || '').trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 6);
    const starTier = pickStr(rawShowbiz, ['starTier', 'hangSao', 'rank', 'tier'], 80);
    const cashLabel = pickStr(rawShowbiz, ['cashLabel', 'cash', 'tienMat'], 80);
    const netWorthLabel = pickStr(rawShowbiz, ['netWorthLabel', 'netWorth', 'taiSanRong'], 80);
    const fansLabel = pickStr(rawShowbiz, ['fansLabel', 'fans', 'luongFan'], 80);
    const agency = pickStr(rawShowbiz, ['agency', 'congTyQuanLy', 'management'], 100);
    const inspiration = parseMvuVitalStat(
      rawShowbiz.inspiration ?? rawShowbiz.tinhThan ?? rawShowbiz.camHung,
    );
    const heat = parseMvuVitalStat(
      rawShowbiz.heat ?? rawShowbiz.doHot ?? rawShowbiz.hype,
    );
    const pressureNote = pickStr(
      rawShowbiz,
      ['pressureNote', 'apLucDuLuan', 'publicPressure'],
      140,
    );

    const skills: MvuShowbizSkill[] = [];
    const rawSkills = Array.isArray(rawShowbiz.skills)
      ? rawShowbiz.skills
      : Array.isArray(rawShowbiz.kyNang)
        ? rawShowbiz.kyNang
        : [];
    for (const skRaw of rawSkills) {
      if (!skRaw || typeof skRaw !== 'object') continue;
      const sk = skRaw as Record<string, unknown>;
      const name = pickStr(sk, ['name', 'title', 'ten'], 64);
      if (!name) continue;
      const level = pickStr(sk, ['level', 'rank', 'capDo', 'tier'], 48);
      const score = parseOptionalInt(sk.score ?? sk.percent ?? sk.diem, 0, 100);
      const note = pickStr(sk, ['note', 'description', 'moTa'], 140);
      skills.push({
        name,
        ...(level ? { level } : {}),
        ...(score !== undefined ? { score } : {}),
        ...(note ? { note } : {}),
      });
      if (skills.length >= 12) break;
    }

    const releases: MvuShowbizRelease[] = [];
    const rawReleases = Array.isArray(rawShowbiz.releases)
      ? rawShowbiz.releases
      : Array.isArray(rawShowbiz.amNhac)
        ? rawShowbiz.amNhac
        : [];
    for (const relRaw of rawReleases) {
      if (!relRaw || typeof relRaw !== 'object') continue;
      const rel = relRaw as Record<string, unknown>;
      const title = pickStr(rel, ['title', 'name', 'ten'], 100);
      if (!title) continue;
      const kind = pickStr(rel, ['kind', 'type', 'loai'], 36);
      const chartRank = pickStr(rel, ['chartRank', 'rank', 'bxh', 'thuHang'], 80);
      const streams = pickStr(rel, ['streams', 'luotNghe', 'views'], 60);
      const sales = pickStr(rel, ['sales', 'doanhSo'], 60);
      const note = pickStr(rel, ['note', 'description', 'moTa'], 160);
      releases.push({
        title,
        ...(kind ? { kind } : {}),
        ...(chartRank ? { chartRank } : {}),
        ...(streams ? { streams } : {}),
        ...(sales ? { sales } : {}),
        ...(note ? { note } : {}),
      });
      if (releases.length >= 16) break;
    }

    const contracts: MvuShowbizContract[] = [];
    const rawContracts = Array.isArray(rawShowbiz.contracts)
      ? rawShowbiz.contracts
      : Array.isArray(rawShowbiz.hopDong)
        ? rawShowbiz.hopDong
        : [];
    for (const ctRaw of rawContracts) {
      if (!ctRaw || typeof ctRaw !== 'object') continue;
      const ct = ctRaw as Record<string, unknown>;
      const title = pickStr(ct, ['title', 'name', 'ten'], 100);
      if (!title) continue;
      const partner = pickStr(ct, ['partner', 'brand', 'doiTac'], 80);
      const kind = pickStr(ct, ['kind', 'type', 'loai'], 48);
      const value = pickStr(ct, ['value', 'giaTri', 'fee'], 60);
      const status = pickStr(ct, ['status', 'trangThai'], 40);
      const note = pickStr(ct, ['note', 'description', 'moTa'], 160);
      contracts.push({
        title,
        ...(partner ? { partner } : {}),
        ...(kind ? { kind } : {}),
        ...(value ? { value } : {}),
        ...(status ? { status } : {}),
        ...(note ? { note } : {}),
      });
      if (contracts.length >= 16) break;
    }

    let company: MvuShowbizCompany | undefined;
    const rawCompany =
      rawShowbiz.company && typeof rawShowbiz.company === 'object'
        ? (rawShowbiz.company as Record<string, unknown>)
        : rawShowbiz.congTy && typeof rawShowbiz.congTy === 'object'
          ? (rawShowbiz.congTy as Record<string, unknown>)
          : null;
    if (rawCompany) {
      const cName = pickStr(rawCompany, ['name', 'ten'], 90);
      const level = pickStr(rawCompany, ['level', 'reputation', 'uyTin', 'capDo'], 80);
      const capital = pickStr(rawCompany, ['capital', 'von', 'vonLuuDong'], 64);
      const revenue = pickStr(rawCompany, ['revenue', 'profit', 'doanhThu'], 80);
      const artists: MvuShowbizCompanyArtist[] = [];
      const rawArtists = Array.isArray(rawCompany.artists)
        ? rawCompany.artists
        : Array.isArray(rawCompany.ngheSi)
          ? rawCompany.ngheSi
          : [];
      for (const aRaw of rawArtists) {
        if (!aRaw || typeof aRaw !== 'object') continue;
        const a = aRaw as Record<string, unknown>;
        const name = pickStr(a, ['name', 'ten'], 72);
        if (!name) continue;
        const role = pickStr(a, ['role', 'vaiTro'], 56);
        const tier = pickStr(a, ['tier', 'hangSao', 'rank'], 48);
        const note = pickStr(a, ['note', 'moTa'], 140);
        artists.push({
          name,
          ...(role ? { role } : {}),
          ...(tier ? { tier } : {}),
          ...(note ? { note } : {}),
        });
        if (artists.length >= 16) break;
      }
      const projects: MvuShowbizCompanyProject[] = [];
      const rawProjects = Array.isArray(rawCompany.projects)
        ? rawCompany.projects
        : Array.isArray(rawCompany.duAn)
          ? rawCompany.duAn
          : [];
      for (const pRaw of rawProjects) {
        if (!pRaw || typeof pRaw !== 'object') continue;
        const p = pRaw as Record<string, unknown>;
        const title = pickStr(p, ['title', 'name', 'ten'], 100);
        if (!title) continue;
        const kind = pickStr(p, ['kind', 'type', 'loai'], 48);
        const status = pickStr(p, ['status', 'trangThai'], 48);
        const budget = pickStr(p, ['budget', 'von', 'value'], 60);
        const note = pickStr(p, ['note', 'moTa'], 150);
        projects.push({
          title,
          ...(kind ? { kind } : {}),
          ...(status ? { status } : {}),
          ...(budget ? { budget } : {}),
          ...(note ? { note } : {}),
        });
        if (projects.length >= 12) break;
      }
      if (
        cName ||
        level ||
        capital ||
        revenue ||
        artists.length > 0 ||
        projects.length > 0
      ) {
        company = {
          ...(cName ? { name: cName } : {}),
          ...(level ? { level } : {}),
          ...(capital ? { capital } : {}),
          ...(revenue ? { revenue } : {}),
          ...(artists.length > 0 ? { artists } : {}),
          ...(projects.length > 0 ? { projects } : {}),
        };
      }
    }

    let fashionBrand: MvuShowbizBrand | undefined;
    const rawBrand =
      rawShowbiz.fashionBrand && typeof rawShowbiz.fashionBrand === 'object'
        ? (rawShowbiz.fashionBrand as Record<string, unknown>)
        : rawShowbiz.brand && typeof rawShowbiz.brand === 'object'
          ? (rawShowbiz.brand as Record<string, unknown>)
          : null;
    if (rawBrand) {
      const bName = pickStr(rawBrand, ['name', 'ten'], 90);
      const style = pickStr(rawBrand, ['style', 'phongCach', 'positioning'], 120);
      const revenue = pickStr(rawBrand, ['revenue', 'doanhThu'], 80);
      const soldOutRate = pickStr(rawBrand, ['soldOutRate', 'soldOut', 'tiLeSoldOut'], 48);
      const lookbook: MvuShowbizLookbookItem[] = [];
      const rawLookbook = Array.isArray(rawBrand.lookbook)
        ? rawBrand.lookbook
        : Array.isArray(rawBrand.designs)
          ? rawBrand.designs
          : Array.isArray(rawBrand.products)
            ? rawBrand.products
            : [];
      for (const lbRaw of rawLookbook) {
        if (!lbRaw || typeof lbRaw !== 'object') continue;
        const lb = lbRaw as Record<string, unknown>;
        const name = pickStr(lb, ['name', 'title', 'ten'], 96);
        if (!name) continue;
        const category = pickStr(lb, ['category', 'type', 'loai'], 40);
        const colorway = pickStr(lb, ['colorway', 'colors', 'phoiMau'], 96);
        const materials = pickStr(lb, ['materials', 'material', 'chatLieu'], 120);
        const description =
          pickStr(lb, ['description', 'note', 'moTa', 'detail'], 280) || name;
        const collection = pickStr(lb, ['collection', 'bst', 'drop'], 72);
        const price = pickStr(lb, ['price', 'gia'], 40);
        const status = pickStr(lb, ['status', 'trangThai'], 40);
        const imageRef =
          typeof lb.imageRef === 'string' && lb.imageRef.trim()
            ? lb.imageRef.trim()
            : undefined;
        const sourceTurnIndex = parseOptionalInt(lb.sourceTurnIndex, 0, 100000);
        const candidateLookbook: MvuShowbizLookbookItem = {
          ...(pickStr(lb, ['id'], 48) ? { id: pickStr(lb, ['id'], 48) } : {}),
          name,
          description,
          ...(category ? { category } : {}),
          ...(colorway ? { colorway } : {}),
          ...(materials ? { materials } : {}),
          ...(collection ? { collection } : {}),
          ...(price ? { price } : {}),
          ...(status ? { status } : {}),
          ...(imageRef ? { imageRef } : {}),
          ...(sourceTurnIndex !== undefined ? { sourceTurnIndex } : {}),
          ...(lb.autoCaptured === true ? { autoCaptured: true } : {}),
        };
        if (!isValidShowbizLookbookItem(candidateLookbook)) continue;
        lookbook.push(candidateLookbook);
        if (lookbook.length >= 48) break;
      }
      if (bName || style || revenue || soldOutRate || lookbook.length > 0) {
        fashionBrand = {
          ...(bName ? { name: bName } : {}),
          ...(style ? { style } : {}),
          ...(revenue ? { revenue } : {}),
          ...(soldOutRate ? { soldOutRate } : {}),
          ...(lookbook.length > 0 ? { lookbook } : {}),
        };
      }
    }

    const assets: MvuShowbizAssetItem[] = [];
    const rawAssets = Array.isArray(rawShowbiz.assets)
      ? rawShowbiz.assets
      : Array.isArray(rawShowbiz.taiSan)
        ? rawShowbiz.taiSan
        : [];
    for (const asRaw of rawAssets) {
      if (!asRaw || typeof asRaw !== 'object') continue;
      const as = asRaw as Record<string, unknown>;
      const name = pickStr(as, ['name', 'title', 'ten'], 100);
      if (!name) continue;
      const rawCat = pickStr(as, ['category', 'type', 'loai'], 48).toLowerCase();
      let category: MvuShowbizAssetCategory = 'luxury';
      if (/real_estate|bất\s*động\s*sản|bds|villa|penthouse|biệt\s*thự|trụ\s*sở|nhà/.test(rawCat)) {
        category = 'real_estate';
      } else if (/vehicle|xe|du\s*thuyền|chuyên\s*cơ|yacht|jet|car/.test(rawCat)) {
        category = 'vehicles';
      } else if (/equity|cổ\s*phần|quỹ|đầu\s*tư|stock|fund/.test(rawCat)) {
        category = 'equity';
      }
      const valuation = pickStr(as, ['valuation', 'value', 'giaTri', 'price'], 64);
      const location = pickStr(as, ['location', 'brand', 'viTri'], 80);
      const note = pickStr(as, ['note', 'description', 'moTa'], 160);
      assets.push({
        name,
        category,
        ...(valuation ? { valuation } : {}),
        ...(location ? { location } : {}),
        ...(note ? { note } : {}),
      });
      if (assets.length >= 24) break;
    }

    let family: MvuShowbizFamily | undefined;
    const rawFamily =
      rawShowbiz.family && typeof rawShowbiz.family === 'object'
        ? (rawShowbiz.family as Record<string, unknown>)
        : rawShowbiz.giaDinh && typeof rawShowbiz.giaDinh === 'object'
          ? (rawShowbiz.giaDinh as Record<string, unknown>)
          : null;
    if (rawFamily) {
      const maritalStatus = pickStr(
        rawFamily,
        ['maritalStatus', 'status', 'tinhTrangHonNhan'],
        64,
      );
      let spouse: MvuShowbizSpouse | null | undefined;
      if (rawFamily.spouse === null) {
        spouse = null;
      } else if (rawFamily.spouse && typeof rawFamily.spouse === 'object') {
        const sp = rawFamily.spouse as Record<string, unknown>;
        const spName = pickStr(sp, ['name', 'ten'], 72);
        if (spName) {
          spouse = {
            name: spName,
            ...(pickStr(sp, ['profession', 'job', 'ngheNghiep', 'role'], 80)
              ? {
                  profession: pickStr(
                    sp,
                    ['profession', 'job', 'ngheNghiep', 'role'],
                    80,
                  ),
                }
              : {}),
            ...(parseOptionalInt(sp.closeness ?? sp.affinity ?? sp.thanThiet, 0, 100) !==
            undefined
              ? {
                  closeness: parseOptionalInt(
                    sp.closeness ?? sp.affinity ?? sp.thanThiet,
                    0,
                    100,
                  ),
                }
              : {}),
            ...(pickStr(sp, ['statusNote', 'note', 'ghiChu'], 160)
              ? { statusNote: pickStr(sp, ['statusNote', 'note', 'ghiChu'], 160) }
              : {}),
          };
        }
      }
      const children: MvuShowbizChild[] = [];
      const rawChildren = Array.isArray(rawFamily.children)
        ? rawFamily.children
        : Array.isArray(rawFamily.conCai)
          ? rawFamily.conCai
          : [];
      for (const chRaw of rawChildren) {
        if (!chRaw || typeof chRaw !== 'object') continue;
        const ch = chRaw as Record<string, unknown>;
        const name = pickStr(ch, ['name', 'ten'], 64);
        if (!name) continue;
        const age = pickStr(ch, ['age', 'tuoi'], 28);
        const gender = pickStr(ch, ['gender', 'gioiTinh'], 24);
        const talent = pickStr(ch, ['talent', 'nangKhieu'], 80);
        const note = pickStr(ch, ['note', 'moTa'], 140);
        children.push({
          name,
          ...(age ? { age } : {}),
          ...(gender ? { gender } : {}),
          ...(talent ? { talent } : {}),
          ...(note ? { note } : {}),
        });
        if (children.length >= 10) break;
      }
      const relatives: MvuShowbizRelative[] = [];
      const rawRelatives = Array.isArray(rawFamily.relatives)
        ? rawFamily.relatives
        : Array.isArray(rawFamily.nguoiThan)
          ? rawFamily.nguoiThan
          : [];
      for (const rvRaw of rawRelatives) {
        if (!rvRaw || typeof rvRaw !== 'object') continue;
        const rv = rvRaw as Record<string, unknown>;
        const name = pickStr(rv, ['name', 'ten'], 72);
        if (!name) continue;
        const relation = pickStr(rv, ['relation', 'quanHe'], 48) || 'Người thân';
        const profession = pickStr(rv, ['profession', 'job', 'ngheNghiep'], 72);
        const note = pickStr(rv, ['note', 'moTa'], 140);
        relatives.push({
          name,
          relation,
          ...(profession ? { profession } : {}),
          ...(note ? { note } : {}),
        });
        if (relatives.length >= 12) break;
      }
      if (
        maritalStatus ||
        spouse ||
        children.length > 0 ||
        relatives.length > 0
      ) {
        family = {
          ...(maritalStatus ? { maritalStatus } : {}),
          ...(spouse !== undefined ? { spouse } : {}),
          ...(children.length > 0 ? { children } : {}),
          ...(relatives.length > 0 ? { relatives } : {}),
        };
      }
    }

    const hotSearch: MvuShowbizHotSearchItem[] = [];
    const rawHotSearch = Array.isArray(rawShowbiz.hotSearch)
      ? rawShowbiz.hotSearch
      : Array.isArray(rawShowbiz.trending)
        ? rawShowbiz.trending
        : [];
    for (const hsRaw of rawHotSearch) {
      if (!hsRaw || typeof hsRaw !== 'object') continue;
      const hs = hsRaw as Record<string, unknown>;
      const keyword = pickStr(hs, ['keyword', 'topic', 'title', 'tuKhoa'], 110);
      if (!keyword) continue;
      const rank = parseOptionalInt(hs.rank ?? hs.top, 1, 99);
      const tag = pickStr(hs, ['tag', 'badge', 'status'], 28);
      const heatLabel = pickStr(hs, ['heatLabel', 'heat', 'views', 'luotThaoLuan'], 48);
      const reaction =
        pickStr(hs, ['reaction', 'content', 'phanUng', 'summary'], 220) || keyword;
      const rawSent = pickStr(hs, ['sentiment', 'tone'], 24).toLowerCase();
      const sentiment: MvuShowbizHotSearchItem['sentiment'] =
        /pos|tích\s*cực|khen/.test(rawSent)
          ? 'positive'
          : /neg|tranh\s*cãi|controversial|drama|scandal/.test(rawSent)
            ? 'controversial'
            : 'mixed';
      hotSearch.push({
        ...(rank !== undefined ? { rank } : {}),
        keyword,
        ...(tag ? { tag } : {}),
        ...(heatLabel ? { heatLabel } : {}),
        reaction,
        sentiment,
      });
      if (hotSearch.length >= 12) break;
    }

    // Optional Billboard / MelOn / Regional charts
    const charts: MvuShowbizChartEntry[] = [];
    const rawCharts = Array.isArray(rawShowbiz.charts)
      ? rawShowbiz.charts
      : Array.isArray(rawShowbiz.bxh)
        ? rawShowbiz.bxh
        : [];
    for (const chRaw of rawCharts) {
      if (!chRaw || typeof chRaw !== 'object') continue;
      const ch = chRaw as Record<string, unknown>;
      const title = pickStr(ch, ['title', 'song', 'name', 'ten'], 96);
      const artist = pickStr(ch, ['artist', 'ngheSi', 'singer'], 72);
      if (!title || !artist) continue;
      const rank = parseOptionalInt(ch.rank ?? ch.top ?? ch.hang, 1, 200) ?? charts.length + 1;
      const rawChartType = pickStr(ch, ['chart', 'chartType', 'bang'], 32).toLowerCase();
      const chart: MvuShowbizChartEntry['chart'] = /melon/.test(rawChartType)
        ? 'melon'
        : /billboard/.test(rawChartType)
          ? 'billboard'
          : 'regional';
      const chartLabel = pickStr(ch, ['chartLabel', 'label', 'tenBang'], 48);
      const metric = pickStr(ch, ['metric', 'streams', 'sales', 'chiSo'], 48);
      const movement = pickStr(ch, ['movement', 'delta', 'bienDong'], 20);
      charts.push({
        rank,
        title,
        artist,
        chart,
        ...(chartLabel ? { chartLabel } : {}),
        ...(metric ? { metric } : {}),
        ...(ch.isMcTrack === true ? { isMcTrack: true } : {}),
        ...(movement ? { movement } : {}),
      });
      if (charts.length >= 40) break;
    }

    // Optional Regional Famous Stars
    const regionalStars: MvuShowbizRegionalStar[] = [];
    const rawStars = Array.isArray(rawShowbiz.regionalStars)
      ? rawShowbiz.regionalStars
      : Array.isArray(rawShowbiz.famousArtists)
        ? rawShowbiz.famousArtists
        : [];
    for (const stRaw of rawStars) {
      if (!stRaw || typeof stRaw !== 'object') continue;
      const st = stRaw as Record<string, unknown>;
      const name = pickStr(st, ['name', 'ten'], 72);
      if (!name) continue;
      const countryLabel = pickStr(st, ['countryLabel', 'country', 'khuVuc', 'quocGia'], 48);
      const role = pickStr(st, ['role', 'title', 'vaiTro'], 88) || 'Nghệ sĩ nổi tiếng';
      const groupOrAffil = pickStr(st, ['groupOrAffil', 'agency', 'company', 'nhom'], 72);
      const rawRegion = pickStr(st, ['region'], 24).toLowerCase();
      const handle = pickStr(st, ['handle'], 48);
      const followersLabel = pickStr(st, ['followersLabel', 'followers', 'luongFan'], 40);
      const tier = pickStr(st, ['tier', 'hangSao'], 36);
      const note = pickStr(st, ['note', 'vibe', 'moTa'], 160);
      const recomputedRegion = classifyShowbizStarRegion(
        countryLabel,
        undefined,
        role,
        groupOrAffil,
        name,
        note,
      );
      const region =
        recomputedRegion === 'china' ||
        (rawRegion !== 'us_uk' &&
          rawRegion !== 'korea' &&
          rawRegion !== 'china' &&
          rawRegion !== 'japan' &&
          rawRegion !== 'intl_vpop')
          ? recomputedRegion
          : rawRegion;
      regionalStars.push({
        ...(pickStr(st, ['id'], 48) ? { id: pickStr(st, ['id'], 48) } : {}),
        name,
        region,
        role,
        ...(handle ? { handle } : {}),
        ...(countryLabel ? { countryLabel } : {}),
        ...(groupOrAffil ? { groupOrAffil } : {}),
        ...(followersLabel ? { followersLabel } : {}),
        ...(tier ? { tier } : {}),
        ...(note ? { note } : {}),
        ...(st.verified === true ? { verified: true } : {}),
      });
      if (regionalStars.length >= 140) break;
    }

    // Optional Fan / Fandom community object
    let fandom: MvuShowbizFandom | undefined;
    const rawFandom =
      rawShowbiz.fandom && typeof rawShowbiz.fandom === 'object'
        ? (rawShowbiz.fandom as Record<string, unknown>)
        : rawShowbiz.fan && typeof rawShowbiz.fan === 'object'
          ? (rawShowbiz.fan as Record<string, unknown>)
          : null;
    if (rawFandom) {
      const fandomName = pickStr(rawFandom, ['fandomName', 'name', 'tenFandom'], 72);
      const totalFansLabel = pickStr(rawFandom, ['totalFansLabel', 'totalFans', 'quyMo'], 48);
      const loyaltyScore = parseOptionalInt(
        rawFandom.loyaltyScore ?? rawFandom.loyalty ?? rawFandom.ganKet,
        0,
        100,
      );
      const loyaltyLabel = pickStr(rawFandom, ['loyaltyLabel', 'mucDoGanKet'], 56);
      const vibeNote = pickStr(rawFandom, ['vibeNote', 'note', 'khongKhi', 'slogan'], 200);
      const platforms: MvuShowbizFandomPlatform[] = [];
      const rawPlatforms = Array.isArray(rawFandom.platforms) ? rawFandom.platforms : [];
      for (const pRaw of rawPlatforms) {
        if (!pRaw || typeof pRaw !== 'object') continue;
        const p = pRaw as Record<string, unknown>;
        const platform = pickStr(p, ['platform', 'name', 'nenTang'], 40);
        const countLabel = pickStr(p, ['countLabel', 'count', 'followers', 'soLuong'], 40);
        if (!platform || !countLabel) continue;
        const deltaLabel = pickStr(p, ['deltaLabel', 'delta', 'tangTruong'], 28);
        platforms.push({
          platform,
          countLabel,
          ...(deltaLabel ? { deltaLabel } : {}),
        });
        if (platforms.length >= 8) break;
      }
      const campaigns: MvuShowbizFanCampaign[] = [];
      const rawCampaigns = Array.isArray(rawFandom.campaigns)
        ? rawFandom.campaigns
        : Array.isArray(rawFandom.events)
          ? rawFandom.events
          : [];
      for (const cRaw of rawCampaigns) {
        if (!cRaw || typeof cRaw !== 'object') continue;
        const c = cRaw as Record<string, unknown>;
        const title = pickStr(c, ['title', 'name', 'ten'], 96);
        if (!title) continue;
        const status = pickStr(c, ['status', 'trangThai'], 36);
        const scale = pickStr(c, ['scale', 'quyMo', 'impact'], 56);
        const note = pickStr(c, ['note', 'description', 'moTa'], 180);
        campaigns.push({
          title,
          ...(status ? { status } : {}),
          ...(scale ? { scale } : {}),
          ...(note ? { note } : {}),
        });
        if (campaigns.length >= 16) break;
      }
      if (
        fandomName ||
        totalFansLabel ||
        loyaltyScore !== undefined ||
        loyaltyLabel ||
        vibeNote ||
        platforms.length > 0 ||
        campaigns.length > 0
      ) {
        fandom = {
          ...(fandomName ? { fandomName } : {}),
          ...(totalFansLabel ? { totalFansLabel } : {}),
          ...(loyaltyScore !== undefined ? { loyaltyScore } : {}),
          ...(loyaltyLabel ? { loyaltyLabel } : {}),
          ...(vibeNote ? { vibeNote } : {}),
          ...(platforms.length > 0 ? { platforms } : {}),
          ...(campaigns.length > 0 ? { campaigns } : {}),
        };
      }
    }

    if (
      storyDate ||
      schedule ||
      headline ||
      stageName ||
      roles.length > 0 ||
      starTier ||
      cashLabel ||
      netWorthLabel ||
      fansLabel ||
      agency ||
      inspiration ||
      heat ||
      pressureNote ||
      skills.length > 0 ||
      releases.length > 0 ||
      contracts.length > 0 ||
      company ||
      fashionBrand ||
      assets.length > 0 ||
      family ||
      hotSearch.length > 0 ||
      charts.length > 0 ||
      regionalStars.length > 0 ||
      fandom
    ) {
      showbiz = {
        ...(storyDate ? { storyDate } : {}),
        ...(schedule ? { schedule } : {}),
        ...(headline ? { headline } : {}),
        ...(stageName ? { stageName } : {}),
        ...(roles.length > 0 ? { roles } : {}),
        ...(starTier ? { starTier } : {}),
        ...(cashLabel ? { cashLabel } : {}),
        ...(netWorthLabel ? { netWorthLabel } : {}),
        ...(fansLabel ? { fansLabel } : {}),
        ...(agency ? { agency } : {}),
        ...(inspiration ? { inspiration } : {}),
        ...(heat ? { heat } : {}),
        ...(pressureNote ? { pressureNote } : {}),
        ...(skills.length > 0 ? { skills } : {}),
        ...(releases.length > 0 ? { releases } : {}),
        ...(contracts.length > 0 ? { contracts } : {}),
        ...(company ? { company } : {}),
        ...(fashionBrand ? { fashionBrand } : {}),
        ...(assets.length > 0 ? { assets } : {}),
        ...(family ? { family } : {}),
        ...(hotSearch.length > 0 ? { hotSearch } : {}),
        ...(charts.length > 0 ? { charts } : {}),
        ...(regionalStars.length > 0 ? { regionalStars } : {}),
        ...(fandom ? { fandom } : {}),
      };
    }
  }

  // Optional Pokémon Rotom Pokédex OS metadata
  let pokemon: MvuPokemonMeta | undefined;
  const rawPokemon =
    (root.pokemon && typeof root.pokemon === 'object'
      ? (root.pokemon as Record<string, unknown>)
      : root.rotom && typeof root.rotom === 'object'
        ? (root.rotom as Record<string, unknown>)
        : root.pokedexOs && typeof root.pokedexOs === 'object'
          ? (root.pokedexOs as Record<string, unknown>)
          : null);
  if (rawPokemon) {
    pokemon = sanitizeMvuPokemonMeta(rawPokemon);
  }

  // Optional Hong Kong 80-90s Triad (Cổ Hoặc Tử · Neon) metadata
  let hongKong: MvuHongKongMeta | undefined;
  const rawHongKong =
    root.hongKong && typeof root.hongKong === 'object'
      ? (root.hongKong as Record<string, unknown>)
      : root.hong_kong && typeof root.hong_kong === 'object'
        ? (root.hong_kong as Record<string, unknown>)
        : root.triad && typeof root.triad === 'object'
          ? (root.triad as Record<string, unknown>)
          : null;
  if (rawHongKong) {
    hongKong = sanitizeMvuHongKongMeta(rawHongKong);
  }

  // Optional Esports · Toàn Chức pro player metadata
  let esports: MvuEsportsMeta | undefined;
  const rawEsports =
    root.esports && typeof root.esports === 'object'
      ? (root.esports as Record<string, unknown>)
      : root.esport && typeof root.esport === 'object'
        ? (root.esport as Record<string, unknown>)
        : root.proLeague && typeof root.proLeague === 'object'
          ? (root.proLeague as Record<string, unknown>)
          : null;
  if (rawEsports) {
    esports = sanitizeMvuEsportsMeta(rawEsports);
  }

  // Optional Hunter & Urban Jujutsu metadata
  let hunter: MvuHunterMeta | undefined;
  const rawHunter =
    root.hunter && typeof root.hunter === 'object'
      ? (root.hunter as Record<string, unknown>)
      : root.jujutsu && typeof root.jujutsu === 'object'
        ? (root.jujutsu as Record<string, unknown>)
        : root.hunterJujutsu && typeof root.hunterJujutsu === 'object'
          ? (root.hunterJujutsu as Record<string, unknown>)
          : null;
  if (rawHunter) {
    hunter = sanitizeMvuHunterMeta(rawHunter);
  }

  // Optional Court Intrigue & Palace/Household Drama metadata
  let court: MvuCourtMeta | undefined;
  const rawCourt =
    root.court && typeof root.court === 'object'
      ? (root.court as Record<string, unknown>)
      : root.courtIntrigue && typeof root.courtIntrigue === 'object'
        ? (root.courtIntrigue as Record<string, unknown>)
        : root.palace && typeof root.palace === 'object'
          ? (root.palace as Record<string, unknown>)
          : root.hauTrach && typeof root.hauTrach === 'object'
            ? (root.hauTrach as Record<string, unknown>)
            : null;
  if (rawCourt) {
    court = sanitizeMvuCourtMeta(rawCourt);
  }

  // Optional Apocalypse Survival (3 Sub-Modes) metadata
  let apocalypse: MvuApocalypseMeta | undefined;
  const rawApocalypse =
    root.apocalypse && typeof root.apocalypse === 'object'
      ? (root.apocalypse as Record<string, unknown>)
      : root.survival && typeof root.survival === 'object'
        ? (root.survival as Record<string, unknown>)
        : root.matThe && typeof root.matThe === 'object'
          ? (root.matThe as Record<string, unknown>)
          : null;
  if (rawApocalypse) {
    apocalypse = sanitizeMvuApocalypseMeta(rawApocalypse);
  }

  // Optional Douluo Dalu (3-Era Mira System) metadata
  let douluo: MvuDouluoMeta | undefined;
  const rawDouluo =
    root.douluo && typeof root.douluo === 'object'
      ? (root.douluo as Record<string, unknown>)
      : root.douluoDalu && typeof root.douluoDalu === 'object'
        ? (root.douluoDalu as Record<string, unknown>)
        : root.dauLa && typeof root.dauLa === 'object'
          ? (root.dauLa as Record<string, unknown>)
          : null;
  if (rawDouluo) {
    douluo = sanitizeMvuDouluoMeta(rawDouluo);
  }

  // Optional Cuộc Đời Khác Biệt v1.4 metadata
  let differentLife: MvuDifferentLifeMeta | undefined;
  const rawDifferentLife =
    root.differentLife && typeof root.differentLife === 'object'
      ? (root.differentLife as Record<string, unknown>)
      : null;
  if (rawDifferentLife) {
    differentLife = sanitizeMvuDifferentLifeMeta(rawDifferentLife);
  }

  // Optional Cyberpunk 2099 Neural-Link metadata
  let cyberpunk: MvuCyberpunkMeta | undefined;
  const rawCyberpunk =
    root.cyberpunk && typeof root.cyberpunk === 'object'
      ? (root.cyberpunk as Record<string, unknown>)
      : null;
  if (rawCyberpunk) {
    cyberpunk = sanitizeMvuCyberpunkMeta(rawCyberpunk);
  }

  // Optional EA SPORTS FC 26 Football Career metadata
  let football: MvuFootballMeta | undefined;
  const rawFootball =
    root.football && typeof root.football === 'object'
      ? (root.football as Record<string, unknown>)
      : root.footballCareer && typeof root.footballCareer === 'object'
        ? (root.footballCareer as Record<string, unknown>)
        : root.fc26 && typeof root.fc26 === 'object'
          ? (root.fc26 as Record<string, unknown>)
          : null;
  if (rawFootball) {
    football = sanitizeMvuFootballMeta(rawFootball);
  }

  // Optional Webnovel (Theo Đuổi Ước Mơ Tại Khởi Điểm 1.3) metadata
  let webnovel: MvuWebnovelMeta | undefined;
  const rawWebnovel =
    root.webnovel && typeof root.webnovel === 'object'
      ? (root.webnovel as Record<string, unknown>)
      : root.qidian && typeof root.qidian === 'object'
        ? (root.qidian as Record<string, unknown>)
        : null;
  if (rawWebnovel) {
    webnovel = sanitizeMvuWebnovelMeta(rawWebnovel);
  }

  // Optional Tycoon Empire (Thương Trường · Đế Chế Tài Chính & Công Nghệ) metadata
  let tycoon: MvuTycoonMeta | undefined;
  const rawTycoon =
    root.tycoon && typeof root.tycoon === 'object'
      ? (root.tycoon as Record<string, unknown>)
      : root.tycoonEmpire && typeof root.tycoonEmpire === 'object'
        ? (root.tycoonEmpire as Record<string, unknown>)
        : null;
  if (rawTycoon) {
    tycoon = sanitizeMvuTycoonMeta(rawTycoon);
  }

  // Optional Sandbox God (Chăn Nuôi Toàn Nhân Loại · Sa Bàn Sáng Thế) metadata
  let sandboxGod: MvuSandboxGodMeta | undefined;
  const rawSandboxGod =
    root.sandboxGod && typeof root.sandboxGod === 'object'
      ? (root.sandboxGod as Record<string, unknown>)
      : root.sandbox_god && typeof root.sandbox_god === 'object'
        ? (root.sandbox_god as Record<string, unknown>)
        : root.trungSao && typeof root.trungSao === 'object'
          ? (root.trungSao as Record<string, unknown>)
          : null;
  if (rawSandboxGod) {
    sandboxGod = sanitizeMvuSandboxGodMeta(rawSandboxGod);
  }

  // Optional Beast Tamer (Ngự Thú Sư · Ngự Thú Đại Lục) metadata
  let beastTamer: MvuBeastTamerMeta | undefined;
  const rawBeastTamer =
    root.beastTamer && typeof root.beastTamer === 'object'
      ? (root.beastTamer as Record<string, unknown>)
      : root.beast_tamer && typeof root.beast_tamer === 'object'
        ? (root.beast_tamer as Record<string, unknown>)
        : root.minhKinh && typeof root.minhKinh === 'object'
          ? (root.minhKinh as Record<string, unknown>)
          : null;
  if (rawBeastTamer) {
    beastTamer = sanitizeMvuBeastTamerMeta(rawBeastTamer);
  }

  // Optional Modern Life (slice_of_life / urban) metadata
  let modernLife: MvuModernLifeMeta | undefined;
  const rawModernLife =
    root.modernLife && typeof root.modernLife === 'object'
      ? (root.modernLife as Record<string, unknown>)
      : root.modern_life && typeof root.modern_life === 'object'
        ? (root.modern_life as Record<string, unknown>)
        : root.dailyLife && typeof root.dailyLife === 'object'
          ? (root.dailyLife as Record<string, unknown>)
          : null;
  if (rawModernLife) {
    modernLife = sanitizeMvuModernLifeMeta(rawModernLife);
  }

  // Optional Western Fantasy (fantasy) metadata
  let fantasy: MvuFantasyMeta | undefined;
  const rawFantasy =
    root.fantasy && typeof root.fantasy === 'object'
      ? (root.fantasy as Record<string, unknown>)
      : root.westernFantasy && typeof root.westernFantasy === 'object'
        ? (root.westernFantasy as Record<string, unknown>)
        : root.western_fantasy && typeof root.western_fantasy === 'object'
          ? (root.western_fantasy as Record<string, unknown>)
          : null;
  if (rawFantasy) {
    fantasy = sanitizeMvuFantasyMeta(rawFantasy);
  }

  // Optional Đông Kinh Mộng Hoa Lục (Northern Song 1124) metadata
  // Only parse when no other explicit genre-specific MVU payload already exists on the snapshot
  const hasOtherFlavorPayload = Boolean(
    showbiz ||
      football ||
      webnovel ||
      tycoon ||
      sandboxGod ||
      beastTamer ||
      pokemon ||
      hongKong ||
      esports ||
      hunter ||
      court ||
      apocalypse ||
      douluo ||
      differentLife ||
      cyberpunk ||
      modernLife ||
      fantasy ||
      journal ||
      xianxia,
  );
  let dongKinh: MvuDongKinhMeta | undefined;
  const rawDongKinh = !hasOtherFlavorPayload
    ? root.dongKinh && typeof root.dongKinh === 'object'
      ? (root.dongKinh as Record<string, unknown>)
      : root['Thời gian'] || root['Hành tung'] || root['Tài sản'] || root['Túi tiền']
        ? root
        : null
    : null;
  if (rawDongKinh) {
    dongKinh = sanitizeMvuDongKinhMeta(rawDongKinh);
  }

  const consolidatedInventory =
    showbiz ||
    football ||
    webnovel ||
    tycoon ||
    sandboxGod ||
    beastTamer ||
    pokemon ||
    hongKong ||
    esports ||
    hunter ||
    court ||
    apocalypse ||
    douluo ||
    dongKinh ||
    differentLife ||
    cyberpunk ||
    modernLife ||
    fantasy
      ? inventory
      : cleanAndConsolidateMvuInventory(inventory, {
          techniques,
        }).items;

  const rawPortraitImage =
    typeof root.portraitImage === 'string' && root.portraitImage.trim()
      ? root.portraitImage.trim()
      : undefined;

  const hasAnyDestiny = Object.values(destiny).some(Boolean);
  if (
    !hasAnyDestiny &&
    !vitals &&
    !equipment &&
    !journal &&
    !xianxia &&
    !showbiz &&
    !football &&
    !webnovel &&
    !tycoon &&
    !sandboxGod &&
    !beastTamer &&
    !pokemon &&
    !hongKong &&
    !esports &&
    !hunter &&
    !court &&
    !apocalypse &&
    !douluo &&
    !dongKinh &&
    !differentLife &&
    !cyberpunk &&
    !modernLife &&
    !fantasy &&
    !rawPortraitImage &&
    techniques.length === 0 &&
    consolidatedInventory.length === 0 &&
    relations.length === 0 &&
    objectives.length === 0 &&
    rumors.length === 0
  ) {
    return null;
  }

  // Ensure vitals.currency stays populated from genre-specific ledgers when omitted
  const derivedCurrency =
    vitals?.currency ||
    (beastTamer
      ? beastTamer.spiritStoneLabel ||
        formatBeastTamerSpiritStones(beastTamer.cashBalance)
      : undefined) ||
    (sandboxGod ? formatSandboxGodRmb(sandboxGod.cashBalance) : undefined) ||
    (tycoon ? formatTycoonCurrencyLabel(tycoon) : undefined) ||
    hongKong?.cashLabel ||
    esports?.cashLabel ||
    esports?.salaryLabel ||
    hunter?.cashLabel ||
    hunter?.creditsLabel ||
    court?.silverLabel ||
    douluo?.goldSoulCoins ||
    modernLife?.cashLabel ||
    fantasy?.currencyLabel ||
    undefined;
  const syncedVitals: MvuVitals | undefined =
    vitals || derivedCurrency
      ? {
          ...(vitals || {}),
          ...(derivedCurrency ? { currency: derivedCurrency } : {}),
        }
      : undefined;

  const baseSnapshot: MvuSnapshot = {
    destiny,
    ...(syncedVitals ? { vitals: syncedVitals } : {}),
    ...(equipment ? { equipment } : {}),
    techniques,
    inventory: consolidatedInventory,
    relations,
    ...(objectives.length > 0 ? { objectives } : {}),
    ...(rumors.length > 0 ? { rumors } : {}),
    ...(journal ? { journal } : {}),
    ...(xianxia ? { xianxia } : {}),
    ...(showbiz ? { showbiz } : {}),
    ...(football ? { football } : {}),
    ...(webnovel ? { webnovel } : {}),
    ...(tycoon ? { tycoon } : {}),
    ...(sandboxGod ? { sandboxGod } : {}),
    ...(beastTamer ? { beastTamer } : {}),
    ...(pokemon ? { pokemon } : {}),
    ...(hongKong ? { hongKong } : {}),
    ...(esports ? { esports } : {}),
    ...(hunter ? { hunter } : {}),
    ...(court ? { court } : {}),
    ...(apocalypse ? { apocalypse } : {}),
    ...(douluo ? { douluo } : {}),
    ...(dongKinh ? { dongKinh } : {}),
    ...(differentLife ? { differentLife } : {}),
    ...(cyberpunk ? { cyberpunk } : {}),
    ...(modernLife ? { modernLife } : {}),
    ...(fantasy ? { fantasy } : {}),
    ...(rawPortraitImage ? { portraitImage: rawPortraitImage } : {}),
  };

  if (showbiz) {
    return (
      sanitizeAndSyncShowbizMvuSnapshot({
        snapshot: baseSnapshot,
        mcName: baseSnapshot.destiny?.name || baseSnapshot.destiny?.title || '',
      }).snapshot || baseSnapshot
    );
  }
  if (beastTamer) {
    return syncBeastTamerSnapshotFromMeta(
      beastTamer,
      baseSnapshot,
      baseSnapshot.destiny?.name,
    );
  }
  if (sandboxGod) {
    return syncSandboxGodSnapshotFromMeta(
      sandboxGod,
      baseSnapshot,
      baseSnapshot.destiny?.name,
    );
  }
  if (tycoon) {
    return syncTycoonSnapshotFromMeta(
      tycoon,
      baseSnapshot,
      baseSnapshot.destiny?.name,
    );
  }
  if (webnovel) {
    return syncWebnovelSnapshotFromMeta(
      webnovel,
      baseSnapshot,
      baseSnapshot.destiny?.name,
    );
  }
  if (differentLife) {
    return syncDifferentLifeSnapshotFromMeta(
      differentLife,
      baseSnapshot,
      baseSnapshot.destiny?.name,
    );
  }
  if (cyberpunk) {
    return syncCyberpunkSnapshotFromMeta(
      cyberpunk,
      baseSnapshot,
      baseSnapshot.destiny?.name,
    );
  }
  if (dongKinh) {
    return syncDongKinhSnapshotFromMeta(
      dongKinh,
      baseSnapshot,
      baseSnapshot.destiny?.name,
    );
  }
  if (
    football ||
    pokemon ||
    hongKong ||
    esports ||
    hunter ||
    court ||
    apocalypse ||
    douluo ||
    modernLife ||
    fantasy
  ) {
    return baseSnapshot;
  }
  return reconcileMvuSnapshotJianghuRealm(baseSnapshot).snapshot || baseSnapshot;
}

function tryParseMvuJsonBlock(rawInner: string): MvuSnapshot | null {
  const cleaned = String(rawInner || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();
  if (!cleaned) return null;

  const attempt = (candidate: string): MvuSnapshot | null => {
    try {
      return sanitizeMvuSnapshot(JSON.parse(candidate));
    } catch {
      try {
        return sanitizeMvuSnapshot(JSON.parse(repairTruncatedJson(candidate)));
      } catch {
        return null;
      }
    }
  };

  const direct = attempt(cleaned);
  if (direct) return direct;

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    const sliced = attempt(cleaned.slice(firstBrace, lastBrace + 1));
    if (sliced) return sliced;
  }
  if (firstBrace >= 0) {
    return attempt(cleaned.slice(firstBrace));
  }
  return null;
}

/**
 * Extracts `<mvu_state>...</mvu_state>` JSON from an AI turn response.
 * Ignores draft/thinking tags so only the final synced snapshot is returned.
 */
export function extractMvuStateFromText(
  raw: string,
  options?: {
    requireClosed?: boolean;
    previousMvu?: MvuSnapshot | null;
    mcName?: string;
    flavor?: MvuGenreFlavor;
    apocalypseProfile?: ApocalypseCharacterProfile | null;
    differentLifeProfile?: DifferentLifeProfile | null;
    cyberpunkProfile?: CyberpunkProfile | null;
    webnovelProfile?: WebnovelProfile | null;
    tycoonProfile?: TycoonProfile | null;
    sandboxGodProfile?: SandboxGodProfile | null;
    beastTamerProfile?: BeastTamerProfile | null;
  },
): MvuSnapshot | null {
  try {
    const source = String(raw || '').trim();
    if (!source) return null;

    // 1. Support <UpdateVariable><JSONPatch>...</JSONPatch></UpdateVariable> (Cyberpunk 2099, Cuộc Đời Khác Biệt v1.4, Băng Phong Toàn Cầu v3.1.3 & Đông Kinh Mộng Hoa Lục)
    if (/<(?:UpdateVariable|JSONPatch)\b/i.test(source)) {
      try {
        const cpExtracted = extractCyberpunkJsonPatchFromText(source, {
          requireClosed: options?.requireClosed,
        });
        const isCyberpunkBlock =
          options?.flavor === 'cyberpunk' ||
          Boolean(options?.previousMvu?.cyberpunk) ||
          isCyberpunkJsonPatchOps(cpExtracted.ops);

        if (isCyberpunkBlock) {
          if (cpExtracted.ops.length > 0 || cpExtracted.analysis) {
            const baseMeta =
              options?.previousMvu?.cyberpunk ||
              createDefaultCyberpunkMeta(options?.cyberpunkProfile, options?.mcName);
            const patchedMeta = applyCyberpunkJsonPatch(
              baseMeta,
              cpExtracted.ops,
              cpExtracted.analysis,
            );
            return syncCyberpunkSnapshotFromMeta(
              patchedMeta,
              options?.previousMvu,
              options?.mcName,
            );
          }
          if (
            options?.previousMvu?.cyberpunk &&
            /<\/UpdateVariable\s*>/i.test(source)
          ) {
            return options.previousMvu;
          }
        }
      } catch {
        // Safely skip malformed Cyberpunk variable patch
      }

      try {
        const dlExtracted = extractDifferentLifeJsonPatchFromText(source, {
          requireClosed: options?.requireClosed,
        });
        const isDifferentLifeBlock =
          options?.flavor === 'different_life' ||
          Boolean(options?.previousMvu?.differentLife) ||
          isDifferentLifeJsonPatchOps(dlExtracted.ops);

        if (isDifferentLifeBlock) {
          if (dlExtracted.ops.length > 0 || dlExtracted.analysis) {
            const baseMeta =
              options?.previousMvu?.differentLife ||
              createDefaultDifferentLifeMeta(
                options?.differentLifeProfile,
                options?.mcName,
              );
            const patchedMeta = applyDifferentLifeJsonPatch(
              baseMeta,
              dlExtracted.ops,
              dlExtracted.analysis,
            );
            return syncDifferentLifeSnapshotFromMeta(
              patchedMeta,
              options?.previousMvu,
              options?.mcName,
            );
          }
          if (
            options?.previousMvu?.differentLife &&
            /<\/UpdateVariable\s*>/i.test(source)
          ) {
            return options.previousMvu;
          }
        }
      } catch {
        // Safely skip malformed DifferentLife variable patch
      }

      try {
        const apocExtracted = extractApocalypseJsonPatchFromText(source, {
          requireClosed: options?.requireClosed,
        });
        const isApocBlock =
          options?.flavor === 'apocalypse' ||
          Boolean(options?.previousMvu?.apocalypse?.frozenGlobal) ||
          isApocalypseJsonPatchOps(apocExtracted.ops);

        if (isApocBlock) {
          if (apocExtracted.ops.length > 0 || apocExtracted.analysis) {
            const baseFrozen =
              options?.previousMvu?.apocalypse?.frozenGlobal ||
              createDefaultFrozenGlobalState(
                options?.apocalypseProfile,
                options?.mcName,
              );
            const patchedFrozen = applyApocalypseJsonPatch(
              baseFrozen,
              apocExtracted.ops,
              apocExtracted.analysis,
            );
            return syncApocalypseSnapshotFromFrozenState(
              patchedFrozen,
              options?.previousMvu,
              options?.mcName,
            );
          }
          // Valid empty <UpdateVariable></UpdateVariable> on apocalypse turn preserves previous state
          if (
            options?.previousMvu?.apocalypse?.frozenGlobal &&
            /<\/UpdateVariable\s*>/i.test(source)
          ) {
            return options.previousMvu;
          }
        }
      } catch {
        // Safely skip malformed Apocalypse variable patch
      }

      const allowDongKinhPatch =
        !options?.flavor ||
        options.flavor === 'dong_kinh' ||
        options.flavor === 'xianxia' ||
        Boolean(options?.previousMvu?.dongKinh);
      if (allowDongKinhPatch && options?.flavor !== 'showbiz') {
        try {
          const patchOps = extractDongKinhJsonPatchFromText(source, {
            requireClosed: options?.requireClosed,
          });
          const isDongKinhBlock =
            options?.flavor === 'dong_kinh' ||
            Boolean(options?.previousMvu?.dongKinh) ||
            isDongKinhJsonPatchOps(patchOps);
          if (isDongKinhBlock && patchOps.length > 0) {
            const baseMeta = options?.previousMvu?.dongKinh || null;
            const patchedMeta = applyDongKinhJsonPatch(baseMeta, patchOps);
            return syncDongKinhSnapshotFromMeta(
              patchedMeta,
              options?.previousMvu,
              options?.mcName,
            );
          }
        } catch {
          // Safely skip malformed DongKinh variable patch
        }
      }
    }

    const withoutDrafts = source.replace(DRAFT_STRIP_RE, '\n');
    const hasFootballHud =
      /⚽?\s*\[EA\s*(?:SPORTS\s*)?FC\s*26\s*[·|]\s*PLAYER\s*CAREER\s*HUD\]/i.test(
        withoutDrafts,
      );
    const hasWebnovelHud =
      /✍️?\s*\[KHỞI\s*ĐIỂM\s*[·|]\s*HỒ\s*SƠ\s*TÁC\s*GIẢ\s*&\s*SÁNG\s*TÁC\s*HUD\]/i.test(
        withoutDrafts,
      );
    const hasTycoonHud =
      /💼?\s*\[TYCOON\s*[·|]\s*ĐẾ\s*CHẾ\s*TÀI\s*CHÍNH/i.test(withoutDrafts);
    const hasSandboxGodHud =
      /🧬?\s*\[TRÙNG\s*SÀO\s*PHÓ\s*NÃO(?:\s*[·|]\s*SÁNG\s*THẾ\s*SA\s*BÀN)?\s*HUD\]/i.test(
        withoutDrafts,
      );
    const hasBeastTamerHud =
      /🔮?\s*\[MINH\s*KÍNH(?:\s*[·|]\s*NGỰ\s*THÚ\s*ĐẠI\s*LỤC)?\s*HUD\]/i.test(
        withoutDrafts,
      );

    let parsedFromJson: MvuSnapshot | null = null;
    if (/<mvu_state\b/i.test(withoutDrafts)) {
      const closedMatches: string[] = [];
      const closedRe = /<mvu_state\b[^>]*>([\s\S]*?)<\/mvu_state\s*>/gi;
      let m: RegExpExecArray | null;
      while ((m = closedRe.exec(withoutDrafts)) !== null) {
        if (m[1]?.trim()) {
          closedMatches.push(m[1].trim());
        }
      }

      for (let i = closedMatches.length - 1; i >= 0; i -= 1) {
        try {
          const parsed = tryParseMvuJsonBlock(closedMatches[i]);
          if (parsed) {
            parsedFromJson = parsed;
            break;
          }
        } catch {
          // Skip malformed <mvu_state> block
        }
      }

      if (!parsedFromJson && !options?.requireClosed) {
        const openMatch = /<mvu_state\b[^>]*>([\s\S]*)$/i.exec(withoutDrafts);
        if (openMatch?.[1]?.trim()) {
          try {
            parsedFromJson = tryParseMvuJsonBlock(openMatch[1].trim());
          } catch {
            parsedFromJson = null;
          }
        }
      }
    }

    const hudMeta =
      hasFootballHud || options?.flavor === 'football'
        ? parseFootballCareerHudFromText(
            withoutDrafts,
            parsedFromJson?.football || options?.previousMvu?.football,
          )
        : undefined;

    const webnovelHudMeta =
      hasWebnovelHud || options?.flavor === 'webnovel'
        ? parseWebnovelHudFromText(
            withoutDrafts,
            parsedFromJson?.webnovel ||
              options?.previousMvu?.webnovel ||
              (options?.webnovelProfile
                ? createDefaultWebnovelMeta(options.webnovelProfile)
                : null),
          )
        : undefined;

    const tycoonHudMeta =
      hasTycoonHud || options?.flavor === 'tycoon'
        ? parseTycoonHudFromText(
            withoutDrafts,
            parsedFromJson?.tycoon ||
              options?.previousMvu?.tycoon ||
              (options?.tycoonProfile
                ? createDefaultTycoonMeta(options.tycoonProfile)
                : null),
            options?.tycoonProfile,
          )
        : undefined;

    const sandboxGodHudMeta =
      hasSandboxGodHud || options?.flavor === 'sandbox_god'
        ? parseSandboxGodHudFromText(
            withoutDrafts,
            parsedFromJson?.sandboxGod ||
              options?.previousMvu?.sandboxGod ||
              (options?.sandboxGodProfile
                ? createDefaultSandboxGodMeta(options.sandboxGodProfile)
                : null),
          )
        : undefined;

    const beastTamerHudMeta =
      hasBeastTamerHud || options?.flavor === 'beast_tamer'
        ? parseBeastTamerHudFromText(
            withoutDrafts,
            parsedFromJson?.beastTamer ||
              options?.previousMvu?.beastTamer ||
              (options?.beastTamerProfile
                ? createDefaultBeastTamerMeta(options.beastTamerProfile)
                : null),
          )
        : undefined;

    if (parsedFromJson) {
      if (hudMeta) {
        const rawMergedFootball =
          mergeMvuFootballMeta(parsedFromJson.football, hudMeta, {
            hudText: withoutDrafts,
          }) || hudMeta;
        const mergedFootball = enforceFootballLevelUpConsistency(
          rawMergedFootball,
          {
            prev: options?.previousMvu?.football,
            hudText: withoutDrafts,
          },
        ).meta;
        const syncedCash =
          mergedFootball.cashBalance ??
          computeDefaultFootballCashBalance(mergedFootball.weeklyWageEurK);
        return {
          ...parsedFromJson,
          destiny: {
            ...parsedFromJson.destiny,
            realm: `OVR ${mergedFootball.ovr} · POT ${mergedFootball.potential}`,
          },
          vitals: {
            ...(parsedFromJson.vitals || { hp: { current: 100, max: 100 } }),
            condition:
              parsedFromJson.vitals?.condition || mergedFootball.sharpnessLabel,
            currency: `Số dư ${formatFootballCashEur(syncedCash)} · ${formatFootballWageEurK(mergedFootball.weeklyWageEurK)}`,
            reputation:
              parsedFromJson.vitals?.reputation ||
              `Hype ${mergedFootball.hypePct}% · ${mergedFootball.fansLabel}`,
          },
          football: mergedFootball,
        };
      }
      if (webnovelHudMeta) {
        const mergedWn =
          mergeMvuWebnovelMeta(parsedFromJson.webnovel, webnovelHudMeta) ||
          webnovelHudMeta;
        return syncWebnovelSnapshotFromMeta(
          mergedWn,
          parsedFromJson,
          options?.mcName,
        );
      }
      if (tycoonHudMeta) {
        const mergedTy =
          mergeMvuTycoonMeta(parsedFromJson.tycoon, tycoonHudMeta) ||
          tycoonHudMeta;
        return syncTycoonSnapshotFromMeta(
          mergedTy,
          parsedFromJson,
          options?.mcName,
        );
      }
      if (sandboxGodHudMeta) {
        const mergedSg =
          mergeMvuSandboxGodMeta(parsedFromJson.sandboxGod, sandboxGodHudMeta) ||
          sandboxGodHudMeta;
        return syncSandboxGodSnapshotFromMeta(
          mergedSg,
          parsedFromJson,
          options?.mcName,
        );
      }
      if (beastTamerHudMeta) {
        const mergedBt =
          mergeMvuBeastTamerMeta(parsedFromJson.beastTamer, beastTamerHudMeta) ||
          beastTamerHudMeta;
        return syncBeastTamerSnapshotFromMeta(
          mergedBt,
          parsedFromJson,
          options?.mcName,
        );
      }
      if (parsedFromJson.football) {
        const enforcedFootball = enforceFootballLevelUpConsistency(
          parsedFromJson.football,
          {
            prev: options?.previousMvu?.football,
            hudText: withoutDrafts,
          },
        ).meta;
        return {
          ...parsedFromJson,
          destiny: {
            ...parsedFromJson.destiny,
            realm: `OVR ${enforcedFootball.ovr} · POT ${enforcedFootball.potential}`,
          },
          football: enforcedFootball,
        };
      }
      return parsedFromJson;
    }

    if (beastTamerHudMeta) {
      const btClosedOrComplete =
        !options?.requireClosed ||
        /🐾\s*Đội\s*hình\s*Sủng\s*thú/i.test(withoutDrafts) ||
        /<\/mvu_state\s*>|<lk_choices\b/i.test(withoutDrafts);
      if (btClosedOrComplete) {
        return syncBeastTamerSnapshotFromMeta(
          beastTamerHudMeta,
          options?.previousMvu,
          options?.mcName,
        );
      }
    }

    if (sandboxGodHudMeta) {
      const sgClosedOrComplete =
        !options?.requireClosed ||
        /📦\s*Thu\s*hoạch\s*&\s*Tài\s*sản\s*:/i.test(withoutDrafts) ||
        /<\/mvu_state\s*>|<lk_choices\b/i.test(withoutDrafts);
      if (sgClosedOrComplete) {
        return syncSandboxGodSnapshotFromMeta(
          sandboxGodHudMeta,
          options?.previousMvu,
          options?.mcName,
        );
      }
    }

    if (tycoonHudMeta) {
      const tyClosedOrComplete =
        !options?.requireClosed ||
        /❤️\s*Quan\s*hệ\s*&\s*Nhân\s*mạch\s*:/i.test(withoutDrafts) ||
        /<\/mvu_state\s*>|<lk_choices\b/i.test(withoutDrafts);
      if (tyClosedOrComplete) {
        return syncTycoonSnapshotFromMeta(
          tycoonHudMeta,
          options?.previousMvu,
          options?.mcName,
        );
      }
    }

    if (webnovelHudMeta) {
      const wnClosedOrComplete =
        !options?.requireClosed ||
        /💡\s*Gợi\s*ý\s*trợ\s*lý/i.test(withoutDrafts) ||
        /<\/mvu_state\s*>|<lk_choices\b/i.test(withoutDrafts);
      if (wnClosedOrComplete) {
        return syncWebnovelSnapshotFromMeta(
          webnovelHudMeta,
          options?.previousMvu,
          options?.mcName,
        );
      }
    }

    if (hudMeta) {
      const hudClosedOrComplete =
        !options?.requireClosed ||
        /Quan\s*hệ\s*nổi\s*bật\s*:/i.test(withoutDrafts) ||
        /<\/mvu_state\s*>|<lk_choices\b/i.test(withoutDrafts);
      if (hudClosedOrComplete) {
        const basePrev = options?.previousMvu;
        const resolvedCash =
          hudMeta.cashBalance ??
          computeDefaultFootballCashBalance(hudMeta.weeklyWageEurK);
        const relsFromHud: MvuRelationItem[] = (
          hudMeta.featuredRelationships || []
        ).map((r) => ({
          name: r.name,
          kind: r.role || 'Bóng đá',
          realm: hudMeta.club || '',
          attitude: r.role || 'Quan hệ nổi bật',
          affinity: r.affinity,
          statusNote: r.note || r.role,
        }));
        const prevDestiny = basePrev?.destiny || ({} as MvuDestinyProfile);
        return {
          ...(basePrev || {}),
          destiny: {
            ...prevDestiny,
            name: prevDestiny.name || options?.mcName || 'Cầu thủ',
            title: `${hudMeta.position} · ${hudMeta.fcIqRole}`,
            realm: `OVR ${hudMeta.ovr} · POT ${hudMeta.potential}`,
            faction: hudMeta.club,
            location: hudMeta.club,
          },
          vitals: {
            ...(basePrev?.vitals || {}),
            hp: basePrev?.vitals?.hp || { current: 100, max: 100 },
            condition: hudMeta.sharpnessLabel,
            currency: `Số dư ${formatFootballCashEur(resolvedCash)} · ${formatFootballWageEurK(hudMeta.weeklyWageEurK)}`,
            reputation: `Hype ${hudMeta.hypePct}% · ${hudMeta.fansLabel}`,
          },
          techniques: basePrev?.techniques || [],
          inventory: basePrev?.inventory || [],
          relations:
            relsFromHud.length > 0 ? relsFromHud : basePrev?.relations || [],
          football: hudMeta,
        };
      }
    }

    return null;
  } catch {
    return options?.previousMvu || null;
  }
}

/**
 * Resolves the active MVU snapshot for a given story page index (1-based page = pageIndex + 1).
 */
export function resolveMvuSnapshotForPage(options: {
  turns: Turn[];
  pageIndex: number;
  isStreamingCurrentPage?: boolean;
  streamingText?: string;
}): {
  snapshot: MvuSnapshot | null;
  sourcePageIndex: number | null;
  isFromCurrentPage: boolean;
} {
  try {
    const { turns, pageIndex, isStreamingCurrentPage, streamingText } = options;

    if (isStreamingCurrentPage && streamingText) {
      try {
        const live = extractMvuStateFromText(streamingText, {
          requireClosed: true,
        });
        if (live) {
          return {
            snapshot: live,
            sourcePageIndex: pageIndex,
            isFromCurrentPage: true,
          };
        }
      } catch {
        // Ignore live parse failure while streaming
      }
    }

    const safeTurns = Array.isArray(turns) ? turns : [];
    const maxIdx = Math.min(pageIndex, safeTurns.length - 1);
    for (let i = maxIdx; i >= 0; i -= 1) {
      const t = safeTurns[i];
      if (!t) continue;
      let snap: MvuSnapshot | null = t.mvuState || null;
      if (!snap && t.rawAssistant) {
        try {
          snap = extractMvuStateFromText(t.rawAssistant);
        } catch {
          snap = null;
        }
      }
      if (!snap && t.assistant) {
        try {
          snap = extractMvuStateFromText(t.assistant);
        } catch {
          snap = null;
        }
      }
      if (snap) {
        return {
          snapshot: snap,
          sourcePageIndex: i,
          isFromCurrentPage: i === pageIndex,
        };
      }
    }
  } catch {
    // Never crash UI when resolving MVU snapshot
  }

  return {
    snapshot: null,
    sourcePageIndex: null,
    isFromCurrentPage: false,
  };
}

/**
 * Builds active Title & Equipment/PVC mandatory narration rules from previousMvu so
 * AI always addresses MC by active title and vividly renders all equipped PVC items.
 */
function buildActiveTitleAndPvcNarrationRules(
  flavor: MvuGenreFlavor,
  mcName: string,
  previousMvu: MvuSnapshot | null,
): string[] {
  const lines: string[] = [];
  const activeTitle = (previousMvu?.destiny.title || '').trim();
  const hasRealTitle =
    Boolean(activeTitle) &&
    !/^(?:chưa\s*có|không|none|n\/a|-|—)$/i.test(activeTitle);

  if (hasRealTitle) {
    lines.push(
      flavor === 'wuxia'
        ? `[DANH HIỆU BẢNG VÀNG ĐANG ĐEO — QUY TẮC XƯNG HÔ & ĐỒNG BỘ BẮT BUỘC]: ${mcName} hiện đang đeo danh hiệu "${activeTitle}". Trong chính văn và lời thoại, NPC cùng nhân sĩ giang hồ (môn phái, tửu lâu, Cẩm Y Vệ, thương hội...) PHẢI nhận diện danh tiếng này và xưng hô kèm phản ứng kính nể / e dè / kiêng sợ đúng cấp bậc danh hiệu; đồng thời giữ nguyên destiny.title = "${activeTitle}" trong <mvu_state> (không tự ý xóa hoặc hạ cấp danh hiệu người chơi đang đeo).`
        : `[DANH HIỆU ĐANG ĐEO — QUY TẮC XƯNG HÔ BẮT BUỘC]: ${mcName} hiện đang đeo danh hiệu "${activeTitle}". Trong chính văn và lời thoại, NPC cùng giang hồ/thế giới ƯU TIÊN nhắc tới và xưng hô nhân vật bằng danh hiệu "${activeTitle}" (kèm phản ứng kính nể/e dè đúng cấp bậc danh hiệu) thay vì chỉ gọi mỗi tên thật.`,
    );
  }

  const eq = previousMvu?.equipment;
  const equippedSummary: string[] = [];
  if (eq) {
    for (const slotKey of MVU_EQUIPMENT_SLOT_KEYS) {
      const item = eq[slotKey];
      if (!item?.name) continue;
      const slotMeta = getMvuEquipmentSlotMeta(slotKey, flavor);
      if (flavor === 'wuxia') {
        const pvcDetail = formatPvcSummaryLineForPrompt(item, slotKey);
        equippedSummary.push(`+ ${slotMeta.label}: ${item.name} — ${pvcDetail}`);
      } else {
        const q = item.quality ? ` [${item.quality}]` : '';
        const eff = item.effect ? ` — ${item.effect}` : '';
        equippedSummary.push(`+ ${slotMeta.label}: ${item.name}${q}${eff}`);
      }
    }
  }

  if (equippedSummary.length > 0) {
    const mountPetRules =
      flavor === 'wuxia'
        ? buildActiveMountPetPromptSummary(eq?.mount, eq?.pet)
        : [];
    const wuxiaPvcRuntimeRules: string[] = [];
    if (flavor === 'wuxia' && eq) {
      const agg = aggregateEquippedWuxiaPvcBonuses(eq);
      const totalStatChips = formatPvcStatChips(agg.stats);
      const totalCombatChips = formatPvcCombatChips(agg.combat);
      if (totalStatChips.length > 0 || totalCombatChips.length > 0) {
        wuxiaPvcRuntimeRules.push(
          `- TỔNG CỘNG HƯỞNG THỰC CHIẾN PVC ĐANG KÍCH HOẠT: ${[
            totalStatChips.length > 0 ? totalStatChips.join(' · ') : '',
            totalCombatChips.length > 0 ? totalCombatChips.join(' · ') : '',
          ]
            .filter(Boolean)
            .join(' | ')} — BẮT BUỘC phản ánh uy lực thực chiến, tốc độ khinh công, kình lực và đặc hiệu bị động của từng món PVC đang mặc vào diễn biến giao đấu & đối kháng trong chính văn.`,
        );
      }
      if (agg.tearResistantOutfit) {
        wuxiaPvcRuntimeRules.push(
          `- [BẢO Y HỘ THÂN & KHÁNG RÁCH — BẮT BUỘC]: ${mcName} đang mặc Bảo Y PVC cao cấp "${agg.tearResistantOutfit.name}" (${agg.tearResistantOutfit.durability}). TUYỆT ĐỐI CẤM tự ý viết cảnh y phục này bị chém rách nát, xẻ đôi hay tả tơi khi giao đấu với binh khí thường, tạp binh hoặc võ giả ngang/thấp cảnh giới (chỉ được miêu tả hơi xộc xệch, vương bụi hoặc lóe linh quang hộ thể hất văng đao kiếm). Chỉ có thể bị tổn hại nhẹ khi trúng đòn Thần Binh tuyệt thế hoặc cao thủ vượt cảnh giới, và tự động hồi phục kết cấu khi ${mcName} vận công điều tức.`,
        );
      }
    }
    lines.push(
      [
        '[TRANG BỊ & PHONG VẬT CHÍ (PVC) ĐANG MẶC/ĐEO — QUY TẮC MIÊU TẢ CỐT TRUYỆN BẮT BUỘC]',
        `${mcName} hiện đang trang bị các mục PVC/Trang bị sau:`,
        ...equippedSummary,
        '- BẮT BUỘC: Khi Y Phục PVC đang được mặc, nó TỰ ĐỘNG THAY THẾ HOÀN TOÀN thường phục ban đầu (như Thanh Sam Thư Sinh Bào / đồ thường) — CẤM miêu tả nhân vật vẫn mặc đồ thường cũ.',
        '- BẮT BUỘC: Khi Vũ Khí PVC / Thần Binh đang trang bị, nó TỰ ĐỘNG THAY THẾ vũ khí thường và kích hoạt đúng hiệu ứng ánh sáng/chiêu thức đặc trưng của PVC đó khi xuất chiêu.',
        '- BẮT BUỘC: Miêu tả nhân vật xuất hiện nổi bật với diện mạo ngoại trang, thần binh, tọa kỵ, linh sủng và trân ngoạn/bối sức đang đeo trên đây, đồng thời thể hiện tự nhiên ánh mắt trầm trồ, bàn tán hoặc dè chừng của NPC xung quanh.',
        ...wuxiaPvcRuntimeRules,
        ...mountPetRules,
      ].join('\n'),
    );
  }

  return lines;
}

export function normalizeMvuEntityKey(name?: string): string {
  const stripped = stripParentheticalName(String(name || ''));
  return foldForMatch(stripped || String(name || ''));
}

function normalizeEntityKey(name?: string): string {
  return normalizeMvuEntityKey(name);
}

const ITEM_REMOVAL_VERB_RE =
  /(?:tiêu\s*hao|dùng\s*hết|đã\s*dùng|uống\s*(?:cạn|hết|xong|vào|ngay)?|nuốt\s*(?:chửng|xuống|vào)?|ăn\s*hết|bán\s*(?:đi|lại|cho)?|đã\s*bán|đổi\s*lấy|tặng\s*(?:lại|cho)?|giao\s*(?:nộp|lại|cho)?|trao\s*(?:lại|cho)?|đưa\s*(?:lại|cho)|đánh\s*rơi|làm\s*mất|bị\s*(?:cướp|đoạt|lấy\s*mất|phá\s*hủy)|vỡ\s*nát|tan\s*vỡ|hủy\s*hoại|gãy\s*(?:đôi|nát)?|tiêu\s*hủy|luyện\s*hóa|hấp\s*thu\s*(?:hoàn\s*toàn|hết)?|hợp\s*thành|ghép\s*(?:đủ|thành|lại)|cởi\s*bỏ|tháo\s*xuống|vứt\s*bỏ|ném\s*bỏ|quăng\s*(?:đi|bỏ)|đã\s*qua\s*trạm|đã\s*kiểm\s*kê)/i;

const EXPLICIT_DISCARD_OR_EXHAUST_RE =
  /(?:vứt\s*bỏ|ném\s*bỏ|quăng\s*(?:đi|bỏ)|đốt\s*bỏ|xé\s*bỏ|dùng\s*hết|uống\s*(?:cạn|hết)|tiêu\s*hao\s*hết|đã\s*qua\s*trạm|đã\s*kiểm\s*kê\s*(?:xong|hết)|trống\s*rỗng|vỡ\s*nát|tiêu\s*hủy)/i;

const TECHNIQUE_REMOVAL_VERB_RE =
  /(?:phế\s*bỏ|tự\s*phế|mất\s*(?:sạch|hết)?\s*(?:công\s*pháp|võ\s*công|nội\s*công)|quên\s*sạch|tán\s*công|bị\s*phế)/i;

const PERSISTENT_COLLECTIBLE_RE =
  /(?:công\s*quyết|bí\s*quyết|bí\s*kíp|bí\s*tịch|bí\s*lục|tàn\s*quyển|cổ\s*phổ|chân\s*kinh|thần\s*công|tâm\s*pháp|nội\s*công|kiếm\s*pháp|đao\s*pháp|thương\s*pháp|chưởng\s*pháp|quyền\s*pháp|chỉ\s*pháp|khinh\s*công|đồ\s*giải|kinh\s*mạch\s*đồ|mảnh|bảo\s*vật|thần\s*binh|pháp\s*bảo|pvc|phong\s*vật\s*chí|lệnh\s*bài|ngọc\s*giản|bảo\s*điển)/i;

const SPATIAL_STORAGE_OR_VALUABLE_RE =
  /(?:túi\s*trữ\s*vật|nhẫn\s*trữ\s*vật|giới\s*chỉ\s*trữ\s*vật|càn\s*khôn\s*đại|không\s*gian\s*giới\s*chỉ|túi\s*càn\s*khôn|kiếm\s*hạp|pvc|phong\s*vật\s*chí|thần\s*binh|pháp\s*bảo|linh\s*bảo|tiên\s*khí|thánh\s*khí)/i;

const PURE_WRAPPER_CONTAINER_NAME_RE =
  /^(?:vỏ\s+)?(?:hộp\s*(?:gỗ|gấm|sắt|đồng|giấy|nhỏ|lớn|cũ|đựng|rỗng|trống)?|ống\s*tre|bọc\s*vải(?:\s*thô)?|túi\s*vải|tay\s*nải|rương\s*(?:gỗ|sắt|nhỏ|cũ|rỗng|trống)?|vỏ\s*(?:hộp|bọc|bình|lọ|chai)|bao\s*vải|bao\s*da|khăn\s*bọc)(?:\s+(?:cũ|nhỏ|lớn|thường|thô|rỗng|trống|đã\s*mở|đã\s*kiểm\s*kê|đựng\s+[^\n]{1,40}))?$/i;

const EMPTY_OR_USED_STATUS_RE =
  /(?:trống\s*rỗng|rỗng\s*không|đã\s*rỗng|đã\s*trống|không\s*còn\s*gì|đã\s*kiểm\s*kê|đã\s*lấy\s*hết|đã\s*mở\s*hết|đã\s*dùng\s*hết|đã\s*tiêu\s*hao\s*hết|đã\s*sử\s*dụng\s*(?:hết|xong)|đã\s*qua\s*trạm|đã\s*hết\s*hiệu\s*lực|đã\s*hết\s*hạn|đã\s*vứt\s*bỏ|đã\s*bỏ\s*đi|đã\s*bán|đã\s*tặng|đã\s*giao\s*nộp|đã\s*hỏng\s*nát|phế\s*phẩm\s*vứt\s*bỏ|hộp\s*(?:rỗng|trống)|rương\s*(?:rỗng|trống)|bình\s*(?:rỗng|trống)|lọ\s*(?:rỗng|trống)|ống\s*tre\s*(?:rỗng|trống)|bọc\s*vải(?:\s*thô)?\s*(?:rỗng|trống)|\(\s*(?:rỗng|trống|hết|đã\s*dùng|đã\s*bỏ|đã\s*mở|đã\s*kiểm\s*kê|đã\s*qua\s*trạm)\s*\))/i;

const USED_PASS_OR_TICKET_RE =
  /(?:thẻ\s*thông\s*hành|giấy\s*thông\s*hành|lộ\s*dẫn|lệnh\s*bài\s*qua\s*trạm|vé\s*đò|phiếu\s*qua\s*cổng|thông\s*quan\s*văn\s*điệp)/i;

const ZERO_QUANTITY_RE =
  /^(?:0|0\s+\S+|hết|trống|rỗng|đã\s*hết|đã\s*dùng\s*hết|không\s*còn|none|empty)$/i;

const NON_MARTIAL_FRAGMENT_RE =
  /^(?:ngọc|ngọc\s*bội|vải|gỗ|sắt|thép|đá|linh\s*thạch|thủy\s*tinh|gương|gốm|sứ|xương|vỏ|giáp|kiếm\s*gãy|đao\s*gãy|bản\s*đồ|tấm\s*bản\s*đồ)$/i;

const MARTIAL_MANUAL_HINT_RE =
  /(?:kiếm\s*pháp|đao\s*pháp|thương\s*pháp|chưởng\s*pháp|quyền\s*pháp|chỉ\s*pháp|côn\s*pháp|bổng\s*pháp|trảo\s*pháp|tiêu\s*pháp|tâm\s*pháp|nội\s*công|thần\s*công|công\s*pháp|khinh\s*công|thân\s*pháp|bộ\s*pháp|chân\s*kinh|đạo\s*kinh|đế\s*kinh|bảo\s*điển|cổ\s*phổ|bí\s*kíp|bí\s*tịch|bí\s*quyết|bí\s*lục|công\s*quyết|tâm\s*quyết|kiếm\s*quyết|đao\s*quyết|kiếm\s*phổ|đao\s*phổ|đồ\s*giải|kinh\s*mạch\s*đồ|pháp\s*quyết|thần\s*thông|tuyệt\s*học|võ\s*học|tàn\s*quyển)/i;

const MINOR_PASSERBY_NPC_RE =
  /(?:lính\s*gác|lính\s*canh|lính\s*tuần|thủ\s*vệ|vệ\s*binh|gác\s*cổng|người\s*lái\s*đò|lão\s*lái\s*đò|lái\s*thuyền|thuyền\s*phu|phu\s*xe|xa\s*phu|tiểu\s*nhị|bồi\s*bàn|người\s*qua\s*đường|thôn\s*dân|dân\s*làng|nha\s*dịch|sai\s*dịch|tạp\s*dịch|người\s*đưa\s*tin|kẻ\s*ăn\s*mày|hàng\s*rong|chủ\s*sạp|người\s*bán\s*hàng|khách\s*qua\s*đường)/i;

const IMPORTANT_NPC_ROLE_RE =
  /(?:sư\s*phụ|sư\s*tôn|sư\s*tỷ|sư\s*huynh|sư\s*muội|sư\s*đệ|đạo\s*lữ|hồng\s*nhan|tri\s*kỷ|đồng\s*đội|đồng\s*hành|thuyền\s*trưởng|tông\s*chủ|chưởng\s*môn|bang\s*chủ|minh\s*chủ|gia\s*chủ|trưởng\s*lão|cao\s*thủ|tuyệt\s*đỉnh|tông\s*sư|tử\s*địch|cừu\s*nhân|kẻ\s*thù|đại\s*địch|chủ\s*nhân|thân\s*tín)/i;

export function isEmptyOrJunkInventoryItem(
  item: MvuInventoryItem,
  currentTurnProse?: string,
): boolean {
  const name = (item.name || '').trim();
  if (!name) return true;
  const qty = (item.quantity || '').trim();
  const effect = (item.effect || '').trim();
  const category = (item.category || '').trim();
  const combined = `${name} ${category} ${effect}`;

  if (qty && ZERO_QUANTITY_RE.test(qty)) {
    return true;
  }

  // Never auto-delete spatial storage artifacts or valuable PVC/equipment items
  if (SPATIAL_STORAGE_OR_VALUABLE_RE.test(combined)) {
    return false;
  }

  // Explicit empty / already-used / checked / discarded markers
  if (EMPTY_OR_USED_STATUS_RE.test(combined)) {
    return true;
  }

  // Used / passed checkpoint passes
  if (
    USED_PASS_OR_TICKET_RE.test(combined) &&
    /(?:đã\s*qua|đã\s*dùng|đã\s*nộp|đã\s*xé|hết\s*hạn|hết\s*hiệu\s*lực|không\s*còn)/i.test(
      combined,
    )
  ) {
    return true;
  }

  // Pure mundane wrapper/container (e.g. "Hộp gỗ", "Ống tre", "Bọc vải") unless it clearly still seals an unopened mystery
  if (
    PURE_WRAPPER_CONTAINER_NAME_RE.test(name) &&
    !/(?:chưa\s*mở|niêm\s*phong|phong\s*ấn|bảo\s*vật\s*chưa|bí\s*mật)/i.test(
      effect,
    )
  ) {
    return true;
  }

  // Explicit discard/exhaustion in current turn prose (guard against items just acquired in the same turn)
  if (
    currentTurnProse &&
    proseMentionsEntityNearPattern(
      currentTurnProse,
      name,
      EXPLICIT_DISCARD_OR_EXHAUST_RE,
    ) &&
    !proseMentionsEntityNearPattern(
      currentTurnProse,
      name,
      /(?:nhận\s*được|thu\s*được|nhặt\s*được|lấy\s*được|mua\s*được|tìm\s*thấy|được\s*tặng|cất\s*vào\s*(?:túi|người|hành\s*trang))/i,
    )
  ) {
    return true;
  }

  return false;
}

interface ParsedMartialFragment {
  baseName: string;
  baseKey: string;
  isBundle: boolean;
  isFragmentMode: boolean;
  hasExplicitPieceOrRatio: boolean;
  hadDirtyNoise: boolean;
  count: number;
  maxTotal: number;
  parts: string[];
  ordinalNumbers: number[];
  extraEffect: string;
}

const KNOWN_MARTIAL_MANUAL_CANONICALS: Array<{
  baseKey: string;
  baseName: string;
  re: RegExp;
  defaultFragmentMode: boolean;
  defaultMaxTotal: number;
}> = [
  {
    baseKey: 'mi anh kiem phap',
    baseName: 'Mị Ảnh Kiếm Pháp',
    re: /mị\s*ảnh\s*kiếm\s*pháp/i,
    defaultFragmentMode: true,
    defaultMaxTotal: 9,
  },
  {
    baseKey: 'bat mach do giai',
    baseName: 'Bát Mạch Đồ Giải',
    re: /bát\s*mạch\s*đồ\s*giải/i,
    defaultFragmentMode: false,
    defaultMaxTotal: 1,
  },
  {
    baseKey: 'thanh mai bi quyet',
    baseName: 'Thánh Mai Bí Quyết',
    re: /thánh\s*mai\s*bí\s*quyết/i,
    defaultFragmentMode: true,
    defaultMaxTotal: 9,
  },
];

const WRAPPER_PREFIX_RE =
  /^(?:ống\s*tre|bọc\s*vải(?:\s*thô)?|hộp\s*(?:gỗ|gấm|sắt|đồng|giấy)?|túi\s*(?:vải|da)?|cuộn\s*(?:giấy|da(?:\s*dê)?|lụa|tranh)?|tờ\s*(?:giấy|da|lụa)|tấm\s*(?:da|lụa|vải)|mảnh\s*(?:giấy|da|lụa|vải)|bản\s*(?:chép\s*tay|sao|gốc|cổ)|sổ\s*tay|quyển\s*sách(?:\s*cũ)?|sách\s*cổ)\s*(?:cũ|nhỏ|lớn|thô|mòn|rách)?\s*(?:chứa|đựng|bọc|giấu|ghi(?:\s*chép)?|vẽ|kèm|của|[:：\-–—·])?\s*/i;

const SINO_ORDINAL_TO_NUM: Record<string, number> = {
  nhat: 1,
  mot: 1,
  nhi: 2,
  hai: 2,
  tam: 3,
  ba: 3,
  tu: 4,
  bon: 4,
  ngu: 5,
  nam: 5,
  luc: 6,
  sau: 6,
  that: 7,
  bay: 7,
  bat: 8,
  tam8: 8,
  cuu: 9,
  chin: 9,
};

const NUM_TO_SINO_QUYEN: Record<number, string> = {
  1: 'Quyển Nhất',
  2: 'Quyển Nhị',
  3: 'Quyển Tam',
  4: 'Quyển Tứ',
  5: 'Quyển Ngũ',
  6: 'Quyển Lục',
  7: 'Quyển Thất',
  8: 'Quyển Bát',
  9: 'Quyển Cửu',
};

function stripNestedBundleNoise(raw: string): { text: string; hadNoise: boolean } {
  let s = String(raw || '').trim();
  let hadNoise =
    /\(\s*đã\s*gom\s*[^)]*\(\s*đã\s*gom/i.test(s) ||
    /(?:bộ\s+tàn\s+quyển\s*){2,}/i.test(s) ||
    /\(\s*đã\s*gom[^)]+\)\s*\(\s*đã\s*gom/i.test(s);

  for (let i = 0; i < 8; i++) {
    const prev = s;
    // Strip innermost or repeated "(Đã gom ...)" / "(X/Y mảnh)"
    s = s.replace(
      /\s*[([【]\s*(?:đã\s*(?:gom|thu(?:\s*thập)?)\s*)?(?:\d{1,2}\s*\/\s*\d{1,2}\s*(?:mảnh|quyển|phần|tờ|tàn\s*quyển)?|\d{1,2}\s*mảnh)\s*[)\]】]/gi,
      ' ',
    );
    // Repair malformed nested "(Đã gom (" or trailing unclosed "(Đã gom ..."
    s = s.replace(/\(\s*đã\s*(?:gom|thu)\s*(?=\()/gi, '(');
    s = s.replace(/\(\s*đã\s*(?:gom|thu)[^()]*$/gi, '');
    s = s.replace(/^(?:bộ\s+tàn\s+quyển\s+){2,}/i, 'Bộ Tàn Quyển ');
    s = s.replace(/\s+/g, ' ').trim();
    if (s === prev) break;
    if (i >= 1) hadNoise = true;
  }

  return { text: s, hadNoise };
}

function extractOrdinalsFromText(text: string): number[] {
  const found = new Set<number>();
  const folded = foldForMatch(text);
  if (!folded) return [];

  // Ranges like "quyen 1 6", "quyen 1 den 6", "quyen nhat den quyen luc", "manh 1 den 6"
  const rangeArabicRe =
    /(?:quyen|manh|phan|to)\s*(\d)\s*(?:den|toi|-)\s*(?:quyen|manh|phan|to)?\s*(\d)/g;
  let rm: RegExpExecArray | null;
  while ((rm = rangeArabicRe.exec(folded)) !== null) {
    const a = Number(rm[1]);
    const b = Number(rm[2]);
    if (a >= 1 && b >= a && b <= 9) {
      for (let n = a; n <= b; n++) found.add(n);
    }
  }

  const rangeSinoRe =
    /(?:quyen|manh|de)\s*(nhat|nhi|tam|tu|ngu|luc|that|bat|cuu)\s*(?:den|toi)\s*(?:quyen|manh|de)?\s*(nhat|nhi|tam|tu|ngu|luc|that|bat|cuu)/g;
  while ((rm = rangeSinoRe.exec(folded)) !== null) {
    const a = SINO_ORDINAL_TO_NUM[rm[1]] || 0;
    const b = SINO_ORDINAL_TO_NUM[rm[2]] || 0;
    if (a >= 1 && b >= a && b <= 9) {
      for (let n = a; n <= b; n++) found.add(n);
    }
  }

  // Individual Arabic ordinals: "quyen 6", "manh thu 4", "phan 2"
  const singleArabicRe =
    /(?:quyen|manh|phan|to|tan\s*quyen)\s*(?:so|thu)?\s*(\d)\b/g;
  while ((rm = singleArabicRe.exec(folded)) !== null) {
    const n = Number(rm[1]);
    if (n >= 1 && n <= 9) found.add(n);
  }

  // Individual Sino-Vietnamese ordinals: "quyen nhat", "quyen luc", "de tam thuc"
  const singleSinoRe =
    /(?:quyen|manh|phan|de)\s*(nhat|nhi|tam|tu|ngu|luc|that|bat|cuu)\b/g;
  while ((rm = singleSinoRe.exec(folded)) !== null) {
    const n = SINO_ORDINAL_TO_NUM[rm[1]] || 0;
    if (n >= 1 && n <= 9) found.add(n);
  }

  return Array.from(found).sort((a, b) => a - b);
}

function cleanFragmentBaseName(raw: string): string {
  const { text: denoised } = stripNestedBundleNoise(raw);
  let s = denoised;

  // Strip wrapper container prefixes iteratively (e.g. "Ống tre chứa tàn quyển ...", "Bọc vải thô - ...")
  for (let i = 0; i < 3; i++) {
    const prev = s;
    s = s.replace(WRAPPER_PREFIX_RE, '').trim();
    if (s === prev) break;
  }

  // Remove parentheticals describing fragments/counts/parts/wrappers
  s = s.replace(
    /\s*[([【]\s*(?:đã\s*gom\s*)?(?:\d+\s*\/\s*\d+|\d+\s*mảnh|mảnh\s*[^)\]】]{0,40}|tàn\s*quyển[^)\]】]{0,40}|quyển\s*[^)\]】]{0,30}|phần\s*[^)\]】]{0,24}|bản\s*(?:sao|chép)[^)\]】]{0,24}|tàn\s*bản[^)\]】]{0,24}|tàn\s*thiên[^)\]】]{0,24}|ống\s*tre[^)\]】]{0,24}|bọc\s*vải[^)\]】]{0,24})\s*[)\]】]/gi,
    ' ',
  );
  // Remove leading fragment prefixes (up to 3 passes for nested labels)
  for (let i = 0; i < 3; i++) {
    const prev = s;
    s = s.replace(
      /^(?:bộ\s+tàn\s+quyển|tàn\s+quyển\s*(?:số\s*\d+|thứ\s*\d+|\d+)?|mảnh\s*(?:ghép|tàn\s*quyển|cổ\s*phổ|bí\s*kíp|võ\s*học|công\s*pháp|thứ\s*\d+|số\s*\d+|\d+)?|tàn\s*bản|tàn\s*thiên|tàn\s*diệp|cổ\s*phổ|bí\s*kíp|võ\s*học|quyển\s*(?:thượng|trung|hạ|nhất|nhị|tam|tứ|ngũ|lục|thất|bát|cửu|\d+)|phần\s*\d+)\s*(?:của\s+|bộ\s+|[:：\-–—·]\s*)?/i,
      '',
    );
    s = s.replace(WRAPPER_PREFIX_RE, '').trim();
    if (s === prev) break;
  }
  // Remove trailing fragment/wrapper suffixes
  s = s.replace(
    /\s*(?:[:：\-–—·]\s*)?(?:bộ\s+tàn\s+quyển|tàn\s+quyển(?:\s*(?:số|thứ)?\s*\d+)?|mảnh\s*(?:ghép|thứ|số)?\s*\d*[^\n]{0,30}|quyển\s*(?:thượng|trung|hạ|nhất|nhị|tam|tứ|ngũ|lục|thất|bát|cửu|\d+)[^\n]{0,24}|phần\s*\d+[^\n]{0,24}|\d+\s*\/\s*\d+\s*mảnh.*|\(\s*đã\s*gom.*)$/i,
    '',
  );
  s = s.replace(/^["'“”«»『』【】()\s\-–—:：·]+|["'“”«»『』【】()\s\-–—:：·]+$/g, '');
  return s.replace(/\s+/g, ' ').trim();
}

function extractPartsFromText(
  name: string,
  effect: string,
  baseName: string,
): { parts: string[]; extraEffect: string } {
  const parts: string[] = [];
  const seen = new Set<string>();
  const seenOrdinals = new Set<number>();

  const addPart = (raw: string) => {
    const cleaned = raw
      .replace(/^[\s\-–—:：·,;]+|[\s\-–—:：·,;]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned || cleaned.length < 2 || cleaned.length > 64) return;
    if (/^(?:đã\s*gom|ống\s*tre|bọc\s*vải(?:\s*thô)?)$/i.test(cleaned)) return;
    const ords = extractOrdinalsFromText(cleaned);
    if (ords.length === 1 && seenOrdinals.has(ords[0])) return;
    if (ords.length === 1) seenOrdinals.add(ords[0]);
    const fk = foldForMatch(cleaned);
    if (!fk || seen.has(fk)) return;
    seen.add(fk);
    parts.push(cleaned);
  };

  let remainingEffect = stripNestedBundleNoise(effect.trim()).text;

  // 1. Parse previously saved "Các phần đã có: A, B." from effect
  const existingListRe = /^Các\s+phần\s+đã\s+có\s*:\s*([^.\n]+)(?:\.\s*|\s*$)/i;
  const existingMatch = existingListRe.exec(remainingEffect);
  if (existingMatch) {
    for (const seg of existingMatch[1].split(/[,;]+/)) {
      addPart(seg);
    }
    remainingEffect = remainingEffect.slice(existingMatch[0].length).trim();
  }

  // 2. Extract part marker from item name
  const foldedBase = foldForMatch(baseName);
  const nameWithoutBase = stripNestedBundleNoise(name)
    .text.replace(
      new RegExp(baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'),
      ' ',
    )
    .replace(/bộ\s+tàn\s+quyển/gi, ' ')
    .replace(WRAPPER_PREFIX_RE, ' ')
    .replace(/\(\s*đã\s+gom\s+\d+\s*\/\s*\d+\s*mảnh\s*\)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const pieceMatches =
    nameWithoutBase.match(
      /(?:mảnh\s*(?:số\s*|thứ\s*)?\d+(?:\s*[-–—·:]\s*[^(),;[\]]{2,32})?|quyển\s*(?:thượng|trung|hạ|nhất|nhị|tam|tứ|ngũ|lục|thất|bát|cửu|\d+)(?:\s*[-–—·:]\s*[^(),;[\]]{2,32})?|phần\s*\d+(?:\s*[-–—·:]\s*[^(),;[\]]{2,32})?|tàn\s*(?:quyển|thiên|bản)\s*(?:số\s*|thứ\s*)?\d+|đệ\s*(?:nhất|nhị|tam|tứ|ngũ|lục|thất|bát|cửu)\s*(?:thức|quyển|phần|mảnh|chương)?)/gi,
    ) || [];
  for (const pm of pieceMatches) {
    addPart(pm);
  }

  // Check parenthetical note in item name if no explicit piece index was extracted yet
  if (parts.length === 0) {
    const parenRe = /[([【]([^)\]】]{2,48})[)\]】]/g;
    let pm: RegExpExecArray | null;
    while ((pm = parenRe.exec(name)) !== null) {
      const inner = pm[1].trim();
      if (
        !/^(?:đã\s*gom\s*)?\d+\s*\/\s*\d+\s*mảnh$/i.test(inner) &&
        !/đã\s*gom/i.test(inner) &&
        foldForMatch(inner) !== foldedBase
      ) {
        addPart(inner);
      }
    }
  }

  // Check suffix after dash/colon in nameWithoutBase
  if (parts.length === 0 && nameWithoutBase) {
    const strippedNoise = nameWithoutBase
      .replace(
        /^(?:tàn\s*quyển|mảnh\s*ghép|mảnh\s*tàn\s*quyển|mảnh|cổ\s*phổ|bí\s*kíp|ống\s*tre|bọc\s*vải(?:\s*thô)?|\d+\s*\/\s*\d+\s*mảnh|[:：\-–—·()[\]\s])+/i,
        '',
      )
      .replace(/[:：\-–—·()[\]\s]+$/g, '')
      .trim();
    if (
      strippedNoise.length >= 2 &&
      strippedNoise.length <= 48 &&
      foldForMatch(strippedNoise) !== foldedBase &&
      !/đã\s*gom/i.test(strippedNoise)
    ) {
      addPart(strippedNoise);
    }
  }

  // Clean boilerplate duplicate sentence in remainingEffect
  remainingEffect = remainingEffect
    .replace(/^Đã\s+gom\s+\d+\s*\/\s*\d+\s*mảnh\s+tàn\s+quyển[^.\n]*\.?\s*/i, '')
    .trim();

  return { parts, extraEffect: remainingEffect };
}

function matchKnownMartialManual(
  name: string,
  effect: string,
): (typeof KNOWN_MARTIAL_MANUAL_CANONICALS)[number] | null {
  const combined = `${name} ${effect}`;
  for (const known of KNOWN_MARTIAL_MANUAL_CANONICALS) {
    if (known.re.test(combined)) {
      return known;
    }
  }
  return null;
}

function parseMartialFragmentItem(
  item: MvuInventoryItem,
): ParsedMartialFragment | null {
  const rawName = (item.name || '').trim();
  const effect = (item.effect || '').trim();
  const category = (item.category || '').trim();
  const quantity = (item.quantity || '').trim();
  if (!rawName) return null;

  // Never hijack actual equipped-style weapons/outfits/mounts/pets/keys
  if (
    /chìa\s*khóa|lệnh\s*bài|ngọc\s*bội|tọa\s*kỵ|linh\s*sủng|y\s*phục/i.test(
      rawName,
    )
  ) {
    return null;
  }

  const { text: denoisedName, hadNoise } = stripNestedBundleNoise(rawName);
  const hadWrapper = WRAPPER_PREFIX_RE.test(rawName);

  // Case A: Canonical or malformed-nested bundle format
  const canonicalRe =
    /^Bộ\s+Tàn\s+Quyển\s+(.+?)\s*\(\s*Đã\s+gom\s+(\d{1,2})\s*\/\s*(\d{1,2})\s*mảnh\s*\)$/i;
  const canon = canonicalRe.exec(rawName);
  if (canon && !hadNoise) {
    const baseName = cleanFragmentBaseName(canon[1].trim()) || canon[1].trim();
    const knownMatch = matchKnownMartialManual(baseName, effect);
    const finalBaseName = knownMatch ? knownMatch.baseName : baseName;
    const baseKey = knownMatch
      ? knownMatch.baseKey
      : normalizeEntityKey(finalBaseName);
    if (!baseKey || baseKey.length < 3) return null;
    const count = Math.max(1, Number(canon[2]) || 1);
    const maxTotal = Math.max(count, Number(canon[3]) || 9);
    const { parts, extraEffect } = extractPartsFromText(
      rawName,
      effect,
      finalBaseName,
    );
    const ordinalNumbers = extractOrdinalsFromText(
      `${rawName} ${parts.join(' ')}`,
    );
    return {
      baseName: finalBaseName,
      baseKey,
      isBundle: true,
      isFragmentMode: true,
      hasExplicitPieceOrRatio: true,
      hadDirtyNoise: false,
      count,
      maxTotal,
      parts,
      ordinalNumbers,
      extraEffect,
    };
  }

  // Case B: Known canonical martial manuals (e.g. Mị Ảnh Kiếm Pháp, Bát Mạch Đồ Giải, Thánh Mai Bí Quyết)
  // including corrupted nested "(Đã gom (Đã gom..." strings, loose pieces, ống tre, bọc vải thô wrappers!
  const knownManual = matchKnownMartialManual(rawName, effect);
  const hasFragmentMarker =
    hadNoise ||
    /(?:bộ\s*tàn\s*quyển|tàn\s*quyển|tàn\s*bản|tàn\s*thiên|tàn\s*diệp|mảnh\s*(?:ghép|tàn\s*quyển|cổ\s*phổ|bí\s*kíp|võ\s*học|công\s*pháp|số\s*\d+|thứ\s*\d+|\d+)|\d{1,2}\s*\/\s*\d{1,2}\s*mảnh|\b\d+\s*mảnh\b|đã\s*gom)/i.test(
      `${rawName} ${quantity}`,
    ) ||
    (/(?:mảnh|tàn\s*quyển|quyển\s*(?:nhất|nhị|tam|tứ|ngũ|lục|thất|bát|cửu|\d+))/i.test(
      rawName,
    ) &&
      MARTIAL_MANUAL_HINT_RE.test(`${rawName} ${category} ${effect}`));

  const isMartialManualItem =
    Boolean(knownManual) ||
    hasFragmentMarker ||
    (MARTIAL_MANUAL_HINT_RE.test(denoisedName) &&
      !/(?:kiếm\s*(?:thép|gỗ|sắt|bạc|vàng|cổ|tốt)|trường\s*kiếm|đoản\s*đao|y\s*phục|trường\s*bào)/i.test(
        denoisedName,
      ));

  if (!isMartialManualItem) return null;

  const baseName = knownManual
    ? knownManual.baseName
    : cleanFragmentBaseName(rawName);
  const baseKey = knownManual
    ? knownManual.baseKey
    : normalizeEntityKey(baseName);
  if (!baseKey || baseKey.length < 4 || baseName.split(/\s+/).length < 2) {
    return null;
  }
  if (NON_MARTIAL_FRAGMENT_RE.test(baseName)) {
    return null;
  }

  const hasMartialContext =
    Boolean(knownManual) ||
    MARTIAL_MANUAL_HINT_RE.test(`${rawName} ${category} ${effect}`) ||
    /tàn\s*quyển|cổ\s*phổ|bí\s*kíp|võ\s*học|công\s*pháp|đồ\s*giải|bí\s*quyết/i.test(
      `${rawName} ${category} ${effect}`,
    );
  if (!hasMartialContext) return null;

  const combinedForNumbers = `${rawName} ${quantity} ${effect}`;
  // Find all X/Y ratios and prefer the largest valid ratio (in case of corrupted "(Đã gom (Đã gom 5/9) 6/9)")
  let bestRatioCount = 0;
  let bestRatioMax = 0;
  const ratioRe =
    /(\d{1,2})\s*\/\s*(\d{1,2})\s*(?:mảnh|tàn\s*quyển|phần|quyển)?/gi;
  let rMatch: RegExpExecArray | null;
  while ((rMatch = ratioRe.exec(combinedForNumbers)) !== null) {
    const c = Number(rMatch[1]) || 0;
    const m = Number(rMatch[2]) || 0;
    if (m >= 2 && m <= 20 && c >= 1 && c <= m) {
      if (c > bestRatioCount) {
        bestRatioCount = c;
        bestRatioMax = m;
      }
    }
  }

  const qtyPiecesMatch = /(\d{1,2})\s*(?:mảnh|tàn\s*quyển)/i.exec(
    `${quantity} ${rawName}`,
  );
  const plainQtyMatch = /^(\d{1,2})$/.exec(quantity);

  let count = 1;
  let maxTotal = knownManual ? knownManual.defaultMaxTotal : 9;
  let hasExplicitPieceOrRatio = false;
  const isFragmentMode =
    hasFragmentMarker ||
    Boolean(knownManual?.defaultFragmentMode) ||
    bestRatioMax >= 2;

  if (bestRatioCount > 0 && bestRatioMax >= 2) {
    count = bestRatioCount;
    maxTotal = Math.max(count, bestRatioMax);
    hasExplicitPieceOrRatio = true;
  } else if (qtyPiecesMatch) {
    count = Math.max(1, Number(qtyPiecesMatch[1]) || 1);
    hasExplicitPieceOrRatio = true;
  } else if (plainQtyMatch && Number(plainQtyMatch[1]) > 1 && isFragmentMode) {
    count = Math.max(1, Number(plainQtyMatch[1]) || 1);
    hasExplicitPieceOrRatio = true;
  }

  if (
    /mảnh\s*(?:ghép|số\s*\d+|thứ\s*\d+|\d+)|quyển\s*(?:thượng|trung|hạ|nhất|nhị|tam|tứ|ngũ|lục|thất|bát|cửu|\d+)|phần\s*\d+/i.test(
      rawName,
    )
  ) {
    hasExplicitPieceOrRatio = true;
  }

  const { parts, extraEffect } = extractPartsFromText(
    rawName,
    effect,
    baseName,
  );
  const ordinalNumbers = extractOrdinalsFromText(
    `${rawName} ${parts.join(' ')}`,
  );

  return {
    baseName,
    baseKey,
    isBundle:
      /^Bộ\s+Tàn\s+Quyển/i.test(rawName) || hadNoise || bestRatioCount > 1,
    isFragmentMode,
    hasExplicitPieceOrRatio,
    hadDirtyNoise: hadNoise || hadWrapper,
    count,
    maxTotal: isFragmentMode ? Math.max(maxTotal, 2) : 1,
    parts,
    ordinalNumbers,
    extraEffect,
  };
}

export function extractMartialFragmentBaseKey(
  item: MvuInventoryItem,
): string | null {
  const parsed = parseMartialFragmentItem(item);
  return parsed ? parsed.baseKey : null;
}

export function cleanAndConsolidateMvuInventory(
  items: MvuInventoryItem[],
  options?: {
    currentTurnProse?: string;
    techniques?: MvuTechniqueItem[];
    objectives?: MvuObjectiveItem[];
    deletedKeys?: Set<string>;
  },
): { items: MvuInventoryItem[]; changed: boolean } {
  const source = Array.isArray(items) ? items : [];
  if (source.length === 0) return { items: [], changed: false };

  const currentTurnProse = options?.currentTurnProse;
  const deletedKeys = options?.deletedKeys;
  const objectivesText = (options?.objectives || [])
    .map((o) => `${o.title || ''} ${o.progress || ''}`)
    .join(' ');
  const contextTextForCalibration = `${currentTurnProse || ''} ${objectivesText}`;

  // Map known technique fragment caps (e.g. fragmentsMax = 6 or 9)
  const techFragMaxMap = new Map<string, number>();
  for (const t of options?.techniques || []) {
    const k = normalizeEntityKey(t.name);
    if (k && typeof t.fragmentsMax === 'number' && t.fragmentsMax > 0) {
      techFragMaxMap.set(k, t.fragmentsMax);
    }
  }

  let changed = false;

  interface FragmentGroup {
    baseName: string;
    baseKey: string;
    entries: Array<{ item: MvuInventoryItem; parsed: ParsedMartialFragment }>;
    firstSlotIndex: number;
  }

  const groups = new Map<string, FragmentGroup>();
  const outputSlots: Array<
    | { kind: 'item'; item: MvuInventoryItem }
    | { kind: 'group'; baseKey: string }
  > = [];
  const regularSeen = new Set<string>();

  for (const item of source) {
    if (!item?.name?.trim()) {
      changed = true;
      continue;
    }

    const itemKey = normalizeEntityKey(item.name);
    const parsedFrag = parseMartialFragmentItem(item);

    if (
      deletedKeys &&
      (deletedKeys.has(itemKey) ||
        (parsedFrag && deletedKeys.has(parsedFrag.baseKey)))
    ) {
      changed = true;
      continue;
    }

    // Check wrapper/junk BEFORE regular items, but allow martial-art wrapper items to fold into their group first!
    if (!parsedFrag && isEmptyOrJunkInventoryItem(item, currentTurnProse)) {
      changed = true;
      continue;
    }

    if (parsedFrag) {
      const existingGroup = groups.get(parsedFrag.baseKey);
      if (!existingGroup) {
        groups.set(parsedFrag.baseKey, {
          baseName: parsedFrag.baseName,
          baseKey: parsedFrag.baseKey,
          entries: [{ item, parsed: parsedFrag }],
          firstSlotIndex: outputSlots.length,
        });
        outputSlots.push({ kind: 'group', baseKey: parsedFrag.baseKey });
      } else {
        existingGroup.entries.push({ item, parsed: parsedFrag });
        // Prefer canonical / cleaner baseName
        if (
          parsedFrag.baseName.length > existingGroup.baseName.length &&
          !/đã\s*gom|ống\s*tre|bọc\s*vải/i.test(parsedFrag.baseName)
        ) {
          existingGroup.baseName = parsedFrag.baseName;
        }
        changed = true;
      }
      continue;
    }

    if (regularSeen.has(itemKey)) {
      changed = true;
      continue;
    }
    regularSeen.add(itemKey);
    outputSlots.push({ kind: 'item', item });
  }

  // Second pass: sweep any remaining non-grouped wrapper items (ống tre / bọc vải thô / hộp gỗ) whose effect references one of the grouped martial manuals!
  if (groups.size > 0) {
    for (let i = outputSlots.length - 1; i >= 0; i--) {
      const slot = outputSlots[i];
      if (slot.kind !== 'item') continue;
      const itemName = slot.item.name || '';
      const itemCombined = foldForMatch(`${itemName} ${slot.item.effect || ''}`);
      if (
        WRAPPER_PREFIX_RE.test(itemName) ||
        /ống\s*tre|bọc\s*vải/i.test(itemName)
      ) {
        for (const [gKey, grp] of groups.entries()) {
          if (itemCombined.includes(gKey)) {
            grp.entries.push({
              item: slot.item,
              parsed: {
                baseName: grp.baseName,
                baseKey: gKey,
                isBundle: false,
                isFragmentMode: grp.entries.some(
                  (e) => e.parsed.isFragmentMode,
                ),
                hasExplicitPieceOrRatio: false,
                hadDirtyNoise: true,
                count: 1,
                maxTotal: grp.entries[0]?.parsed.maxTotal || 9,
                parts: [],
                ordinalNumbers: extractOrdinalsFromText(
                  `${slot.item.name} ${slot.item.effect || ''}`,
                ),
                extraEffect: '',
              },
            });
            outputSlots.splice(i, 1);
            changed = true;
            break;
          }
        }
      }
    }
  }

  const finalItems: MvuInventoryItem[] = [];
  for (const slot of outputSlots) {
    if (slot.kind === 'item') {
      finalItems.push(slot.item);
      continue;
    }
    const group = groups.get(slot.baseKey)!;
    const isFragmentMode = group.entries.some((e) => e.parsed.isFragmentMode);
    const hasDirtyEntries =
      group.entries.length >= 2 ||
      group.entries.some((e) => e.parsed.hadDirtyNoise);

    // Non-fragment martial manual (e.g. "Bát Mạch Đồ Giải" duplicated across wrapper cards)
    if (!isFragmentMode) {
      if (!hasDirtyEntries) {
        finalItems.push(group.entries[0].item);
        continue;
      }
      let bestQuality: string | undefined;
      let bestQualityRank = -1;
      let bestCategory = 'Bí kíp · Đồ giải';
      const cleanEffects: string[] = [];
      const seenEf = new Set<string>();
      for (const { item } of group.entries) {
        const qInfo = resolveMvuQualityTier(
          item.quality,
          `${item.name} ${item.effect || ''}`,
        );
        const rank = qualityTierRank(qInfo.tier);
        if (rank > bestQualityRank || (!bestQuality && item.quality)) {
          bestQualityRank = rank;
          bestQuality = item.quality?.trim() || qInfo.label;
        }
        if (
          item.category?.trim() &&
          !/vật\s*chứa|tạp\s*vật/i.test(item.category)
        ) {
          bestCategory = item.category.trim();
        }
        const eff = stripNestedBundleNoise(item.effect || '').text;
        const efk = foldForMatch(eff);
        if (efk && !seenEf.has(efk)) {
          seenEf.add(efk);
          cleanEffects.push(eff);
        }
      }
      const mergedManual: MvuInventoryItem = {
        name: group.baseName,
        category: bestCategory,
        ...(bestQuality ? { quality: bestQuality } : {}),
        quantity: '1',
        effect: cleanEffects.join(' ').trim().slice(0, 260),
      };
      if (
        group.entries.length > 1 ||
        group.entries[0].item.name !== mergedManual.name ||
        group.entries[0].item.effect !== mergedManual.effect
      ) {
        changed = true;
      }
      finalItems.push(mergedManual);
      continue;
    }

    const shouldConsolidate =
      group.entries.length >= 2 ||
      group.entries[0].parsed.isBundle ||
      group.entries[0].parsed.hasExplicitPieceOrRatio ||
      group.entries[0].parsed.hadDirtyNoise;

    if (!shouldConsolidate) {
      finalItems.push(group.entries[0].item);
      continue;
    }

    const knownTechMax = techFragMaxMap.get(group.baseKey);
    let maxTotal = knownTechMax || 9;
    let maxBundleCount = 0;
    const bundlePartKeys = new Set<string>();
    const bundleOrdinals = new Set<number>();
    const allOrdinals = new Set<number>();
    const allParts: string[] = [];
    const allPartKeys = new Set<string>();
    const extraEffects: string[] = [];
    const seenEffects = new Set<string>();
    let bestQuality: string | undefined;
    let bestQualityRank = -1;

    const pushPart = (p: string, isFromBundle: boolean) => {
      const fk = foldForMatch(p);
      if (!fk) return;
      const ords = extractOrdinalsFromText(p);
      for (const n of ords) {
        if (isFromBundle) bundleOrdinals.add(n);
        allOrdinals.add(n);
      }
      if (isFromBundle) bundlePartKeys.add(fk);
      if (allPartKeys.has(fk)) return;
      allPartKeys.add(fk);
      allParts.push(p);
    };

    // Pass 1: Process bundles first
    for (const { item, parsed } of group.entries) {
      if (parsed.maxTotal > 0 && !knownTechMax) {
        maxTotal = Math.max(maxTotal, parsed.maxTotal);
      }
      const qInfo = resolveMvuQualityTier(
        item.quality,
        `${item.name} ${item.effect || ''}`,
      );
      const rank = qualityTierRank(qInfo.tier);
      if (rank > bestQualityRank || (!bestQuality && item.quality)) {
        bestQualityRank = rank;
        bestQuality = item.quality?.trim() || qInfo.label;
      }
      if (parsed.isBundle) {
        maxBundleCount = Math.max(maxBundleCount, parsed.count);
        for (const n of parsed.ordinalNumbers) {
          bundleOrdinals.add(n);
          allOrdinals.add(n);
        }
        for (const p of parsed.parts) pushPart(p, true);
        if (parsed.extraEffect) {
          const efk = foldForMatch(parsed.extraEffect);
          if (efk && !seenEffects.has(efk)) {
            seenEffects.add(efk);
            extraEffects.push(parsed.extraEffect);
          }
        }
      }
    }

    // Pass 2: Process loose fragments & wrappers without double-counting duplicates
    let addedLooseCount = 0;
    let looseFallbackIdx = Math.max(allParts.length, allOrdinals.size) + 1;
    for (const { item, parsed } of group.entries) {
      if (parsed.isBundle) continue;

      const isPureWrapperDuplicate =
        WRAPPER_PREFIX_RE.test(item.name || '') &&
        parsed.ordinalNumbers.length === 0 &&
        parsed.parts.length === 0 &&
        maxBundleCount > 0;

      const hasNewOrdinal = parsed.ordinalNumbers.some(
        (n) => !bundleOrdinals.has(n) && !allOrdinals.has(n),
      );
      const allOrdinalsKnown =
        parsed.ordinalNumbers.length > 0 &&
        parsed.ordinalNumbers.every(
          (n) => bundleOrdinals.has(n) || allOrdinals.has(n),
        );

      for (const n of parsed.ordinalNumbers) allOrdinals.add(n);

      const entryParts =
        parsed.parts.length > 0
          ? parsed.parts
          : isPureWrapperDuplicate
            ? []
            : [`Mảnh ${looseFallbackIdx++}`];
      const alreadyCountedInBundle =
        entryParts.length === 0 ||
        allOrdinalsKnown ||
        entryParts.every((p) => bundlePartKeys.has(foldForMatch(p)));
      const alreadySeenLoose =
        entryParts.length === 0 ||
        allOrdinalsKnown ||
        entryParts.every((p) => allPartKeys.has(foldForMatch(p)));

      for (const p of entryParts) pushPart(p, false);
      if (
        !isPureWrapperDuplicate &&
        (hasNewOrdinal || (!alreadyCountedInBundle && !alreadySeenLoose))
      ) {
        addedLooseCount +=
          parsed.ordinalNumbers.length > 0
            ? parsed.ordinalNumbers.filter((n) => !bundleOrdinals.has(n)).length ||
              1
            : parsed.count;
      }

      const candidateEffect = parsed.extraEffect
        ? parsed.extraEffect
        : item.effect && !/^Các\s+phần\s+đã\s+có/i.test(item.effect)
          ? stripNestedBundleNoise(item.effect).text
          : '';
      if (candidateEffect) {
        const efk = foldForMatch(candidateEffect);
        if (efk && !seenEffects.has(efk)) {
          seenEffects.add(efk);
          extraEffects.push(candidateEffect);
        }
      }
    }

    let totalCount = Math.min(
      maxTotal,
      Math.max(
        maxBundleCount + addedLooseCount,
        allOrdinals.size,
        allParts.length,
        1,
      ),
    );

    // Exact story-sync calibration for "Mị Ảnh Kiếm Pháp":
    // When duplicates/dirty bundles exist or story is currently preparing to obtain Quyển Thất (7)
    // and player has not yet explicitly acquired Quyển 7/8/9, keep progress strictly synced at 6/9.
    if (group.baseKey === 'mi anh kiem phap') {
      maxTotal = 9;
      const groupJoinedText = group.entries
        .map((e) => `${e.item.name} ${e.item.effect || ''}`)
        .join(' ');
      const acquiredSevenPlusRe =
        /(?:đã\s*(?:thu(?:\s*được)?|lấy(?:\s*được)?|đoạt(?:\s*được)?|có|nhận(?:\s*được)?)\s*(?:quyển\s*(?:thất|bát|cửu|[789])|mảnh\s*(?:thứ\s*)?[789])|quyển\s*(?:bát|cửu|[89]))/i;
      const cleanSevenPlusBundle =
        group.entries.length === 1 &&
        !group.entries[0].parsed.hadDirtyNoise &&
        group.entries[0].parsed.isBundle &&
        group.entries[0].parsed.count >= 7;
      const seekingSeventhCue =
        /(?:quyển\s*thất|mảnh\s*(?:thứ\s*)?7|mở\s*hầm|chìa\s*khóa|đoạt\s*chìa)/i.test(
          `${contextTextForCalibration} ${groupJoinedText}`,
        );
      const hasAcquiredSevenPlus =
        cleanSevenPlusBundle ||
        acquiredSevenPlusRe.test(
          `${currentTurnProse || ''} ${groupJoinedText}`,
        );

      if (!hasAcquiredSevenPlus && (hasDirtyEntries || seekingSeventhCue || totalCount === 6)) {
        totalCount = 6;
        allOrdinals.clear();
        for (let n = 1; n <= 6; n++) allOrdinals.add(n);
      }
    }

    // Build clean ordered parts summary
    let partsLine: string;
    if (allOrdinals.size > 0) {
      const sortedOrds = Array.from(allOrdinals)
        .filter((n) => n >= 1 && n <= maxTotal)
        .sort((a, b) => a - b);
      const isContiguousFromOne =
        sortedOrds.length >= 3 &&
        sortedOrds[0] === 1 &&
        sortedOrds[sortedOrds.length - 1] === sortedOrds.length;
      if (isContiguousFromOne) {
        const firstLabel = NUM_TO_SINO_QUYEN[1] || 'Quyển 1';
        const lastLabel =
          NUM_TO_SINO_QUYEN[sortedOrds[sortedOrds.length - 1]] ||
          `Quyển ${sortedOrds[sortedOrds.length - 1]}`;
        partsLine = `Các phần đã có: ${firstLabel} đến ${lastLabel} (${totalCount}/${maxTotal} mảnh).`;
      } else {
        const labels = sortedOrds.map((n) => NUM_TO_SINO_QUYEN[n] || `Mảnh ${n}`);
        partsLine = `Các phần đã có: ${labels.join(', ')}.`;
      }
    } else if (allParts.length > 0) {
      partsLine = `Các phần đã có: ${allParts.join(', ')}.`;
    } else {
      partsLine = `Đã gom ${totalCount}/${maxTotal} mảnh tàn quyển ${group.baseName}.`;
    }

    const consolidatedName = `Bộ Tàn Quyển ${group.baseName} (Đã gom ${totalCount}/${maxTotal} mảnh)`;
    const mergedExtra = extraEffects
      .filter((ef) => !/^Các\s+phần\s+đã\s+có/i.test(ef))
      .join(' ')
      .trim();
    const consolidatedEffect = (
      mergedExtra ? `${partsLine} ${mergedExtra}` : partsLine
    ).slice(0, 260);
    const consolidatedItem: MvuInventoryItem = {
      name: consolidatedName,
      category: 'Bí kíp · Tàn quyển',
      ...(bestQuality ? { quality: bestQuality } : {}),
      quantity: `${totalCount}/${maxTotal} mảnh`,
      effect: consolidatedEffect,
    };

    if (
      group.entries.length > 1 ||
      group.entries[0].item.name !== consolidatedItem.name ||
      group.entries[0].item.quantity !== consolidatedItem.quantity ||
      group.entries[0].item.effect !== consolidatedItem.effect
    ) {
      changed = true;
    }

    finalItems.push(consolidatedItem);
  }

  return { items: finalItems.slice(0, 36), changed };
}

/**
 * Deduplicates and sanitizes inventory fragments/manuals on a single MvuSnapshot.
 */
export function sanitizeMvuSnapshotInventory(
  snapshot: MvuSnapshot,
  currentTurnProse?: string,
): { snapshot: MvuSnapshot; changed: boolean } {
  if (!snapshot || !Array.isArray(snapshot.inventory)) {
    return { snapshot, changed: false };
  }
  const deletedKeys = new Set<string>(snapshot.deletedInventoryKeys || []);
  const res = cleanAndConsolidateMvuInventory(snapshot.inventory, {
    currentTurnProse,
    techniques: snapshot.techniques,
    objectives: snapshot.objectives,
    deletedKeys: deletedKeys.size > 0 ? deletedKeys : undefined,
  });
  if (!res.changed) return { snapshot, changed: false };
  return {
    snapshot: {
      ...snapshot,
      inventory: res.items,
    },
    changed: true,
  };
}

export interface ShowbizTurnsSanitizeContext {
  isShowbiz?: boolean;
  worldGenre?: string;
  defaultLocation?: string;
  mcName?: string;
  player?: PlayerInfo;
  showbizPhone?: ShowbizPhoneState;
  portraits?: CharacterPortrait[];
  companionNpcs?: CompanionNpc[];
  characterStates?: CharacterStateSnapshot[];
  memoryEntries?: MemoryEntry[];
}

const MODERN_SCRUB_GENRES = new Set([
  'showbiz',
  'slice_of_life',
  'urban',
  'different_life',
  'scifi',
  'esports',
  'hong_kong',
  'hunter_jujutsu',
  'apocalypse',
  'pokemon',
  'football',
  'webnovel',
  'tycoon',
  'sandbox_god',
  'beast_tamer',
]);

/**
 * Sanitizes and deduplicates MVU inventory (plus Showbiz friends/stars cleanup and cross-genre leak scrubbing) across all turns in a loaded save/slot.
 */
export function sanitizeTurnsMvuSnapshots(
  turns: Turn[],
  showbizContext?: ShowbizTurnsSanitizeContext,
): {
  turns: Turn[];
  changed: boolean;
} {
  if (!Array.isArray(turns) || turns.length === 0) {
    return { turns, changed: false };
  }
  let lastMvuTurnIdx = -1;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    if (turns[i]?.mvuState) {
      lastMvuTurnIdx = i;
      break;
    }
  }
  const normalizedGenre = String(showbizContext?.worldGenre || '')
    .trim()
    .toLowerCase();
  const isShowbizSave = Boolean(
    showbizContext?.isShowbiz || normalizedGenre === 'showbiz',
  );
  const shouldScrubAncient =
    isShowbizSave || MODERN_SCRUB_GENRES.has(normalizedGenre);

  let anyChanged = false;
  const nextTurns: Turn[] = [];
  for (let idx = 0; idx < turns.length; idx += 1) {
    const turn = turns[idx];
    if (!turn?.mvuState) {
      nextTurns.push(turn);
      continue;
    }
    let working = turn.mvuState;
    let turnChanged = false;

    if (shouldScrubAncient || working.showbiz) {
      const scrubbed = scrubAncientLeaksFromSnapshot(working, {
        isShowbiz: isShowbizSave || Boolean(working.showbiz),
        defaultLocation:
          showbizContext?.defaultLocation ||
          (isShowbizSave ? 'Los Angeles, USA' : undefined),
      });
      if (scrubbed.changed) {
        working = scrubbed.snapshot;
        turnChanged = true;
      }
      if (
        normalizedGenre &&
        normalizedGenre !== 'dong_kinh' &&
        working.dongKinh !== undefined
      ) {
        working = { ...working, dongKinh: undefined };
        delete working.dongKinh;
        turnChanged = true;
      }
    }

    const cleanedInv = sanitizeMvuSnapshotInventory(working, turn.assistant);
    if (cleanedInv.changed) {
      working = cleanedInv.snapshot;
      turnChanged = true;
    }

    if (
      !working.hongKong &&
      !working.esports &&
      !working.hunter &&
      !working.pokemon &&
      !working.football &&
      !working.webnovel &&
      !working.tycoon &&
      !working.sandboxGod &&
      !working.beastTamer &&
      !working.showbiz &&
      !isShowbizSave
    ) {
      const cleanedRealm = reconcileMvuSnapshotJianghuRealm(working);
      if (cleanedRealm.changed && cleanedRealm.snapshot) {
        working = cleanedRealm.snapshot;
        turnChanged = true;
      }
    }

    if (
      !working.showbiz &&
      !working.football &&
      !working.webnovel &&
      !working.tycoon &&
      !working.sandboxGod &&
      !working.beastTamer &&
      !working.pokemon &&
      !working.hongKong &&
      !working.esports &&
      !working.hunter &&
      !working.journal &&
      !working.xianxia &&
      !isShowbizSave
    ) {
      const cleanedPvc = reconcileMvuSnapshotWuxiaPvc(working);
      if (cleanedPvc.changed && cleanedPvc.snapshot) {
        working = cleanedPvc.snapshot;
        turnChanged = true;
      }
    }

    if (working.showbiz || isShowbizSave) {
      const isLatestMvuTurn = idx === lastMvuTurnIdx;
      const turnSliceForSync: Turn[] = [
        ...nextTurns,
        {
          ...turn,
          mvuState: working,
        },
      ];
      const cleanedShowbiz = sanitizeAndSyncShowbizMvuSnapshot({
        snapshot: working,
        mcName:
          showbizContext?.mcName ||
          working.destiny?.name ||
          working.destiny?.title ||
          '',
        player: showbizContext?.player,
        turns: turnSliceForSync,
        ...(isLatestMvuTurn
          ? {
              showbizPhone: showbizContext?.showbizPhone,
              portraits: showbizContext?.portraits,
              companionNpcs: showbizContext?.companionNpcs,
              characterStates: showbizContext?.characterStates,
              memoryEntries: showbizContext?.memoryEntries,
            }
          : {}),
      });
      if (cleanedShowbiz.changed && cleanedShowbiz.snapshot) {
        working = cleanedShowbiz.snapshot;
        turnChanged = true;
      }
    }

    if (!turnChanged) {
      nextTurns.push(turn);
    } else {
      anyChanged = true;
      nextTurns.push({
        ...turn,
        mvuState: working,
      });
    }
  }
  return {
    turns: anyChanged ? nextTurns : turns,
    changed: anyChanged,
  };
}

const FACTION_RELATION_KIND_RE =
  /(?:môn\s*phái|bang\s*hội|thế\s*lực|tông\s*môn|gia\s*tộc|đảo\s*quốc|hải\s*quân|băng\s*hải\s*tặc|tổ\s*chức|triều\s*đình)/i;

function isUnnamedMinorPasserbyRelation(rel: MvuRelationItem): boolean {
  if (rel.isDeceased) return false;
  if (FACTION_RELATION_KIND_RE.test(rel.kind || '')) return false;
  const combined = `${rel.name || ''} ${rel.kind || ''} ${rel.faction || ''} ${rel.statusNote || ''}`;
  if (IMPORTANT_NPC_ROLE_RE.test(combined)) return false;
  const aff = rel.affinity;
  if (typeof aff === 'number' && (aff >= 25 || aff <= -25)) return false;
  // Only match when the NPC's name itself is a generic unnamed extra role (e.g. "Lính gác cổng", "Lão lái đò", "Phu xe", "Tiểu nhị")
  return MINOR_PASSERBY_NPC_RE.test(rel.name || '');
}

function locationsLikelyOverlap(locA?: string, locB?: string): boolean {
  const a = foldForMatch(locA || '');
  const b = foldForMatch(locB || '');
  if (!a || !b) return false;
  if (a.includes(b) || b.includes(a)) return true;
  const splitTokens = (s: string) =>
    s
      .split(/[·\-–—,/()|]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 3);
  const tokensA = splitTokens(a);
  const tokensB = splitTokens(b);
  for (const ta of tokensA) {
    for (const tb of tokensB) {
      if (ta === tb || ta.includes(tb) || tb.includes(ta)) {
        return true;
      }
    }
  }
  return false;
}

function shouldPruneOldMapMinorNpc(
  rel: MvuRelationItem,
  currentLocation: string | undefined,
  currentTurnProse: string,
  omittedByAi: boolean,
): boolean {
  if (!isUnnamedMinorPasserbyRelation(rel)) return false;
  const key = normalizeEntityKey(rel.name);
  if (
    key.length >= 2 &&
    currentTurnProse &&
    foldForMatch(currentTurnProse).includes(key)
  ) {
    return false;
  }
  if (rel.location && currentLocation) {
    if (locationsLikelyOverlap(rel.location, currentLocation)) {
      return false;
    }
    // MC has clearly moved to a different map/location and no longer interacts with this unnamed extra
    return true;
  }
  return omittedByAi;
}

function proseMentionsEntityNearPattern(
  prose: string,
  entityName: string,
  pattern: RegExp,
): boolean {
  const cleanProse = String(prose || '').trim();
  const key = normalizeEntityKey(entityName);
  if (!cleanProse || key.length < 2) return false;
  const foldedProse = foldForMatch(cleanProse);
  let searchFrom = 0;
  while (searchFrom < foldedProse.length) {
    const idx = foldedProse.indexOf(key, searchFrom);
    if (idx < 0) break;
    const winStart = Math.max(0, idx - 140);
    const winEnd = Math.min(cleanProse.length, idx + key.length + 140);
    // Slice on raw prose using approximate offset; check both raw & folded windows
    const rawWindow = cleanProse.slice(winStart, winEnd);
    if (pattern.test(rawWindow)) return true;
    searchFrom = idx + key.length;
  }
  return false;
}

function getMoveStatusRank(status?: string): number {
  const tone = resolveMvuMoveStatusTone(status);
  if (tone === 'learned') return 2;
  if (tone === 'training') return 1;
  return 0;
}

function mergeTechniqueMoveLists(
  prevMoves?: MvuTechniqueMove[],
  nextMoves?: MvuTechniqueMove[],
): MvuTechniqueMove[] | undefined {
  const a = Array.isArray(prevMoves) ? prevMoves : [];
  const b = Array.isArray(nextMoves) ? nextMoves : [];
  if (a.length === 0 && b.length === 0) return undefined;

  const merged: MvuTechniqueMove[] = [];
  const byKey = new Map<string, number>();

  const upsert = (mv: MvuTechniqueMove) => {
    const key = foldForMatch(mv.name);
    if (!key) return;
    const existingIdx = byKey.get(key);
    if (existingIdx === undefined) {
      byKey.set(key, merged.length);
      merged.push({ ...mv });
      return;
    }
    const prev = merged[existingIdx];
    const keepStatus =
      getMoveStatusRank(mv.status) >= getMoveStatusRank(prev.status)
        ? mv.status || prev.status
        : prev.status;
    const prevDesc = (prev.description || '').trim();
    const nextDesc = (mv.description || '').trim();
    const keepDesc =
      nextDesc.length >= prevDesc.length ? nextDesc || prevDesc : prevDesc;
    merged[existingIdx] = {
      name: mv.name || prev.name,
      kind: mv.kind || prev.kind,
      status: keepStatus,
      ...(keepDesc ? { description: keepDesc } : {}),
    };
  };

  for (const mv of a) upsert(mv);
  for (const mv of b) upsert(mv);
  return merged.slice(0, 12);
}

function mergeSingleTechnique(
  prev: MvuTechniqueItem,
  next: MvuTechniqueItem,
): MvuTechniqueItem {
  const mergedMoves = mergeTechniqueMoveLists(prev.moves, next.moves);

  // Preserve layer progress if incoming omitted it
  const layerCurrent =
    typeof next.layerCurrent === 'number'
      ? next.layerCurrent
      : prev.layerCurrent;
  const layerMax =
    typeof next.layerMax === 'number' ? next.layerMax : prev.layerMax;

  // Never accidentally lose fragment count when incoming omits or drops without cause
  const fragmentsMax =
    typeof next.fragmentsMax === 'number'
      ? next.fragmentsMax
      : prev.fragmentsMax;
  let fragmentsCurrent =
    typeof next.fragmentsCurrent === 'number'
      ? next.fragmentsCurrent
      : prev.fragmentsCurrent;
  if (
    typeof prev.fragmentsCurrent === 'number' &&
    typeof fragmentsCurrent === 'number' &&
    fragmentsCurrent < prev.fragmentsCurrent
  ) {
    fragmentsCurrent = prev.fragmentsCurrent;
  }
  const fragmentStage = next.fragmentStage || prev.fragmentStage;

  // Keep higher quality tier label so valid Cổ Phổ / Thần Công isn't downgraded
  const prevQ = (prev.quality || '').trim();
  const nextQ = (next.quality || '').trim();
  let quality = nextQ || prevQ || undefined;
  if (prevQ && nextQ) {
    const prevTier = resolveMvuQualityTier(prevQ).tier;
    const nextTier = resolveMvuQualityTier(nextQ).tier;
    if (qualityTierRank(prevTier) > qualityTierRank(nextTier)) {
      quality = prevQ;
    }
  } else if (prevQ && isLowQualityLabel(nextQ)) {
    quality = prevQ;
  }

  return {
    name: next.name || prev.name,
    ...(next.category || prev.category
      ? { category: next.category || prev.category }
      : {}),
    ...(next.element || prev.element
      ? { element: next.element || prev.element }
      : {}),
    ...(quality ? { quality } : {}),
    mastery: next.mastery || prev.mastery || '',
    ...(typeof layerCurrent === 'number' ? { layerCurrent } : {}),
    ...(typeof layerMax === 'number' ? { layerMax } : {}),
    ...(typeof fragmentsCurrent === 'number' ? { fragmentsCurrent } : {}),
    ...(typeof fragmentsMax === 'number' ? { fragmentsMax } : {}),
    ...(fragmentStage ? { fragmentStage } : {}),
    description: next.description || prev.description || '',
    ...(mergedMoves && mergedMoves.length > 0 ? { moves: mergedMoves } : {}),
  };
}

/**
 * Lossless anti-drop merge for `<mvu_state>`:
 * Preserves valid prior items, fragments, techniques, moves, equipped PVC, and NPCs
 * whenever the AI omits them without a corresponding consumption/loss/removal event in prose.
 * Only inspects turns strictly prior to the current turn in this branch so rollbacks remain intact.
 */
export function mergeMvuSnapshotPreservingHistory(options: {
  incoming: MvuSnapshot;
  previousMvu: MvuSnapshot | null;
  historicalTurns?: Turn[];
  currentTurnProse?: string;
  currentTurnRawAssistant?: string;
  flavor: MvuGenreFlavor;
  lorebook?: WorldLorebookEntry[];
  mcName?: string;
  player?: PlayerInfo;
  showbizPhone?: ShowbizPhoneState;
  portraits?: CharacterPortrait[];
  companionNpcs?: CompanionNpc[];
  characterStates?: CharacterStateSnapshot[];
  memoryEntries?: MemoryEntry[];
  pokemonStarter?: PokemonStarterProfile;
}): MvuSnapshot {
  const {
    incoming,
    previousMvu,
    historicalTurns = [],
    currentTurnProse = '',
    currentTurnRawAssistant = '',
    flavor,
    lorebook,
    mcName,
    player,
    showbizPhone,
    portraits,
    companionNpcs,
    characterStates,
    memoryEntries,
    pokemonStarter,
  } = options;

  const finalizeShowbizSnapshot = (snap: MvuSnapshot): MvuSnapshot => {
    const scrubbedSnap = scrubAncientLeaksFromSnapshot(snap, {
      isShowbiz: true,
      defaultLocation: 'Los Angeles, USA',
    }).snapshot;
    const turnsWithCurrent =
      currentTurnProse.trim() || currentTurnRawAssistant.trim()
        ? [
            ...historicalTurns,
            {
              id: '_mvu_cur_turn_',
              user: '',
              assistant: currentTurnProse,
              ...(currentTurnRawAssistant.trim()
                ? { rawAssistant: currentTurnRawAssistant }
                : {}),
              createdAt: Date.now(),
            } as Turn,
          ]
        : historicalTurns;
    return (
      sanitizeAndSyncShowbizMvuSnapshot({
        snapshot: scrubbedSnap,
        mcName:
          mcName ||
          scrubbedSnap.destiny?.name ||
          scrubbedSnap.destiny?.title ||
          player?.name ||
          '',
        player,
        showbizPhone,
        turns: turnsWithCurrent,
        portraits,
        companionNpcs,
        characterStates,
        memoryEntries,
      }).snapshot || scrubbedSnap
    );
  };

  const basePrev = previousMvu;
  if (!basePrev) {
    if (flavor === 'showbiz') {
      return finalizeShowbizSnapshot(incoming);
    }
    if (flavor === 'pokemon' && pokemonStarter && historicalTurns.length === 0) {
      const baseMeta =
        incoming.pokemon || buildStarterPokemonMetaFromProfile(pokemonStarter);
      const syncedMeta = enforceStarterPokemonLevelOnInitialMeta(
        baseMeta,
        pokemonStarter,
      );
      return syncedMeta ? { ...incoming, pokemon: syncedMeta } : incoming;
    }
    if (flavor === 'tycoon') {
      return incoming.tycoon
        ? syncTycoonSnapshotFromMeta(
            incoming.tycoon,
            incoming,
            mcName || incoming.destiny?.name,
          )
        : incoming;
    }
    if (flavor === 'sandbox_god') {
      return incoming.sandboxGod
        ? syncSandboxGodSnapshotFromMeta(
            incoming.sandboxGod,
            incoming,
            mcName || incoming.destiny?.name,
          )
        : incoming;
    }
    if (flavor === 'beast_tamer') {
      return incoming.beastTamer
        ? syncBeastTamerSnapshotFromMeta(
            incoming.beastTamer,
            incoming,
            mcName || incoming.destiny?.name,
          )
        : incoming;
    }
    if (
      flavor === 'football' ||
      flavor === 'webnovel' ||
      flavor === 'hong_kong' ||
      flavor === 'esports' ||
      flavor === 'hunter_jujutsu' ||
      flavor === 'court_intrigue' ||
      flavor === 'dong_kinh' ||
      flavor === 'different_life' ||
      flavor === 'cyberpunk' ||
      flavor === 'modern_life' ||
      flavor === 'western_fantasy'
    ) {
      return incoming;
    }
    return (
      reconcileMvuSnapshotTechniquesWithLorebook(incoming, flavor, lorebook)
        .snapshot || incoming
    );
  }

  // 1. Destiny: preserve non-empty prior fields if incoming left them blank
  const mergedDestiny = {
    name: incoming.destiny.name || basePrev.destiny.name,
    title: incoming.destiny.title || basePrev.destiny.title,
    titleTier: incoming.destiny.titleTier || basePrev.destiny.titleTier,
    realm: incoming.destiny.realm || basePrev.destiny.realm,
    aptitude: incoming.destiny.aptitude || basePrev.destiny.aptitude,
    bodyStatus: incoming.destiny.bodyStatus || basePrev.destiny.bodyStatus,
    faction: incoming.destiny.faction || basePrev.destiny.faction,
    factionAlignment:
      incoming.destiny.factionAlignment || basePrev.destiny.factionAlignment,
    guild: incoming.destiny.guild || basePrev.destiny.guild,
    fortune: incoming.destiny.fortune || basePrev.destiny.fortune,
    location: incoming.destiny.location || basePrev.destiny.location,
  };

  // 2. Vitals: preserve prior vitals fields when omitted
  const mergedVitals =
    incoming.vitals || basePrev.vitals
      ? {
          hp: incoming.vitals?.hp || basePrev.vitals?.hp,
          qi: incoming.vitals?.qi || basePrev.vitals?.qi,
          condition: incoming.vitals?.condition || basePrev.vitals?.condition,
          currency: incoming.vitals?.currency || basePrev.vitals?.currency,
          reputation:
            incoming.vitals?.reputation || basePrev.vitals?.reputation,
        }
      : undefined;

  // 3. Equipment (5 PVC slots): keep equipped item if incoming cleared it without unequipping to inventory or losing in prose
  const incomingInvKeys = new Set(
    (incoming.inventory || []).map((it) => normalizeEntityKey(it.name)),
  );
  const mergedEquipment: MvuEquipmentLoadout = {
    ...(incoming.equipment || {}),
  };
  if (basePrev.equipment) {
    for (const slotKey of MVU_EQUIPMENT_SLOT_KEYS) {
      const prevEq = basePrev.equipment[slotKey];
      const nextEq = mergedEquipment[slotKey];
      if (!nextEq && prevEq?.name) {
        const eqKey = normalizeEntityKey(prevEq.name);
        const movedToBag = incomingInvKeys.has(eqKey);
        const removedInProse = proseMentionsEntityNearPattern(
          currentTurnProse,
          prevEq.name,
          ITEM_REMOVAL_VERB_RE,
        );
        if (!movedToBag && !removedInProse) {
          mergedEquipment[slotKey] = prevEq;
        }
      } else if (
        nextEq?.name &&
        prevEq?.name &&
        normalizeEntityKey(nextEq.name) === normalizeEntityKey(prevEq.name)
      ) {
        // Carry over PVC stats/passives/durability if incoming update omitted them
        mergedEquipment[slotKey] = {
          ...prevEq,
          ...nextEq,
          pvcTier: nextEq.pvcTier || prevEq.pvcTier,
          statBonuses: nextEq.statBonuses || prevEq.statBonuses,
          combatBonuses: nextEq.combatBonuses || prevEq.combatBonuses,
          passives:
            nextEq.passives && nextEq.passives.length > 0
              ? nextEq.passives
              : prevEq.passives,
          durability: nextEq.durability || prevEq.durability,
          tearResistant: nextEq.tearResistant ?? prevEq.tearResistant,
        };
      }
    }
  }
  const hasAnyEquipment = MVU_EQUIPMENT_SLOT_KEYS.some((k) =>
    Boolean(mergedEquipment[k]?.name),
  );

  // 4. Techniques: merge previous + incoming (never drop valid learned techniques or moves)
  const techMap = new Map<string, MvuTechniqueItem>();
  const techOrder: string[] = [];
  const upsertTech = (t: MvuTechniqueItem, fromPrev: boolean) => {
    const k = normalizeEntityKey(t.name);
    if (!k) return;
    const existing = techMap.get(k);
    if (!existing) {
      techMap.set(k, t);
      techOrder.push(k);
      return;
    }
    techMap.set(
      k,
      fromPrev
        ? mergeSingleTechnique(t, existing)
        : mergeSingleTechnique(existing, t),
    );
  };

  for (const t of incoming.techniques || []) upsertTech(t, false);
  for (const t of basePrev.techniques || []) {
    const k = normalizeEntityKey(t.name);
    if (!k) continue;
    if (techMap.has(k)) {
      techMap.set(k, mergeSingleTechnique(t, techMap.get(k)!));
    } else if (
      !proseMentionsEntityNearPattern(
        currentTurnProse,
        t.name,
        TECHNIQUE_REMOVAL_VERB_RE,
      )
    ) {
      techMap.set(k, t);
      techOrder.push(k);
    }
  }

  // Also recover any historical branch techniques that were silently dropped in an earlier turn without removal in prose
  if (historicalTurns.length > 1) {
    for (let i = 0; i < historicalTurns.length; i += 1) {
      const snap =
        historicalTurns[i]?.mvuState ||
        extractMvuStateFromText(historicalTurns[i]?.rawAssistant || '');
      if (!snap?.techniques?.length) continue;
      for (const oldTech of snap.techniques) {
        const k = normalizeEntityKey(oldTech.name);
        if (!k || techMap.has(k)) continue;
        // Verify no subsequent turn in this branch removed/abolished it
        let removedLater = proseMentionsEntityNearPattern(
          currentTurnProse,
          oldTech.name,
          TECHNIQUE_REMOVAL_VERB_RE,
        );
        if (!removedLater) {
          for (let j = i + 1; j < historicalTurns.length; j += 1) {
            const laterProse = historicalTurns[j]?.assistant || '';
            if (
              proseMentionsEntityNearPattern(
                laterProse,
                oldTech.name,
                TECHNIQUE_REMOVAL_VERB_RE,
              )
            ) {
              removedLater = true;
              break;
            }
          }
        }
        if (!removedLater && techOrder.length < 28) {
          techMap.set(k, oldTech);
          techOrder.push(k);
        }
      }
    }
  }
  const mergedTechniques = techOrder
    .map((k) => techMap.get(k)!)
    .slice(0, 28);

  const deletedInvSet = new Set<string>(basePrev.deletedInventoryKeys || []);
  const deletedRelSet = new Set<string>(basePrev.deletedRelationKeys || []);

  // 5. Inventory: preserve items from previousMvu (and unconsumed persistent collectibles from earlier branch turns),
  // auto-merge martial-art fragments into 1 consolidated bundle, and auto-clean empty/junk/discarded items.
  const equippedKeys = new Set(
    MVU_EQUIPMENT_SLOT_KEYS.map((k) =>
      mergedEquipment[k]?.name
        ? normalizeEntityKey(mergedEquipment[k]!.name)
        : '',
    ).filter(Boolean),
  );
  const learnedTechKeys = new Set(techOrder);

  const rawMergedInventory: MvuInventoryItem[] = [];
  const rawInvSeen = new Set<string>();

  const pushInvCandidate = (it: MvuInventoryItem) => {
    const k = normalizeEntityKey(it.name);
    if (!k || deletedInvSet.has(k)) return;
    const fragBaseKey = extractMartialFragmentBaseKey(it);
    if (fragBaseKey && deletedInvSet.has(fragBaseKey)) return;
    if (isEmptyOrJunkInventoryItem(it, currentTurnProse)) return;
    if (!fragBaseKey && rawInvSeen.has(k)) return;
    rawInvSeen.add(k);
    rawMergedInventory.push(it);
  };

  for (const it of incoming.inventory || []) {
    pushInvCandidate(it);
  }

  for (const prevItem of basePrev.inventory || []) {
    const k = normalizeEntityKey(prevItem.name);
    if (!k || deletedInvSet.has(k)) continue;
    const fragBaseKey = extractMartialFragmentBaseKey(prevItem);
    if (fragBaseKey && deletedInvSet.has(fragBaseKey)) continue;
    if (!fragBaseKey && rawInvSeen.has(k)) continue;
    // Allow removal if it was equipped into PVC, learned into techniques, empty/junk, or explicitly consumed/lost in current turn prose
    const wasEquipped = equippedKeys.has(k);
    const wasLearnedAsTech =
      learnedTechKeys.has(k) &&
      proseMentionsEntityNearPattern(
        currentTurnProse,
        prevItem.name,
        /(?:lĩnh\s*ngộ|học\s*(?:được|thành)|tu\s*luyện|ghép\s*đủ|hợp\s*thành|luyện\s*thành|dùng\s*hết|tiêu\s*hao)/i,
      );
    const removedInProse = proseMentionsEntityNearPattern(
      currentTurnProse,
      prevItem.name,
      ITEM_REMOVAL_VERB_RE,
    );
    if (
      !wasEquipped &&
      !wasLearnedAsTech &&
      !removedInProse &&
      !isEmptyOrJunkInventoryItem(prevItem, currentTurnProse) &&
      rawMergedInventory.length < 48
    ) {
      pushInvCandidate(prevItem);
    }
  }

  // Safely recover persistent manuals/scrolls/fragments/treasures from earlier branch MVU snapshots if silently dropped earlier
  if (historicalTurns.length > 1) {
    for (let i = 0; i < historicalTurns.length; i += 1) {
      const snap =
        historicalTurns[i]?.mvuState ||
        extractMvuStateFromText(historicalTurns[i]?.rawAssistant || '');
      if (!snap?.inventory?.length) continue;
      for (const oldItem of snap.inventory) {
        const k = normalizeEntityKey(oldItem.name);
        if (!k || deletedInvSet.has(k) || equippedKeys.has(k)) continue;
        const fragBaseKey = extractMartialFragmentBaseKey(oldItem);
        if (fragBaseKey && deletedInvSet.has(fragBaseKey)) continue;
        if (!fragBaseKey && rawInvSeen.has(k)) continue;
        if (isEmptyOrJunkInventoryItem(oldItem, currentTurnProse)) continue;
        const descriptor = `${oldItem.name} ${oldItem.category || ''} ${oldItem.effect || ''}`;
        if (!PERSISTENT_COLLECTIBLE_RE.test(descriptor)) continue;
        if (learnedTechKeys.has(k)) continue;

        let removedLater = proseMentionsEntityNearPattern(
          currentTurnProse,
          oldItem.name,
          ITEM_REMOVAL_VERB_RE,
        );
        if (!removedLater) {
          for (let j = i + 1; j < historicalTurns.length; j += 1) {
            const laterProse = historicalTurns[j]?.assistant || '';
            if (
              proseMentionsEntityNearPattern(
                laterProse,
                oldItem.name,
                ITEM_REMOVAL_VERB_RE,
              )
            ) {
              removedLater = true;
              break;
            }
          }
        }
        if (!removedLater && rawMergedInventory.length < 48) {
          pushInvCandidate(oldItem);
        }
      }
    }
  }

  const mergedInventory = cleanAndConsolidateMvuInventory(rawMergedInventory, {
    currentTurnProse,
    techniques: mergedTechniques,
    deletedKeys: deletedInvSet,
  }).items;

  // 6. Relations: keep ALL named characters, masters, factions, love interests & sworn enemies with NO hard cap;
  // only auto-prune unnamed minor passerby extras from old maps after MC leaves their area & stops interacting.
  const relMap = new Map<string, MvuRelationItem>();
  const relOrder: string[] = [];
  for (const r of incoming.relations || []) {
    const k = normalizeEntityKey(r.name);
    if (!k || deletedRelSet.has(k)) continue;
    if (
      shouldPruneOldMapMinorNpc(r, mergedDestiny.location, currentTurnProse, false)
    ) {
      continue;
    }
    if (!relMap.has(k)) {
      relMap.set(k, r);
      relOrder.push(k);
    }
  }
  for (const prevRel of basePrev.relations || []) {
    const k = normalizeEntityKey(prevRel.name);
    if (!k || deletedRelSet.has(k)) continue;
    const existing = relMap.get(k);
    if (!existing) {
      // Only skip unnamed minor passerby NPCs from old maps once MC left that area & stopped interacting
      if (
        shouldPruneOldMapMinorNpc(
          prevRel,
          mergedDestiny.location,
          currentTurnProse,
          true,
        )
      ) {
        continue;
      }
      relMap.set(k, prevRel);
      relOrder.push(k);
      continue;
    }
    const resurrectedInProse =
      prevRel.isDeceased &&
      proseMentionsEntityNearPattern(
        currentTurnProse,
        prevRel.name,
        /(?:hồi\s*sinh|sống\s*lại|giả\s*chết|còn\s*sống)/i,
      );
    relMap.set(k, {
      ...prevRel,
      ...existing,
      faction: existing.faction || prevRel.faction,
      realm: existing.realm || prevRel.realm,
      location: existing.location || prevRel.location,
      attitude: existing.attitude || prevRel.attitude,
      affinity:
        typeof existing.affinity === 'number'
          ? existing.affinity
          : prevRel.affinity,
      statusNote: existing.statusNote || prevRel.statusNote,
      isDeceased:
        existing.isDeceased || (Boolean(prevRel.isDeceased) && !resurrectedInProse)
          ? true
          : undefined,
    });
  }
  const mergedRelations = relOrder.map((k) => relMap.get(k)!);

  // 7. Objectives & Rumors: preserve active items if incoming returned empty unexpectedly
  const mergedObjectives =
    incoming.objectives && incoming.objectives.length > 0
      ? incoming.objectives
      : (basePrev.objectives || []).filter((o) => o.status !== 'completed' && o.status !== 'failed').slice(0, 5);

  const mergedRumors =
    incoming.rumors && incoming.rumors.length > 0
      ? incoming.rumors
      : basePrev.rumors;

  const carriedDeletedInv = Array.from(deletedInvSet).slice(-60);
  const carriedDeletedRel = Array.from(deletedRelSet).slice(-60);

  const mergedJournal: MvuOnePieceJournalMeta | undefined =
    incoming.journal || basePrev.journal
      ? {
          storyDate: incoming.journal?.storyDate || basePrev.journal?.storyDate,
          weather: incoming.journal?.weather || basePrev.journal?.weather,
          headline: incoming.journal?.headline || basePrev.journal?.headline,
          wantedStamp: incoming.journal?.wantedStamp || basePrev.journal?.wantedStamp,
          bounty: incoming.journal?.bounty || basePrev.journal?.bounty,
          crewRole: incoming.journal?.crewRole || basePrev.journal?.crewRole,
          devilFruit:
            incoming.journal?.devilFruit || basePrev.journal?.devilFruit
              ? {
                  name:
                    incoming.journal?.devilFruit?.name ||
                    basePrev.journal?.devilFruit?.name,
                  type:
                    incoming.journal?.devilFruit?.type ||
                    basePrev.journal?.devilFruit?.type,
                  masteryPct:
                    incoming.journal?.devilFruit?.masteryPct ??
                    basePrev.journal?.devilFruit?.masteryPct,
                  note:
                    incoming.journal?.devilFruit?.note ||
                    basePrev.journal?.devilFruit?.note,
                }
              : undefined,
          haki:
            incoming.journal?.haki || basePrev.journal?.haki
              ? {
                  armament:
                    incoming.journal?.haki?.armament ||
                    basePrev.journal?.haki?.armament,
                  observation:
                    incoming.journal?.haki?.observation ||
                    basePrev.journal?.haki?.observation,
                  conqueror:
                    incoming.journal?.haki?.conqueror ||
                    basePrev.journal?.haki?.conqueror,
                }
              : undefined,
          physicalStats:
            incoming.journal?.physicalStats || basePrev.journal?.physicalStats
              ? {
                  strength:
                    incoming.journal?.physicalStats?.strength ||
                    basePrev.journal?.physicalStats?.strength,
                  speed:
                    incoming.journal?.physicalStats?.speed ||
                    basePrev.journal?.physicalStats?.speed,
                  endurance:
                    incoming.journal?.physicalStats?.endurance ||
                    basePrev.journal?.physicalStats?.endurance,
                  intelligence:
                    incoming.journal?.physicalStats?.intelligence ||
                    basePrev.journal?.physicalStats?.intelligence,
                }
              : undefined,
        }
      : undefined;

  const mergedXianxia: MvuXianxiaMeta | undefined =
    incoming.xianxia || basePrev.xianxia
      ? (() => {
          const incX = incoming.xianxia;
          const prevX = basePrev.xianxia;
          const incSp = incX?.systemPanel;
          const prevSp = prevX?.systemPanel;
          const mergedSystemPanel: MvuXianxiaSystemPanel | undefined =
            incSp || prevSp
              ? {
                  active:
                    incSp?.active !== undefined
                      ? incSp.active
                      : prevSp?.active,
                  systemName: incSp?.systemName || prevSp?.systemName,
                  level: incSp?.level || prevSp?.level,
                  points:
                    incSp?.points !== undefined ? incSp.points : prevSp?.points,
                  gachaTickets:
                    incSp?.gachaTickets !== undefined
                      ? incSp.gachaTickets
                      : prevSp?.gachaTickets,
                  hostNote: incSp?.hostNote || prevSp?.hostNote,
                  quests:
                    incSp?.quests && incSp.quests.length > 0
                      ? incSp.quests
                      : prevSp?.quests,
                  shop:
                    incSp?.shop && incSp.shop.length > 0
                      ? incSp.shop
                      : prevSp?.shop,
                  storage:
                    incSp?.storage !== undefined
                      ? incSp.storage
                      : prevSp?.storage,
                }
              : undefined;

          return {
            eraDate: incX?.eraDate || prevX?.eraDate,
            lifespanCurrent: incX?.lifespanCurrent ?? prevX?.lifespanCurrent,
            lifespanMax: incX?.lifespanMax ?? prevX?.lifespanMax,
            lifespanLabel: incX?.lifespanLabel || prevX?.lifespanLabel,
            spiritSense: incX?.spiritSense || prevX?.spiritSense,
            spiritRoot: incX?.spiritRoot || prevX?.spiritRoot,
            physique: incX?.physique || prevX?.physique,
            heavenlyFlame: incX?.heavenlyFlame || prevX?.heavenlyFlame,
            heavenlyRank: incX?.heavenlyRank || prevX?.heavenlyRank,
            ...(mergedSystemPanel ? { systemPanel: mergedSystemPanel } : {}),
          };
        })()
      : undefined;

  const mergedShowbiz: MvuShowbizMeta | undefined =
    incoming.showbiz || basePrev.showbiz
      ? (() => {
          const incS = incoming.showbiz;
          const prevS = basePrev.showbiz;
          const mergeByName = <T extends { name?: string; title?: string }>(
            prevArr?: T[],
            incArr?: T[],
          ): T[] | undefined => {
            const map = new Map<string, T>();
            const order: string[] = [];
            for (const item of prevArr || []) {
              const k = normalizeMvuEntityKey(item.name || item.title || '');
              if (!k) continue;
              map.set(k, item);
              order.push(k);
            }
            for (const item of incArr || []) {
              const k = normalizeMvuEntityKey(item.name || item.title || '');
              if (!k) continue;
              const old = map.get(k);
              if (!old) {
                map.set(k, item);
                order.push(k);
              } else {
                map.set(k, { ...old, ...item });
              }
            }
            const out = order.map((k) => map.get(k)!).filter(Boolean);
            return out.length > 0 ? out : undefined;
          };

          const mergedCompany: MvuShowbizCompany | undefined =
            incS?.company || prevS?.company
              ? {
                  name: incS?.company?.name || prevS?.company?.name,
                  level: incS?.company?.level || prevS?.company?.level,
                  capital: incS?.company?.capital || prevS?.company?.capital,
                  revenue: incS?.company?.revenue || prevS?.company?.revenue,
                  artists: mergeByName(
                    prevS?.company?.artists,
                    incS?.company?.artists,
                  ),
                  projects: mergeByName(
                    prevS?.company?.projects,
                    incS?.company?.projects,
                  ),
                }
              : undefined;

          const rawMergedLookbook = mergeByName(
            sanitizeShowbizLookbookItems(prevS?.fashionBrand?.lookbook),
            sanitizeShowbizLookbookItems(incS?.fashionBrand?.lookbook),
          );
          const mergedLookbook = rawMergedLookbook
            ? sanitizeShowbizLookbookItems(rawMergedLookbook)
            : undefined;
          const mergedBrand: MvuShowbizBrand | undefined =
            incS?.fashionBrand || prevS?.fashionBrand
              ? {
                  name: incS?.fashionBrand?.name || prevS?.fashionBrand?.name,
                  style: incS?.fashionBrand?.style || prevS?.fashionBrand?.style,
                  revenue:
                    incS?.fashionBrand?.revenue || prevS?.fashionBrand?.revenue,
                  soldOutRate:
                    incS?.fashionBrand?.soldOutRate ||
                    prevS?.fashionBrand?.soldOutRate,
                  ...(mergedLookbook && mergedLookbook.length > 0
                    ? { lookbook: mergedLookbook }
                    : {}),
                }
              : undefined;

          const mergedFamily: MvuShowbizFamily | undefined =
            incS?.family || prevS?.family
              ? {
                  maritalStatus:
                    incS?.family?.maritalStatus || prevS?.family?.maritalStatus,
                  spouse:
                    incS?.family?.spouse !== undefined
                      ? incS.family.spouse
                      : prevS?.family?.spouse,
                  children: mergeByName(
                    prevS?.family?.children,
                    incS?.family?.children,
                  ),
                  relatives: mergeByName(
                    prevS?.family?.relatives,
                    incS?.family?.relatives,
                  ),
                }
              : undefined;

          const mergedFandom: MvuShowbizFandom | undefined =
            incS?.fandom || prevS?.fandom
              ? {
                  fandomName:
                    incS?.fandom?.fandomName || prevS?.fandom?.fandomName,
                  totalFansLabel:
                    incS?.fandom?.totalFansLabel || prevS?.fandom?.totalFansLabel,
                  loyaltyScore:
                    incS?.fandom?.loyaltyScore !== undefined
                      ? incS.fandom.loyaltyScore
                      : prevS?.fandom?.loyaltyScore,
                  loyaltyLabel:
                    incS?.fandom?.loyaltyLabel || prevS?.fandom?.loyaltyLabel,
                  vibeNote: incS?.fandom?.vibeNote || prevS?.fandom?.vibeNote,
                  platforms: (() => {
                    const pMap = new Map<string, MvuShowbizFandomPlatform>();
                    for (const p of prevS?.fandom?.platforms || []) {
                      pMap.set(normalizeMvuEntityKey(p.platform), p);
                    }
                    for (const p of incS?.fandom?.platforms || []) {
                      pMap.set(normalizeMvuEntityKey(p.platform), p);
                    }
                    const out = Array.from(pMap.values());
                    return out.length > 0 ? out : undefined;
                  })(),
                  campaigns: mergeByName(
                    prevS?.fandom?.campaigns,
                    incS?.fandom?.campaigns,
                  ),
                }
              : undefined;

          return {
            storyDate: incS?.storyDate || prevS?.storyDate,
            schedule: incS?.schedule || prevS?.schedule,
            headline: incS?.headline || prevS?.headline,
            stageName: incS?.stageName || prevS?.stageName,
            roles:
              incS?.roles && incS.roles.length > 0 ? incS.roles : prevS?.roles,
            starTier: incS?.starTier || prevS?.starTier,
            cashLabel: incS?.cashLabel || prevS?.cashLabel,
            netWorthLabel: incS?.netWorthLabel || prevS?.netWorthLabel,
            fansLabel: incS?.fansLabel || prevS?.fansLabel,
            agency: incS?.agency || prevS?.agency,
            inspiration: incS?.inspiration || prevS?.inspiration,
            heat: incS?.heat || prevS?.heat,
            pressureNote: incS?.pressureNote || prevS?.pressureNote,
            skills: mergeByName(prevS?.skills, incS?.skills),
            releases: mergeByName(prevS?.releases, incS?.releases),
            contracts: mergeByName(prevS?.contracts, incS?.contracts),
            ...(mergedCompany ? { company: mergedCompany } : {}),
            ...(mergedBrand ? { fashionBrand: mergedBrand } : {}),
            assets: mergeByName(prevS?.assets, incS?.assets),
            ...(mergedFamily ? { family: mergedFamily } : {}),
            hotSearch:
              incS?.hotSearch && incS.hotSearch.length > 0
                ? incS.hotSearch
                : prevS?.hotSearch,
            charts:
              incS?.charts && incS.charts.length > 0
                ? incS.charts
                : prevS?.charts,
            regionalStars: mergeByName(
              prevS?.regionalStars,
              incS?.regionalStars,
            ),
            ...(mergedFandom ? { fandom: mergedFandom } : {}),
          };
        })()
      : undefined;

  const mergedPortraitImage =
    incoming.portraitImage !== undefined
      ? incoming.portraitImage
      : basePrev.portraitImage;

  const mergedPokemon = mergeMvuPokemonMeta(basePrev.pokemon, incoming.pokemon);
  const mergedHongKong = mergeMvuHongKongMeta(basePrev.hongKong, incoming.hongKong);
  const mergedEsports = mergeMvuEsportsMeta(basePrev.esports, incoming.esports);
  const mergedHunter = mergeMvuHunterMeta(basePrev.hunter, incoming.hunter);
  const mergedCourt = mergeMvuCourtMeta(basePrev.court, incoming.court);
  const mergedApocalypse = mergeMvuApocalypseMeta(
    basePrev.apocalypse,
    incoming.apocalypse,
  );
  const mergedDouluo = mergeMvuDouluoMeta(basePrev.douluo, incoming.douluo);
  const mergedDongKinh = mergeMvuDongKinhMeta(basePrev.dongKinh, incoming.dongKinh);
  const mergedDifferentLife = mergeMvuDifferentLifeMeta(
    basePrev.differentLife,
    incoming.differentLife,
  );
  const mergedCyberpunk = mergeMvuCyberpunkMeta(
    basePrev.cyberpunk,
    incoming.cyberpunk,
  );
  const mergedFootball = mergeMvuFootballMeta(
    basePrev.football,
    incoming.football,
    { hudText: currentTurnRawAssistant || currentTurnProse },
  );
  const mergedWebnovel = mergeMvuWebnovelMeta(
    basePrev.webnovel,
    incoming.webnovel,
  );
  const mergedTycoon = mergeMvuTycoonMeta(basePrev.tycoon, incoming.tycoon);
  const mergedSandboxGod = mergeMvuSandboxGodMeta(
    basePrev.sandboxGod,
    incoming.sandboxGod,
  );
  const mergedBeastTamer = mergeMvuBeastTamerMeta(
    basePrev.beastTamer,
    incoming.beastTamer,
  );
  const mergedModernLife = mergeMvuModernLifeMeta(
    basePrev.modernLife,
    incoming.modernLife,
  );
  const mergedFantasy = mergeMvuFantasyMeta(
    basePrev.fantasy,
    incoming.fantasy,
  );

  const combinedSnapshot: MvuSnapshot =
    flavor === 'showbiz'
      ? {
          destiny: mergedDestiny,
          ...(mergedVitals ? { vitals: mergedVitals } : {}),
          techniques: mergedTechniques,
          inventory: mergedInventory,
          relations: mergedRelations,
          ...(mergedObjectives && mergedObjectives.length > 0
            ? { objectives: mergedObjectives }
            : {}),
          ...(mergedRumors && mergedRumors.length > 0
            ? { rumors: mergedRumors }
            : {}),
          ...(mergedShowbiz ? { showbiz: mergedShowbiz } : {}),
          ...(mergedPortraitImage ? { portraitImage: mergedPortraitImage } : {}),
          ...(carriedDeletedInv.length > 0
            ? { deletedInventoryKeys: carriedDeletedInv }
            : {}),
          ...(carriedDeletedRel.length > 0
            ? { deletedRelationKeys: carriedDeletedRel }
            : {}),
        }
      : {
          destiny: mergedDestiny,
          ...(mergedVitals ? { vitals: mergedVitals } : {}),
          ...(hasAnyEquipment ? { equipment: mergedEquipment } : {}),
          techniques: mergedTechniques,
          inventory: mergedInventory,
          relations: mergedRelations,
          ...(mergedObjectives && mergedObjectives.length > 0
            ? { objectives: mergedObjectives }
            : {}),
          ...(mergedRumors && mergedRumors.length > 0
            ? { rumors: mergedRumors }
            : {}),
          ...(mergedJournal ? { journal: mergedJournal } : {}),
          ...(mergedXianxia ? { xianxia: mergedXianxia } : {}),
          ...(mergedShowbiz ? { showbiz: mergedShowbiz } : {}),
          ...(mergedFootball ? { football: mergedFootball } : {}),
          ...(mergedWebnovel ? { webnovel: mergedWebnovel } : {}),
          ...(mergedTycoon ? { tycoon: mergedTycoon } : {}),
          ...(mergedSandboxGod ? { sandboxGod: mergedSandboxGod } : {}),
          ...(mergedBeastTamer ? { beastTamer: mergedBeastTamer } : {}),
          ...(mergedPokemon ? { pokemon: mergedPokemon } : {}),
          ...(mergedHongKong ? { hongKong: mergedHongKong } : {}),
          ...(mergedEsports ? { esports: mergedEsports } : {}),
          ...(mergedHunter ? { hunter: mergedHunter } : {}),
          ...(mergedCourt ? { court: mergedCourt } : {}),
          ...(mergedApocalypse ? { apocalypse: mergedApocalypse } : {}),
          ...(mergedDouluo ? { douluo: mergedDouluo } : {}),
          ...(mergedDongKinh ? { dongKinh: mergedDongKinh } : {}),
          ...(mergedDifferentLife
            ? { differentLife: mergedDifferentLife }
            : {}),
          ...(mergedCyberpunk ? { cyberpunk: mergedCyberpunk } : {}),
          ...(mergedModernLife ? { modernLife: mergedModernLife } : {}),
          ...(mergedFantasy ? { fantasy: mergedFantasy } : {}),
          ...(mergedPortraitImage ? { portraitImage: mergedPortraitImage } : {}),
          ...(carriedDeletedInv.length > 0
            ? { deletedInventoryKeys: carriedDeletedInv }
            : {}),
          ...(carriedDeletedRel.length > 0
            ? { deletedRelationKeys: carriedDeletedRel }
            : {}),
        };

  if (flavor === 'showbiz') {
    return finalizeShowbizSnapshot(combinedSnapshot);
  }
  if (flavor === 'beast_tamer' && mergedBeastTamer) {
    return syncBeastTamerSnapshotFromMeta(
      mergedBeastTamer,
      combinedSnapshot,
      mcName || combinedSnapshot.destiny.name,
    );
  }
  if (flavor === 'sandbox_god' && mergedSandboxGod) {
    return syncSandboxGodSnapshotFromMeta(
      mergedSandboxGod,
      combinedSnapshot,
      mcName || combinedSnapshot.destiny.name,
    );
  }
  if (flavor === 'tycoon' && mergedTycoon) {
    return syncTycoonSnapshotFromMeta(
      mergedTycoon,
      combinedSnapshot,
      mcName || combinedSnapshot.destiny.name,
    );
  }
  if (flavor === 'webnovel' && mergedWebnovel) {
    return syncWebnovelSnapshotFromMeta(
      mergedWebnovel,
      combinedSnapshot,
      mcName || combinedSnapshot.destiny.name,
    );
  }
  if (flavor === 'different_life' && mergedDifferentLife) {
    return syncDifferentLifeSnapshotFromMeta(
      mergedDifferentLife,
      combinedSnapshot,
      mcName || combinedSnapshot.destiny.name,
    );
  }
  if (flavor === 'cyberpunk' && mergedCyberpunk) {
    return syncCyberpunkSnapshotFromMeta(
      mergedCyberpunk,
      combinedSnapshot,
      mcName || combinedSnapshot.destiny.name,
    );
  }
  if (flavor === 'dong_kinh' && mergedDongKinh) {
    return syncDongKinhSnapshotFromMeta(
      mergedDongKinh,
      combinedSnapshot,
      mcName || combinedSnapshot.destiny.name,
    );
  }
  if (flavor === 'football') {
    if (mergedFootball) {
      const syncedCash =
        mergedFootball.cashBalance ??
        computeDefaultFootballCashBalance(mergedFootball.weeklyWageEurK);
      return {
        ...combinedSnapshot,
        destiny: {
          ...combinedSnapshot.destiny,
          realm: `OVR ${mergedFootball.ovr} · POT ${mergedFootball.potential}`,
        },
        vitals: {
          ...(combinedSnapshot.vitals || { hp: { current: 100, max: 100 } }),
          currency: `Số dư ${formatFootballCashEur(syncedCash)} · ${formatFootballWageEurK(mergedFootball.weeklyWageEurK)}`,
        },
      };
    }
    return combinedSnapshot;
  }
  if (
    flavor === 'beast_tamer' ||
    flavor === 'sandbox_god' ||
    flavor === 'tycoon' ||
    flavor === 'webnovel' ||
    flavor === 'pokemon' ||
    flavor === 'hong_kong' ||
    flavor === 'esports' ||
    flavor === 'hunter_jujutsu' ||
    flavor === 'court_intrigue' ||
    flavor === 'dong_kinh' ||
    flavor === 'different_life' ||
    flavor === 'cyberpunk' ||
    flavor === 'apocalypse' ||
    flavor === 'douluo' ||
    flavor === 'modern_life' ||
    flavor === 'western_fantasy'
  ) {
    return combinedSnapshot;
  }

  return (
    reconcileMvuSnapshotTechniquesWithLorebook(combinedSnapshot, flavor, lorebook)
      .snapshot || combinedSnapshot
  );
}

/**
 * Scans prose strictly prior to `turnIndex` in the active branch to detect key manuals,
 * scrolls, fragments, pills, and artifacts explicitly acquired/confirmed in the story
 * that may be missing or under-counted in `previousMvu`, giving the AI a crisp audit reminder.
 */
export function buildStoryConfirmedMvuAuditContext(options: {
  turns?: Turn[];
  turnIndex?: number;
  previousMvu: MvuSnapshot | null;
  flavor: MvuGenreFlavor;
}): string {
  const { turns, turnIndex, previousMvu, flavor } = options;
  if (!turns || turns.length === 0) return '';
  if (flavor !== 'wuxia' && flavor !== 'xianxia') return '';

  const limit =
    typeof turnIndex === 'number' && turnIndex >= 0
      ? Math.min(turnIndex, turns.length)
      : turns.length;
  if (limit <= 0) return '';

  const branchTurns = turns.slice(0, limit);

  // Collect keys already present in previousMvu (techniques + inventory + equipment) & manual tombstones
  const knownKeys = new Set<string>();
  const knownFragCounts = new Map<string, number>();
  const deletedInvKeys = new Set<string>(
    previousMvu?.deletedInventoryKeys || [],
  );
  if (previousMvu) {
    for (const t of previousMvu.techniques || []) {
      const k = normalizeEntityKey(t.name);
      if (k) {
        knownKeys.add(k);
        const fp = resolveTechniqueFragmentProgress(t);
        if (fp) knownFragCounts.set(k, fp.current);
      }
    }
    for (const it of previousMvu.inventory || []) {
      const k = normalizeEntityKey(it.name);
      if (k) knownKeys.add(k);
      const fragBaseKey = extractMartialFragmentBaseKey(it);
      if (fragBaseKey) {
        knownKeys.add(fragBaseKey);
        const ratio = /(\d{1,2})\s*\/\s*(\d{1,2})/.exec(
          `${it.name} ${it.quantity || ''}`,
        );
        if (ratio) {
          knownFragCounts.set(
            fragBaseKey,
            Math.max(knownFragCounts.get(fragBaseKey) || 0, Number(ratio[1]) || 0),
          );
        }
      }
    }
    if (previousMvu.equipment) {
      for (const slotKey of MVU_EQUIPMENT_SLOT_KEYS) {
        const eq = previousMvu.equipment[slotKey];
        if (eq?.name) knownKeys.add(normalizeEntityKey(eq.name));
      }
    }
  }

  const missingHighlights: string[] = [];
  const seenHighlightKeys = new Set<string>();

  const pushHighlight = (key: string, text: string) => {
    if (!key || seenHighlightKeys.has(key) || missingHighlights.length >= 12) {
      return;
    }
    seenHighlightKeys.add(key);
    missingHighlights.push(text);
  };

  // A. Recoverable items/techniques that existed in an earlier turn's MVU snapshot in this branch but dropped out of previousMvu
  for (let i = 0; i < branchTurns.length; i += 1) {
    const snap =
      branchTurns[i]?.mvuState ||
      extractMvuStateFromText(branchTurns[i]?.rawAssistant || '');
    if (!snap) continue;
    for (const oldTech of snap.techniques || []) {
      const k = normalizeEntityKey(oldTech.name);
      if (!k || knownKeys.has(k)) continue;
      let removed = false;
      for (let j = i + 1; j < branchTurns.length; j += 1) {
        if (
          proseMentionsEntityNearPattern(
            branchTurns[j]?.assistant || '',
            oldTech.name,
            TECHNIQUE_REMOVAL_VERB_RE,
          )
        ) {
          removed = true;
          break;
        }
      }
      if (!removed) {
        pushHighlight(
          `tech_${k}`,
          `Công pháp từ Trang ${i + 1}: "${oldTech.name}"${oldTech.mastery ? ` (${oldTech.mastery})` : ''} — đang thiếu ở MVU gần nhất`,
        );
      }
    }
    for (const oldItem of snap.inventory || []) {
      const k = normalizeEntityKey(oldItem.name);
      const fragBaseKey = extractMartialFragmentBaseKey(oldItem);
      if (
        !k ||
        knownKeys.has(k) ||
        deletedInvKeys.has(k) ||
        (fragBaseKey && (knownKeys.has(fragBaseKey) || deletedInvKeys.has(fragBaseKey))) ||
        isEmptyOrJunkInventoryItem(oldItem)
      ) {
        continue;
      }
      const desc = `${oldItem.name} ${oldItem.category || ''} ${oldItem.effect || ''}`;
      if (!PERSISTENT_COLLECTIBLE_RE.test(desc)) continue;
      let removed = false;
      for (let j = i + 1; j < branchTurns.length; j += 1) {
        if (
          proseMentionsEntityNearPattern(
            branchTurns[j]?.assistant || '',
            oldItem.name,
            ITEM_REMOVAL_VERB_RE,
          )
        ) {
          removed = true;
          break;
        }
      }
      if (!removed) {
        pushHighlight(
          `item_${k}`,
          `Vật phẩm/Tàn quyển từ Trang ${i + 1}: "${oldItem.name}"${oldItem.quantity ? ` (${oldItem.quantity})` : ''} — đang thiếu ở MVU gần nhất`,
        );
      }
    }
  }

  // B. Scan prose across the active branch for explicitly named manuals/scrolls/fragments acquired in prose
  const manualAcquireRe =
    /(?:nhận\s*được|thu\s*được|lấy\s*được|nhặt\s*được|có\s*được|tìm\s*thấy|được\s*tặng|được\s*trao|được\s*truyền|cất\s*(?:kỹ|vào)|giữ\s*(?:chặt|trong)|sở\s*hữu|lĩnh\s*ngộ|tàn\s*quyển|bí\s*kíp|bí\s*tịch|cổ\s*phổ|quyển|mảnh)[^.\n]{0,42}?["“«『【]?([A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ]*(?:\s+[A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ]*){1,5}\s+(?:Công\s*Quyết|Bí\s*Quyết|Bí\s*Kíp|Bí\s*Tịch|Tàn\s*Quyển|Cổ\s*Phổ|Chân\s*Kinh|Thần\s*Công|Kiếm\s*Pháp|Đao\s*Pháp|Thương\s*Pháp|Chưởng\s*Pháp|Quyền\s*Pháp|Chỉ\s*Pháp|Tâm\s*Pháp|Nội\s*Công|Khinh\s*Công|Bửu\s*Điển|Bảo\s*Điển))["”»』】]?/g;

  const fragmentMentionRe =
    /(?:đủ\s*(\d{1,2})|(\d{1,2})\s*\/\s*(\d{1,2})|(\d{1,2}))\s*mảnh\s+(?:tàn\s*quyển\s+)?(?:cổ\s*phổ\s+)?["“«『【]?([A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ]*(?:\s+[A-ZÀ-Ỹ][a-zà-ỹA-ZÀ-Ỹ]*){1,5})["”»』】]?/g;

  for (let i = 0; i < branchTurns.length; i += 1) {
    const prose = String(branchTurns[i]?.assistant || '');
    if (!prose) continue;

    let m: RegExpExecArray | null;
    manualAcquireRe.lastIndex = 0;
    while ((m = manualAcquireRe.exec(prose)) !== null) {
      const candidate = (m[1] || '').replace(/\s+/g, ' ').trim();
      const k = normalizeEntityKey(candidate);
      if (!k || k.length < 5 || knownKeys.has(k) || deletedInvKeys.has(k)) continue;
      // Skip if explicitly lost/sold/consumed in a later turn
      let lostLater = false;
      for (let j = i + 1; j < branchTurns.length; j += 1) {
        if (
          proseMentionsEntityNearPattern(
            branchTurns[j]?.assistant || '',
            candidate,
            ITEM_REMOVAL_VERB_RE,
          )
        ) {
          lostLater = true;
          break;
        }
      }
      if (!lostLater) {
        pushHighlight(
          `prose_${k}`,
          `Đã xuất hiện trong chính văn Trang ${i + 1}: "${candidate}" — kiểm tra và bổ sung vào MVU nếu nhân vật vẫn đang giữ/học`,
        );
      }
    }

    fragmentMentionRe.lastIndex = 0;
    while ((m = fragmentMentionRe.exec(prose)) !== null) {
      const fragNum = Number(m[1] || m[2] || m[4] || 0);
      const fragTotal = m[3] ? Number(m[3]) : undefined;
      const fragName = (m[5] || '').replace(/\s+/g, ' ').trim();
      const k = normalizeEntityKey(fragName);
      if (
        !k ||
        k.length < 4 ||
        deletedInvKeys.has(k) ||
        !Number.isFinite(fragNum) ||
        fragNum <= 0
      ) {
        continue;
      }
      const existingFrag = knownFragCounts.get(k);
      if (existingFrag === undefined || fragNum > existingFrag) {
        const fragLabel = fragTotal ? `${fragNum}/${fragTotal} mảnh` : `${fragNum} mảnh`;
        pushHighlight(
          `frag_${k}_${fragNum}`,
          `Mảnh tàn quyển tại Trang ${i + 1}: "${fragName}" (${fragLabel}) — đối chiếu cập nhật gộp vào 1 ô duy nhất trong MVU`,
        );
      }
    }
  }

  if (missingHighlights.length === 0) return '';

  return [
    '[SỔ ĐỐI CHIẾU CHÍNH VĂN — MỤC ĐÃ XUẤT HIỆN TRONG TRUYỆN NHƯNG CẦN RÀ SOÁT TRONG MVU]:',
    ...missingHighlights.map((line) => `- ${line}`),
  ].join('\n');
}

/**
 * Builds the strict 1-way sync System Prompt directive for `<mvu_state>...</mvu_state>`.
 * Standardized for Cửu Âm Chân Kinh (Kiếm Hiệp), Tiên Hiệp, and One Piece.
 */
export function buildMvuSystemPromptDirective(options: {
  flavor: MvuGenreFlavor;
  mcName: string;
  previousMvu: MvuSnapshot | null;
  lorebook?: WorldLorebookEntry[];
  turns?: Turn[];
  turnIndex?: number;
  pokemonStarter?: PokemonStarterProfile;
  apocalypseSubMode?: ApocalypseSubMode;
  apocalypseProfile?: ApocalypseCharacterProfile;
  differentLifeProfile?: DifferentLifeProfile;
  cyberpunkProfile?: CyberpunkProfile;
  webnovelProfile?: WebnovelProfile;
  tycoonProfile?: TycoonProfile;
  sandboxGodProfile?: SandboxGodProfile;
  beastTamerProfile?: BeastTamerProfile;
  douluoEra?: DouluoEraId;
}): string {
  const {
    flavor,
    mcName,
    lorebook,
    turns,
    turnIndex,
    pokemonStarter,
    apocalypseSubMode,
    apocalypseProfile,
    differentLifeProfile,
    cyberpunkProfile,
    webnovelProfile,
    tycoonProfile,
    sandboxGodProfile,
    beastTamerProfile,
    douluoEra,
  } = options;
  const mcLabel = mcName.trim() || 'Nhân vật chính';
  const branchTurnsForShowbiz =
    flavor === 'showbiz' && Array.isArray(turns)
      ? typeof turnIndex === 'number' && turnIndex >= 0
        ? turns.slice(0, turnIndex)
        : turns
      : undefined;
  const cleanedRawPrev =
    flavor === 'showbiz' && options.previousMvu
      ? sanitizeAndSyncShowbizMvuSnapshot({
          snapshot: options.previousMvu,
          mcName: mcLabel,
          turns: branchTurnsForShowbiz,
        }).snapshot || options.previousMvu
      : options.previousMvu;
  const reconciledPrev = reconcileMvuSnapshotTechniquesWithLorebook(
    cleanedRawPrev,
    flavor,
    lorebook,
  );
  const previousMvu = reconciledPrev.snapshot;

  const storyAuditBlock = buildStoryConfirmedMvuAuditContext({
    turns,
    turnIndex,
    previousMvu,
    flavor,
  });

  const promptSafePrevMvu = previousMvu
    ? {
        destiny: previousMvu.destiny,
        ...(previousMvu.vitals ? { vitals: previousMvu.vitals } : {}),
        ...(previousMvu.equipment ? { equipment: previousMvu.equipment } : {}),
        techniques: previousMvu.techniques,
        inventory: previousMvu.inventory,
        relations: previousMvu.relations,
        ...(previousMvu.objectives?.length
          ? { objectives: previousMvu.objectives }
          : {}),
        ...(previousMvu.rumors?.length ? { rumors: previousMvu.rumors } : {}),
        ...(previousMvu.xianxia ? { xianxia: previousMvu.xianxia } : {}),
        ...(previousMvu.pokemon ? { pokemon: previousMvu.pokemon } : {}),
        ...(previousMvu.hongKong ? { hongKong: previousMvu.hongKong } : {}),
        ...(previousMvu.esports ? { esports: previousMvu.esports } : {}),
        ...(previousMvu.hunter ? { hunter: previousMvu.hunter } : {}),
        ...(previousMvu.court ? { court: previousMvu.court } : {}),
        ...(previousMvu.apocalypse ? { apocalypse: previousMvu.apocalypse } : {}),
        ...(previousMvu.douluo ? { douluo: previousMvu.douluo } : {}),
        ...(previousMvu.football ? { football: previousMvu.football } : {}),
        ...(previousMvu.webnovel ? { webnovel: previousMvu.webnovel } : {}),
        ...(previousMvu.tycoon ? { tycoon: previousMvu.tycoon } : {}),
        ...(previousMvu.sandboxGod ? { sandboxGod: previousMvu.sandboxGod } : {}),
        ...(previousMvu.beastTamer ? { beastTamer: previousMvu.beastTamer } : {}),
        ...(previousMvu.modernLife ? { modernLife: previousMvu.modernLife } : {}),
        ...(previousMvu.fantasy ? { fantasy: previousMvu.fantasy } : {}),
        ...(previousMvu.showbiz
          ? {
              showbiz: {
                ...previousMvu.showbiz,
                // Strip any inline data URLs from lookbook before injecting back into AI prompt to save tokens
                ...(previousMvu.showbiz.fashionBrand
                  ? {
                      fashionBrand: {
                        ...previousMvu.showbiz.fashionBrand,
                        lookbook: sanitizeShowbizLookbookItems(
                          previousMvu.showbiz.fashionBrand.lookbook,
                        ).map(({ imageRef: _omitImg, ...rest }) => rest),
                      },
                    }
                  : {}),
              },
            }
          : {}),
      }
    : null;

  const prevBlock = promptSafePrevMvu
    ? [
        flavor === 'showbiz'
          ? 'TRẠNG THÁI MVU SHOWBIZ CỦA LƯỢT TRƯỚC (giữ nguyên toàn bộ sản phẩm âm nhạc, hợp đồng, công ty, thương hiệu thời trang, lookbook thiết kế hợp lệ, BXH & Sao, cộng đồng Fan/Fandom, tài sản, gia đình & Bạn Bè còn hiệu lực; chỉ cập nhật những mục thay đổi trong lượt mới):'
          : flavor === 'beast_tamer'
            ? 'TRẠNG THÁI MINH KÍNH & NGỰ THÚ ĐẠI LỤC CỦA LƯỢT TRƯỚC (giữ nguyên Vai trò Ngự Thú Sư/Dị Thú Bản Thể, Khu vực, Cảnh giới, Hệ Nguyên tố, Thiên phú/Huyết mạch, 8 chỉ số STR/AGI/INT/CON/SPI/DEF/BLD/LUCK, HP/MP/Sanity, Năng lượng Minh Kính %, Tinh Thạch, Tài sản/Lõi Quái & Đội hình Sủng thú/Khế ước còn hiệu lực; chỉ cập nhật những mục thực tế thay đổi trong lượt mới):'
            : flavor === 'sandbox_god'
            ? 'TRẠNG THÁI TRÙNG SÀO PHÓ NÃO & SÁNG THẾ SA BÀN CỦA LƯỢT TRƯỚC (giữ nguyên Thời gian thực, Tiền mặt thực tế ¥, Tài sản vườn đồi Đồng Thành, Năng lượng Trùng Sào, Tạp chất hương hỏa %, Cảnh giới Ký chủ, 5 Slot Gene, thông số Đại Sa Bàn, Kỷ Nguyên Chi Tử, Tiểu Sa Bàn Game Bào Tử, Hóa Thân & Thu hoạch Gen/Công pháp còn hiệu lực; chỉ cập nhật những mục thực tế thay đổi trong lượt mới):'
            : flavor === 'tycoon'
            ? 'TRẠNG THÁI HỒ SƠ ĐẾ CHẾ TÀI CHÍNH & CÔNG NGHỆ CỦA LƯỢT TRƯỚC (giữ nguyên Chế độ Thực Chiến/Hệ Thống Dắt Mối, Xuất thân, Doanh nghiệp/Quỹ, Định giá, Tỷ lệ sở hữu %, Tiền mặt khả dụng $, Net Worth $, Danh mục & Thương vụ M&A, Tài sản thượng lưu, Kèo Hệ Thống & Nhân mạch còn hiệu lực; chỉ cập nhật những mục thực tế thay đổi trong lượt mới):'
            : flavor === 'football'
            ? 'TRẠNG THÁI HỒ SƠ CẦU THỦ EA SPORTS FC 26 CỦA LƯỢT TRƯỚC (giữ nguyên CLB, Vị trí/FC IQ Role, OVR, POT, XP, 6 chỉ số PAC/SHO/PAS/DRI/DEF/PHY, Sharpness, PlayStyles+, Hype, Fan, Manager Rating, Giá trị chuyển nhượng, Lương tuần, Số dư tài khoản €, Tài sản sở hữu, Thống kê mùa giải, Tình cảm/Hẹn hò, Gia đình/Hậu phương & Quan hệ nổi bật; chỉ cập nhật những mục thực tế thay đổi trong lượt mới):'
            : flavor === 'webnovel'
              ? 'TRẠNG THÁI HỒ SƠ TÁC GIẢ & SÁNG TÁC KHỞI ĐIỂM CỦA LƯỢT TRƯỚC (giữ nguyên Tác giả, Bút danh, Nền tảng, Tác phẩm tiêu biểu, Thu nhập tích lũy ¥ tệ, Số dư khả dụng ¥ tệ, Tài sản sở hữu, Quan hệ & Hẹn hò ngoài đời, Tiểu thuyết đang viết, Nhân vật chính/phụ & Ghi chú phục bút; nếu kết thúc sách cũ và mở sách mới thì chỉ đặt lại nhân vật phụ & ghi chú cho sách mới, KHÔNG xóa Số dư/Tài sản/Quan hệ; chỉ cập nhật những mục thực tế thay đổi trong lượt mới):'
              : flavor === 'pokemon'
            ? 'TRẠNG THÁI MÁY POKÉDEX ROTOM CỦA LƯỢT TRƯỚC (giữ nguyên toàn bộ Đội hình 6 con, Kho PC, Pokédex, Huy Hiệu, Ruy Băng, Tín chỉ, Túi đồ & Bạn Bè; chỉ cập nhật những mục thay đổi như HP/EXP/Lv/Tiến hóa/Pokémon mới bắt/Tiền ₽/Địa điểm):'
            : flavor === 'hong_kong'
              ? 'TRẠNG THÁI HỒ SƠ GIANG HỒ HỒNG KÔNG CỦA LƯỢT TRƯỚC (giữ nguyên Thứ bậc Xã đoàn, Uy danh, Nghĩa khí, Địa bàn, Sản nghiệp, Tiền mặt HK$, Tài sản cá nhân, Huynh đệ thân tín, Quan hệ các xã đoàn & mức cảnh báo O记 / ICAC còn hiệu lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
              : flavor === 'esports'
                ? 'TRẠNG THÁI HỒ SƠ TUYỂN THỦ ESPORTS CỦA LƯỢT TRƯỚC (giữ nguyên ID thi đấu, Vị trí/Tướng tủ, Chiến đội, Số dư tài khoản, Tiền lương/Tài trợ, Tài sản cá nhân, 4 chỉ số, Vòng đấu, Thành tích Thắng–Bại, BXH, Đồng đội, Đối thủ & Diễn đàn Esports còn hiệu lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
                : flavor === 'hunter_jujutsu'
                  ? 'TRẠNG THÁI HỒ SƠ THỢ SĂN & CHÚ THUẬT CỦA LƯỢT TRƯỚC (giữ nguyên Cấp bậc Hiệp hội, Hệ Thuật thức, Lãnh địa, Ma lực/Chú lực, Chỉ số Ô nhiễm, Tiền mặt & Điểm Hiệp hội, Tài sản sở hữu, Bảng Nhiệm vụ & Cổng Hầm Ngục, Kho Ma Cụ & Tổ đội còn hiệu lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
                  : flavor === 'court_intrigue'
                    ? 'TRẠNG THÁI HỒ SƠ QUYỀN MƯU & CUNG ĐẤU CỦA LƯỢT TRƯỚC (giữ nguyên Tước vị/Phẩm hàm, Thế lực hậu thuẫn, Chỉ số Uy tín/Thánh sủng, Ngân lượng & Bạc mặt, Sơ đồ Phe phái, Danh sách Tâm phúc/Nha hoàn/Mật thám, Sản nghiệp/Của hồi môn & các Mưu cục/Manh mối còn hiệu lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
                    : flavor === 'apocalypse'
                      ? 'TRẠNG THÁI HỒ SƠ MẠT THẾ SINH TỒN CỦA LƯỢT TRƯỚC (giữ nguyên Chế độ chơi, Cấp tiến hóa, Dị năng đa hệ, Không gian trữ vật, Kho Tinh Hạch, Tài sản cá nhân, Căn cứ 4 hạng mục, Xe Bọc Thép, Kho vật tư sinh tử, Chu kỳ Thiên tai & Nhân lực căn cứ còn hiệu lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
                      : flavor === 'douluo'
                        ? 'TRẠNG THÁI HỒ SƠ VŨ TRỤ ĐẤU LA ĐẠI LỤC CỦA LƯỢT TRƯỚC (giữ nguyên Phần Đấu 1/2/3, Thiên/Màn, Đấu La lịch, Hiệu ứng Hồ Điệp & các biến cố viết lại vĩnh viễn, Cấp Hồn Lực, Võ Hồn + toàn bộ Hồn Hoàn, Hồn Cốt 6 vị trí + Ngoại Phụ, Lĩnh Vực, Dung Hợp Kỹ, Hồn Linh, Đấu Khải, Cơ Giáp, Hồn Đạo Khí, Thần Vị/Cửu Khảo, Kim Hồn Tệ, Tài sản/Sản nghiệp & Danh vọng Thế lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
                        : flavor === 'modern_life'
                          ? 'TRẠNG THÁI HỒ SƠ ĐỜI SỐNG & TÀI SẢN CỦA LƯỢT TRƯỚC (giữ nguyên Số dư tiền mặt/ngân hàng, Thu nhập/Khoản nợ, Nghề nghiệp/Học vấn, Tài sản sở hữu, Đồ dùng, Kỹ năng & Nhân mạch còn hiệu lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
                          : flavor === 'western_fantasy'
                            ? 'TRẠNG THÁI BIÊN NIÊN KÝ KỲ ẢO CỦA LƯỢT TRƯỚC (giữ nguyên Tiền vàng/Ma tinh, Cấp bậc/Chức nghiệp, Hệ Ma Pháp, Tài sản sở hữu, Trang bị, Phép thuật & Đồng hành còn hiệu lực; chỉ cập nhật những mục thay đổi thực tế trong lượt mới):'
                            : 'TRẠNG THÁI MVU CỦA LƯỢT TRƯỚC (giữ nguyên dữ liệu cốt lõi còn hợp lệ; chủ động gộp tàn quyển, dọn vật phẩm rác/đã dùng hết và lược bỏ NPC qua đường ở bản đồ cũ):',
        JSON.stringify(promptSafePrevMvu),
      ].join('\n')
    : 'Lượt này là khởi đầu (chưa có MVU cũ): hãy khởi tạo đầy đủ các mục gọn nhẹ, chuẩn xác dựa sát vào hồ sơ nhân vật và chính văn mở màn bạn vừa viết.';

  if (flavor === 'webnovel') {
    const activeMeta =
      previousMvu?.webnovel || createDefaultWebnovelMeta(webnovelProfile);
    const activeAssistant = getWebnovelAssistantMeta(
      activeMeta.assistantId || webnovelProfile?.assistantId,
    );
    const activeStylePkg = getWebnovelStylePackage(
      activeMeta.styleId || webnovelProfile?.styleId,
    );

    const webnovelSchema = {
      destiny: {
        name: activeMeta.protagonist.penName || mcLabel,
        title: `Tác giả ${activeMeta.platform.contractPlatform}`,
        realm: activeMeta.platform.workRating,
        aptitude: activeMeta.novel.genre,
        bodyStatus: `${activeMeta.protagonist.gender}, ${activeMeta.protagonist.age} tuổi`,
        faction: activeMeta.platform.contractPlatform,
        location: activeMeta.narrative.currentTime,
      },
      vitals: {
        hp: { current: 100, max: 100 },
        condition: activeMeta.narrative.title,
        currency: `Khả dụng ¥${(activeMeta.cashBalance ?? 2000).toLocaleString('en-US')} · Tích lũy ¥${activeMeta.platform.totalIncome.toLocaleString('en-US')} tệ`,
        reputation: activeMeta.platform.readerHype,
      },
      techniques: [],
      inventory: [],
      relations: [
        {
          name: 'Mật Ong (Biên tập viên phụ trách)',
          kind: 'Biên tập viên',
          faction: activeMeta.platform.contractPlatform,
          attitude: 'Tsundere · Khắt khe nhưng âm thầm nâng đỡ',
          affinity: 38,
          statusNote:
            'Liên hệ qua WeChat; chú ý số đếm <10, hay trích nhầm danh ngôn nhưng số liệu của tác giả chuẩn 100%.',
        },
      ],
      webnovel: {
        assistantId: activeAssistant.id,
        styleId: activeStylePkg.id,
        cashBalance: activeMeta.cashBalance ?? 2000,
        assets: activeMeta.assets || 'Phòng trọ thuê · Laptop làm việc',
        relationships:
          activeMeta.relationships ||
          'Độc thân · Chưa có mối quan hệ thân mật ngoài đời',
        narrative: {
          title: 'Tiêu đề ngắn gọn lượt này',
          lead: 'Câu lời dẫn ngắn dưới 20 chữ tóm tắt nhịp lượt này',
          currentTime: 'YYYY-MM-DD Thứ X HH:mm (tịnh tiến hợp lý theo diễn biến)',
          assistantHint: `Gợi ý hành động <= 30 chữ từ ${activeAssistant.name}`,
        },
        protagonist: {
          fullName: activeMeta.protagonist.fullName,
          penName: activeMeta.protagonist.penName,
          gender: activeMeta.protagonist.gender,
          age: activeMeta.protagonist.age,
          appearance: activeMeta.protagonist.appearance,
        },
        platform: {
          featuredWorks: activeMeta.platform.featuredWorks,
          contractPlatform: activeMeta.platform.contractPlatform,
          contractType: activeMeta.platform.contractType,
          totalIncome: activeMeta.platform.totalIncome,
          workRating: activeMeta.platform.workRating,
          readerHype: activeMeta.platform.readerHype,
        },
        novel: {
          title: activeMeta.novel.title,
          genre: activeMeta.novel.genre,
          progress: 'Khoảng X vạn chữ / Chương X',
          tags: activeMeta.novel.tags,
          outline: activeMeta.novel.outline,
          mainCharacters: activeMeta.novel.mainCharacters,
          supportingCharacters: activeMeta.novel.supportingCharacters,
          notes: activeMeta.novel.notes,
        },
      },
    };

    return [
      '[WORLD SETTING & CORE LORE — THEO ĐUỔI ƯỚC MƠ TẠI KHỞI ĐIỂM 1.3 (VĂN HỌC MẠNG)]',
      'BẮT BUỘC TUYỆT ĐỐI CHO THẾ GIỚI TÁC GIẢ VĂN HỌC MẠNG TRUNG QUỐC (CẤM RÒ RỈ DỮ LIỆU CỔ TRANG / BÓNG ĐÁ / SHOWBIZ KHÁC):',
      `1. KIẾN TRÚC BA TRẠNG THÁI: Tầng Hiện Thực (ngôi thứ ba dùng "${activeMeta.protagonist.penName}" / "${activeMeta.protagonist.fullName}", tối đa 5 câu tự sự chuyển cảnh; khi {{user}} ra ngoài giải trí, đi bar/club, sự kiện IP/showbiz, hẹn hò hoặc giao lưu thượng lưu thì AI chủ động triển khai cảnh cùng nhân vật C-biz/siêu mẫu/blogger/thiên kim đời thật theo MỤC 6, cấm chế tên giả), Tầng Tiểu Thuyết (chính văn tác phẩm "${activeMeta.novel.title}", tác giả không tự xuyên vào), và Trạng Thái Thảo Luận (<fate_ui>: :::${activeAssistant.blockTag} dùng ${activeAssistant.speakerPrefix} & {Tôi|}, :::wechat, :::notification, :::bank, :::contract, :::forum dùng {Lầu|}, :::weibo, :::dashboard).`,
      `2. GÓI VĂN PHONG ĐANG KÍCH HOẠT: **${activeStylePkg.label}** (${activeStylePkg.authorName}). Áp dụng đúng giọng văn và 8 Module Sáng Tác khi viết chính văn tiểu thuyết.`,
      '3. KỶ LUẬT SỐ LIỆU & TÀI CHÍNH ĐỜI THỰC: Tuân thủ giai đoạn Khởi Động Lạnh 50.000 chữ, độ trễ kết toán nhuận bút tháng sau mới cộng vào `platform.totalIncome` (tổng thu nhập tích lũy ¥ tệ). Phân biệt rõ với `cashBalance` (số dư khả dụng thực tế trong thẻ/Alipay tăng khi nhận tiền và giảm khi chi tiêu/mua sắm), `assets` (nhà cửa, xe cộ, đồng hồ, tài sản IP/cổ phần thực tế) và `relationships` (tình trạng tình cảm, hẹn hò & nhân vật thân thiết đời thực + thiện cảm). Chỉ giữ tối đa 8 mục trong `notes`, thời gian `currentTime` tịnh tiến hợp lý.',
      '',
      '[SYSTEM INSTRUCTION — MVU & BẢNG HỒ SƠ TÁC GIẢ KHỞI ĐIỂM HUD (16 DÒNG)]',
      'SAU KHI VIẾT XONG TOÀN BỘ CHÍNH VĂN (đã đóng </content> nếu có dùng thẻ <content>), VÀ NGAY TRƯỚC THẺ `<mvu_state>` & `<lk_choices>`, AI BẮT BUỘC PHẢI XUẤT CHÍNH XÁC BẢNG TRẠNG THÁI VĂN BẢN THUẦN 16 DÒNG DƯỚI ĐÂY (KHÔNG ĐƯỢC BỎ SÓT DÒNG NÀO, ĐẶC BIỆT LÀ 2 DÒNG 🏦 & ❤️). TUYỆT ĐỐI KHÔNG bọc bảng này bằng ```markdown, ```text hay cặp dấu ```:',
      '✍️ [KHỞI ĐIỂM · HỒ SƠ TÁC GIẢ & SÁNG TÁC HUD]',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '📅 Thời gian: [YYYY-MM-DD Thứ X HH:mm]',
      '📌 Tiêu đề lượt: [Tiêu đề ngắn] | 💬 Lời dẫn: [Câu ngắn <20 chữ]',
      '👤 Tác giả: [Bút danh] ([Họ tên] · [Giới tính], [Tuổi] tuổi)',
      '🏢 Nền tảng: [Tên nền tảng] | 📝 Hợp đồng: [Hình thức & điều kiện]',
      '💰 Thu nhập tích lũy: ¥[Số tiền] tệ',
      '🏦 Số dư khả dụng: ¥[Số tiền] tệ | 💎 Tài sản: [Nhà cửa, xe cộ, đồng hồ, tài sản nổi bật...]',
      '❤️ Quan hệ & Hẹn hò: [Tình trạng tình cảm / nhân vật thân thiết đời thực + thiện cảm]',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '📖 Tiểu thuyết: [Tên tiểu thuyết] ([Thể loại])',
      '📊 Tiến độ: [Khoảng X vạn chữ / Chương X]',
      '🏅 Đánh giá: [Hạng S/A/B/C/D · Lý do]',
      '🔥 Sức hút độc giả: [Mô tả + số liệu đặt mua/sưu tầm thực tế]',
      '🏷️ Thẻ: [Danh sách thẻ phân loại]',
      '🎭 Nhân vật chính truyện: [Tên & thiết lập cốt lõi]',
      '👥 Nhân vật phụ & Ghi chú: [Tóm tắt nhân vật phụ / phục bút đang treo]',
      `💡 Gợi ý trợ lý (${activeAssistant.name}): [Gợi ý hành động <=30 chữ]`,
      '',
      '[ĐỒNG BỘ BẮT BUỘC VỚI <mvu_state> NGAY SAU BẢNG HUD]',
      '- Ngay dưới bảng HUD 16 dòng trên (và trước `<lk_choices>`), xuất ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ đồng bộ 100% `cashBalance`, `assets`, `relationships` cùng 4 nhóm `narrative`, `protagonist`, `platform`, `novel` khớp tuyệt đối với bảng HUD và chính văn lượt này.',
      '- Nếu kết thúc sách cũ và mở sách mới: lưu sách cũ vào `platform.featuredWorks`, đặt lại `novel.supportingCharacters` & `novel.notes` cho sách mới, nhưng GIỮ NGUYÊN `cashBalance`, `assets`, `relationships`.',
      prevBlock,
      'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
      '<mvu_state>',
      JSON.stringify(webnovelSchema, null, 0),
      '</mvu_state>',
    ].join('\n');
  }

  if (flavor === 'tycoon') {
    const normalizedTyProfile = normalizeTycoonProfile(tycoonProfile);
    const activeMeta =
      previousMvu?.tycoon || createDefaultTycoonMeta(normalizedTyProfile);
    const activeMode = activeMeta.mode || normalizedTyProfile.mode;
    const isSystemMode = activeMode === 'system';
    const originPreset = getTycoonOriginPreset(
      activeMeta.originId || normalizedTyProfile.originId,
    );

    const tycoonSchema = {
      destiny: {
        name: mcLabel,
        title: activeMeta.identityTitle,
        realm: `${activeMeta.stage} · Định giá ${formatTycoonCompactUsd(activeMeta.companyValuation)}`,
        aptitude: isSystemMode
          ? 'Hệ Thống Dắt Mối · Thần Hào'
          : 'Thực Chiến Thương Trường',
        faction: activeMeta.companyName,
        location: activeMeta.city,
      },
      vitals: {
        hp: { current: 100, max: 100 },
        condition: isSystemMode ? 'Hệ Thống Kích Hoạt' : 'Thực Chiến Thương Trường',
        currency: formatTycoonCurrencyLabel(activeMeta),
        reputation:
          activeMeta.forbesNote ||
          `Net Worth ${formatTycoonCompactUsd(activeMeta.netWorth)}`,
      },
      techniques: [],
      inventory: [],
      relations: [
        {
          name: 'Tên đối tác / Nhà đầu tư / Minh tinh / Nhân vật đời thật hoặc NPC gốc',
          kind: 'Đối tác | Nhà đầu tư | HĐQT | Đối thủ | Tình cảm',
          faction: activeMeta.companyName,
          attitude: 'Đánh giá cao | Thận trọng | Hợp tác | Cạnh tranh',
          affinity: 62,
          statusNote: '1 câu ngắn gọn về lợi ích chung hoặc tương tác mới nhất',
        },
      ],
      tycoon: {
        mode: activeMode,
        origin: activeMeta.origin || originPreset.label,
        originId: activeMeta.originId || originPreset.id,
        city: activeMeta.city,
        date: activeMeta.date || `01/09/${normalizedTyProfile.startYear} · 09:00`,
        identityTitle: activeMeta.identityTitle,
        cashBalance: activeMeta.cashBalance,
        netWorth: activeMeta.netWorth,
        forbesNote: activeMeta.forbesNote || '',
        companyName: activeMeta.companyName,
        companyValuation: activeMeta.companyValuation,
        ownershipPercent: activeMeta.ownershipPercent,
        stage: activeMeta.stage,
        portfolio: activeMeta.portfolio,
        assets: activeMeta.assets,
        systemLeads: isSystemMode ? activeMeta.systemLeads : [],
        relationships: activeMeta.relationships,
      },
    };

    return [
      '[WORLD SETTING & CORE LORE — THƯƠNG TRƯỜNG · ĐẾ CHẾ TÀI CHÍNH & CÔNG NGHỆ]',
      'BẮT BUỘC TUYỆT ĐỐI CHO THẾ GIỚI THƯƠNG TRƯỜNG TYCOON (CÔ LẬP 100% — CẤM RÒ RỈ DỮ LIỆU CỔ TRANG / BÓNG ĐÁ / VĂN HỌC MẠNG KHÁC):',
      `1. CHẾ ĐỘ ĐANG KÍCH HOẠT: ${isSystemMode ? '**Hệ Thống Dắt Mối · Thần Hào Thương Nghiệp (`system`)** — được phép kích hoạt khối [💡 HỆ THỐNG DẮT MỐI] soi kèo startup/chứng khoán/M&A/Showbiz/Bóng đá/Esports/IP kèm vốn cần thiết, lợi nhuận kỳ vọng và rủi ro ẩn.' : '**Thực Chiến · Bình Thường (`realistic`)** — TUYỆT ĐỐI KHÔNG có Hệ Thống hay bàn tay vàng; mọi thương vụ, gọi vốn, cổ phiếu, M&A và đấu đá HĐQT vận hành 100% theo dòng tiền & nhân mạch thực tế; `systemLeads` PHẢI là `[]`.'}`,
      '2. TÍNH CHÂN THỰC ĐỜI THẬT (NO FAKE NAMES): Chỉ sử dụng tên tập đoàn lớn (Apple, NVIDIA, Microsoft, OpenAI, Samsung, Tencent, Vingroup...), quỹ đầu tư (Sequoia, a16z, SoftBank, BlackRock...), sàn chứng khoán (NASDAQ, NYSE, KOSPI, HKEX, HOSE), tỷ phú, minh tinh, siêu mẫu, thiên kim, CLB bóng đá và đội tuyển Esports ĐỜI THẬT (trừ công ty riêng của {{user}} và nhân vật gốc trong hồ sơ).',
      `3. ĐỒNG BỘ TÀI CHÍNH THEO XUẤT THÂN (${originPreset.label}): Tiền mặt khả dụng khởi điểm tương ứng ~$${originPreset.defaultCashBalance.toLocaleString('en-US')} (Net Worth ~$${originPreset.defaultNetWorth.toLocaleString('en-US')}); mọi giao dịch chốt lời, gọi vốn, mua tài sản xa xỉ hay chi phí M&A trong chính văn phải phản ánh đúng vào \`cashBalance\`, \`netWorth\` (${formatTycoonUsd(activeMeta.cashBalance)} / ${formatTycoonUsd(activeMeta.netWorth)}), \`companyValuation\` và \`ownershipPercent\`.`,
      '',
      '[SYSTEM INSTRUCTION — MVU & BẢNG TYCOON HUD CUỐI LƯỢT (9 DÒNG)]',
      'SAU KHI VIẾT XONG TOÀN BỘ CHÍNH VĂN (đã đóng </content> nếu có dùng thẻ <content>), VÀ NGAY TRƯỚC THẺ `<mvu_state>` & `<lk_choices>`, AI BẮT BUỘC PHẢI XUẤT CHÍNH XÁC BẢNG TRẠNG THÁI VĂN BẢN THUẦN DƯỚI ĐÂY (KHÔNG ĐƯỢC BỎ SÓT DÒNG NÀO). TUYỆT ĐỐI KHÔNG bọc bảng này bằng ```markdown, ```text hay cặp dấu ```:',
      '💼 [TYCOON · ĐẾ CHẾ TÀI CHÍNH & CÔNG NGHỆ HUD]',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '📅 Thời gian: [Ngày/Tháng/Năm · Giờ] | 📍 Địa điểm: [Thành phố / Khu vực]',
      '⚙️ Chế độ: [Thực Chiến / Hệ Thống Dắt Mối] | 👔 Thân phận: [Chức danh & Công ty]',
      '💵 Tiền mặt khả dụng: $[Số tiền] | 🌐 Tài sản ròng (Net Worth): $[Số tiền]',
      '🏢 Doanh nghiệp / Quỹ: [Tên] | 📈 Định giá: $[Số tiền] ([Giai đoạn] · Sở hữu [xx]%)',
      '📊 Danh mục & Thương vụ: [Cổ phiếu / Dự án / Deal M&A đang chạy]',
      '💎 Tài sản thượng lưu: [Biệt thự, Siêu xe, Chuyên cơ, Đồng hồ...]',
      `💡 Kèo Hệ Thống (nếu bật): ${isSystemMode ? '[Ý tưởng / Kèo dắt mối hiện tại kèm vốn cần & lợi nhuận dự kiến]' : 'Tắt (Chế độ Thực Chiến)'}`,
      '❤️ Quan hệ & Nhân mạch: [2–3 nhân vật cốt lõi + vai trò/thiện cảm]',
      '',
      '[ĐỒNG BỘ BẮT BUỘC VỚI <mvu_state> NGAY SAU BẢNG HUD]',
      '- Ngay dưới bảng HUD trên (và trước `<lk_choices>`), xuất ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ đồng bộ 100% đối tượng `tycoon` khớp tuyệt đối với bảng HUD và chính văn lượt này.',
      prevBlock,
      'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
      '<mvu_state>',
      JSON.stringify(tycoonSchema, null, 0),
      '</mvu_state>',
    ].join('\n');
  }

  if (flavor === 'sandbox_god') {
    const normalizedSgProfile = normalizeSandboxGodProfile(sandboxGodProfile);
    const activeMeta =
      previousMvu?.sandboxGod || createDefaultSandboxGodMeta(normalizedSgProfile);
    const stagePreset = getSandboxGodStagePreset(normalizedSgProfile.stageId);

    const sandboxGodSchema = {
      destiny: {
        name: mcLabel,
        title: `Sáng Thế Chủ · ${activeMeta.activeSandbox.name}`,
        realm: activeMeta.hostRealm,
        aptitude: `Gia tốc ${activeMeta.activeSandbox.timeSpeed} · ${activeMeta.hostGeneSlots.filter((g) => !/trống/i.test(g.name)).length}/5 Slot Gene`,
        faction: 'Trùng Sào Phó Não',
        location: 'Vườn đồi 100 mẫu · Đồng Thành',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        qi: {
          current: activeMeta.hostEnergy,
          max: Math.max(1000, activeMeta.hostEnergy),
        },
        condition: `Tạp chất hương hỏa ${activeMeta.faithImpurity}%`,
        currency: formatSandboxGodRmb(activeMeta.cashBalance),
        reputation: `${activeMeta.activeSandbox.era} · Năm ${activeMeta.activeSandbox.ageYears.toLocaleString('en-US')}`,
      },
      techniques: [],
      inventory: [],
      relations: (activeMeta.activeSandbox.eraHeroes || []).slice(0, 8).map((h) => ({
        name: h.name,
        kind: h.title || 'Kỷ Nguyên Chi Tử',
        realm: h.realm || activeMeta.activeSandbox.maxRealm,
        faction: activeMeta.activeSandbox.era,
        attitude: h.status || 'Tín đồ / Khai phá giả',
        affinity: 70,
        statusNote: h.note || h.status || h.title,
      })),
      sandboxGod: activeMeta,
    };

    return [
      '[WORLD SETTING & CORE LORE — CHĂN NUÔI TOÀN NHÂN LOẠI · SA BÀN SÁNG THẾ]',
      'BẮT BUỘC TUYỆT ĐỐI CHO THẾ GIỚI TRÙNG SÀO PHÓ NÃO & SA BÀN SÁNG THẾ (CÔ LẬP 100% — CẤM RÒ RỈ DỮ LIỆU CỔ TRANG / SHOWBIZ / BÓNG ĐÁ / THƯƠNG TRƯỜNG KHÁC):',
      `1. GIAI ĐOẠN & BỐI CẢNH ĐỒNG THÀNH (${stagePreset.label}): Ký chủ sống tại căn nhà cũ và vườn đồi 100 mẫu ở Đồng Thành với tiền mặt thực tế ban đầu ¥${normalizedSgProfile.startingCashRmb.toLocaleString('en-US')} tệ (${normalizedSgProfile.realAssetsNote}); bên trong Màn Chắn Sinh Học vận hành Đại Sa Bàn "${activeMeta.activeSandbox.name}" ở tốc độ gia tốc ${activeMeta.activeSandbox.timeSpeed}.`,
      '2. CƠ CHẾ 5 SLOT GENE & TẠP CHẤT HƯƠNG HỎA: Ký chủ và mọi sinh linh chỉ dung nạp tối đa 5 Slot Gene (Slot 1 là chủng tộc gốc, ép Slot 6 sẽ gây Gen Sụp Đổ nổ tan xác trừ khi hợp nhất ở Thập Giai). Hạn chế hấp thu trực tiếp Tạp chất hương hỏa (faithImpurity %) từ lời cầu nguyện mù quáng để tránh vẩn đục ý thức.',
      '3. TƯƠNG TÁC SA BÀN, HÓA THÂN & ĐỆ TỨ THIÊN TAI: Mọi tác động của Ký chủ lên Đại Sa Bàn/Tiểu Sa Bàn diễn ra thông qua Màn Chắn Sinh Học, điều tiết gia tốc thời gian (100x / 10.000x / 1:1), phóng Hóa Thân siêu vi hình nhập thế, hoặc mở Tiểu Sa Bàn 30m² "Bào Tử Tiến Hóa" cho game thủ Trái Đất vào cày đột biến Gen.',
      '',
      '[SYSTEM INSTRUCTION — MVU & BẢNG TRÙNG SÀO PHÓ NÃO HUD CUỐI LƯỢT (10 DÒNG)]',
      'SAU KHI VIẾT XONG TOÀN BỘ CHÍNH VĂN (đã đóng </content> nếu có dùng thẻ <content>), VÀ NGAY TRƯỚC THẺ `<mvu_state>` & `<lk_choices>`, AI BẮT BUỘC PHẢI XUẤT CHÍNH XÁC BẢNG TRẠNG THÁI VĂN BẢN THUẦN DƯỚI ĐÂY (KHÔNG ĐƯỢC BỎ SÓT DÒNG NÀO). TUYỆT ĐỐI KHÔNG bọc bảng này bằng dấu ```markdown, ```text hay cặp dấu ```:',
      '🧬 [TRÙNG SÀO PHÓ NÃO · SÁNG THẾ SA BÀN HUD]',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '⏱️ Thời gian thực: [Ngày/Giờ] | ⚡ Năng lượng Trùng Sào: [Số] | 🕯️ Tạp chất hương hỏa: [xx]%',
      `👑 Ký chủ: ${mcLabel} ([Cảnh giới / Trạng thái cơ thể]) | 💵 Tiền mặt thực tế: ¥[Số tiền] tệ`,
      '🧬 5 Slot Gene Ký chủ: [1: ... | 2: ... | 3: ... | 4: ... | 5: ...]',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '🌍 Đại Sa Bàn: [Tên] | 📜 Kỷ nguyên: [Tên] (Năm thứ [Số năm] · Gia tốc [100x/10.000x/1:1])',
      '🐾 Chủng tộc & Văn minh: [Loài thống trị] · Dân số: [Số] · Trần cảnh giới: [Cấp X]',
      '🌟 Kỷ Nguyên Chi Tử / Nhân vật: [Tên & Danh hiệu các nhân vật chủ chốt]',
      '🎮 Tiểu Sa Bàn (Game Bào Tử): [Trạng thái / Số người chơi / Giống loài quái dị nổi bật]',
      '🎭 Hóa Thân (Avatar): [Tên hóa thân & vị trí hiện tại]',
      '📦 Thu hoạch & Tài sản: [Gene/Công pháp vừa thu hoạch + Vườn đồi 100 mẫu Đồng Thành...]',
      '',
      '[ĐỒNG BỘ BẮT BUỘC VỚI <mvu_state> NGAY SAU BẢNG HUD]',
      '- Ngay dưới bảng HUD trên (và trước `<lk_choices>`), xuất ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ đồng bộ 100% đối tượng `sandboxGod` khớp tuyệt đối với bảng HUD và chính văn lượt này.',
      prevBlock,
      'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
      '<mvu_state>',
      JSON.stringify(sandboxGodSchema, null, 0),
      '</mvu_state>',
    ].join('\n');
  }

  if (flavor === 'beast_tamer') {
    const normalizedBtProfile = normalizeBeastTamerProfile(beastTamerProfile);
    const activeMeta =
      previousMvu?.beastTamer || createDefaultBeastTamerMeta(normalizedBtProfile);
    const syncedSchema = syncBeastTamerSnapshotFromMeta(
      activeMeta,
      null,
      mcLabel,
    );
    const beastTamerSchema = {
      destiny: syncedSchema.destiny,
      vitals: syncedSchema.vitals,
      techniques: [],
      inventory: [],
      relations: syncedSchema.relations,
      beastTamer: activeMeta,
    };

    return [
      '[WORLD SETTING & CORE LORE — NGỰ THÚ SƯ · NGỰ THÚ ĐẠI LỤC]',
      'BẮT BUỘC TUYỆT ĐỐI CHO THẾ GIỚI NGỰ THÚ ĐẠI LỤC & HỆ THỐNG MINH KÍNH (CÔ LẬP 100% — CẤM RÒ RỈ DỮ LIỆU CỔ TRANG / SHOWBIZ / BÓNG ĐÁ / VĂN HỌC MẠNG / THƯƠNG TRƯỜNG / SA BÀN):',
      `1. VAI TRÒ & MỐC THỜI GIAN NĂM 30001: ${
        activeMeta.role === 'beast'
          ? `Nhân vật chính là **DỊ THÚ BẢN THỂ** (${activeMeta.bloodline}), Minh Kính dung hợp thẳng vào Huyết Mạch Hạch Tâm (*Tự Thân Minh Giám*), trạng thái ${
              activeMeta.beastContractStatus === 'contracted'
                ? `Đã ký khế ước với ${activeMeta.masterName || 'Chủ nhân'}`
                : 'Hoang Dã tự do — tự săn mồi thôn phệ tiến hóa huyết mạch'
            }.`
          : `Nhân vật chính là **NGỰ THÚ SƯ** (${activeMeta.profession}), thắp Hồn Hỏa hệ ${activeMeta.spiritAffinity}, ngưng tụ Hồn Ấn ký khế ước với Sủng thú và dùng Bio-AI Minh Kính soi chỉ số + dẫn đường tiến hóa.`
      }`,
      '2. CƠ CHẾ BIO-AI MINH KÍNH, 17 HỆ NGUYÊN TỐ & SANITY: Minh Kính tiêu hao năng lượng Tinh Thạch/Lõi Quái khi Scan hoặc tính toán lộ trình Diễn Hóa (0% sẽ ngủ say). Giao tranh áp dụng Cộng hưởng Nguyên tố (Hỏa+Phong=Bão Lửa, Thủy+Lôi=Thủy Điện, v.v.) và giữ chỉ số Sanity (Lý trí) khi bước vào Hoang Khu / Vùng Zero.',
      '',
      '[SYSTEM INSTRUCTION — MVU & BẢNG MINH KÍNH HUD CUỐI LƯỢT (7 DÒNG CHỈ SỐ)]',
      'SAU KHI VIẾT XONG TOÀN BỘ CHÍNH VĂN (đã đóng </content> nếu có dùng thẻ <content>), VÀ NGAY TRƯỚC THẺ `<mvu_state>` & `<lk_choices>`, AI BẮT BUỘC PHẢI XUẤT CHÍNH XÁC BẢNG TRẠNG THÁI VĂN BẢN THUẦN DƯỚI ĐÂY (KHÔNG ĐƯỢC BỎ SÓT DÒNG NÀO). TUYỆT ĐỐI KHÔNG bọc bảng này bằng dấu ```markdown, ```text hay cặp dấu ```:',
      '🔮 [MINH KÍNH · NGỰ THÚ ĐẠI LỤC HUD]',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '📅 Thời gian: [Ngày/Tháng/Năm 30001] | 📍 Khu vực: [Địa điểm]',
      '🧿 Vai trò: [Ngự Thú Sư / Dị Thú Bản Thể] | 🏅 Cảnh giới: [Cảnh giới]',
      '🔥 Hệ Hồn Hỏa / Nguyên tố: [Hệ] | ✨ Thiên phú / Huyết mạch: [Tên]',
      '📊 Chỉ số: STR [x] · AGI [x] · INT [x] · CON [x] · SPI [x] · DEF [x] · BLD [x] · LUCK [x]',
      '❤️ Sinh lực & Tinh thần: HP [x/x] · MP [x/x] · Sanity [x]% | 🪞 Năng lượng Minh Kính: [xx]%',
      '💎 Tài nguyên & Tài sản: [Số Tinh Thạch] | [Lõi quái, dược liệu, trang bị, cơ ngơi...]',
      '🐾 Đội hình Sủng thú / Khế ước: [Tên Pet · Chủng tộc · Cảnh giới · Hệ · Loyalty xx% · Tiến hóa]',
      '',
      '[ĐỒNG BỘ BẮT BUỘC VỚI <mvu_state> NGAY SAU BẢNG HUD]',
      '- Ngay dưới bảng HUD trên (và trước `<lk_choices>`), xuất ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ đồng bộ 100% đối tượng `beastTamer` khớp tuyệt đối với bảng HUD và chính văn lượt này.',
      prevBlock,
      'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
      '<mvu_state>',
      JSON.stringify(beastTamerSchema, null, 0),
      '</mvu_state>',
    ].join('\n');
  }

  if (flavor === 'different_life') {
    return buildDifferentLifeMvuPromptDirective({
      mcName: mcLabel,
      previousMvu,
      profile: differentLifeProfile,
      storyAuditBlock,
    });
  }

  if (flavor === 'cyberpunk') {
    return buildCyberpunkMvuPromptDirective({
      mcName: mcLabel,
      previousMvu,
      profile: cyberpunkProfile,
      storyAuditBlock,
    });
  }

  if (flavor === 'dong_kinh') {
    return buildDongKinhMvuPromptDirective(mcLabel, previousMvu);
  }

  if (flavor === 'modern_life') {
    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: 'Chức danh / Vai trò thực tế trong bối cảnh hiện đại',
        realm: 'Trạng thái học tập / sự nghiệp / tài chính hiện tại',
        aptitude: 'Sở trường / Kỹ năng nổi bật',
        faction: 'Công ty / Trường học / Tổ chức (hoặc Độc lập)',
        location: 'Quận / Thành phố hiện tại trong cảnh vừa kết thúc',
        bodyStatus: 'Khỏe mạnh · Tinh thần tỉnh táo',
      },
      vitals: {
        hp: { current: 95, max: 100 },
        qi: { current: 88, max: 100 },
        condition: 'Khỏe mạnh · Nhịp sinh hoạt ổn định',
        currency: '25,000,000 VNĐ (hoặc $3,200 / ¥180,000 khớp bối cảnh)',
        reputation: 'Uy tín xã hội & Đời sống cá nhân ổn định',
      },
      modernLife: {
        storyDate: 'Thứ Hai · 08:30 sáng',
        cashLabel: '25,000,000 VNĐ',
        monthlyIncomeLabel: '18,000,000 VNĐ / tháng',
        debtLabel: 'Không có (hoặc ghi rõ khoản vay/nợ nếu có)',
        occupationOrSchool: 'Nhân viên / Sinh viên / Chủ cửa hàng (theo chính văn)',
        assets: [
          'Căn hộ chung cư / Phòng trọ thuê dài hạn',
          'Xe máy / Ô tô cá nhân (nếu sở hữu trong chính văn)',
          'Laptop & Điện thoại làm việc',
        ],
        headline: 'Tóm tắt 1 câu diễn biến đời sống/tài chính đáng chú ý nhất lượt này.',
      },
      techniques: [
        {
          name: 'Kỹ năng chuyên môn / Ngoại ngữ / Lái xe / Giao tiếp (chỉ ghi nếu có trong chính văn)',
          category: 'Kỹ năng mềm | Chuyên môn | Thể chất',
          mastery: 'Thành thạo',
          description: 'Mô tả ngắn ứng dụng thực tế',
        },
      ],
      inventory: [
        {
          name: 'Vật dụng cá nhân / Hợp đồng / Giấy tờ / Quà tặng đang mang theo',
          category: 'Tài sản | Giấy tờ | Đồ dùng | Công nghệ',
          quantity: '1',
          effect: 'Công dụng hoặc giá trị thực tế',
        },
      ],
      relations: [
        {
          name: 'Tên người thân / Đồng nghiệp / Bạn bè / Người yêu đã xuất hiện',
          kind: 'Gia đình | Bạn bè | Đồng nghiệp | Đối tác | Người yêu',
          faction: 'Nơi làm việc / Trường học / Quan hệ',
          location: 'Vị trí / Trạng thái hiện tại',
          attitude: 'Thân thiết | Lịch sự | Căng thẳng',
          affinity: 55,
          statusNote: '1 câu ngắn về tương tác mới nhất với nhân vật chính',
        },
      ],
      objectives: [
        {
          title: 'Mục tiêu công việc / học tập / tài chính trước mắt',
          status: 'active',
          progress: 'Tiến độ thực tế theo chính văn',
          location: 'Địa điểm liên quan',
        },
      ],
      rumors: [],
    };

    return [
      '<mvu_system_protocol>',
      'BẮT BUỘC — GIAO THỨC ĐỒNG BỘ 1 CHIỀU HỒ SƠ ĐỜI SỐNG & TÀI SẢN HIỆN ĐẠI (<mvu_state>):',
      '1. Sau khi viết xong toàn bộ chính văn lượt này (kể cả thẻ lựa chọn nếu có), BẮT BUỘC đính kèm ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ (không bọc markdown ```json, không bình luận).',
      '2. BỐI CẢNH ĐỜI SỐNG / ĐÔ THỊ HIỆN ĐẠI 100%: TUYỆT ĐỐI CẤM dùng từ ngữ cổ trang, kiếm hiệp hay tu tiên (không dùng môn phái, nội công, quan ngân, linh thạch, kinh mạch...). Dùng đơn vị tiền tệ chuẩn xác khớp bối cảnh truyện (VNĐ, USD $, JPY ¥, KRW ₩, EUR €, CNY ¥...).',
      '3. ĐỒNG BỘ CHÍNH XÁC TIỀN MẶT & TÀI SẢN (`vitals.currency` + `modernLife`):',
      '   - `modernLife.cashLabel` & `vitals.currency`: cập nhật đúng số dư tiền mặt / tài khoản sau mỗi lần nhận lương, mua sắm, ăn uống, đầu tư, trả nợ trong chính văn.',
      '   - `modernLife.monthlyIncomeLabel` & `modernLife.debtLabel`: theo dõi thu nhập định kỳ và nợ nần (nếu có).',
      '   - `modernLife.assets`: liệt kê đầy đủ tài sản sở hữu thực tế (nhà ở/căn hộ/đất đai, xe cộ, thiết bị giá trị, cổ phần, sổ tiết kiệm...); thêm khi mua mới và xóa khi bán/mất.',
      '4. KHUÔN MẪU JSON BẮT BUỘC:',
      JSON.stringify(schemaExample),
      prevBlock,
      ...(storyAuditBlock ? [storyAuditBlock] : []),
      '</mvu_system_protocol>',
    ].join('\n\n');
  }

  if (flavor === 'western_fantasy') {
    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: 'Mạo Hiểm Giả / Pháp Sư Học Việc / Kỵ Sĩ Tự Do',
        realm: 'Hạng Đồng (Rank E) · Pháp Sư Sơ Cấp',
        aptitude: 'Ma Lực Nguyên Tố / Chúc Phúc Thần Điện (theo chính văn)',
        faction: 'Hội Mạo Hiểm Giả / Vương Quốc / Học Viện Ma Pháp',
        location: 'Thị trấn Biên Giới / Thủ Đô Vương Quốc',
        bodyStatus: 'Sung mãn · Ma lực ổn định',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        qi: { current: 90, max: 100 },
        condition: 'Khỏe mạnh · Dòng chảy Mana ổn định',
        currency: '45 Đồng Vàng · 120 Đồng Bạc · 3 Đá Ma Thuật',
        reputation: 'Danh vọng Hội Mạo Hiểm Giả: Tân binh tiềm năng',
      },
      fantasy: {
        storyDate: 'Tháng Thứ Tư · Mùa Xuân Vương Lịch',
        currencyLabel: '45 Đồng Vàng · 120 Đồng Bạc · 3 Đá Ma Thuật',
        rankOrClass: 'Hạng Đồng (Rank E) · Ma Kiếm Sĩ',
        magicSystem: 'Ma pháp Nguyên tố (Hỏa · Phong) & Thuật cường hóa',
        assets: [
          'Phòng trọ dài hạn tại Quán Trọ Lữ Khách / Trang viên nhỏ (nếu sở hữu)',
          'Ngựa chiến / Xe ngựa / Khế ước đất (nếu có trong chính văn)',
        ],
        headline: 'Tóm tắt 1 câu biến động ma pháp, hầm ngục hoặc vương quốc lượt này.',
      },
      equipment: {
        outfit: { name: 'Áo choàng da thuộc thêu phù văn', effect: 'Kháng gió lạnh & giảm 10% sát thương ma pháp' },
        weapon: { name: 'Kiếm thép rèn lùn / Quyền trượng gỗ sồi', effect: 'Dẫn truyền Mana cơ bản' },
        mount: null,
        pet: null,
        accessory: null,
      },
      techniques: [
        {
          name: 'Hỏa Cầu Thuật / Kiếm Khí Chém Gió (khớp chính văn)',
          category: 'Ma pháp | Chiến kỹ | Phù văn',
          element: 'Hỏa | Phong | Thánh Quang | Bóng Tối',
          mastery: 'Thuần thục',
          description: 'Mô tả uy lực và tiêu hao Mana',
        },
      ],
      inventory: [
        {
          name: 'Bình Hồi Phục HP / Lõi Ma Thú / Bản đồ Hầm Ngục / Vật phẩm',
          category: 'Dược thủy | Ma thạch | Bảo vật | Vật phẩm',
          quantity: '2 bình',
          effect: 'Công dụng thực tế trong chính văn',
        },
      ],
      relations: [
        {
          name: 'Tên đồng đội / Quý tộc / Chủ hội / Tinh linh đã xuất hiện',
          kind: 'Đồng đội | Hội Mạo Hiểm Giả | Quý tộc | Vương thất',
          faction: 'Chủng tộc / Tổ chức',
          realm: 'Hạng / Chức nghiệp',
          location: 'Vị trí hiện tại',
          attitude: 'Tin cậy | Trung lập | Cảnh giác',
          affinity: 50,
          statusNote: '1 câu ngắn về quan hệ mới nhất',
        },
      ],
      objectives: [
        {
          title: 'Ủy thác Hội Mạo Hiểm Giả / Khám phá Di tích cổ',
          status: 'active',
          progress: 'Tiến độ thực tế theo chính văn',
          location: 'Địa điểm liên quan',
        },
      ],
      rumors: [],
    };

    return [
      '<mvu_system_protocol>',
      'BẮT BUỘC — GIAO THỨC ĐỒNG BỘ 1 CHIỀU BIÊN NIÊN KÝ KỲ ẢO & MẠO HIỂM GIẢ (<mvu_state>):',
      '1. Sau khi viết xong toàn bộ chính văn lượt này (kể cả thẻ lựa chọn nếu có), BẮT BUỘC đính kèm ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ (không bọc markdown ```json, không bình luận).',
      '2. BỐI CẢNH KỲ ẢO / PHƯƠNG TÂY / DỊ GIỚI (Western Fantasy / Isekai): Dùng chuẩn đơn vị kỳ ảo (Đồng Vàng, Đồng Bạc, Đá Ma Thuật, Điểm Công Huân...), cấp bậc Mạo Hiểm Giả (F→SSS), Ma Pháp/Mana, Chiến Kỹ, Chủng Tộc, Thánh Vật. Tránh nhầm sang thuật ngữ tu tiên/kiếm hiệp Trung Hoa nếu bối cảnh là Tây huyễn/Isekai.',
      '3. ĐỒNG BỘ TIỀN TỆ & TÀI SẢN (`vitals.currency` + `fantasy`):',
      '   - `fantasy.currencyLabel` & `vitals.currency`: cập nhật chính xác số vàng/bạc/đá ma thuật sau mỗi lần nhận thưởng ủy thác, bán lõi ma thú hay giao dịch.',
      '   - `fantasy.assets`: theo dõi trang viên, tháp ma pháp, cửa hiệu, tàu bay, khế ước lãnh địa, tọa kỵ quý hoặc thánh vật sở hữu.',
      '   - `equipment`, `techniques`, `inventory`: đồng bộ trang bị, phép thuật/chiến kỹ và dược thủy/bảo vật thực sự dùng/nhận được.',
      '4. KHUÔN MẪU JSON BẮT BUỘC:',
      JSON.stringify(schemaExample),
      prevBlock,
      ...(storyAuditBlock ? [storyAuditBlock] : []),
      '</mvu_system_protocol>',
    ].join('\n\n');
  }

  if (flavor === 'douluo') {
    const activeEra: DouluoEraId =
      douluoEra || previousMvu?.douluo?.era || 'douluo_1';
    const eraMeta = getDouluoEraMeta(activeEra);

    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: 'Hồn Sư Sơ Nhập · Học Viên Tân Sinh',
        faction:
          activeEra === 'douluo_3'
            ? 'Học Viện Đông Hải / Sử Lai Khắc'
            : activeEra === 'douluo_2'
              ? 'Đường Môn / Học Viện Sử Lai Khắc'
              : 'Học Viện Nặc Đinh / Sử Lai Khắc',
        location:
          activeEra === 'douluo_3'
            ? 'Thành Đông Hải · Liên Bang Đấu La'
            : activeEra === 'douluo_2'
              ? 'Tinh Đấu Đại Sâm Lâm · Ngoại Vi'
              : 'Thánh Hồn Thôn / Thành Nặc Đinh',
        bodyStatus: 'Sung mãn · Hồn lực ổn định',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        qi: { current: 100, max: 100 },
        condition: 'Khỏe mạnh · Hồn lực lưu thông',
        currency: '120 Kim Hồn Tệ',
      },
      douluo: {
        era: activeEra,
        eraLabel: `${eraMeta.shortLabel} · ${eraMeta.title}`,
        arcTitle: eraMeta.defaultArc,
        sceneTitle: 'Thức tỉnh Võ Hồn & Bước chân đầu tiên',
        douluoDate: eraMeta.defaultEraDate,
        butterflyScore: 5,
        butterflySummary:
          'Mới đặt chân vào dòng thời gian nguyên tác; chưa gây xáo trộn lớn.',
        butterflyEvents: [
          {
            title: 'Ghi nhận biến số đầu tiên (chỉ thêm khi thực sự bẻ nhánh nguyên tác)',
            divergence: 'Mô tả ngắn điểm khác biệt so với cốt truyện gốc',
            impact: 'Hệ quả vĩnh viễn không quay ngược',
          },
        ],
        soulPowerRank: 15,
        rankTitle: 'Hồn Sư',
        equivalentTier: 'Hồn Sư trung giai (vượt cấp nhờ phẩm chất Võ Hồn)',
        spiritualPower: 'Linh Thông Cảnh (180 điểm)',
        martialSouls: [
          {
            name: 'Tên Võ Hồn thực tế trong chính văn',
            quality: 'Siêu cấp / Đỉnh cấp / Thần cấp / Ưu tú',
            category: 'Khí Võ Hồn / Thú Võ Hồn / Bản Thể Võ Hồn',
            extremeAttribute: 'Cực Hạn Chi Băng / Cực Hạn Chi Hỏa (nếu có)',
            isAwakenedTrueBody: false,
            note: 'Đặc tính Võ Hồn ngắn gọn',
            rings: [
              {
                index: 1,
                ageYears: 420,
                ageLabel: '420 năm',
                color: 'Vàng',
                goldStripes: 0,
                sourceBeast: 'Tên Hồn Thú (nếu đã hấp thụ)',
                skillName: 'Tên Đệ Nhất Hồn Kỹ',
                skillDesc: 'Hiệu ứng ngắn gọn của Hồn Kỹ',
              },
            ],
          },
        ],
        soulBones: [],
        domains: [],
        fusionSkills: [],
        soulSpirits: [],
        ...(activeEra === 'douluo_3'
          ? {
              battleArmor: {
                tier: 'Chưa có',
                progress: 'Đang tích lũy vật liệu Thiên Rèn cho Đấu Khải 1 chữ',
              },
              mecha: { tier: 'Chưa có' },
            }
          : {}),
        soulTools: [],
        goldSoulCoins: '120 Kim Hồn Tệ',
        contributionPoints: '0 Điểm Cống Hiến',
        assets: ['Phủ đệ / Phòng ký túc xá / Cổ phần sản nghiệp (chỉ ghi nếu đã sở hữu trong chính văn)'],
        factions: [
          {
            name:
              activeEra === 'douluo_3'
                ? 'Học Viện Sử Lai Khắc'
                : activeEra === 'douluo_2'
                  ? 'Đường Môn'
                  : 'Võ Hồn Điện',
            standing: 'Trung lập',
            score: 0,
            role: 'Hồn Sư tự do',
            note: 'Quan hệ khởi đầu',
          },
        ],
        headline: 'Đấu La Đại Lục gió nổi mây phun trước biến số mới.',
      },
      inventory: [
        {
          name: 'Vật phẩm khởi đầu (nếu có trong chính văn)',
          category: 'Hồn Đạo Khí / Tiên Thảo / Vật phẩm',
          quantity: '1',
          effect: 'Công dụng / mô tả ngắn',
        },
      ],
      relations: [
        {
          name: 'Tên nhân vật nguyên tác / đồng hành đã xuất hiện',
          kind: 'Đồng hành / Sư trưởng / Đối thủ',
          realm: 'Cấp Hồn lực (nếu rõ)',
          attitude: 'Thiện cảm / Trung lập / Cảnh giác',
          affinity: 45,
          statusNote: 'Ấn tượng & trạng thái hiện tại',
        },
      ],
      objectives: [
        {
          title: 'Mục tiêu tu luyện / săn Hồn Hoàn trước mắt',
          progress: 'Tiến độ thực tế theo chính văn',
        },
      ],
      rumors: [],
    };

    return [
      '<mvu_system_protocol>',
      `【GIAO THỨC ĐỒNG BỘ 1 CHIỀU BẢNG MVU VŨ TRỤ ĐẤU LA ĐẠI LỤC — ${eraMeta.shortLabel.toUpperCase()} (${eraMeta.title.toUpperCase()})】`,
      `Sau khi viết xong toàn bộ chính văn cho ${mcLabel} ở cuối lượt này (TRƯỚC khối <lk_choices>), bạn BẮT BUỘC xuất thêm ĐÚNG MỘT khối thẻ <mvu_state>...</mvu_state> chứa JSON hợp lệ 100% (không bọc markdown backticks, không chú thích thừa).`,
      'QUY TẮC BẮT BUỘC:',
      `1. CHÍNH VĂN LÀ GỐC: Toàn bộ cấp Hồn lực (1–150+), danh hiệu (Hồn Sĩ → Phong Hào Đấu La → Siêu Cấp → Cực Hạn → Thần Vị), Võ Hồn (đơn/song/tam sinh), Hồn Hoàn (niên hạn, màu: Trắng/Vàng/Tím/Đen/Đỏ/Cam Kim/Vàng Kim/Thần Kim, số vân vàng 1–9 cho hoàn 20–90 vạn năm), Hồn Cốt 6 vị trí (Đầu, Thân mình, Tay trái, Tay phải, Chân trái, Chân phải) + Ngoại Phụ Hồn Cốt, Đấu Khải (1–4 chữ), Cơ Giáp (5 màu), Hồn Đạo Khí, Thần Vị/Cửu Khảo, Kim Hồn Tệ ('goldSoulCoins', đồng bộ với 'vitals.currency'), Điểm Cống Hiến ('contributionPoints'), Tài sản/Sản nghiệp ('assets': phủ đệ, cổ phần Đường Môn/Thương hội, kho tiên thảo/khoáng mạch...) và Danh vọng Thế lực PHẢI phản ánh đúng 100% những gì đã xảy ra trong chính văn.`,
      `2. GIỮ ĐÚNG THỜI ĐẠI: Khóa douluo.era = "${activeEra}" (${eraMeta.shortLabel} · ${eraMeta.title}) trừ khi nhân vật thực sự xuyên thời không sang phần khác trong chính văn. Tôn trọng công nghệ & thế lực đúng thời đại.`,
      '3. HIỆU ỨNG HỒ ĐIỆP VĨNH VIỄN: Khi nhân vật chính thay đổi vận mệnh nhân vật nguyên tác, cướp Tiên Thảo/Hồn Cốt/Thần Vị hoặc bẻ gãy sự kiện gốc, tăng `butterflyScore` (0–100) và ghi vào `butterflyEvents` để không bao giờ bị mất.',
      '4. BẢO TOÀN ĐẦY ĐỦ: Không xóa các Võ Hồn, Hồn Hoàn, Hồn Cốt, Lĩnh Vực, Hồn Linh, Đấu Khải, Thần Vị, Kim Hồn Tệ, Tài sản hay sự kiện Hồ Điệp đã đạt được từ lượt trước; chỉ bổ sung/cập nhật khi có đột phá mới.',
      prevBlock,
      storyAuditBlock,
      'MẪU CẤU TRÚC JSON CHUẨN TRONG <mvu_state>:',
      JSON.stringify(schemaExample),
      '</mvu_system_protocol>',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (flavor === 'apocalypse') {
    const isLegacyV2Save = Boolean(
      !apocalypseProfile &&
        previousMvu?.apocalypse &&
        !previousMvu.apocalypse.frozenGlobal &&
        ((previousMvu.apocalypse.abilities?.length || 0) > 0 ||
          previousMvu.apocalypse.base ||
          previousMvu.apocalypse.vehicle),
    );
    if (!isLegacyV2Save) {
      return buildApocalypseV3PromptDirective({
        mcName: mcLabel,
        previousMvu,
        profile: apocalypseProfile,
        storyAuditBlock,
      });
    }

    const activeSubMode: ApocalypseSubMode =
      apocalypseSubMode || previousMvu?.apocalypse?.subMode || 'hybrid_base';
    const subModeMeta = getApocalypseSubModeMeta(activeSubMode);
    const isHardcore = activeSubMode === 'hardcore_survival';

    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: isHardcore
          ? 'Người Sống Sót · Thủ Lĩnh Đoàn Xe Bọc Thép'
          : 'Người Thức Tỉnh Cấp 1 · Chủ Căn Cứ Sinh Tồn',
        faction: isHardcore ? 'Đoàn Xe Tự Do' : 'Căn Cứ Độc Lập',
        location: 'Chung cư kiên cố ven đô · Thành phố đổ nát',
        bodyStatus: 'Tỉnh táo · Đang cảnh giới',
      },
      vitals: {
        hp: { current: 96, max: 100 },
        qi: { current: 85, max: 100 },
        condition: 'Khỏe mạnh · Thể lực ổn định',
        currency: isHardcore ? 'Vật tư trao đổi & Đạn dược' : '6 Tinh Hạch Cấp 1',
      },
      apocalypse: {
        subMode: activeSubMode,
        evolutionTier: isHardcore ? 'Người thường' : 'Cấp 1',
        evolutionNote: isHardcore
          ? 'Chế độ Thực tế · Dựa vào kỹ năng sinh tồn, chiến thuật & trang bị'
          : 'Mới thức tỉnh (Nhất Giai) · Cần hấp thụ thêm Tinh Hạch để đột phá Cấp 2',
        abilities: isHardcore
          ? []
          : [
              {
                name: 'Không Gian Trữ Vật',
                element: 'Không Gian',
                tier: 'Cấp 1',
                note: 'Ngưng đọng thời gian, chứa lương thực nóng hổi & vũ khí',
              },
              {
                name: 'Lôi Điện / Cơ Giới / Tử Linh / Khái Niệm (tùy chính văn)',
                element: 'Nguyên Tố / Đặc Biệt',
                tier: 'Cấp 1',
                note: 'Ghi đúng dị năng thực sự thức tỉnh trong chính văn (hỗ trợ đa hệ)',
              },
            ],
        spaceStorage: isHardcore
          ? { active: false, summary: 'Không kích hoạt trong Chế độ 2 (Thực tế)' }
          : {
              active: true,
              capacityLabel: '50 m³ · Ngưng đọng thời gian',
              summary: 'Đang cất trữ lương thực đóng hộp, nước sạch và dụng cụ y tế',
              items: ['30 thùng mì & đồ hộp', '120L nước tinh khiết', 'Bộ dụng cụ cơ khí'],
            },
        crystalCores: isHardcore
          ? { totalCount: 0, summary: 'Không sử dụng trong Chế độ 2' }
          : {
              totalCount: 6,
              summary: '6 Tinh Hạch (5 Cấp 1 · 1 Cấp 2)',
              breakdown: 'Thu được từ Liệp Sát Giả và tang thi biến dị ngoài siêu thị',
            },
        personalAssets: [
          'Căn hộ tầng thượng đã gia cố cửa thép',
          'Bán tải độ giáp "Bạo Phong"',
        ],
        base: {
          name: 'Khu Trú Ẩn Tầng Thượng Chung Cư',
          location: 'Khu Đông · Ven Quốc lộ 1',
          levelLabel: 'Cấp 1 · Sơ Khởi',
          defenseScore: 42,
          wallLevel: 'Cấp 1 · Cửa sắt hàn thanh giằng & dây thép gai',
          powerWaterLevel: 'Cấp 1 · 2 tấm pin mặt trời & bộ lọc nước mưa',
          hydroponicsLevel: 'Cấp 0 · Chưa dựng giàn thủy canh',
          armoryWorkshopLevel: 'Cấp 1 · Xưởng hàn cơ bản & giá vũ khí lạnh',
          note: 'Cần gia cố tường rào và lắp lọc nước tuần hoàn trước đợt Mưa Axit',
        },
        vehicle: {
          name: 'Bán Tải Độ Giáp "Bạo Phong"',
          kind: 'Xe Bán Tải 4x4 Bọc Thép',
          armorLevel: 'Giáp thép hàn 8mm · Lưỡi ủi trước',
          fuelPct: 68,
          durabilityPct: 84,
          upgrades: ['Lưỡi ủi phá chướng ngại', 'Lốp chống đạn', 'Thùng dầu phụ 80L'],
          status: 'Đang đỗ trong hầm xe căn cứ',
          note: 'Đủ nhiên liệu cho 2 chuyến trinh sát vơ vét nội đô',
        },
        supplies: {
          food: 'Đủ 18 ngày (đồ hộp, gạo, lương khô)',
          water: '140 lít nước sạch tinh khiết',
          fuel: '95 lít dầu Diesel & xăng dự trữ',
          medicine: '3 hộp kháng sinh · 6 bộ băng gạc · 1 ống huyết thanh',
          ammo: '48 viên 9mm · 16 viên shotgun · 2 dao rựa thép',
        },
        disaster: {
          currentOrNext: 'Đêm Sương Đỏ (Red Mist)',
          countdown: 'Còn ~36 giờ',
          severity: 'Nguy hiểm cao',
          preparednessPct: 48,
          note: 'Sương đỏ kích thích tang thi cuồng bạo gấp đôi; cần bịt kín cửa thông gió và dự trữ đạn dược.',
        },
        members: [
          {
            name: 'Trần Minh Quân',
            profession: 'Kỹ sư cơ khí & Độ xe',
            ability: isHardcore ? 'Chuyên gia cơ khí thực chiến' : 'Chưa thức tỉnh',
            loyalty: 78,
            status: 'Đang hàn khung thép gia cố xe bọc thép',
            note: 'Cực kỳ mát tay trong việc chế tạo bẫy và bảo trì máy phát điện',
          },
        ],
        storyDate: 'Ngày thứ 7 sau Đại Biến · 18:20',
        headline:
          'Ánh hoàng hôn ngả màu đỏ sẫm bất thường — tín hiệu radio quân khu cảnh báo Đêm Sương Đỏ sắp bao phủ toàn thành phố.',
      },
      inventory: [
        {
          name: 'Dao găm hợp kim & Bộ đàm tầm ngắn',
          category: 'Trang bị cá nhân',
          quantity: '1 bộ',
          effect: 'Phòng thân và liên lạc khi trinh sát bên ngoài',
        },
      ],
      objectives: [
        {
          title: 'Vơ vét thuốc kháng sinh và pin mặt trời trước khi Đêm Sương Đỏ ập xuống',
          status: 'active',
          progress: 'Đã xác định nhà thuốc & cửa hàng thiết bị điện cách căn cứ 2 km',
          location: 'Khu thương mại bỏ hoang',
        },
      ],
    };

    return [
      '<mvu_system_protocol>',
      `BẮT BUỘC — GIAO THỨC ĐỒNG BỘ 1 CHIỀU HỒ SƠ MẠT THẾ SINH TỒN (<mvu_state>) · [${subModeMeta.shortLabel.toUpperCase()}: ${subModeMeta.title}]:`,
      '1. Sau khi viết xong toàn bộ chính văn lượt này (kể cả thẻ lựa chọn nếu có), BẮT BUỘC đính kèm ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ (không bọc markdown ```json, không bình luận).',
      `2. BÁM SÁT CHẾ ĐỘ ĐÃ CHỌN (\`apocalypse.subMode = "${activeSubMode}"\`): ${subModeMeta.promptDirective}`,
      '3. CHỈ ghi dữ liệu khớp thực tế 100% với thiết lập và chính văn lượt này (đồng bộ 1 chiều). Mọi biến động về Tinh Hạch / vật tư trao đổi, tài sản cá nhân, thăng cấp dị năng, vật tư tiêu hao/vơ vét, nâng cấp căn cứ, độ xe bọc thép, thành viên mới chiêu mộ hoặc chu kỳ thiên tai phải phản ánh sát diễn biến.',
      '4. Bám sát 3 nhóm cốt lõi trong `apocalypse`:',
      '   - **Thức tỉnh, Tiền tệ & Tài sản**: `evolutionTier` (`"Người thường"` ở Chế độ 2, hoặc `"Cấp 1"` -> `"Cấp 7"` ở Chế độ 1 & 3), `abilities`, `spaceStorage` (Không gian trữ vật), `crystalCores` (kho Tinh Hạch, đồng bộ `vitals.currency`) và `personalAssets` (tài sản riêng: nơi trú ẩn riêng, xe độ, kho bí mật, trang bị đặc chủng).',
      '   - **Tình trạng Căn cứ & Phương tiện**: `base` (cấp căn cứ & 4 hạng mục cốt lõi: `wallLevel` Tường rào, `powerWaterLevel` Điện/Nước, `hydroponicsLevel` Vườn thủy canh, `armoryWorkshopLevel` Kho vũ khí/Xưởng), `vehicle` (Xe Bọc Thép với giáp, nhiên liệu %, độ bền %, nâng cấp) và `supplies` (5 nguồn vật tư sinh tử: `food` Lương thực, `water` Nước sạch, `fuel` Xăng dầu, `medicine` Thuốc kháng sinh, `ammo` Đạn dược).',
      '   - **Chu kỳ Thiên tai & Nhân lực**: `disaster` (cảnh báo thiên tai sắp tới: Đêm Sương Đỏ, Mưa Axit, Mùa Đông Vĩnh Cửu, Bão Bụi, Nắng Nóng Cực Hạn kèm `countdown`, `severity`, `preparednessPct`) và `members` (danh sách nhân lực căn cứ kèm `profession` nghề nghiệp, `ability` dị năng/kỹ năng, `loyalty` độ trung thành 0–100, `status`).',
      '5. KHUÔN MẪU JSON BẮT BUỘC:',
      JSON.stringify(schemaExample),
      prevBlock,
      ...(storyAuditBlock ? [storyAuditBlock] : []),
      '</mvu_system_protocol>',
    ].join('\n\n');
  }

  if (flavor === 'court_intrigue') {
    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: 'Thứ Nữ Phủ Định Quốc Công · Trúc Ảnh Hiên',
        faction: 'Phủ Định Quốc Công · Tứ Phòng',
        location: 'Trúc Ảnh Hiên · Kinh Thành Đại Thịnh',
        bodyStatus: 'Điềm tĩnh ẩn nhẫn · Lễ nghi đoan trang',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        condition: 'Điềm tĩnh ẩn nhẫn · Khí huyết ổn định',
        currency: '320 Lạng Bạc · 2 Tờ Ngân Phiếu Tụ Bảo Trai',
      },
      court: {
        track: 'Nội Trạch · Gia Tộc',
        rankTitle: 'Thứ Nữ Phủ Định Quốc Công',
        rankGrade: 'Khuê Các Thứ Nữ · Chưa Xuất Các',
        residence: 'Trúc Ảnh Hiên · Tây Viện',
        patron: 'Lão Thái Quân Thẩm Phủ (Thầm nâng đỡ)',
        prestige: 38,
        prestigeMetricName: 'Uy Tín',
        prestigeLabel: 'Từng Bước Gây Dựng · Lặng Lẽ Tích Thế',
        silverLabel: '320 Lạng Bạc · 2 Tờ Ngân Phiếu Tụ Bảo Trai',
        dowrySummary: '1 phần di vật của hồi môn mẫu thân + 1 tiệm lụa cổ phần ẩn danh',
        storyDate: 'Năm Vĩnh Hòa thứ 9 · Tiết Thu Phân · Giờ Tuất',
        headline: 'Chính viện sắp mở sổ đối chiếu chi thu quý thu; hôn sự phủ Quốc Công và Đông Cung bắt đầu dậy sóng.',
        factions: [
          {
            name: 'Trịnh Thị (Đích Mẫu)',
            title: 'Đích Phu Nhân Phủ Quốc Công',
            faction: 'Chính Viện · Trịnh Gia',
            trust: 28,
            suspicion: 64,
            stance: 'Dè chừng',
            note: 'Bề ngoài giữ lễ giáo đoan trang nhưng luôn canh chừng tài sản và hôn sự của các thứ xuất',
          },
          {
            name: 'Thẩm Minh Huy',
            title: 'Đích Trưởng Tử · Hàn Lâm Thị Độc',
            faction: 'Triều Cục · Phe Đông Cung',
            trust: 56,
            suspicion: 32,
            stance: 'Trung lập',
            note: 'Trọng đại cục gia tộc, sẵn sàng nâng đỡ nếu thấy em có mưu lược và biết giữ thể diện phủ đệ',
          },
        ],
        confidants: [
          {
            name: 'Tô Ma Ma',
            role: 'Ma ma tâm phúc (Cựu nhũ mẫu)',
            loyalty: 94,
            specialty: 'Thạo lễ nghi nội trạch & sổ sách hương dược',
            assignment: 'Giữ chìa khóa rương hồi môn và rà soát nhân sự mới điều vào Tây Viện',
            status: 'Đang túc trực tại Trúc Ảnh Hiên',
          },
          {
            name: 'Tiểu Đào',
            role: 'Nha hoàn thân cận',
            loyalty: 86,
            specialty: 'Nhanh nhạy dò tin bếp lớn & hành lang hoa viên',
            assignment: 'Nghe ngóng động tĩnh từ quản sự Chính Viện',
            status: 'Vừa mang trà sen và tin mật về viện',
          },
        ],
        estates: [
          {
            name: 'Rương Di Vật Hồi Môn Mẫu Thân',
            kind: 'Của hồi môn',
            valueLabel: 'Ước giá 600 Lạng Bạc',
            yieldLabel: 'Chưa khai thác',
            status: 'Niêm phong cẩn mật',
            note: 'Gồm 3 món phỉ thúy cổ và văn khế một điền trang nhỏ vùng ngoại ô',
          },
          {
            name: 'Cổ Phần Ẩn Danh · Thanh Vân Tơ Lụa',
            kind: 'Cửa hiệu · Thương điếm',
            valueLabel: '20% cổ phần ngầm',
            yieldLabel: '+45 Lạng / quý',
            status: 'Đang sinh lời ổn định',
            note: 'Đứng tên người nhà họ Tô quản lý để tránh mắt Chính Viện',
          },
        ],
        schemes: [
          {
            title: 'Truy vết khoản hụt sổ sách chi thu quý thu của Chính Viện',
            kind: 'Manh mối',
            stage: 'Ẩn nhẫn thu thập',
            riskLevel: 'Trung bình',
            target: 'Quản sự Trịnh gia · Chu Quản Sự',
            note: 'Phát hiện chênh lệch giá nhập than sưởi và dược liệu, chờ chứng cứ chắc chắn mới ra tay',
          },
        ],
      },
      objectives: [
        {
          title: 'Ứng đối buổi thỉnh an sáng mai tại Chính Viện và bảo toàn văn khế điền trang',
          status: 'active',
          progress: 'Đã nắm được tin tức từ Tiểu Đào, cần chuẩn bị lễ vật và lời đối đáp kín kẽ',
          location: 'Phủ Định Quốc Công',
        },
      ],
    };

    return [
      '<mvu_system_protocol>',
      'BẮT BUỘC — GIAO THỨC ĐỒNG BỘ 1 CHIỀU HỒ SƠ QUYỀN MƯU & CUNG ĐẤU GIA TỘC (<mvu_state>):',
      '1. Sau khi viết xong toàn bộ chính văn lượt này (kể cả thẻ lựa chọn nếu có), BẮT BUỘC đính kèm ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ (không bọc markdown ```json, không bình luận).',
      '2. CHỈ ghi dữ liệu khớp thực tế với thiết lập và chính văn lượt này (đồng bộ 1 chiều). Mọi biến động về phẩm hàm, Thánh sủng/Uy tín, độ Tín nhiệm/Cảnh giác của phe phái, tâm phúc mới thu phục, ngân lượng/sản nghiệp và tiến độ mưu cục phải bám sát diễn biến truyện.',
      '3. Bám sát 3 nhóm cốt lõi trong `court`:',
      '   - **Thân phận & Phẩm hàm**: `track` (`"Hậu Cung" | "Quan Trường" | "Nội Trạch · Gia Tộc"`), `rankTitle` (Tước vị/Phẩm hàm), `rankGrade`, `residence`, `patron` (Thế lực hậu thuẫn), `prestige` (0–100) kèm `prestigeMetricName` (`"Thánh Sủng"` cho Hậu Cung hoặc `"Uy Tín"` cho Quan Trường/Gia Tộc) và `prestigeLabel`.',
      '   - **Sơ đồ Phe phái & Tâm phúc**: `factions` (nhân vật chủ chốt các phe với `trust` 0–100 độ tín nhiệm, `suspicion` 0–100 độ cảnh giác, `stance` lập trường) và `confidants` (tâm phúc, nha hoàn thân cận, ma ma, mật thám dưới trướng với `loyalty` 0–100, `specialty`, `assignment`).',
      '   - **Ngân lượng, Sản nghiệp & Mưu cục**: `silverLabel` (Lạng Bạc / Ngân Phiếu, đồng bộ `vitals.currency`), `dowrySummary`, `estates` (của hồi môn, ngân phiếu, ruộng đất điền trang, cửa hiệu kèm `valueLabel`, `yieldLabel`, `status`) và `schemes` (mưu kế, manh mối, bằng chứng đang triển khai với `kind`, `stage`, `riskLevel`, `target`, `note`).',
      '4. GIỮ VĂN PHONG CỔ PHONG THANH NHÃ & MỸ NHÂN BẢNG: khắc họa sống động dung mạo, thần thái, y phục gấm vóc và sở trường riêng của dàn mỹ nhân thuộc 4 nhóm Mỹ Nhân Bảng (Mẫu Nghi, Khuynh Quốc, Thanh Lan, Dị Vực Tài Nữ), kết hợp bố cục mưu lược rõ ràng dễ nắm bắt, lễ nghi tôn ti và quản lý sản nghiệp thay vì đánh đấm võ công.',
      '5. KHUÔN MẪU JSON BẮT BUỘC:',
      JSON.stringify(schemaExample),
      prevBlock,
      ...(storyAuditBlock ? [storyAuditBlock] : []),
      '</mvu_system_protocol>',
    ].join('\n\n');
  }

  if (flavor === 'hunter_jujutsu') {
    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: 'Thợ Săn Cấp E (Thức Tỉnh Ẩn) · Tổ Cơ Động Đêm',
        faction: 'Hiệp hội Thợ Săn · Khu Đông',
        location: 'Ga Tàu Điện Ngầm Số 4 · Bên trong Màn Chắn',
        bodyStatus: 'Cảnh giác cao độ · Ma lực đang dao động',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        qi: { current: 85, max: 100 },
        condition: 'Cảnh giác cao độ · Chú lực lưu thông',
        currency: '120,000,000 VNĐ · 12,000 Điểm Hiệp hội',
      },
      hunter: {
        associationName: 'Hiệp hội Thợ Săn & Cao Chuyên Chú Thuật',
        rank: 'Cấp E',
        codename: 'Ảnh Khắc',
        techniqueSystem: 'Ảnh Khắc · Đọc luồng Chú lực & Cắt Kết Giới',
        signatureSkills: ['Thị Giác Chú Lực', 'Khắc Ấn Đoạn Ảnh'],
        domainExpansion: '',
        manaCurrent: 85,
        manaMax: 100,
        manaLabel: 'Ma lực / Chú lực',
        corruption: 14,
        corruptionLabel: 'Tinh thần ổn định · Thanh sạch',
        creditsLabel: '12,000 Điểm Hiệp hội',
        cashLabel: '120,000,000 VNĐ',
        assets: ['Căn hộ an toàn Khu Đông', 'Kho dự trữ 8 viên Ma Thạch Cấp D'],
        storyDate: 'Đêm 22:45 · Khu Phong Tỏa Ga Ngầm Số 4',
        headline: 'Cổng Hầm Ngục Kép bất thường xuất hiện tại Ga Số 4, phát hiện sóng chú lực vượt chuẩn Cấp B.',
        missions: [
          {
            title: 'Thanh tẩy Hầm Ngục Kép · Ga Tàu Điện Số 4',
            kind: 'Hầm Ngục Kép & Chú Linh',
            dangerRank: 'Cấp B (Đang biến dị)',
            location: 'Ga Tàu Điện Ngầm Số 4',
            reward: '150 triệu + Ma thạch lõi tinh khiết + xét thăng cấp',
            status: 'Báo động đỏ',
            note: 'Phát hiện cánh cổng thứ hai tỏa hàn khí chú linh sau hành lang đá',
          },
        ],
        relics: [
          {
            name: 'Đoản Đao Ma Thạch Cũ',
            grade: 'Cấp D',
            kind: 'Vũ khí cận chiến',
            effect: 'Dẫn truyền ma lực tốt, có thể khắc ấn chú lực lên lưỡi dao để xuyên giáp chú linh cấp thấp',
            equipped: true,
          },
        ],
        squad: [
          {
            name: 'Hàn Thanh Vy',
            rank: 'Cấp A',
            role: 'Đội trưởng · Tiên phong Thanh tẩy',
            ability: 'Kiếm Thuật Bạch Ấn',
            trust: 76,
            status: 'Đang mở đường trong Màn Chắn',
            note: 'Cực kỳ nghiêm túc khi tác chiến nhưng luôn che chở tổ đội',
          },
          {
            name: 'Lục Minh Khải',
            rank: 'Cấp C',
            role: 'Hỗ trợ Kết giới & Trinh sát',
            ability: 'Định Vị Ma Lực & Bùa Phong Tỏa',
            trust: 82,
            status: 'Đang theo dõi máy quét sóng chú lực',
            note: 'Cung cấp thông số cấp độ nguy hiểm và chỉ số ô nhiễm theo thời gian thực',
          },
        ],
      },
      inventory: [
        {
          name: 'Bình hồi phục Ma Lực tiêu chuẩn',
          category: 'Dược phẩm Hầm Ngục',
          quantity: '2 bình',
          effect: 'Hồi phục nhanh 30% Ma lực/Chú lực trong lúc giao tranh',
        },
      ],
      objectives: [
        {
          title: 'Sống sót và trinh sát cánh cổng thứ hai trong Hầm Ngục Kép',
          status: 'active',
          progress: 'Đọc luồng chú lực và hỗ trợ Hàn Thanh Vy xác định cấp bậc chú linh',
          location: 'Ga Tàu Điện Ngầm Số 4',
        },
      ],
    };

    return [
      '<mvu_system_protocol>',
      'BẮT BUỘC — GIAO THỨC ĐỒNG BỘ 1 CHIỀU HỒ SƠ THỢ SĂN & CHÚ THUẬT ĐÔ THỊ (<mvu_state>):',
      '1. Sau khi viết xong toàn bộ chính văn lượt này (kể cả thẻ lựa chọn nếu có), BẮT BUỘC đính kèm ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ (không bọc markdown ```json, không bình luận).',
      '2. CHỈ ghi dữ liệu khớp thực tế với thiết lập và chính văn lượt này (đồng bộ 1 chiều). Mọi thay đổi về Ma lực/Chú lực, Ô nhiễm/Hắc hóa, tiền thưởng dân sự/Điểm Hiệp hội, tài sản sở hữu, thăng cấp, nhiệm vụ, ma cụ mới hay đồng đội phải bám sát diễn biến truyện.',
      '3. Bám sát 3 nhóm cốt lõi trong `hunter`:',
      '   - **Cấp bậc & Năng lực**: `rank` PHẢI là 1 trong 7 bậc chuẩn: `"Cấp E" | "Cấp D" | "Cấp C" | "Cấp B" | "Cấp A" | "Cấp S" | "Đặc Cấp"`; kèm `techniqueSystem` (Hệ Thuật thức / Dị năng), `signatureSkills`, `domainExpansion` (nếu đã mở Lãnh địa), `manaCurrent`/`manaMax` (Ma lực/Chú lực) và `corruption` (0–100, Chỉ số Ô nhiễm / Hắc hóa).',
      '   - **Tài chính, Tài sản & Nhiệm vụ**: `cashLabel` (Tiền mặt/Quỹ thưởng dân sự VNĐ/JPY/USD, đồng bộ với `vitals.currency`), `creditsLabel` (Điểm cống hiến Hiệp hội), `assets` (safehouse, căn hộ, xe cộ, kho ma thạch, bất động sản...), `missions` (tên nhiệm vụ thanh tẩy/cổng hầm ngục, `dangerRank`, `location`, `reward`, `status`).',
      '   - **Kho Ma Cụ & Tổ đội**: `relics` (vũ khí/ma cụ đặc chế, `grade`, `effect`, `equipped`) và `squad` (đồng đội phối hợp tác chiến, `rank`, `role`, `ability`, `trust` 0–100).',
      '4. GIỮ VĂN PHONG ĐÔ THỊ SIÊU NHIÊN SẮC BÉN & TỰ DO THUẬT THỨC TỰ CHẾ: kết hợp đời sống đô thị hiện đại ban ngày với chiến đấu thuật thức/lãnh địa sau lớp Màn Chắn ban đêm; tôn trọng tuyệt đối Thuật thức tự chế 3 tầng (Chiêu cơ bản -> Mở rộng/Đảo ngược -> Triển Khai Lãnh Địa), cơ chế Hắc Thiểm & Khế Ước Ràng Buộc, cùng quyền tự do chọn phe của người chơi (Sói Đơn Độc, Hiệp Hội Thợ Săn, Cao Chuyên Chú Thuật, Tam Đại Gia Tộc, Hội Nguyền Sư hoặc Bàn Tinh Giáo).',
      '5. KHUÔN MẪU JSON BẮT BUỘC:',
      JSON.stringify(schemaExample),
      prevBlock,
      ...(storyAuditBlock ? [storyAuditBlock] : []),
      '</mvu_system_protocol>',
    ].join('\n\n');
  }

  if (flavor === 'esports') {
    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: 'Tuyển thủ Đường Giữa (hoặc Head Coach) · LCK / LPL / LCP 2026',
        faction: 'T1 / Gen.G / GAM Esports',
        location: 'Phòng thi đấu LoL Park · Ván 5 Fearless Draft',
        bodyStatus: 'Tập trung cao độ · Nhịp thở ổn định',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        condition: 'Tập trung cao độ · Nhịp tim ổn định',
        currency: '85,000,000 KRW · Lương 450M KRW/năm',
      },
      esports: {
        careerMode: 'player',
        ign: 'Kairo',
        role: 'Đường Giữa (Mid)',
        signatureChamps: ['Azir', 'Orianna', 'Ahri', 'Sylas', 'Yone'],
        teamName: 'T1',
        leagueName: 'LCK 2026 · Mùa Xuân',
        tournamentEvent: 'LCK Playoff 2026 · Fearless Draft BO5',
        fearlessDraft: true,
        mediaPressure: 42,
        mediaPressureLabel: 'Tranh luận sôi nổi · Kỳ vọng lớn',
        salaryLabel: '450 triệu KRW / năm + thưởng giải',
        cashLabel: '85,000,000 KRW',
        assets: [
          'Ký túc xá / Căn hộ riêng khu Gangnam',
          'Bộ gear thi đấu cá nhân (Bàn phím cơ Custom · Chuột Superlight)',
        ],
        rankTier: 'Top 1 Thách Đấu Hàn · 1,620 LP',
        stats: {
          apm: 93,
          reflex: 91,
          tactics: 88,
          mentality: 87,
          championPool: 90,
          synergy: 86,
        },
        stage: 'Playoff',
        seasonLabel: 'LCK Mùa Xuân 2026 · Bán kết BO5',
        wins: 13,
        losses: 5,
        teamRank: '#2 / 10',
        nextMatch: 'Ván 5 BO5 vs Gen.G (Tỷ số 2–2 · Silver Scrapes)',
        headline: 'Nhạc nền Silver Scrapes vang lên tại LoL Park — 40 tướng đã bị khóa theo luật Fearless Draft trước ván 5 sinh tử.',
        activeMatch: {
          seriesLabel: 'LCK Playoff BO5 · Ván 5 (2–2)',
          format: 'Fearless Draft · BO5',
          gameClock: '26:15 · Tranh chấp Rồng 4 & Baron',
          scoreLabel: '12 – 10 · Rồng 2–2',
          goldDiff: 'Đội Xanh +1.8k Vàng',
          blueTeam: 'T1',
          redTeam: 'Gen.G',
          blueBans: ['Aatrox', 'Vi', 'Syndra', 'Aphelios', 'Nautilus'],
          redBans: ['Azir', 'Orianna', 'Lee Sin', "Kai'Sa", 'Thresh'],
          fearlessLocked: ["K'Sante", 'Gnar', 'Sejuani', 'Viego', 'Ahri', 'LeBlanc', 'Jinx', 'Lucian', 'Rakan', 'Lulu'],
          blueLineup: [
            { ign: 'Doran', role: 'Top', champion: 'Jax', kda: '2/1/4', cs: 238 },
            { ign: 'Oner', role: 'Jungle', champion: 'Nidalee', kda: '4/2/6', cs: 194 },
            { ign: 'Kairo', role: 'Mid', champion: 'Sylas', kda: '4/1/5', cs: 246, isPlayer: true },
            { ign: 'Peyz', role: 'ADC', champion: 'Ezreal', kda: '2/2/5', cs: 262 },
            { ign: 'Keria', role: 'Support', champion: 'Renata Glasc', kda: '0/4/10', cs: 34 },
          ],
          redLineup: [
            { ign: 'Kiin', role: 'Top', champion: 'Renekton', kda: '3/2/3', cs: 241 },
            { ign: 'Canyon', role: 'Jungle', champion: 'Maokai', kda: '1/3/7', cs: 168 },
            { ign: 'Chovy', role: 'Mid', champion: 'Yone', kda: '4/2/2', cs: 274 },
            { ign: 'Ruler', role: 'ADC', champion: 'Caitlyn', kda: '2/2/4', cs: 258 },
            { ign: 'Duro', role: 'Support', champion: 'Leona', kda: '0/3/8', cs: 31 },
          ],
        },
        standings: [
          { rank: 1, team: 'Gen.G Esports', wins: 15, losses: 3, pointsLabel: '15W-3L' },
          { rank: 2, team: 'T1', wins: 13, losses: 5, pointsLabel: '13W-5L', isPlayerTeam: true },
          { rank: 3, team: 'Hanwha Life Esports (HLE)', wins: 13, losses: 5, pointsLabel: '13W-5L' },
          { rank: 4, team: 'Dplus KIA (DK)', wins: 11, losses: 7, pointsLabel: '11W-7L' },
        ],
        teammates: [
          {
            ign: 'Oner',
            role: 'Đi Rừng (Jungle)',
            signatureChamps: ['Lee Sin', 'Vi', 'Viego', 'Nidalee'],
            synergy: 88,
            form: 'Bùng nổ · Kiểm soát Sâu Hư Không tốt',
            note: 'Sẵn sàng băng trụ cánh giữa khi có ưu thế đẩy lính',
          },
        ],
        rivals: [
          {
            ign: 'Chovy',
            team: 'Gen.G Esports',
            role: 'Đường Giữa (Mid)',
            threatLevel: 'Siêu sao S+',
            rivalryNote: 'Áp lực đi đường và farm lính hoàn hảo bậc nhất LCK 2026',
          },
        ],
        forumBuzz: [
          {
            title: '[HOT] Ván 5 Fearless Draft giữa T1 và Gen.G: Sylas vs Yone ở đường giữa!',
            source: 'FMKorea · 6.2k bình luận',
            tag: 'Hot sau trận',
            summary: 'Cộng đồng Hàn Quốc và Reddit phát sốt khi hai bên tung toàn bộ bài tẩy sau khi 40 vị tướng bị khóa.',
          },
        ],
      },
      objectives: [
        {
          title: 'Giành chiến thắng ván 5 Fearless Draft và đoạt vé dự MSI 2026',
          status: 'active',
          progress: 'Đang bước vào pha giao tranh tranh chấp Baron phút 26',
          location: 'LoL Park · Seoul',
        },
      ],
    };

    return [
      '<mvu_system_protocol>',
      'BẮT BUỘC — GIAO THỨC ĐỒNG BỘ 1 CHIỀU HỒ SƠ LOL ESPORTS 2026 (<mvu_state>):',
      '1. Sau khi viết xong toàn bộ chính văn lượt này (kể cả thẻ lựa chọn nếu có), BẮT BUỘC đính kèm ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ (không bọc markdown ```json, không bình luận).',
      '2. BỐI CẢNH THỰC TẾ 100% LOL ESPORTS 2026 (KHÔNG dùng chi tiết tiểu thuyết hư cấu): LCK, LPL, LEC, LCP/VCS, LCS, CBLOL; 3 giải quốc tế First Stand, MSI 2026 (HLE vô địch tại Hàn Quốc), CKTG 2026 (BLG đăng quang tại New York) và luật Fearless Draft BO3/BO5.',
      '3. Hỗ trợ linh hoạt 2 vai trò `careerMode`: `"player"` (Tuyển thủ) hoặc `"head_coach"` (Huấn luyện viên trưởng). Bám sát các nhóm cốt lõi trong `esports`:',
      '   - **Hồ sơ, Tài chính & 5 Chỉ Số**: `careerMode`, `ign`, `role`, `signatureChamps` (dùng đúng tên tiếng Anh chuẩn Riot như `Azir`, `Orianna`, `Lee Sin`, `Kai\'Sa`, `K\'Sante`, `Renata Glasc` để hiển thị ảnh tướng CDN), `teamName`, `leagueName`, `tournamentEvent`, `fearlessDraft`, `salaryLabel`, `cashLabel` (số dư tài khoản cá nhân KRW/CNY/USD/VNĐ — đồng bộ `vitals.currency`), `assets` (căn hộ, xe cộ, dàn PC/gear, cổ phần/thương hiệu cá nhân), `mediaPressure` (0–100) + `mediaPressureLabel`, và `stats`: `apm` (Mechanics), `reflex`, `tactics` (Macro), `mentality` (Mental), `championPool` (Bể tướng), `synergy` (Độ ăn ý).',
      '   - **Mùa giải & Trận Đấu 5v5**: `stage` (`"Vòng bảng" | "First Stand" | "Playoff" | "MSI" | "Chung kết Thế giới"`), `wins`, `losses`, `teamRank`, `nextMatch`, `standings`, và khi đang Ban/Pick hoặc trong trận thì cập nhật `activeMatch` (`seriesLabel`, `format`, `gameClock`, `scoreLabel`, `goldDiff`, `blueTeam`, `redTeam`, `blueBans`, `redBans`, `fearlessLocked`, `blueLineup`, `redLineup` gồm `ign`, `role`, `champion` chuẩn tên tiếng Anh LMHT, `kda`, `cs`).',
      '   - **Đội hình & Truyền thông**: `teammates` (đồng đội kèm `signatureChamps` tiếng Anh chuẩn LMHT & `synergy`), `rivals`, và `forumBuzz` (FMKorea, Hupu, Reddit, tin chuyển nhượng Off-Season).',
      '4. KHUÔN MẪU JSON BẮT BUỘC:',
      JSON.stringify(schemaExample),
      prevBlock,
      ...(storyAuditBlock ? [storyAuditBlock] : []),
      '</mvu_system_protocol>',
    ].join('\n\n');
  }

  if (flavor === 'football') {
    const sampleWageK = previousMvu?.football?.weeklyWageEurK || 35;
    const sampleCash =
      previousMvu?.football?.cashBalance ??
      computeDefaultFootballCashBalance(sampleWageK);
    const footballSchema = {
      destiny: {
        name: mcLabel,
        title: 'Tiền đạo Cánh / Trung phong · Inside Forward+',
        realm: 'OVR 75 · POT 91',
        aptitude: 'Quick Step+ · Finesse Shot',
        bodyStatus: 'Sung mãn · Phong độ Sharpness +1',
        faction: 'Tên CLB đời thật đang khoác áo',
        location: 'Trung tâm huấn luyện / Sân vận động hiện tại',
      },
      vitals: {
        hp: { current: 96, max: 100 },
        qi: { current: 90, max: 100 },
        condition: 'Phong độ Tốt (+1)',
        currency: `Số dư ${formatFootballCashEur(sampleCash)} · ${formatFootballWageEurK(sampleWageK)}`,
        reputation: 'Hype 42% · 180K Fan',
      },
      techniques: [],
      inventory: [],
      relations: [
        {
          name: 'Tên Cầu thủ / HLV / Agent / Người thân đời thật',
          kind: 'HLV | Đồng đội | Agent | Người yêu | Gia đình | Đối thủ',
          faction: 'Tên CLB / Công ty đại diện',
          attitude: 'Tin tưởng | Thân thiết | Quan sát | Cạnh tranh',
          affinity: 68,
          statusNote: '1 câu ngắn gọn về tương tác mới nhất trên sân tập, trận đấu hoặc đời tư',
        },
      ],
      football: {
        club: 'Tên CLB đời thật (VD: Real Madrid / Arsenal / Barcelona)',
        position: 'LW / ST',
        fcIqRole: 'Inside Forward+',
        nationality: 'Quốc tịch cầu thủ',
        dateLabel: '18/08/2026',
        season: '2026/27',
        ovr: 75,
        potential: 91,
        xpCurrent: 650,
        xpRequired: 2000,
        xpGain: 150,
        stats: { pac: 78, sho: 73, pas: 74, dri: 79, def: 46, phy: 71 },
        sharpnessLabel: '🟢 Tốt (+1)',
        sharpnessBonus: 1,
        playStylesPlus: ['Quick Step+', 'Finesse Shot', 'Technical'],
        hypePct: 42,
        hypeDelta: 4,
        fansLabel: '180K',
        managerRatingPct: 68,
        squadRoleStatus: 'Xoay tua',
        marketValueEurM: 14.5,
        weeklyWageEurK: sampleWageK,
        cashBalance: sampleCash,
        assets: 'Căn hộ hiện đại gần trung tâm huấn luyện CLB',
        seasonStats: { matches: 2, goals: 1, assists: 1, avgRating: 7.4 },
        romanticStatus: 'Độc thân (hoặc đang tìm hiểu / hẹn hò với ...)',
        romanticPartner: '',
        romanticIntimacyPct: 20,
        familyBackground: 'Gia đình luôn đồng hành từ quê nhà',
        residenceAndAssets: 'Căn hộ hiện đại gần trung tâm huấn luyện CLB',
        featuredRelationships: [
          {
            name: 'Tên HLV hoặc Đồng đội đời thật',
            role: 'HLV trưởng / Đội trưởng / Agent / Crush',
            affinity: 68,
            note: 'Đánh giá cao tốc độ bứt phá trong buổi tập chiến thuật',
          },
        ],
        headline: 'Tít báo thể thao ngắn (Sky Sports / Marca / Fabrizio Romano) nếu có',
      },
      objectives: [
        {
          title: 'Ghi điểm trong trận đấu tới để chiếm suất đá chính',
          status: 'active',
          progress: 'Đang tập luyện cường độ cao cùng đội một',
          location: 'Sân tập CLB',
        },
      ],
    };

    return [
      '[WORLD SETTING & CORE LORE — EA SPORTS FC 26: WORLD FOOTBALL & SHOWBIZ CAREER]',
      'BẮT BUỘC TUYỆT ĐỐI CHO THẾ GIỚI BÓNG ĐÁ CHUYÊN NGHIỆP EA SPORTS FC 26 (CẤM RÒ RỈ DỮ LIỆU CỔ TRANG / KIẾM HIỆP / SHOWBIZ KHÁC):',
      '1. TÍNH CHÂN THỰC TUYỆT ĐỐI (NO FAKE NAMES): Bắt buộc dùng tên cầu thủ, HLV, chủ tịch, siêu cò (Jorge Mendes, Pini Zahavi, Rafaela Pimenta...) và nhà báo chuyển nhượng (Fabrizio Romano, David Ornstein, Matteo Moretto...) ĐỜI THẬT đang hoạt động ở giai đoạn 2025–2026 tại Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League, World Cup 2026 (48 đội) & ĐTQG (bao gồm cả Việt Nam / Châu Á). TUYỆT ĐỐI CẤM tự bịa tên cầu thủ/HLV giả nếu không phải MC hoặc nhân vật gốc trong hồ sơ người chơi.',
      '2. HỆ THỐNG CHỈ SỐ & NHỊP SỰ NGHIỆP FC 26: Vận hành đồng bộ OVR, Potential (POT), 6 chỉ số PAC · SHO · PAS · DRI · DEF · PHY, XP lên cấp, Phong độ (Sharpness), PlayStyles / PlayStyles+, Vai trò chiến thuật FC IQ (Role+ / Role++), Match Rating (1.0–10.0), Độ Nổi (Hype %), Lòng tin HLV (Manager Rating %), Giá trị chuyển nhượng (€M), Lương tuần (€K/tuần), Số dư tài khoản thực tế (€ `cashBalance`) & Tài sản sở hữu (`assets`: biệt thự, siêu xe, đồng hồ, đầu tư thương hiệu, hợp đồng tài trợ Nike/Adidas/LV...), cùng đời sống thượng lưu / Showbiz.',
      '3. QUY TẮC TÀI CHÍNH, SỐ DƯ KHỞI ĐẦU & CỘNG DỒN LƯƠNG THƯỞNG (`cashBalance`): Ở lượt khởi đầu, `cashBalance` BẮT BUỘC phải tỷ lệ thuận với `weeklyWageEurK` (lấy khoảng `weeklyWage * 12` đến `weeklyWage * 20` làm số dư tiết kiệm khởi đầu; nếu `weeklyWageEurK >= 100` tức lương từ `€100K/tuần` trở lên thì số dư khởi đầu TỐI THIỂU từ `€1,500,000` trở lên, ví dụ trụ cột lương `€140K/tuần` thì số dư khởi đầu khoảng `€2.1M–€2.8M`), TUYỆT ĐỐI KHÔNG đặt số dư thấp vô lý kiểu `€45,000`. Qua các lượt sau, mỗi khi thời gian (`dateLabel`) trôi qua theo tuần/tháng hoặc khi nhận thưởng trận đấu/bàn thắng/danh hiệu/hợp đồng quảng cáo, BẮT BUỘC phải cộng dồn tiền lương tuần (`weeklyWageEurK`) và tiền thưởng hợp lý vào `cashBalance` (và trừ đi khi mua biệt thự, siêu xe, đồng hồ hay đầu tư lớn).',
      '',
      '[SYSTEM INSTRUCTION — MVU & FC 26 PLAYER STATUS CARD (14 DÒNG)]',
      'QUY TẮC TÍNH TOÁN LEVEL UP & CỘNG +1 OVR BẮT BUỘC:',
      '- Trước khi xuất HUD ở cuối lượt, AI PHẢI lấy `XP hiện tại` + `XP vừa nhận trong lượt`.',
      '- Nếu tổng `XP >= XP tối đa (xpNext / xpRequired)`: BẮT BUỘC kích hoạt **LEVEL UP**, thực hiện ĐỒNG THỜI 4 thao tác sau:',
      '  (a) Cộng trực tiếp **+1 vào OVR** (VD: `OVR: 85` -> `OVR: 86`, chỉ dừng khi chạm trần `Tiềm năng (POT)`).',
      '  (b) Cộng **+1 đến +2** vào 1–2 chỉ số thành phần phù hợp vị trí thi đấu (`PAC`, `SHO`, `PAS`, `DRI`, `DEF`, `PHY`).',
      '  (c) Reset `XP` về phần dư (`Tổng XP - xpNext`) và tăng mốc `xpNext` lên `+100` hoặc `+200` XP.',
      '  (d) Ghi rõ ngay cạnh dòng OVR/XP: `⭐ OVR: [OVR mới] (+1 LEVEL UP!) (Tiềm năng: [POT]) | 📈 XP: [XP dư]/[xpNext mới] (+[XP nhận])`.',
      '- TUYỆT ĐỐI CẤM xuất chữ "Đã lên cấp!" hoặc tăng `xpNext` mà giữ nguyên con số `OVR` của lượt trước!',
      '',
      'SAU KHI VIẾT XONG TOÀN BỘ CHÍNH VĂN (đã đóng </content> nếu có dùng thẻ <content>), VÀ NGAY TRƯỚC THẺ `<mvu_state>` & `<lk_choices>`, AI BẮT BUỘC PHẢI XUẤT CHÍNH XÁC BẢNG TRẠNG THÁI 14 DÒNG SAU ĐÂY DƯỚI DẠNG VĂN BẢN THUẦN TỪNG DÒNG (KHÔNG ĐƯỢC BỎ SÓT BẤT KỲ DÒNG NÀO, ĐẶC BIỆT LÀ DÒNG 🏦 SỐ DƯ/TÀI SẢN VÀ 3 DÒNG CUỐI ❤️ / 🏠 / 🤝). TUYỆT ĐỐI KHÔNG bọc bảng trạng thái này bằng ```markdown, ```text hay cặp dấu ```:',
      '⚽ [EA FC 26 · PLAYER CAREER HUD]',
      '🏟️ CLB: [Tên CLB] | 🎯 Vị trí: [Vị trí (FC IQ Role)]',
      '📅 Thời gian: [Ngày/Tháng/Năm] | 🏆 Mùa giải: [Mùa]',
      '⭐ OVR: [XX] (Tiềm năng: [XX]) | 📈 XP: [Hiện tại]/[Cần để tăng] (+[XP vừa nhận])',
      '⚡ Chỉ số: PAC [XX] · SHO [XX] · PAS [XX] · DRI [XX] · DEF [XX] · PHY [XX]',
      '🔥 Phong độ (Sharpness): [Trạng thái] (+X)',
      '💎 PlayStyles+: [Kỹ năng nổi bật]',
      '🌐 Điểm Sốt (Hype): [XX]% (+/-X%) | 👥 Fan: [Số lượng]',
      '👔 Lòng tin HLV (Manager Rating): [XX]% ([Trạng thái: Đá chính / Dự bị / Xoay tua])',
      '💰 Giá trị thị trường: €[X]M | 💵 Lương tuần: €[X]K/tuần',
      '🏦 Số dư tài khoản: €[Số tiền] | 💎 Tài sản: [Danh sách biệt thự, siêu xe, đồng hồ, hợp đồng tài trợ...]',
      '📊 Thống kê mùa giải: [X] Trận | [X] Bàn | [X] Kiến tạo | Avg Rating: [X.X]',
      '❤️ Tình cảm / Hẹn hò: [Trạng thái hiện tại - VD: Độc thân / Đang hẹn hò với...] | Độ thân mật: [XX]%',
      '🏠 Gia đình & Hậu phương: [Tình hình bố mẹ, nơi ở hoặc hậu phương gia đình]',
      '🤝 Quan hệ nổi bật: [Tên cầu thủ/HLV/Agent/Crush] ([Vai trò/Mối quan hệ] - Độ thiện cảm: [XX]%)',
      '',
      '[ĐỒNG BỘ BẮT BUỘC VỚI <mvu_state> NGAY SAU BẢNG HUD]',
      '- Ngay phía dưới bảng HUD 14 dòng trên (và trước `<lk_choices>`), xuất ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ đồng bộ 100% từng con số, CLB, chỉ số, Hype, Manager Rating, Market Value, `cashBalance`, `assets`, Thống kê mùa giải, Tình cảm (`romanticStatus`/`romanticIntimacyPct`), Gia đình/Hậu phương (`familyBackground`/`residenceAndAssets`) và Quan hệ nổi bật (`featuredRelationships` & `relations`) khớp tuyệt đối với bảng HUD 14 dòng và chính văn lượt này.',
      '- CHỈ phản ánh thông tin thực sự diễn ra trong chính văn & thiết lập hiện tại. Cấm bịa trận thắng/bàn thắng chưa đá.',
      prevBlock,
      'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
      '<mvu_state>',
      JSON.stringify(footballSchema, null, 0),
      '</mvu_state>',
    ].join('\n');
  }

  if (flavor === 'hong_kong') {
    const schemaExample = {
      destiny: {
        name: mcLabel,
        title: 'Tân binh Tứ Cửu · Vượng Giác',
        faction: 'Hồng Hưng',
        location: 'Trà lâu Kim Long · Vượng Giác',
        bodyStatus: 'Sung sức · Tỉnh táo',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        condition: 'Sung sức · Tỉnh táo',
        currency: 'HK$ 50,000',
      },
      hongKong: {
        societyName: 'Hồng Hưng',
        branchName: 'Đường khẩu Vượng Giác',
        rank: 'Tứ Cửu',
        streetAlias: 'Hào "Vượng Giác"',
        reputation: 28,
        reputationLabel: 'Tân binh có tiếng ngoài phố',
        brotherhood: 76,
        brotherhoodLabel: 'Huynh đệ đồng lòng',
        cashHkd: 50000,
        cashLabel: 'HK$ 50,000',
        personalAssets: [
          'Phòng thuê khu Đường Khẩu Vượng Giác',
          'Đồng hồ Seiko cổ điển & Xe máy cũ chạy phố đêm',
        ],
        storyDate: 'Hồng Kông 1994 · Đêm mưa neon',
        headline: 'Hồng Hưng giữ chắc phố Nathan, Đông Tinh bắt đầu thăm dò Đồng La Loan.',
        territories: [
          {
            name: 'Vượng Giác',
            status: 'Kiểm soát vững',
            controlPct: 68,
            incomeLabel: 'HK$ 85,000 / tuần',
            note: 'Phố Nathan, chợ đêm & bãi xe ngã tư',
          },
          {
            name: 'Đồng La Loan',
            status: 'Đang tranh chấp',
            controlPct: 35,
            incomeLabel: 'HK$ 60,000 / tuần',
            note: 'Khu hộp đêm sôi động, Đông Tinh đang dòm ngó',
          },
          {
            name: 'Tiêm Sa Chủy',
            status: 'Hòa hoãn · Khu trung lập',
            controlPct: 20,
            note: 'Bến cảng và các trà lâu đàm phán',
          },
        ],
        businesses: [
          {
            name: 'Bãi xe Đêm Phố Nathan',
            kind: 'Bãi xe',
            district: 'Vượng Giác',
            revenueLabel: '+HK$ 28,000 / tuần',
            status: 'Mới tiếp quản',
            note: 'Thu phí xe đêm & bảo kê ổn định',
          },
        ],
        brothers: [
          {
            name: 'A Kiệt',
            role: 'Tay lái xe độ · Huynh đệ thân tín',
            loyalty: 86,
            status: 'Đi cùng ở Vượng Giác',
            note: 'Trọng nghĩa khí, thông thạo mọi ngõ ngách Cửu Long',
          },
        ],
        factions: [
          {
            name: 'Hồng Hưng',
            relation: 'Bổn bang',
            relationScore: 80,
            leader: 'Anh Bảy (Đường chủ Vượng Giác)',
            turf: 'Vượng Giác · Đồng La Loan',
            note: 'Trọng quy củ, đang giao nhiệm vụ thử lửa cho nhân vật chính',
          },
          {
            name: 'Đông Tinh',
            relation: 'Căng thẳng',
            relationScore: -45,
            leader: 'Ô Nha',
            turf: 'Tiêm Sa Chủy · Cửu Long',
            note: 'Muốn lấn sân sang khu hộp đêm',
          },
          {
            name: 'Hòa Liên Thắng',
            relation: 'Hòa hoãn',
            relationScore: 10,
            leader: 'Chú Đặng',
            turf: 'Du Ma Địa · Cửu Long',
            note: 'Giữ thế trung lập, chuộng làm ăn lâu dài',
          },
        ],
        policeHeat: {
          level: 22,
          agency: 'O记 (OCTB) / ICAC',
          statusLabel: 'Êm ấm · Đang quan sát từ xa',
          alertNote: 'Đừng gây náo loạn lớn ngoài đường phố để tránh tổ O记 vào cuộc.',
        },
      },
      objectives: [
        {
          title: 'Tiếp quản bãi xe đêm Vượng Giác gọn gàng',
          status: 'active',
          progress: 'Giữ hòa khí với tiểu thương và tránh đánh động O记',
          location: 'Vượng Giác',
        },
      ],
      relations: [
        {
          name: 'Anh Bảy',
          faction: 'Hồng Hưng · Đường chủ Vượng Giác',
          realm: 'Hồng Côn',
          attitude: 'Tin cậy · Nâng đỡ',
          affinity: 72,
          statusNote: 'Đánh giá cao sự nhanh trí và giữ chữ tín',
        },
      ],
      inventory: [
        {
          name: 'Máy nhắn tin Motorola',
          category: 'Vật dụng',
          quantity: '1',
          effect: 'Liên lạc nhanh với huynh đệ và đường khẩu trong đêm',
        },
      ],
    };

    return [
      '<mvu_system_protocol>',
      'BẮT BUỘC — GIAO THỨC ĐỒNG BỘ 1 CHIỀU HỒ SƠ GIANG HỒ HỒNG KÔNG 80–90 (<mvu_state>):',
      '1. Sau khi viết xong toàn bộ chính văn lượt này (kể cả thẻ lựa chọn nếu có), BẮT BUỘC đính kèm ĐÚNG 1 khối `<mvu_state>{...}</mvu_state>` chứa JSON thuần hợp lệ (không bọc markdown ```json, không bình luận).',
      '2. CHỈ ghi những dữ liệu đã thực sự xuất hiện trong thiết lập hoặc chính văn (đồng bộ 1 chiều từ truyện sang bảng MVU). Không tự bịa địa bàn/sản nghiệp hay tiền HK$ vô căn cứ.',
      '3. Bám sát 4 nhóm cốt lõi trong `hongKong`:',
      '   - **Thứ bậc Xã đoàn & Uy danh**: `rank` PHẢI là 1 trong 6 bậc chuẩn: `"Tứ Cửu" | "Thảo Hài" | "Bạch Chỉ Phiến" | "Hồng Côn" | "Phó Sơn Chủ" | "Long Đầu"`; cập nhật `reputation` (0–100, Uy danh giang hồ) và `brotherhood` (0–100, Nghĩa khí anh em).',
      '   - **Địa bàn, Sản nghiệp & Tài sản cá nhân**: `territories` (Vượng Giác, Đồng La Loan, Tiêm Sa Chủy, Cửu Long, Du Ma Địa... với `controlPct` 0–100), `businesses` (quán bar, hộp đêm, sòng bài, bãi xe, trà lâu...), `cashHkd` / `cashLabel` tính bằng `HK$` (đồng bộ `vitals.currency`), và `personalAssets` (biệt thự Mid-Levels, chung cư, xe sang/xe độ, đồng hồ Rolex, vàng thỏi/cổ phiếu cá nhân).',
      '   - **Huynh đệ & Bang hội**: `brothers` (đàn em/anh em thân tín kèm `loyalty` 0–100) và `factions` (Hồng Hưng, Đông Tinh, Hòa Liên Thắng... kèm `relation` & `relationScore` từ -100 đến +100).',
      '   - **Cảnh sát (O记 / ICAC)**: `policeHeat` gồm `level` (0–100), `agency` (`O记 (OCTB)` / `ICAC` / `Cảnh sát Hình sự`), `statusLabel` và `alertNote`. Gây ồn ào lớn hoặc giao tranh lộ liễu làm tăng `level`; lo lót, ém quân hoặc xử lý khéo trên bàn tiệc giúp hạ `level`.',
      '4. GIỮ VĂN PHONG TVB / CỔ HOẶC TỬ 80–90: sống động, bụi bặm đời thường (trà lâu dimsum, phố neon, xe độ, tiệc mừng) xen nghĩa khí huynh đệ & đàm phán địa bàn; KHÔNG viết máu me u ám cực đoan.',
      '5. KHUÔN MẪU JSON BẮT BUỘC:',
      JSON.stringify(schemaExample),
      prevBlock,
      ...(storyAuditBlock ? [storyAuditBlock] : []),
      '</mvu_system_protocol>',
    ].join('\n\n');
  }

  if (flavor === 'pokemon') {
    const starterLevel = pokemonStarter
      ? clampPokemonLevel(pokemonStarter.starterLevel, 5)
      : 5;
    const resolvedStarterMeta = pokemonStarter
      ? resolvePokemonSpeciesMeta(
          pokemonStarter.starterSpecies,
          pokemonStarter.starterDexId,
        )
      : null;
    const starterSpecies =
      resolvedStarterMeta?.species ||
      pokemonStarter?.starterSpecies ||
      'Pikachu';
    const starterDexId =
      resolvedStarterMeta?.dexId || pokemonStarter?.starterDexId || 25;
    const starterTypes = resolvedStarterMeta?.seed?.types || ['Electric'];
    const starterStats = estimateDefaultPokemonStats(
      starterLevel,
      resolvedStarterMeta?.seed,
    );
    const starterMaxHp = Math.max(
      18,
      Math.round((2 * starterStats.hp * starterLevel) / 100 + starterLevel + 10),
    );
    const starterPowerRank = computePokemonPowerRank(
      starterLevel,
      starterStats,
    );
    const starterMoves = pokemonStarter
      ? resolvePokemonMovesForLevel({
          species: starterSpecies,
          dexId: starterDexId,
          types: starterTypes,
          level: starterLevel,
          seed: resolvedStarterMeta?.seed,
        })
      : ['Thunder Shock', 'Quick Attack', 'Electro Ball', 'Iron Tail'];

    const pokemonSchema = {
      destiny: {
        name: mcLabel,
        title: 'Cấp bậc Thẻ Liên Đoàn (VD: Tân Binh · Thẻ Xanh Nhạt | Huấn Luyện Viên Chính Thức | Tinh Anh)',
        realm: 'Cấp bậc Huấn luyện viên & Nghề nghiệp',
        aptitude:
          pokemonStarter?.auraTalent &&
          !/^không\s*có/i.test(pokemonStarter.auraTalent)
            ? pokemonStarter.auraTalent
            : 'Năng lực Aura / Tâm linh (nếu có, hoặc để trống)',
        bodyStatus: 'Trạng thái thể lực Huấn luyện viên hiện tại',
        faction:
          pokemonStarter?.regionName ||
          'Đại Khu Liên Đoàn / Đại học / Học viện trực thuộc',
        location:
          pokemonStarter?.startingCity || 'Thành phố / Tuyến đường hiện tại',
      },
      vitals: {
        hp: { current: 100, max: 100 },
        condition: 'Sung mãn | Mệt nhẹ',
        currency: '₽ 3.000',
      },
      techniques: [],
      inventory: [
        { name: 'Poké Ball', category: 'Bóng thu phục', quantity: '10', effect: 'Thu phục Pokémon hoang dã' },
        { name: 'Potion', category: 'Dược phẩm', quantity: '5', effect: 'Hồi 20 HP cho Pokémon' },
        { name: 'Old Rod', category: 'Dụng cụ câu cá', quantity: '1', effect: 'Cần câu cơ bản' },
      ],
      relations: [
        {
          name: 'Tên Giáo sư / Bạn đồng hành / Chủ Hội Quán / Đối thủ',
          kind: 'Giáo sư | Bạn đồng hành | Đối thủ | Chủ Hội Quán | Điều phối viên',
          faction: 'Học viện / Hội Quán / Tổ chức',
          location: 'Địa điểm gần nhất',
          attitude: 'Thân thiện | Tôn trọng | Kỳ phùng địch thủ',
          affinity: 45,
          statusNote: '1 dòng ngắn về tương tác gần nhất',
        },
      ],
      objectives: [
        { title: 'Mục tiêu hiện tại (VD: Nhập học / Khiêu chiến Gym / Thi Contest / Câu cá)', status: 'active' },
      ],
      pokemon: {
        storyDate: 'VD: 10/04/2025 · 09:00',
        region: pokemonStarter?.regionName || 'Tên Đại Khu Liên Đoàn hiện tại',
        city:
          pokemonStarter?.startingCity || 'Tên Thành phố / Thị trấn hiện tại',
        moneyLabel: '₽ 3.000',
        trainerRank: 'Tân Binh (Thẻ Xanh Nhạt)',
        careerPath:
          pokemonStarter?.careerPath ||
          'Huấn luyện viên Chiến đấu / Điều phối viên Contest / Sinh viên Đại học...',
        ageStage: pokemonStarter?.ageStage || 'Độ tuổi & giai đoạn hiện tại',
        familyBackground:
          pokemonStarter?.familyBackground || 'Gia thế & xuất thân',
        auraTalent:
          pokemonStarter?.auraTalent ||
          'Năng lực Aura nếu có (bỏ trống nếu không có)',
        academyCredits: 'Tín chỉ học viện (nếu đang theo học)',
        party: [
          {
            id: `starter_${starterDexId}`,
            dexId: starterDexId,
            species: starterSpecies,
            nickname: pokemonStarter?.starterNickname || 'Biệt danh nếu có',
            gender: pokemonStarter?.starterGender || '♂',
            types: starterTypes,
            level: pokemonStarter ? starterLevel : 6,
            hp: {
              current: pokemonStarter ? starterMaxHp : 22,
              max: pokemonStarter ? starterMaxHp : 22,
            },
            expPercent: pokemonStarter ? 0 : 35,
            evolutionHint:
              resolvedStarterMeta?.seed?.evolutionHint ||
              'Mốc tiến hóa đúng chuẩn loài',
            powerRank: pokemonStarter ? starterPowerRank : 'Sơ cấp',
            friendship: starterLevel >= 30 ? 120 : 80,
            ability: resolvedStarterMeta?.seed?.ability || 'Đặc tính chuẩn loài',
            heldItem: 'Oran Berry',
            moves: starterMoves,
            isShiny: Boolean(pokemonStarter?.starterShiny),
            baseStats: starterStats,
          },
        ],
        pcBox: [],
        pokedex: [
          {
            dexId: starterDexId,
            species: starterSpecies,
            status: 'caught',
            types: starterTypes,
            regionFound: pokemonStarter?.regionName || 'Quan Đông — Thành Đô',
          },
        ],
        badges: [],
        ribbons: [],
        credits: [],
      },
    };

    const starterLockRule = pokemonStarter
      ? `- KHÓA CẤP ĐỘ KHỞI ĐẦU CHÍNH XÁC: Pokémon khởi đầu của người chơi là **${starterSpecies}** (#${String(starterDexId).padStart(3, '0')}) ở đúng **Lv. ${starterLevel}** (${starterPowerRank}). TUYỆT ĐỐI KHÔNG tự ý hạ cấp hoặc ép cứng về Lv. 5 khi khởi tạo Trang 1; \`moves\` khởi đầu PHẢI khớp đúng cấp Lv. ${starterLevel} (${starterMoves.join(', ')}).`
      : '- KHÔNG tự ý hạ thấp hoặc ép cứng `level` khởi đầu về Lv. 5 nếu hồ sơ thiết lập hoặc chính văn ghi nhận cấp độ cao hơn.';

    return [
      '[CHỈ THỊ BẮT BUỘC CUỐI MỌI LƯỢT — MÁY POKÉDEX ROTOM (<mvu_state>)]',
      'ÁP DỤNG CHO MỌI LƯỢT TRUYỆN THẾ GIỚI POKÉMON (cả Trang 1 mở màn lẫn mọi trang tiếp theo):',
      '- THỨ TỰ THẺ BẮT BUỘC: CHỈ xuất thẻ `<mvu_state>...</mvu_state>` SAU KHI đã viết trọn vẹn chính văn và đóng `</content>` (nếu có), và ngay trước `<lk_choices>`.',
      starterLockRule,
      '- ĐỒNG BỘ SPRITE 2D BẮT BUỘC (`dexId` 1–1025): MỌI Pokémon trong `pokemon.party` (tối đa 6 con), `pokemon.pcBox` (từ con thứ 7 trở đi hoặc gửi kho) và `pokemon.pokedex` PHẢI có `dexId` chuẩn National Pokédex (số nguyên 1–1025) và `species` giữ nguyên tên tiếng Anh (VD: Bulbasaur=1, Charmander=4, Squirtle=7, Pikachu=25, Eevee=133, Dragonite=149, Gardevoir=282, Milotic=350, Garchomp=445, Lucario=448, Greninja=658, Mimikyu=778, Drakloak=886, Dragapult=887, Sprigatito=906, Meowscarada=908, Ceruledge=937, Tinkaton=959).',
      '- QUY TẮC BỘ CHIÊU THỨC CHUẨN NGUYÊN TÁC THEO CẤP ĐỘ (GEN 1–9): Bộ chiêu thức (`moves`, tối đa 4 chiêu, giữ nguyên tên tiếng Anh gốc) của Pokémon khởi đầu và MỌI Pokémon khác trong `party`/`pcBox` PHẢI phù hợp chính xác với loài, hệ (Type) và `level` hiện tại theo chuẩn game chính (Gen 1–9):',
      '  + Cấp thấp (Lv. 1–15): dùng các chiêu cơ bản/khởi đầu đúng loài & hệ (VD: `Tackle`, `Quick Attack`, `Ember`, `Water Gun`, `Leafage`, `Thunder Shock`, `Astonish`...).',
      '  + Cấp trung đến cao (Lv. 25–50+): BẮT BUỘC thay thế toàn bộ chiêu sơ cấp bằng bộ chiêu trung/cao cấp, chiêu STAB (cùng hệ) hoặc chiêu đặc trưng mạnh tương ứng với cấp độ đó (VD: Drakloak Lv. 50 PHẢI dùng các chiêu như `Dragon Pulse`, `Phantom Force`, `Shadow Ball`, `U-turn`, `Dragon Dance`...). TUYỆT ĐỐI CẤM để Pokémon cấp Lv. 25–100 giữ các chiêu sơ cấp như `Bite`, `Tackle`, `Scratch`, `Pound`, `Ember`, `Water Gun`, `Vine Whip`, `Leafage`, `Thunder Shock`, `Astonish`.',
      '- ĐẦY ĐỦ EXP · TIẾN HÓA · SỨC MẠNH · 6 CHỈ SỐ: Mỗi Pokémon trong `party` và `pcBox` PHẢI có `level`, `hp: {current, max}`, `expPercent` (0–100), `evolutionHint` (VD: "Lv.16 -> Floragato", "Lv.60 -> Dragapult", "Thunder Stone -> Raichu", "Thân thiết cao", "Dạng tối cao"), `powerRank` ("Sơ cấp" | "Chiến đấu" | "Tinh anh" | "Đỉnh cao"), `friendship`, `ability`, `moves` (tên tiếng Anh, tối đa 4 chiêu), và `baseStats: {hp, atk, def, spa, spd, spe}`.',
      '- CẬP NHẬT POKÉDEX, HUY HIỆU & RUY BĂNG: Gặp loài mới thì thêm vào `pokemon.pokedex` với `status: "seen"`; thu phục thành công thì đổi thành `status: "caught"`. Giành Huy hiệu Hội quán ghi vào `pokemon.badges`, Ruy băng Contest ghi vào `pokemon.ribbons`, Tín chỉ Đại học/Học viện ghi vào `pokemon.credits`.',
      '- Đặt đúng 1 khối JSON hợp lệ (KHÔNG comment, KHÔNG dấu phẩy thừa) bên trong `<mvu_state>...</mvu_state>`.',
      prevBlock,
      'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
      '<mvu_state>',
      JSON.stringify(pokemonSchema, null, 0),
      '</mvu_state>',
      '- Các mảng chưa có dữ liệu khớp chính văn thì trả về mảng rỗng [].',
    ].join('\n');
  }

  if (flavor === 'showbiz') {
    const showbizSchema = {
      destiny: {
        name: mcLabel,
        title: 'Nghệ danh / Danh xưng giới giải trí',
        realm:
          'Danh hiệu Hạng Sao (Thực tập sinh | Tân binh | Sao hạng A | Đỉnh lưu | Biểu tượng Toàn cầu)',
        aptitude: 'Thế mạnh nổi bật nhất (VD: Rapper · Sáng tác · Thiết kế Streetwear)',
        bodyStatus: 'Trạng thái thể chất & tinh thần hiện tại',
        faction: 'Công ty quản lý hiện tại hoặc "Nghệ sĩ Độc lập"',
        guild: 'Tên Công ty Giải trí / Studio riêng (nếu đã thành lập)',
        fortune: 'Dòng tít bìa tạp chí ngắn về tình thế hiện tại',
        location: 'Địa điểm hiện tại vừa kết thúc (VD: Los Angeles, USA)',
      },
      vitals: {
        hp: { current: 92, max: 100 },
        qi: { current: 88, max: 100 },
        condition: 'Sung mãn | Hơi mệt | Căng thẳng lịch trình',
        currency: 'Tiền Mặt Khả Dụng (VD: $1.250.000 hoặc 12 tỷ VNĐ)',
        reputation: 'Lượng Fan hiện tại (VD: 2.4M Fan)',
      },
      techniques: [],
      inventory: [],
      relations: [
        {
          name: 'Tên Nghệ sĩ / Đạo diễn / Producer / Nhà đầu tư / Quản lý / Bạn bè',
          kind: 'Bạn bè | Nghệ sĩ | Đạo diễn | Producer | Nhà đầu tư | Quản lý | Thời trang',
          faction: 'Hãng đĩa / Công ty / Nhãn hàng',
          realm: 'Hạng sao / Chức vụ',
          location: 'Trạng thái gần nhất',
          attitude: 'Thân thiết | Bạn thân | Hợp tác | Bạn bè | Đối thủ | Ngưỡng mộ',
          affinity: 55,
          statusNote: '1 câu tóm tắt ngắn gọn (10–25 từ) về quan hệ hoặc tương tác mới nhất; CẤM chép nguyên văn chính văn hay [Sổ tuyến ẩn]',
        },
      ],
      showbiz: {
        storyDate: 'VD: 18/06/2025 · 20:30',
        schedule: 'Lịch trình hiện tại hoặc kế tiếp (VD: Thu âm phòng thu tại Los Angeles / Dự Fashion Week)',
        headline: 'Dòng tít bìa tạp chí VOGUE / BILLBOARD về nhân vật chính',
        stageName: 'Nghệ danh',
        roles: ['Ca sĩ', 'Producer', 'Nhà thiết kế'],
        starTier: 'Thực tập sinh | Tân binh | Sao hạng A | Đỉnh lưu | Biểu tượng Toàn cầu',
        cashLabel: 'Tiền Mặt Khả Dụng (VD: $1.250.000)',
        netWorthLabel: 'Tổng Tài Sản Ròng (VD: $6.800.000)',
        fansLabel: 'Lượng Fan (VD: 2.4M Fan)',
        agency: 'Công ty quản lý hoặc Nghệ sĩ Độc lập',
        inspiration: { current: 88, max: 100, label: 'Cảm hứng dồi dào' },
        heat: { current: 76, max: 100, label: 'Đang lên xu hướng' },
        pressureNote: 'Tình hình dư luận / áp lực truyền thông ngắn gọn',
        skills: [
          { name: 'Thanh nhạc', level: 'S', score: 88, note: 'Quãng giọng rộng, kiểm soát live tốt' },
          { name: 'Vũ đạo', level: 'A', score: 78 },
          { name: 'Diễn xuất', level: 'B+', score: 70 },
          { name: 'Sáng tác', level: 'S', score: 91 },
          { name: 'Thiết kế Thời trang', level: 'A+', score: 86 },
          { name: 'Kinh doanh', level: 'A', score: 80 },
        ],
        releases: [
          {
            title: 'Tên Single / Album / MV đã phát hành',
            kind: 'Single | EP | Album | MV',
            chartRank: 'Billboard #12 · MelOn #3 · BXH Nội Địa #1',
            streams: '48.2M streams',
            sales: '320K bản',
            note: 'Điểm nhấn thành tích ngắn gọn',
          },
        ],
        contracts: [
          {
            title: 'Tên hợp đồng quảng cáo / đại sứ / phim ảnh / show truyền hình',
            partner: 'Tên nhãn hàng / Nhà sản xuất',
            kind: 'Đại sứ Thương hiệu | Quảng cáo | Phim ảnh | Show thực tế',
            value: '$850.000',
            status: 'Đang hiệu lực | Đang đàm phán | Hoàn tất',
          },
        ],
        company: {
          name: 'Tên Công ty Giải trí / Studio riêng (bỏ trống nếu chưa mở)',
          level: 'Cấp độ & uy tín công ty',
          capital: 'Vốn lưu động',
          revenue: 'Doanh thu / Lợi nhuận định kỳ',
          artists: [
            { name: 'Tên Nghệ sĩ / Thực tập sinh dưới trướng', role: 'Ca sĩ / Diễn viên', tier: 'Tân binh' },
          ],
          projects: [
            { title: 'Dự án đầu tư giải trí / show / album', kind: 'Âm nhạc | Phim ảnh', status: 'Đang triển khai', budget: '$500K' },
          ],
        },
        fashionBrand: {
          name: 'Tên Thương hiệu Thời trang / Streetwear riêng (bỏ trống nếu chưa có)',
          style: 'Phong cách định vị (VD: Luxury Streetwear · Avant-Garde)',
          revenue: 'Doanh thu thương hiệu',
          soldOutRate: '94%',
          lookbook: [
            {
              name: 'Tên mẫu sneaker / áo / BST vừa thiết kế trong truyện',
              category: 'Sneaker | Streetwear | Outerwear | Couture | Accessory',
              colorway: 'Phối màu chi tiết (VD: Trắng kem · Đỏ rượu · Đế gum)',
              materials: 'Chất liệu (VD: Da lộn, TPU, lưới mesh, phản quang 3M)',
              description: 'Mô tả thiết kế chi tiết trích sát chính văn',
              collection: 'Tên BST / Drop (nếu có)',
              price: '$320',
              status: 'Mẫu thử | Đã ra mắt | Sold-out',
            },
          ],
        },
        assets: [
          { name: 'Tên Bất động sản / Siêu xe / Cổ phần / Đồng hồ xa xỉ', category: 'real_estate | vehicles | equity | luxury', valuation: '$2.4M', location: 'Los Angeles, USA', note: 'Ghi chú ngắn' },
        ],
        family: {
          maritalStatus: 'Độc thân | Hẹn hò bí mật | Đã kết hôn',
          spouse: null,
          children: [],
          relatives: [],
        },
        hotSearch: [
          {
            rank: 1,
            keyword: '#TừKhóaHotSearch',
            tag: 'Bạo | Mới | Nóng | Thảo luận',
            heatLabel: '3.2M thảo luận',
            reaction: 'Tóm tắt ngắn phản ứng cộng đồng mạng (1–2 câu gọn nhẹ)',
            sentiment: 'positive | mixed | controversial',
          },
        ],
        charts: [
          {
            rank: 1,
            title: 'Tên bài hát trên BXH',
            artist: 'Tên nghệ sĩ',
            chart: 'billboard | melon | regional',
            chartLabel: 'Billboard Hot 100 | MelOn Top 100 | BXH Khu Vực',
            metric: '42M streams/tuần',
            isMcTrack: false,
            movement: '▲2 | — | NEW',
          },
        ],
        fandom: {
          fandomName: 'Tên Fandom chính thức (nếu đã đặt)',
          totalFansLabel: '2.4M Fan',
          loyaltyScore: 86,
          loyaltyLabel: 'Gắn kết & nhiệt huyết',
          vibeNote: 'Không khí cộng đồng fan hoặc khẩu hiệu nổi bật gần nhất',
          platforms: [
            { platform: 'Instagram', countLabel: '1.8M', deltaLabel: '+45K' },
            { platform: 'YouTube', countLabel: '920K Sub' },
          ],
          campaigns: [
            { title: 'Chiến dịch stream / project tiếp ứng của fan', status: 'Đang diễn ra', scale: 'Toàn cầu', note: 'Mô tả ngắn' },
          ],
        },
      },
    };

    return [
      '[CHỈ THỊ BẮT BUỘC CUỐI MỌI LƯỢT — BẢNG MVU SHOWBIZ ĐỘC QUYỀN (<mvu_state>)]',
      'ÁP DỤNG CHO MỌI LƯỢT TRUYỆN GIẢI TRÍ / SHOWBIZ (cả Trang 1 mở màn lẫn mọi trang tiếp theo, kể cả khi người chơi gọi "(cập nhật MVU theo chính văn)"):',
      '- THỨ TỰ THẺ BẮT BUỘC: CHỈ xuất thẻ `<mvu_state>...</mvu_state>` SAU KHI đã viết trọn vẹn chính văn và đóng `</content>` (nếu có dùng `<content>`), và ngay trước `<lk_choices>`.',
      '- CHỈ TRÍCH XUẤT SỰ THẬT TỪ CHÍNH VĂN HIỆN TẠI: CHỈ trích xuất và cập nhật những thông tin thực sự xuất hiện trong chính văn hiện tại hoặc đã được xác nhận ở lượt trước. Trường nào chưa có trong chính văn thì giữ nguyên giá trị hiện tại hoặc để chuỗi rỗng "" / mảng rỗng [] (địa điểm mặc định theo bối cảnh Showbiz hiện đại nếu chưa rõ là "Los Angeles, USA"). TUYỆT ĐỐI CẤM tự bịa thành tích, bịa tài sản, hoặc mượn địa danh/tiền tệ/nhân vật từ thể loại cổ trang hay thể loại khác.',
      '- ĐỒNG BỘ CHÍNH XÁC 100% THEO CHÍNH VĂN ("Chính văn sao → MVU vậy"): Cập nhật Tiền Mặt (`cashLabel`), Tổng Tài Sản Ròng (`netWorthLabel`), Lượng Fan (`fansLabel`), Hạng Sao (`starTier`), Thể Lực (`vitals.hp`), Tinh Thần/Cảm Hứng (`showbiz.inspiration`), Độ Hot & Áp Lực Dư Luận (`showbiz.heat`), Kỹ năng, Sản phẩm Âm nhạc, Hợp đồng, Công ty/Studio, Thương hiệu Thời trang, Tài sản, Gia đình, **BXH & Sao** (`showbiz.charts` / `showbiz.regionalStars` — gom đầy đủ nghệ sĩ BXH và sao Hoa ngữ/Trung Quốc như region `"china"` cùng các khu vực khác), **Fan** (`showbiz.fandom`) và `hotSearch` khớp tuyệt đối diễn biến truyện.',
      '- QUY TẮC BẮT BUỘC VỀ TAB "BẠN BÈ" (`relations`):',
      '  + CHỈ ghi nhận gia đình, người yêu/bạn đời, bạn bè thân thiết, đồng nghiệp/đối tác/quản lý thực sự đã gặp mặt, nhắn tin, trò chuyện hoặc tương tác TRỰC TIẾP với nhân vật chính trong chính văn.',
      '  + CẬP NHẬT ĐẦY ĐỦ CẢ NHÓM (KHÔNG BỎ SÓT): Khi nhân vật chính gặp gỡ, ăn uống, họp mặt, thu âm, dự tiệc hoặc trò chuyện cùng một nhóm nhiều người trong cùng một cảnh, BẮT BUỘC thêm/cập nhật ĐẦY ĐỦ tất cả các thành viên đã tương tác trực tiếp trong cảnh đó vào `relations` của `<mvu_state>` (tuyệt đối không bỏ sót bất kỳ thành viên nào trong nhóm).',
      '  + TUYỆT ĐỐI CẤM ĐƯA NHÂN VẬT Ở "[Sổ tuyến ẩn]" & NHẮC TÊN GIÁN TIẾP VÀO `relations`: Cấm tuyệt đối đưa nhân vật chỉ xuất hiện trong thẻ/mục `[Sổ tuyến ẩn]` (`<wave_parallel>` / `<parallel_world>` / "Thế giới song song"), nội tâm `<wave_mind>`, bảng xếp hạng BXH (Billboard/MelOn/Spotify), hoặc chỉ được nhắc tên thoáng qua/gián tiếp trong lời thoại hay lời kể (chưa từng gặp mặt, nhắn tin hay tương tác trực tiếp với nhân vật chính) vào mục Bạn Bè (`relations`). Cũng CẤM đưa thương hiệu, sản phẩm (Wabyss 01...), địa điểm, tên nhóm nhạc (BLACKPINK, TEAM WANG...) hay nhãn "Nghệ sĩ Billboard"/"chưa quen biết" vào `relations`.',
      '  + ĐỊNH DẠNG CHUẨN MỖI NHÂN VẬT TRONG `relations`: Mỗi mục PHẢI có đủ điểm thân thiết `affinity` (số nguyên -100..+100), nhãn mức độ quan hệ `attitude` rõ ràng (VD: `Gia đình`, `Người yêu`, `Bạn thân`, `Thân thiết`, `Hợp tác`, `Bạn bè`, `Đồng nghiệp`, `Đối thủ`), và `statusNote` là ĐÚNG 1 câu tóm tắt ngắn gọn (10–25 từ) về quan hệ hoặc tương tác trực tiếp gần nhất — TUYỆT ĐỐI KHÔNG cắt trích đoạn văn thô, thoại dài hay văn bản `[Sổ tuyến ẩn]` làm `statusNote`.',
      '- QUY TẮC LOOKBOOK THIẾT KẾ SẠCH (`showbiz.fashionBrand.lookbook`): CHỈ đưa vào các mẫu thiết kế/sản phẩm CÓ TÊN MẪU HOẶC MÃ THIẾT KẾ CỤ THỂ (VD thuộc BST `Wabyss 01` hoặc `The Wabyss LAB Atelier Collection`, phân loại rõ `Outerwear` | `Sneaker` | `Quần & Áo` | `Phụ Kiện / Atelier`). CẤM tuyệt đối đưa câu kể bối cảnh/bài đăng (như "Wabyss 01 anh mới đăng tối qua", "đợt mở bán Wabyss 01"), lời thoại, nhận xét hoặc cụm mô tả quần áo chung chung vào `lookbook`.',
      '- Đặt đúng 1 khối JSON hợp lệ (KHÔNG comment, KHÔNG dấu phẩy thừa) bên trong `<mvu_state>...</mvu_state>`.',
      prevBlock,
      'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
      '<mvu_state>',
      JSON.stringify(showbizSchema, null, 0),
      '</mvu_state>',
      '- Các mảng chưa có dữ liệu khớp chính văn thì trả về mảng rỗng [].',
    ].join('\n');
  }

  const genreTitle =
    flavor === 'wuxia'
      ? 'KIẾM HIỆP / CỬU ÂM CHÂN KINH'
      : flavor === 'one_piece'
        ? 'ONE PIECE / ĐẠI HẢI TRÌNH'
        : 'TIÊN HIỆP';

  const activeVisualAndTitleRules = buildActiveTitleAndPvcNarrationRules(
    flavor,
    mcLabel,
    previousMvu,
  );

  const schemaExample =
    flavor === 'wuxia'
      ? {
          destiny: {
            name: mcLabel,
            title:
              'Danh hiệu giang hồ tách riêng (VD: "Chưa có" hoặc "Trường Phong Tân Tú" / "Bá Vương Thương Khách")',
            titleTier:
              'pham | tan_tu | cao_thu | tuyet_the | than_thoai | ma_dau',
            realm:
              'Cảnh giới thực lực (Sơ Khuy Môn Kính → Nhập Lưu → Nhị Lưu → Nhất Lưu → Tuyệt Đỉnh → Tông Sư → Đại Tông Sư → Thiên Nhân Hợp Nhất)',
            aptitude:
              'Thuộc tính Nội công (Dương Cương / Âm Nhu / Thái Cực / Trung Hòa... kèm căn cốt nếu có)',
            bodyStatus:
              'Kinh mạch & Trạng thái cơ thể (Kỳ Kinh Bát Mạch, Nội thương, Trúng độc... hoặc "Kinh mạch ổn định · Khỏe mạnh")',
            faction:
              'DUY NHẤT 1 Môn phái / Thế lực / Ẩn thế (VD: "Trường Phong Tiêu Cục · Ẩn Thế" | "Thiếu Lâm · Bát Đại Phái" | "Vô Môn Phái")',
            factionAlignment: 'hiep | trung_lap | ac',
            guild:
              'Bang hội ĐỘC LẬP với Môn phái (VD: "Chưa gia nhập" hoặc tên Bang hội + chức vụ)',
            fortune: 'Danh vọng & Khí vận giang hồ',
            location: 'Địa điểm hiện tại trong cảnh vừa kết thúc',
          },
          vitals: {
            hp: { current: 100, max: 100 },
            qi: { current: 100, max: 100 },
            condition: 'Khỏe mạnh | Trọng thương | Trúng độc | Tẩu hỏa nhập ma',
            currency: 'VD: 12 Quan Ngân · 45 Toái Ngân',
            reputation: 'VD: Hiệp Nghĩa 30 · Ác Danh 0 · Lệnh Truy Nã: Không',
          },
          equipment: {
            outfit: {
              name: 'Tên Y Phục PVC / Giáp Trụ đang mặc (hoặc null nếu chưa mặc PVC)',
              quality:
                'Phổ Thông / Ngân | Hiếm / Kim | Cực Phẩm / Ngọc | Tuyệt Phẩm / Tuyệt Thế',
              pvcTier: 'pho_thong | hiem | cuc_pham | tuyet_pham',
              statBonuses: {
                lucTay: 0,
                thanPhap: 195,
                noiTuc: 185,
                canhKhi: 165,
                thePhach: 180,
              },
              combatBonuses: {
                skillDamagePct: 0,
                damageReductionPct: 36,
                critPct: 0,
                armorPenPct: 0,
                evasionPct: 20,
              },
              passives: [
                'Tên Đặc Hiệu — mô tả bị động thực chiến (bắt buộc với Cực Phẩm 1 dòng, Tuyệt Phẩm 1–2 dòng)',
              ],
              durability:
                'Bảo Y Tuyệt Thế · Kháng Rách (100/100 · Tự hồi phục khi vận công)',
              tearResistant: true,
              effect: 'Ngoại trang, chất liệu & hiệu ứng khí chất/ánh sáng đặc trưng',
              isPvc: true,
            },
            weapon: null,
            mount: null,
            pet: null,
            accessory: null,
          },
          techniques: [
            {
              name: 'Tên tâm pháp / võ học cổ phổ / chiêu thức / khinh công',
              category:
                'Tâm pháp nội công | Võ học cổ phổ | Chiêu thức | Khinh công',
              element: 'Dương Cương | Âm Nhu | Thái Cực | Trung Hòa',
              quality:
                'Tuyệt Thế Thần Công | Thần Công | Cổ Phổ | Trấn Phái | Tuyệt Học | Thượng Phẩm | Trung Phẩm | Phàm Phẩm',
              mastery: 'VD: Tầng 12/49 · Tiểu Thành',
              layerCurrent: 12,
              layerMax: 49,
              fragmentsCurrent: 3,
              fragmentsMax: 9,
              fragmentStage: 'Sơ Nhập (chỉ điền nếu là Cổ Phổ/Bí Kíp tàn quyển, không thì bỏ qua)',
              description: 'Mô tả đặc tính/công dụng ngắn gọn (1 câu)',
              moves: [
                {
                  name: 'Tên chiêu thức bên trong bộ võ học (VD: Mị Ảnh Túng / Quan Hỏa / Khiêu Bát)',
                  kind: 'Thực chiêu | Hư chiêu | Giá chiêu | Nộ chiêu | Tâm pháp | Khinh công',
                  status: 'Đã lĩnh ngộ | Đang rèn luyện | Chưa mở',
                  description:
                    'Hiệu ứng chi tiết (tầm đánh, hồi chiêu, sát thương, khống chế/buff/trạng thái như Diệt Ảnh, Quan Hỏa, Khiêu Bát... ưu tiên đối chiếu từ Lorebook)',
                },
              ],
            },
          ],
          inventory: [
            {
              name: 'Đan dược / Binh khí / Y phục / Tọa kỵ / Linh sủng / Mảnh tàn quyển / Vật phẩm',
              category:
                'Ngân lượng | Y phục | Binh khí | Tọa kỵ | Linh sủng | Trân ngoạn | Đan dược | Bí kíp | Vật phẩm',
              quality:
                'Phổ Thông / Ngân | Hiếm / Kim | Cực Phẩm / Ngọc | Tuyệt Phẩm / Tuyệt Thế',
              quantity: 'Số lượng cụ thể (VD: 2 bình / 1 thanh)',
              effect: 'Công dụng ngắn gọn (1 câu)',
              pvcTier: 'pho_thong | hiem | cuc_pham | tuyet_pham (nếu là trang bị PVC)',
              statBonuses: {
                lucTay: 0,
                thanPhap: 0,
                noiTuc: 0,
                canhKhi: 0,
                thePhach: 0,
              },
              combatBonuses: {
                skillDamagePct: 0,
                damageReductionPct: 0,
                critPct: 0,
                armorPenPct: 0,
                evasionPct: 0,
              },
              passives: [],
              durability: 'Bắt buộc cho Y phục PVC Cực Phẩm / Tuyệt Phẩm (Kháng Rách)',
              tearResistant: false,
            },
          ],
          relations: [
            {
              name: 'Tên NPC giang hồ hoặc Môn phái / Bang hội / Thế lực',
              kind: 'NPC | Môn phái | Bang hội | Thế lực',
              faction: 'Phe phái / Thân phận (VD: Cẩm Y Vệ · Bách Hộ)',
              realm: 'Cảnh giới thực lực (hoặc "Chưa rõ")',
              location: 'Vị trí / Trạng thái hiện tại (VD: Thành Đô · Đang dưỡng thương)',
              attitude: 'Thái độ ngắn gọn (VD: Thân thiết · Cảnh giác · Thù địch)',
              affinity: 35,
              statusNote: '1 dòng ngắn về quan hệ/tâm tư mới nhất với nhân vật chính',
              isDeceased: false,
            },
          ],
          objectives: [
            {
              title: 'Mục tiêu / Kỳ ngộ / Ân oán đang diễn ra (VD: Thu thập 6 mảnh Mị Ảnh Kiếm Pháp)',
              kind: 'Mục tiêu | Kỳ ngộ | Nhiệm vụ | Ân oán',
              progress: 'VD: 3/6 mảnh · Đang tiến hành',
              location: 'Địa điểm liên quan (VD: Kim Lăng)',
              status: 'active | completed | failed',
            },
          ],
          rumors: [
            {
              title:
                'Tiêu đề tin đồn giang hồ ngắn gọn (VD: Tàn quyển cổ phổ xuất hiện tại đấu giá hội Tô Châu)',
              content:
                'Nội dung phong thanh ngắn gọn 1 câu (sự kiện võ lâm, đấu giá hội, bí kíp, truy nã, cấm địa, biến động thế lực)',
              source:
                'Địa điểm / Nguồn tin (VD: Tửu lâu Thành Đô / Đấu giá hội)',
              status: 'Nóng | Tin thật | Chưa xác thực',
            },
          ],
        }
      : flavor === 'one_piece'
        ? {
            destiny: {
              name: mcLabel,
              title:
                'Biệt danh / Danh hiệu tách riêng trên biển (VD: "Chưa có" hoặc "Mũ Rơm" / "Thợ Săn Hải Tặc")',
              titleTier:
                'pham | tan_tu | cao_thu | tuyet_the | than_thoai | ma_dau',
              realm:
                'Thực lực & Tiền truy nã Berry (VD: Tân binh · Chưa truy nã / Siêu Tân Tinh · 300.000.000 Berry)',
              aptitude:
                'Trái Ác Quỷ (tên, hệ Paramecia/Zoan/Logia, Thức tỉnh hoặc "Chưa ăn") & Haki (Quan Sát / Vũ Trang / Bá Vương)',
              bodyStatus:
                'Thể chất & Trạng thái cơ thể (Chủng tộc, thể lực, thương tích, Hải Lâu Thạch... hoặc "Thể lực sung mãn")',
              faction:
                'DUY NHẤT 1 Băng Hải Tặc / Tổ chức (VD: "Băng Mũ Rơm" | "Hải Quân" | "Quân Cách Mạng" | "Hải Tặc Độc Hành")',
              factionAlignment: 'hiep | trung_lap | ac',
              guild:
                'Hạm đội / Liên minh ĐỘC LẬP (VD: "Chưa gia nhập" hoặc tên Đại Hạm Đội / Liên minh)',
              fortune:
                'Danh tiếng / Khí vận biển cả (Đông Hải / Đại Hải Trình / Tân Thế Giới)',
              location: 'Vùng biển / Hòn đảo / Con tàu hiện tại vừa kết thúc',
            },
            vitals: {
              hp: { current: 100, max: 100 },
              qi: { current: 100, max: 100 },
              condition: 'Sung mãn | Trọng thương | Trúng độc | Suy kiệt Haki',
              currency: 'VD: 2.500.000 Berry',
              reputation:
                'VD: Truy Nã 120.000.000 Berry · Hải Tặc Mới Nổi',
            },
            equipment: {
              outfit: null,
              weapon: null,
              mount: null,
              pet: null,
              accessory: null,
            },
            techniques: [
              {
                name: 'Tên tuyệt kỹ Trái Ác Quỷ / Haki / Kiếm thuật / Lục Thức',
                category:
                  'Trái Ác Quỷ | Haki | Kiếm thuật | Lục Thức | Thể thuật | Tuyệt kỹ',
                element: 'Haki Vũ Trang | Haki Quan Sát | Haki Bá Vương | Paramecia | Zoan | Logia',
                quality: 'Phàm | Thượng Phẩm | Tuyệt Thế | Thần Thoại',
                mastery: 'VD: Tầng 4/10 · Thành thạo',
                layerCurrent: 4,
                layerMax: 10,
                description: 'Mô tả uy lực/đặc tính ngắn gọn (1 câu)',
              },
            ],
            inventory: [
              {
                name: 'Danh kiếm / Y phục / Log Pose / Vivre Card / Den Den Mushi / Dược phẩm',
                category:
                  'Berry | Y phục | Vũ khí / Danh kiếm | Chiến thuyền | Linh sủng | Bảo vật | Vật phẩm hải trình | Dược phẩm | Bản đồ',
                quality: 'Phàm | Thượng Phẩm | Tuyệt Thế | Thần Thoại',
                quantity: 'Số lượng cụ thể (VD: 1 thanh / 3 viên)',
                effect: 'Công dụng ngắn gọn (1 câu)',
              },
            ],
            relations: [
              {
                name: 'Tên Đồng đội / NPC Hải Tặc / Hải Quân / Thế lực / Đảo quốc',
                kind: 'Đồng đội | Hải Tặc | Hải Quân | Thế lực | Đảo quốc',
                faction: 'Băng / Tổ chức / Thân phận (VD: Hải Quân · Đại Tá)',
                realm: 'Thực lực / Tiền truy nã (hoặc "Chưa rõ")',
                location: 'Hòn đảo / Vùng biển / Trạng thái hiện tại',
                attitude:
                  'Thái độ ngắn gọn (VD: Đồng đội tin cậy · Đối thủ · Truy bắt)',
                affinity: 65,
                statusNote:
                  '1 dòng ngắn về quan hệ/tâm tư mới nhất với nhân vật chính',
                isDeceased: false,
              },
            ],
            objectives: [
              {
                title: 'Mục tiêu hải trình / Ân oán đang diễn ra (VD: Tìm bản đồ tiến vào Đảo Trên Trời)',
                kind: 'Mục tiêu | Kỳ ngộ | Nhiệm vụ | Ân oán',
                progress: 'VD: Đang dò hỏi manh mối tại Jaya',
                location: 'Đảo / Vùng biển liên quan',
                status: 'active | completed | failed',
              },
            ],
            rumors: [
              {
                title:
                  'Tin vắn Thời Báo Kinh Tế Thế Giới / News Coo (VD: Hải Quân điều động chiến hạm phong tỏa eo biển Đông Hải)',
                content:
                  'Nội dung tin tức biển cả 1 câu (biến động Tứ Hoàng, lệnh truy nã mới, Thất Vũ Hải, Hải Quân, kho báu, đảo quốc)',
                source: 'News Coo · Thời Báo Kinh Tế Thế Giới',
                status: 'Nóng | Tin thật | Chưa xác thực',
              },
            ],
            journal: {
              storyDate: 'VD: Ngày 12 · Hải Lịch 1520',
              weather: 'VD: Nắng gắt · Gió Đông Nam mạnh',
              headline:
                'Dòng tít chấn động biển cả ngắn gọn về sự kiện nóng nhất liên quan nhân vật chính trong lượt vừa qua',
              wantedStamp: 'VD: CHƯA TRUY NÃ | ĐANG TRUY NÃ | TÂN BINH NỔI CỘM | NGUY HIỂM CỰC ĐỘ',
              bounty: 'VD: 0 hoặc 30.000.000',
              crewRole: 'VD: Thuyền Trưởng | Kiếm Sĩ | Hoa Tiêu | Độc Hành',
              devilFruit: {
                name: 'Tên Trái Ác Quỷ hoặc "Chưa ăn"',
                type: 'Paramecia | Zoan | Logia | Chưa ăn',
                masteryPct: 0,
                note: 'Năng lực hoặc trạng thái hiện tại',
              },
              haki: {
                armament: 'Chưa thức tỉnh | Sơ cấp | Thành thạo | Cao cấp (Ryuo)',
                observation: 'Chưa thức tỉnh | Sơ cấp | Thành thạo | Thấy trước tương lai',
                conqueror: 'Chưa thức tỉnh | Thức tỉnh | Bọc Haki Bá Vương',
              },
              physicalStats: {
                strength: 'VD: C+ (Khá) / B (Mạnh)',
                speed: 'VD: B (Linh hoạt)',
                endurance: 'VD: B+ (Bền bỉ)',
                intelligence: 'VD: A- (Sắc bén)',
              },
            },
          }
        : {
            destiny: {
              name: mcLabel,
              title:
                'Đạo hiệu / Danh hiệu tách riêng (VD: "Chưa có" hoặc "Thanh Liên Kiếm Tử" / "Huyền Thiên Chân Quân")',
              titleTier:
                'pham | tan_tu | cao_thu | tuyet_the | than_thoai | ma_dau',
              realm: 'Cảnh giới tu luyện hiện tại (VD: Luyện Khí tầng 3)',
              aptitude: 'Linh căn / Tư chất (VD: Tam linh căn Thủy-Mộc-Hỏa)',
              bodyStatus:
                'Đạo thể & Trạng thái thân thể (Thể chất đặc biệt, kinh mạch, thương thế / tâm ma / bình cảnh... hoặc "Đạo tâm ổn định")',
              faction:
                'DUY NHẤT 1 Tông môn / Thánh địa (VD: "Thái Nhất Tông · Chính Đạo" | "Tán Tu")',
              factionAlignment: 'hiep | trung_lap | ac',
              guild:
                'Liên minh / Thế lực riêng ĐỘC LẬP với Tông môn (VD: "Chưa gia nhập" hoặc tên Liên minh / Minh hội)',
              fortune: 'Khí vận / Danh vọng tu chân giới hiện tại',
              location: 'Địa điểm hiện tại trong cảnh vừa kết thúc',
            },
            vitals: {
              hp: { current: 100, max: 100 },
              qi: { current: 100, max: 100 },
              condition: 'Khỏe mạnh | Trọng thương | Trúng độc | Tẩu hỏa nhập ma',
              currency: 'VD: 120 Hạ Phẩm · 5 Trung Phẩm Linh Thạch',
              reputation: 'VD: Đạo Tâm Kiên Định · Sát Nghiệp 0',
            },
            equipment: {
              outfit: null,
              weapon: null,
              mount: null,
              pet: null,
              accessory: null,
            },
            techniques: [
              {
                name: 'Tên tâm pháp / công pháp / thần thông / bí thuật',
                category:
                  'Tâm pháp | Công pháp | Thần thông | Bí thuật | Độn thuật',
                element: 'Kim | Mộc | Thủy | Hỏa | Thổ | Lôi | Kiếm Ý | Thái Cực',
                quality:
                  'Tiên Quyết | Đế Kinh | Thiên Giai | Địa Giai | Cổ Phổ | Trấn Tông | Tuyệt Thế | Thượng Phẩm | Trung Phẩm | Phàm Phẩm',
                mastery: 'VD: Tầng 3/9 · Tiểu Thành',
                layerCurrent: 3,
                layerMax: 9,
                fragmentsCurrent: 3,
                fragmentsMax: 9,
                fragmentStage: 'Sơ Nhập (chỉ điền nếu là Tàn Quyển thất truyền, không thì bỏ qua)',
                description: 'Mô tả công dụng ngắn gọn (1 câu)',
                moves: [
                  {
                    name: 'Tên chiêu thức / pháp quyết bên trong bộ công pháp',
                    kind: 'Thực chiêu | Hư chiêu | Giá chiêu | Nộ chiêu | Tâm pháp | Khinh công',
                    status: 'Đã lĩnh ngộ | Đang rèn luyện | Chưa mở',
                    description:
                      'Hiệu ứng chi tiết (tầm đánh, hồi chiêu, sát thương, khống chế/buff/trạng thái... ưu tiên đối chiếu từ Lorebook)',
                  },
                ],
              },
            ],
            inventory: [
              {
                name: 'Đan dược / Pháp Y / Pháp bảo / Tọa kỵ / Linh sủng / Ngọc giản / Tàn quyển',
                category:
                  'Linh thạch | Y phục | Pháp bảo | Tọa kỵ | Linh sủng | Trân ngoạn | Đan dược | Bí kíp | Vật phẩm',
                quality: 'Phàm | Thượng Phẩm | Tuyệt Thế | Thần Thoại',
                quantity: 'Số lượng cụ thể (VD: 5 viên / 1 thanh)',
                effect: 'Công dụng ngắn gọn (1 câu)',
              },
            ],
            relations: [
              {
                name: 'Tên Tu sĩ NPC hoặc Tông môn / Gia tộc / Thế lực đã gặp',
                kind: 'NPC | Tông môn | Gia tộc | Thế lực',
                faction: 'Tông môn / Gia tộc / Thân phận (VD: Thái Nhất Tông · Nội Môn Trưởng Lão)',
                realm: 'Cảnh giới / Tu vi (hoặc "Chưa rõ")',
                location: 'Vị trí / Trạng thái hiện tại',
                attitude:
                  'Thái độ ngắn gọn (VD: Thân thiện · Cảnh giác · Địch ý)',
                affinity: 40,
                statusNote:
                  '1 dòng ngắn về quan hệ/tâm tư mới nhất với nhân vật chính',
                isDeceased: false,
              },
            ],
            objectives: [
              {
                title: 'Mục tiêu tu luyện / Kỳ ngộ / Ân oán đang diễn ra (VD: Tìm đủ 3 gốc Tử Tâm Thảo luyện Trúc Cơ Đan)',
                kind: 'Mục tiêu | Kỳ ngộ | Nhiệm vụ | Ân oán',
                progress: 'VD: 1/3 gốc · Đang tìm tại Bí Cảnh',
                location: 'Địa điểm liên quan',
                status: 'active | completed | failed',
              },
            ],
            rumors: [
              {
                title:
                  'Tiêu đề tin đồn tu chân / Thiên Cơ Bảng ngắn gọn (VD: Bí cảnh Thượng Cổ sắp mở tại Đông Hoang)',
                content:
                  'Nội dung tin tức tu chân 1 câu (Thiên Cơ Bảng, đấu giá hội Vạn Bảo Lâu, dị hỏa xuất thế, bí cảnh/di tích, tông môn đại tỷ, ma đạo động tĩnh)',
                source:
                  'Địa điểm / Nguồn tin (VD: Thiên Cơ Các / Phường thị Thanh Vân)',
                status: 'Nóng | Tin thật | Chưa xác thực',
              },
            ],
            xianxia: {
              eraDate: 'VD: Thái Huyền Lịch năm 3420 · Đông Hoang',
              lifespanCurrent: 22,
              lifespanMax: 120,
              spiritSense: { current: 100, max: 100 },
              spiritRoot: 'VD: Song Linh Căn Lôi - Mộc hoặc Ngũ Linh Căn',
              physique: 'VD: Tiên Thiên Đạo Thể hoặc Phàm Thai',
              heavenlyFlame: 'Tên Dị Hỏa đang sở hữu (hoặc "Chưa có")',
              heavenlyRank: 'VD: Tiềm Long Bảng #88 (hoặc "Chưa lên Thiên Cơ Bảng")',
              systemPanel: {
                active: false,
                systemName: 'Tên Hệ Thống (CHỈ đặt active: true nếu nhân vật là Ký chủ xuyên không hoặc có Hệ Thống)',
                level: 'Cấp 1',
                points: 0,
                gachaTickets: 0,
                quests: [
                  {
                    title: 'Tên nhiệm vụ / lựa chọn đột xuất từ Hệ Thống',
                    kind: 'Nhiệm vụ chính | Lựa chọn đột xuất',
                    condition: 'Điều kiện hoàn thành ngắn gọn',
                    reward: 'VD: +200 Điểm Hệ Thống · 1 Vé Rút Thưởng',
                    status: 'active',
                  },
                ],
                shop: [
                  {
                    name: 'Tên đan dược / công pháp / thẻ trải nghiệm tu vi',
                    category: 'Đan dược | Thẻ trải nghiệm | Công pháp | Pháp bảo',
                    price: 100,
                    effect: 'Công dụng ngắn gọn',
                  },
                ],
                storage: [
                  {
                    name: 'Vật phẩm / công pháp thưởng từ Hệ Thống chưa dùng',
                    category: 'Thưởng Hệ Thống',
                    quantity: '1',
                    effect: 'Công dụng ngắn gọn',
                  },
                ],
              },
            },
          };

  const techniqueQualityRuleLine =
    flavor === 'wuxia' || flavor === 'xianxia'
      ? '- PHẨM CẤP CÔNG PHÁP (`techniques[].quality`) ĐỐI CHIẾU LOREBOOK: BẮT BUỘC đối chiếu đúng phẩm cấp / phân loại theo Lorebook đang kích hoạt và tính chất công pháp (VD: Tuyệt Thế Thần Công / Thần Công cho Bắc Minh Thần Công, Cửu Âm Chân Kinh...; Cổ Phổ cho Mị Ảnh Kiếm Pháp hoặc võ học cổ phổ thất truyền; Trấn Phái / Trấn Tông / Tuyệt Học / Tiên Kinh / Đế Kinh / Thiên Giai / Địa Giai / Thượng Phẩm / Trung Phẩm...). TUYỆT ĐỐI KHÔNG gán bừa "Phàm Phẩm" cho Cổ Phổ, Thần Công, Tiên Kinh, công pháp trấn phái, tàn quyển thất truyền hoặc công pháp thuộc bậc cao trong Lorebook; CHỈ dùng "Phàm Phẩm" khi thực sự là võ công/công pháp nhập môn tầm thường.'
      : null;

  const jianghuRankRuleLine =
    flavor === 'wuxia'
      ? '- QUY ĐỔI CẢNH GIỚI THỰC LỰC CHUẨN 3 HỆ NỘI CÔNG CỬU ÂM CHÂN KINH (`destiny.realm` & `relations[].realm` — BẮT BUỘC): Quy đổi chính xác theo bộ nội công cao nhất và số tầng:\n' +
        '  + HỆ 1 — NỘI CÔNG GIANG HỒ (5 nhóm): Nhóm 1 (`Tử Hà Công`, `Nghịch Thiên Tà Công`, `Ngũ Hành Tâm Pháp`, `Vô Vọng Thần Công`, `Tàn Dương Công Quyết`, `Bắc Minh Thần Công`, `Cửu Âm Chân Kinh`, `Cửu Dương Thần Công`): T1–3 Lô Hỏa Thuần Thanh | T4–8 Kỳ Tài Xuất Chúng | T9–13 Thần Hồ Kỳ Kỹ | T14–18 Xuất Thần Nhập Hóa | T19–23 Ngạo Thị Quần Hùng | T24–28 Đăng Phong Tạo Cực | T29–33 Vô Dữ Luận Tỉ | T34–38 Sở Hướng Phí Mị | T39–43 Nhất Đại Tôn Sư | T44–48 Thần Công Cái Thế | T49–53 Cử Thế Vô Song | T54–58 Kinh Thế Hãi Tục | T59–61 Kinh Thiên Động Địa | T62–64 Chấn Cổ Thước Kim | T65–66 Siêu Phàm Nhập Thánh | T67–69 Uy Trấn Hoàn Vũ | T70–71 Vô Tiền Khoáng Hậu | T72–74 Thiên Nhân Hợp Nhất | T75–81 Thâm Tàng Bất Lộ | T82–85 Thâm Bất Khả Trắc | T86+ Phản Phác Quy Chân; Nhóm 2 (`Hỗn Nguyên Công`): T1–5 Bất Kham Nhất Kích → T20–22 Dung Hội Quán Thông → T31 Ngạo Thị Quần Hùng → T36–38 Sở Hướng Phí Mị → T39+ như Nhóm 1; Nhóm 3 (`Huyết Đao Kinh`, `Huyết Hải Ma Đao Lục`, `Độc Thiềm Công`, `Băng Tâm Quyết`): T1–2 Bất Kham Nhất Kích → T10 Dung Hội Quán Thông → T21–23 Ngạo Thị Quần Hùng → T24+ như Nhóm 1; Nhóm 4 (`Hấp Tinh Đại Pháp`): T1–3 Thần Hồ Kỳ Kỹ → T19–23 Vô Dữ Luận Tỉ → T44–48+ Kinh Thế Hãi Tục; Nhóm 5 (`Quỳ Hoa Bảo Điển`): T1–3 Vô Dữ Luận Tỉ → T24–28+ Kinh Thế Hãi Tục.\n' +
        '  + HỆ 2 — NỘI CÔNG THẾ LỰC & ẨN THẾ (`Huyền Minh Thần Công`, `Tam Dương Huyền Công`, `Vạn Thú Tâm Kinh`, `Quỳ Hoa Tâm Pháp`, `Minh Ngọc Thần Công`, `Bích Hải Triều Sinh Khúc`, cùng Nội 1–2 Thập Đại Ẩn Thế: Cổ Mộ, Hoa Sơn `Tử Hà Thần Công`, Huyết Đao Môn, Trường Phong, Niệm La Bá, Thần Thủy Cung, Ngũ Tiên Giáo, Đạt Ma Phái, Tinh Miểu Các, Thiên Luân Tự): T1–2 Bất Kham Nhất Kích | T3–4 Sơ Học Sạ Luyện | T5–6 Sơ Khuy Môn Kính | T7–9 Lược Hữu Tiểu Thành | T10–14 Giá Khinh Tựu Thục | T15–19 Dung Hội Quán Thông | T20–24 Lô Hỏa Thuần Thanh | T25–29 Kỳ Tài Xuất Chúng | T30–34 Thần Hồ Kỳ Kỹ | T35–39 Xuất Thần Nhập Hóa | T40–44 Ngạo Thị Quần Hùng | T45–49 Đăng Phong Tạo Cực | T50–54 Vô Dữ Luận Tỉ | T55–59 Sở Hướng Phí Mị | T60–64 Nhất Đại Tôn Sư | T65–69 Thần Công Cái Thế | T70–72 Cử Thế Vô Song | T73–75 Kinh Thế Hãi Tục | T76–78 Kinh Thiên Động Địa | T79–80 Chấn Cổ Thước Kim | T81–82 Siêu Phàm Nhập Thánh | T83–84 Uy Trấn Hoàn Vũ | T85 Vô Tiền Khoáng Hậu | T86+ Thiên Nhân Hợp Nhất. (Lưu ý: Thẩm Thanh Tùng — Kim Châm Thẩm Gia tu `Tam Dương Huyền Công` thuộc cảnh giới `Dung Hội Quán Thông`, KHÔNG ghi nhầm lên Sở Hướng Phí Mị).\n' +
        '  + HỆ 3 — NỘI CÔNG BÁT ĐẠI MÔN PHÁI (Thiếu Lâm, Võ Đang, Nga Mi, Cái Bang, Đường Môn, Quân Tử Đường, Cẩm Y Vệ, Cực Lạc Cốc): Nội 1 (max 36) → Lô Hỏa Thuần Thanh | Nội 2 (max 36) → Thần Hồ Kỳ Kỹ | Nội 3 (max 36) → Ngạo Thị Quần Hùng | Nội 4 (max 49) → Nhất Đại Tôn Sư | Nội 5 (max 49) → Thần Công Cái Thế | Nội 6 (max 49) → Cử Thế Vô Song. Chuẩn tên Nội 1–6 Cực Lạc Cốc: (1) Song Tu Quyết → (2) Thiếu Dương Thần Công → (3) Hợp Hoan Quyết → (4) Quỷ Vương Bí Quyết → (5) Ma Tương Quyết → (6) Thiên Ma Bát Âm Tâm Pháp.\n' +
        '  + KIỂM DUYỆT NỘI CÔNG & VAI VẾ NPC (BẮT BUỘC): TUYỆT ĐỐI KHÔNG lấy tên chiêu thức võ học (Kim Châm Độ Kiếp, Đẩu Chuyển Tinh Di, Tịch Tà Kiếm Ý, Thiên Chu Vạn Độc Thủ, Tụ Tiễn...) làm tên Nội Công; phải dùng đúng Tâm Pháp Nội Công của môn phái/thế lực (VD: Hoa Vô Khuyết `Minh Ngọc Thần Công` T36 `Xuất Thần Nhập Hóa`; Thẩm Thanh Tùng `Tam Dương Huyền Công` T18 `Dung Hội Quán Thông`; Giang Vạn Độc đệ tử ngoại môn Cực Lạc Cốc dùng Nội 2 `Thiếu Dương Thần Công` T14 `Giá Khinh Tựu Thục`; Mộ Dung Phục `Tham Hợp Tâm Pháp` `Nhất Đại Tôn Sư`; Lâm Bình Chi `Hoa Sơn Tâm Pháp`/`Quỳ Hoa Tâm Pháp`; Ân Ly `Ngũ Độc Tâm Kinh`; Mộc Uyển Thanh `Vô Lượng Tâm Pháp`). Đệ tử ngoại môn/lâu la/NPC không phải Chưởng môn, Cốc chủ hay truyền nhân tối cao TUYỆT ĐỐI KHÔNG được gán Nội 5–6 trấn phái.'
      : null;

  const techniqueMovesRuleLine =
    flavor === 'wuxia' || flavor === 'xianxia'
      ? '- CHIÊU THỨC TRONG TỪNG BỘ CÔNG PHÁP (`techniques[].moves`): Mỗi bộ võ học/công pháp có mảng `moves` liệt kê rõ các chiêu thức bên trong gồm `name` (tên chiêu), `kind` (`Thực chiêu` | `Hư chiêu` | `Giá chiêu` | `Nộ chiêu` | `Tâm pháp` | `Khinh công`), `status` (`Đã lĩnh ngộ` | `Đang rèn luyện` | `Chưa mở`) và `description` (mô tả hiệu ứng chi tiết: tầm đánh, hồi chiêu, sát thương, hiệu ứng khống chế/buff/trạng thái đặc trưng như Diệt Ảnh, Quan Hỏa, Khiêu Bát... ưu tiên trích chuẩn từ Lorebook đang bật). Nếu bộ võ học trong MVU cũ chưa có `moves` hoặc thiếu `description`, hãy tự bổ sung đầy đủ khớp tên bộ, hệ thuộc tính và Lorebook. ĐẶC BIỆT BẮT BUỘC: Khi chính văn nhắc hoặc thi triển một chiêu thức thuộc bộ võ học nhân vật đang sở hữu và làm tăng % tiến độ hoặc tầng tu luyện của bộ đó, PHẢI thêm ngay chiêu thức đó (kèm `description`) vào mảng `moves` của đúng bộ võ học tương ứng (đặt `Đã lĩnh ngộ` hoặc `Đang rèn luyện`), giữ nguyên toàn bộ các chiêu cũ và tuyệt đối KHÔNG làm mất % hay tầng hiện tại.'
      : null;

  const rumorRuleLine =
    flavor === 'wuxia'
      ? '- TIN ĐỒN GIANG HỒ (`rumors`, giới hạn 4–6 tin nổi bật nhất): Tự động thêm/cập nhật tin đồn khớp diễn biến thế giới (sự kiện võ lâm, đấu giá hội, tàn quyển cổ phổ/bí kíp, lệnh truy nã, biến động thế lực) với `title`, `content`, `source`, `status` (`Nóng` | `Tin thật` | `Chưa xác thực`), lược bỏ tin đã hết hạn.'
      : flavor === 'xianxia'
        ? '- NGỌC GIẢN TU CHÂN & HỆ THỐNG XUYÊN KHÔNG (`xianxia` & `rumors`, dành riêng cho Tu Tiên / Huyền Huyễn): Luôn cập nhật đồng bộ `xianxia` gồm `eraDate` (Niên lịch Tu Chân & Địa vực), `lifespanCurrent`/`lifespanMax` (Thọ Nguyên chuẩn cảnh giới: Phàm 60–90, Luyện Khí 120, Trúc Cơ 220, Kim Đan 500, Nguyên Anh 1000, Hóa Thần 2000+), `spiritSense` (Thần Thức `current`/`max`), `spiritRoot` (Linh Căn), `physique` (Thể Chất), `heavenlyFlame` (Dị Hỏa nếu có), `heavenlyRank` (Thứ hạng Thiên Cơ Bảng). Riêng khối `xianxia.systemPanel`: CHỈ đặt `active: true` và cập nhật `systemName`, `level`, `points` (Điểm Hệ Thống), `gachaTickets` (Vé Rút Thưởng), `quests` (Nhiệm vụ chính / Lựa chọn đột xuất), `shop` (Cửa Hàng Hệ Thống) và `storage` (Kho Không Gian Hệ Thống) khi nhân vật chính là Ký chủ xuyên không hoặc có sở hữu Hệ Thống; nếu là tu sĩ bản địa thuần túy thì đặt `active: false`. Đồng thời duy trì 3–6 tin tức Thiên Cơ Bảng & tin đồn tu chân trong `rumors`.'
        : '- THỜI BÁO KINH TẾ THẾ GIỚI (`journal` & `rumors`, dành riêng cho One Piece): Luôn cập nhật đồng bộ `journal` gồm `storyDate`, `weather` (thời tiết trên biển/đảo), `headline` (tít báo chấn động về nhân vật chính), `wantedStamp`, `bounty` (số tiền truy nã Beli, để "0" nếu chưa truy nã), `crewRole`, `devilFruit` (`name`, `type`, `masteryPct` 0..100), `haki` (`armament`, `observation`, `conqueror`), `physicalStats` (`strength`, `speed`, `endurance`, `intelligence`), cùng 3–5 tin vắn thế giới trong `rumors` (News Coo).';

  const wuxiaPvcCombatAndDurabilityRuleLine =
    flavor === 'wuxia'
      ? '- CHỈ SỐ THỰC CHIẾN, ĐẶC HIỆU & ĐỘ BỀN BẢO Y CHO TRANG BỊ PVC CỬU ÂM (BẮT BUỘC): Mọi PVC (Vũ khí, Y phục, Tọa kỵ, Linh sủng, Trân ngoạn) khi mua, nhận kỳ ngộ, chế tác hoặc trang bị trong `equipment` / `inventory` BẮT BUỘC phải ghi đầy đủ `pvcTier`, `statBonuses` (cộng vào 5 chỉ số: `lucTay`, `thanPhap`, `noiTuc`, `canhKhi`, `thePhach`), `combatBonuses` (`skillDamagePct`, `damageReductionPct`, `critPct`, `armorPenPct`, `evasionPct`), `passives` (với Cực Phẩm trở lên) và thể hiện uy lực thực chiến rõ rệt trong chính văn theo đúng thang 4 bậc:\n' +
        '  + Phổ Thông / Ngân (`pho_thong`): +10 đến +25 vào 1–2 chỉ số phù hợp; +5% sát thương hệ vũ khí hoặc +5% kháng đòn.\n' +
        '  + Hiếm / Kim (`hiem`): +35 đến +60 vào 2–3 chỉ số; +12%–15% sát thương chiêu thức & +8% bạo kích (hoặc né tránh/giảm sát thương với y phục).\n' +
        '  + Cực Phẩm / Ngọc (`cuc_pham`): +70 đến +110 vào 3–4 chỉ số; +20%–25% sát thương chiêu thức, +15% bạo kích (hoặc hộ thể/né tránh với y phục) + 1 hiệu ứng bị động (`passives`) như hồi nội lực, phá giáp, tăng tốc xuất chiêu, giảm tiêu hao khinh công.\n' +
        '  + Tuyệt Phẩm / Tuyệt Thế / Thần Binh (`tuyet_pham`, gồm Hắc Bạch Vô Thường Y & Thần Binh PVC): +130 đến +200 vào 4–5 chỉ số cốt lõi (VD Hắc Bạch Vô Thường Y ưu tiên mạnh Thân pháp, Nội tức, Canh khí, Thể phách), +30%–40% sát thương chiêu thức / hiệu quả hộ thể, +20% bạo kích / xuyên giáp / né tránh + 1–2 đặc hiệu thực chiến nổi bật (VD Hắc Bạch Vô Thường Y: "U Minh Quỷ Ảnh — tăng mạnh khinh công & né tránh, ẩn giấu khí tức ban đêm, kháng độc & giảm sát thương âm hàn").\n' +
        '  + BẢO Y HỘ THÂN & KHÁNG RÁCH: Y phục PVC từ bậc Cực Phẩm / Ngọc trở lên (đặc biệt Tuyệt Phẩm / Tuyệt Thế như Hắc Bạch Vô Thường Y) BẮT BUỘC đặt `tearResistant: true` và `durability` ("Bảo Y ... · Kháng Rách (100/100 · Tự hồi phục khi vận công)"). CẤM AI tự ý viết cảnh y phục PVC cao cấp bị chém rách nát trước binh khí thường, tạp binh hoặc võ giả ngang/thấp cảnh giới (chỉ hơi xộc xệch hoặc lóe linh quang hộ thể; chỉ tổn hại nhẹ khi trúng đòn thần binh tuyệt thế hoặc cao thủ vượt cảnh giới và tự hồi phục khi vận công).'
      : null;

  return [
    '[CHỈ THỊ BẮT BUỘC CUỐI MỌI LƯỢT — BẢNG TRẠNG THÁI ĐA BIẾN MVU (<mvu_state>)]',
    `ÁP DỤNG CHO MỌI LƯỢT TRUYỆN ${genreTitle} (cả Trang 1 mở màn lẫn mọi trang tiếp theo):`,
    ...activeVisualAndTitleRules,
    '[KHÓA TOÀN VẸN & QUY TẮC XUẤT <mvu_state> GỌN NHẸ (LEAN STATE INTEGRITY)]',
    '- THỨ TỰ THẺ BẮT BUỘC: CHỈ xuất thẻ `<mvu_state>...</mvu_state>` SAU KHI đã viết trọn vẹn chính văn và đóng đủ cặp thẻ `<content>...</content>` (nếu có dùng thẻ `<content>`, BẮT BUỘC đóng `</content>` trước rồi mới xuất `<mvu_state>...</mvu_state>`, sau đó mới tới `<lk_choices>`). TUYỆT ĐỐI KHÔNG chèn `<mvu_state>` vào giữa chính văn hoặc trước khi đóng `</content>`.',
    '- TỰ RÀ SOÁT & ĐỒNG BỘ ĐẦY ĐỦ THEO CHÍNH VĂN: Ở mọi lượt xuất `<mvu_state>`, đối chiếu toàn bộ vật phẩm cốt lõi, tàn quyển, bí kíp, bí quyết, công quyết, đan dược, công pháp, chiêu thức, NPC quan trọng và trạng thái đã được xác nhận trong chính văn tới hết lượt hiện tại để cập nhật chính xác.',
    '- BẢO TOÀN VẬT PHẨM & CÔNG PHÁP CỐT LÕI: Kế thừa và giữ nguyên dữ liệu quan trọng còn hợp lệ từ MVU lượt trước — không tự ý làm mất công pháp (`techniques`, `moves`, tầng & số mảnh), 5 ô PVC trong `equipment`, bí kíp/bảo vật chưa tiêu hao hay NPC cốt cán.',
    '- QUY TẮC HÀNH TRANG GỌN NHẸ (`inventory` — CẤM RÁC & CẤM TÁCH MẢNH RỜI):',
    '  + TUYỆT ĐỐI KHÔNG tạo ô riêng cho vỏ đựng/bao bì hoặc đồ trung gian (hộp gỗ, ống tre, bọc vải, tay nải, rương rỗng, túi vải đã kiểm kê...).',
    '  + TUYỆT ĐỐI KHÔNG tạo từng ô riêng cho từng mảnh tàn quyển rời của cùng một bộ võ học; chỉ giữ DUY NHẤT 1 ô tổng hợp cho mỗi bộ bí kíp dạng `Bộ Tàn Quyển [Tên Võ Học] (Đã gom X/9 mảnh)` kèm danh sách các phần đã có trong trường `effect`.',
    '  + XÓA NGAY khỏi `inventory` mọi vật phẩm đã dùng hết, bình/hộp rỗng, thẻ thông hành đã qua trạm, hoặc vật phẩm đã vứt bỏ/bán/tặng/hợp thành trong chính văn.',
    '- QUY TẮC QUẢN LÝ NHÂN MẠCH (`relations` — BẢO TOÀN ÂN OÁN GIANG HỒ):',
    '  + KHÔNG giới hạn cứng số lượng nhân vật có tên tuổi, cao thủ, thế lực/môn phái, hồng nhan/tri kỷ hoặc kẻ thù truyền kiếp — PHẢI giữ lại đầy đủ toàn bộ các nhân vật và thế lực này xuyên suốt mạch truyện để duy trì tuyến ân oán giang hồ.',
    '  + CHỈ tự động xóa bỏ khỏi `relations` các NPC quần chúng vô danh qua đường ở bản đồ cũ (như lính gác, lái đò, phu xe, tiểu nhị, thôn dân...) SAU KHI nhân vật chính đã rời khỏi khu vực đó và không còn tương tác.',
    '  + Mỗi NPC ghi rõ `faction` (phe phái/thân phận), `location` (vị trí/trạng thái), `affinity` (số nguyên từ -100 Thù địch đến +100 Sinh tử chi giao), và 1 dòng `statusNote` ngắn về quan hệ/tâm tư. KHI NPC CHÍNH THỨC TỬ VONG TRONG TRUYỆN, BẮT BUỘC đặt `"isDeceased": true` và ghi rõ nguyên nhân/trạng thái tử vong trong `statusNote` để tách khỏi danh sách còn sống.',
    '- ĐỒNG BỘ CHÍNH XÁC 100% THEO CHÍNH VĂN ("Chính văn sao → MVU vậy"): Trừ/cộng tiền tệ (`vitals.currency`), tiêu hao đan dược/vật phẩm, cập nhật `vitals.hp`, `vitals.qi`, thương tích/trúng độc (`vitals.condition`), tầng tu luyện (`layerCurrent`/`layerMax`) và số mảnh Tàn Quyển (`fragmentsCurrent`/`fragmentsMax`) CHÍNH XÁC theo diễn biến lượt này. CẤM tự bịa đồ, đột phá hay NPC chưa xuất hiện.',
    '- CHỐNG TRÙNG LẶP: Không tạo trùng lặp tên vật phẩm, công pháp, chiêu thức hay NPC; nếu đã tồn tại thì chỉ cập nhật số lượng, tầng tu luyện, số mảnh, trạng thái chiêu hoặc điểm hảo cảm ngay trên mục cũ.',
    '- SINH TỒN & TIỀN TỆ (`vitals`): Luôn cập nhật `hp` (`current`/`max`), `qi` (`current`/`max`), `condition`, `currency` (đúng đơn vị thế giới) và `reputation` (Danh Vọng / Nghiệp Lực / Truy Nã).',
    '- TÁCH BẠCH MỆNH CÁCH: `destiny.name` CHỈ lưu họ tên thật; `destiny.title` lưu riêng Danh hiệu/Đạo hiệu/Biệt danh; `destiny.faction` CHỈ thuộc DUY NHẤT 1 Môn phái/Thế lực/Ẩn thế (hoặc Tông môn / Băng Hải Tặc) — xuất sư/phản sư thì THAY THẾ hoàn toàn; `destiny.guild` lưu riêng Bang hội/Liên minh/Hạm đội độc lập.',
    '- TRANG BỊ & PHONG VẬT CHÍ (PVC): Khối `equipment` gồm 5 ô riêng (`outfit`, `weapon`, `mount`, `pet`, `accessory`). Khi nhân vật mặc Y Phục PVC, cầm Vũ Khí PVC, cưỡi Tọa Kỵ PVC (như Tuấn Mã, Bạch Lạc Đà, Tuyệt Địa, Bôn Tiêu, Xích Thố, Hãn Huyết Bảo Mã, Ô Chuy, Hắc Bảo Câu, Lư Vĩ, tọa kỵ song nhân...) hay mang Linh Sủng PVC (như Bạch Linh Nhi, Xích Hỏa Điểu, Bạch Ưng, Cú Đêm, Điêu Bạc Chung Linh, Thiểm Điện Điêu, Tiểu Dương Mị Mị, Hoàng Điêu, Thổ Khuyển, Kim Mao Thử, Hầu Tử Giang Nam, Hống Thiên Kỳ Lân, Sóc Nhỏ Quả Quả...), đặt đúng vào ô `equipment` tương ứng kèm kỹ năng đặc trưng trong `effect` (ô trống để `null`).',
    ...(wuxiaPvcCombatAndDurabilityRuleLine
      ? [wuxiaPvcCombatAndDurabilityRuleLine]
      : []),
    ...(techniqueQualityRuleLine ? [techniqueQualityRuleLine] : []),
    ...(jianghuRankRuleLine ? [jianghuRankRuleLine] : []),
    ...(techniqueMovesRuleLine ? [techniqueMovesRuleLine] : []),
    '- MỤC TIÊU / KỲ NGỘ ĐANG DỞ (`objectives`, tối đa 4–5 mục): Lưu các mục tiêu, nhiệm vụ, kỳ ngộ, ân oán đang tiến hành (`status: "active"`). Khi hoàn thành hoặc thất bại trong chính văn, đổi `status` thành `"completed"` hoặc `"failed"` (và lược bỏ ở lượt kế tiếp để giữ gọn tối đa 4–5 mục).',
    ...(rumorRuleLine ? [rumorRuleLine] : []),
    '- Đặt đúng 1 khối JSON hợp lệ (KHÔNG thêm comment, KHÔNG dấu phẩy thừa) bên trong cặp thẻ <mvu_state>...</mvu_state> ngay sau khi đóng </content> (và ngay trước thẻ <lk_choices>).',
    ...(storyAuditBlock ? [storyAuditBlock] : []),
    prevBlock,
    'Định dạng JSON BẮT BUỘC bên trong <mvu_state>...</mvu_state>:',
    '<mvu_state>',
    JSON.stringify(schemaExample, null, 0),
    '</mvu_state>',
    '- Nếu một danh sách (techniques/inventory/relations/objectives/rumors) hiện chưa có mục nào khớp chính văn, trả về mảng rỗng [].',
  ].join('\n');
}

function parseInitialRelationshipsTextToMvu(
  rawText?: string,
): MvuRelationItem[] {
  const clean = String(rawText || '').trim();
  if (!clean) return [];
  const lines = clean
    .split(/\r?\n+/)
    .map((l) => l.replace(/^\s*(?:[-*•+]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);
  const items: MvuRelationItem[] = [];
  for (const line of lines) {
    const parts = line
      .split(/\s*(?:—|–|\s-\s|\||:|·)\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    const name = (parts[0] || '').slice(0, 64);
    if (!name || name.length < 2) continue;
    const roleOrKind = parts[1] || 'Người quen';
    const attitudeRaw = parts.slice(2).join(' · ') || parts[1] || 'Thân thiện';
    const affinity = parseMvuAffinity(undefined, `${roleOrKind} ${attitudeRaw}`);
    const resolvedAffinity = typeof affinity === 'number' ? affinity : 35;
    items.push({
      name,
      kind: roleOrKind.slice(0, 64),
      realm: '',
      attitude: attitudeRaw.slice(0, 64),
      affinity: resolvedAffinity,
      statusNote: line.slice(0, 180),
    });
  }
  return items;
}

function formatCompactAssetUsd(amount: number): string {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return '$0';
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2).replace(/\.00$/, '')}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

function formatCompactFanNum(count: number): string {
  const n = Number(count);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(n));
}

/**
 * Seeds the Turn 1 MVU snapshot with 100% of user-entered Character Creation Form fields
 * (identity, gender/age, role, assets, starting stats, and declared initial relationships)
 * so defaults never overwrite user inputs and Turn 1 MVU starts fully hydrated.
 */
export function seedInitialMvuFromWorldSetup(params: {
  flavor: MvuGenreFlavor;
  baseSnapshot?: MvuSnapshot;
  payload: WorldSetupPayload;
  player: PlayerInfo;
  world: WorldInfo;
  startClockLabel?: string;
}): MvuSnapshot {
  const { flavor, baseSnapshot, payload, player, world, startClockLabel } =
    params;
  const mcName =
    (player.name || payload.mc.name || baseSnapshot?.destiny?.name || '').trim() ||
    'Nhân vật chính';
  const genderAgeLabel = [
    player.gender?.trim() ? player.gender.trim() : '',
    player.age?.trim()
      ? /^\d+$/.test(player.age.trim())
        ? `${player.age.trim()} tuổi`
        : player.age.trim()
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  // Collect declared initial relations from BOTH starting NPCs and MC initialRelationships textarea
  const seededRelations: MvuRelationItem[] = [];
  const relSeen = new Set<string>();
  const pushRel = (item: MvuRelationItem) => {
    const key = normalizeMvuEntityKey(item.name);
    if (!key || relSeen.has(key)) return;
    relSeen.add(key);
    seededRelations.push(item);
  };

  for (const npc of payload.npcs || []) {
    const cleanName = (npc.name || '').trim();
    if (!cleanName) continue;
    const relNote = (npc.relationshipToMc || '').trim();
    const moodNote = (npc.initialMood || '').trim();
    const parsedAff = parseMvuAffinity(
      undefined,
      `${relNote} ${moodNote} ${npc.personality || ''}`,
    );
    const affinity = typeof parsedAff === 'number' ? parsedAff : 25;
    const attitude =
      relNote.slice(0, 64) ||
      moodNote.slice(0, 64) ||
      getMvuAffinityMeta(affinity).label;
    const statusParts = [
      relNote ? `Quan hệ: ${relNote}` : '',
      npc.personality ? npc.personality.slice(0, 90) : '',
    ].filter(Boolean);
    pushRel({
      name: cleanName,
      kind: (npc.role || 'NPC').trim().slice(0, 64),
      realm: '',
      location: (npc.initialLocation || world.name || '').trim().slice(0, 96) || undefined,
      attitude,
      affinity,
      statusNote: statusParts.join(' · ').slice(0, 180) || 'Nhân vật khởi đầu',
    });
  }

  for (const parsed of parseInitialRelationshipsTextToMvu(
    player.initialRelationships || payload.mc.initialRelationships,
  )) {
    pushRel(parsed);
  }

  for (const existing of baseSnapshot?.relations || []) {
    pushRel(existing);
  }

  const baseDestiny = baseSnapshot?.destiny;
  const rawWorldLoc = (world.region || world.name || '').trim();
  const showbizDefaultLoc =
    !rawWorldLoc ||
    /^thế\s*giới\s*(?:mới|hiện\s*đại|showbiz|giải\s*trí)$/i.test(rawWorldLoc)
      ? 'Los Angeles, USA'
      : rawWorldLoc;
  const mergedDestiny: MvuDestinyProfile = {
    ...(baseDestiny || {}),
    name: mcName,
    title:
      baseDestiny?.title ||
      (player.handle ? `${player.role || 'Nghệ sĩ'} (${player.handle})` : player.role) ||
      '',
    realm: baseDestiny?.realm || '',
    aptitude: baseDestiny?.aptitude || '',
    fortune: baseDestiny?.fortune || '',
    location:
      baseDestiny?.location ||
      (flavor === 'showbiz' ? showbizDefaultLoc : rawWorldLoc),
    bodyStatus:
      baseDestiny?.bodyStatus ||
      (genderAgeLabel ? `${genderAgeLabel} · Sung mãn` : 'Sung mãn · Khởi đầu hành trình'),
    ...(baseDestiny?.faction ? { faction: baseDestiny.faction } : {}),
  };

  const baseVitals = baseSnapshot?.vitals;
  const assets = player.assets;
  const cashUsd = assets?.cashUsd ?? 0;
  const realEstateSum = (assets?.realEstate || []).reduce(
    (sum, item) => sum + (Number(item.estimatedValueUsd) || 0),
    0,
  );
  const garageSum = (assets?.garage || []).reduce(
    (sum, item) => sum + (Number(item.estimatedValueUsd) || 0),
    0,
  );
  const equipSum = (assets?.equipmentCatalog || []).reduce(
    (sum, item) => sum + (Number(item.estimatedValueUsd) || 0),
    0,
  );
  const computedNetWorth =
    assets?.netWorthUsd && assets.netWorthUsd > 0
      ? assets.netWorthUsd
      : cashUsd + realEstateSum + garageSum + equipSum;

  const mergedVitals: MvuVitals = {
    hp: baseVitals?.hp || { current: 100, max: 100 },
    ...(baseVitals?.qi ? { qi: baseVitals.qi } : {}),
    condition: baseVitals?.condition || 'Sung mãn · Sẵn sàng',
    currency:
      baseVitals?.currency ||
      (cashUsd > 0 ? formatCompactAssetUsd(cashUsd) : undefined),
    ...(baseVitals?.reputation ? { reputation: baseVitals.reputation } : {}),
  };

  const snapshot: MvuSnapshot = {
    ...(baseSnapshot || {}),
    destiny: mergedDestiny,
    vitals: mergedVitals,
    techniques: baseSnapshot?.techniques || [],
    inventory: baseSnapshot?.inventory || [],
    relations: seededRelations,
    ...(player.avatarData ? { portraitImage: player.avatarData } : {}),
  };

  if (flavor === 'showbiz') {
    const stats = player.startingStats;
    const ig = stats?.instaFollowers || 0;
    const yt = stats?.youtubeSubscribers || 0;
    const sp = stats?.spotifyMonthlyListeners || 0;
    const totalFansEst = Math.max(ig, yt, sp);
    const platforms: MvuShowbizFandomPlatform[] = [];
    if (ig > 0) platforms.push({ platform: 'Instagram', countLabel: formatCompactFanNum(ig) });
    if (yt > 0) platforms.push({ platform: 'YouTube', countLabel: `${formatCompactFanNum(yt)} Sub` });
    if (sp > 0) platforms.push({ platform: 'Spotify', countLabel: `${formatCompactFanNum(sp)} ML` });

    const showbizAssets: MvuShowbizAssetItem[] = [
      ...(assets?.realEstate || []).map((r) => ({
        name: r.name,
        category: 'real_estate' as MvuShowbizAssetCategory,
        valuation: formatCompactAssetUsd(r.estimatedValueUsd),
        location: r.location || r.city,
        note: r.note,
      })),
      ...(assets?.garage || []).map((v) => ({
        name: v.name,
        category: 'vehicles' as MvuShowbizAssetCategory,
        valuation: formatCompactAssetUsd(v.estimatedValueUsd),
        location: v.brand,
        note: v.note,
      })),
      ...(assets?.equipmentCatalog || []).map((e) => ({
        name: e.name,
        category: 'equity' as MvuShowbizAssetCategory,
        valuation: formatCompactAssetUsd(e.estimatedValueUsd),
        note: e.note,
      })),
    ];

    const fameTierLabels: Record<string, string> = {
      rookie: 'Tân binh',
      rising: 'Đang lên',
      established: 'Nghệ sĩ có tên tuổi',
      star: 'Sao hạng A',
      superstar: 'Đỉnh lưu / Biểu tượng Toàn cầu',
    };
    const starTier =
      (stats?.fameTier && fameTierLabels[stats.fameTier]) || 'Nghệ sĩ Độc lập';

    snapshot.showbiz = {
      ...(baseSnapshot?.showbiz || {}),
      storyDate: startClockLabel || baseSnapshot?.showbiz?.storyDate,
      stageName: mcName,
      roles: player.role
        ? player.role
            .split(/[·,/|]+/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 4)
        : undefined,
      starTier,
      cashLabel: cashUsd > 0 ? formatCompactAssetUsd(cashUsd) : baseSnapshot?.showbiz?.cashLabel,
      netWorthLabel:
        computedNetWorth > 0
          ? formatCompactAssetUsd(computedNetWorth)
          : baseSnapshot?.showbiz?.netWorthLabel,
      fansLabel:
        totalFansEst > 0
          ? `${formatCompactFanNum(totalFansEst)} Fan`
          : baseSnapshot?.showbiz?.fansLabel,
      inspiration: baseSnapshot?.showbiz?.inspiration || {
        current: 90,
        max: 100,
        label: 'Cảm hứng dồi dào',
      },
      heat: baseSnapshot?.showbiz?.heat || {
        current: totalFansEst >= 1_000_000 ? 75 : totalFansEst >= 100_000 ? 52 : 25,
        max: 100,
        label: 'Đang gây chú ý',
      },
      ...(showbizAssets.length > 0 ? { assets: showbizAssets } : {}),
      ...(stats?.startingTrackTitle?.trim()
        ? {
            releases: [
              {
                title: stats.startingTrackTitle.trim(),
                kind: 'Single',
                note: 'Tác phẩm khởi đầu từ hồ sơ nhân vật',
              },
            ],
          }
        : {}),
      ...(platforms.length > 0
        ? {
            fandom: {
              totalFansLabel: `${formatCompactFanNum(totalFansEst)} Fan`,
              platforms,
            },
          }
        : {}),
    };
  } else if (flavor === 'football' && !snapshot.football) {
    const startDate = startClockLabel
      ? startClockLabel.split('·')[0]?.trim() || '15/08/2026'
      : '15/08/2026';
    const clubLabel =
      (world.region || world.name || '').trim() ||
      'Học viện / CLB Bóng đá Chuyên nghiệp';
    const posRoleRaw = (player.role || payload.mc.role || '').trim();
    const seededAssetsList = [
      ...(assets?.realEstate || []).map((r) => `${r.name}${r.city ? ` (${r.city})` : ''}`),
      ...(assets?.garage || []).map((v) => `${v.name}${v.brand ? ` (${v.brand})` : ''}`),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ].filter(Boolean);
    const fallbackFootballMeta = createDefaultFootballMeta({
      club: clubLabel,
      position: posRoleRaw ? posRoleRaw.slice(0, 32) : 'LW / ST',
      fcIqRole: 'Inside Forward+',
      dateLabel: startDate,
      season: '2026/27',
      ...(cashUsd > 0 ? { cashBalance: cashUsd } : {}),
      ...(seededAssetsList.length > 0
        ? {
            assets: seededAssetsList.join(', '),
            residenceAndAssets: seededAssetsList.join(', '),
          }
        : {}),
      featuredRelationships: seededRelations.slice(0, 8).map((r) => ({
        name: r.name,
        role: r.kind || 'Đồng đội / Nhân vật',
        affinity: typeof r.affinity === 'number' ? r.affinity : 55,
        note: r.statusNote,
      })),
    });
    const resolvedCash =
      fallbackFootballMeta.cashBalance ??
      computeDefaultFootballCashBalance(fallbackFootballMeta.weeklyWageEurK);
    snapshot.football = fallbackFootballMeta;
    snapshot.destiny = {
      ...snapshot.destiny,
      title: `${fallbackFootballMeta.position} · ${fallbackFootballMeta.fcIqRole}`,
      realm: `OVR ${fallbackFootballMeta.ovr} · POT ${fallbackFootballMeta.potential}`,
      faction: fallbackFootballMeta.club,
      location: fallbackFootballMeta.club,
    };
    snapshot.vitals = {
      ...snapshot.vitals,
      condition: fallbackFootballMeta.sharpnessLabel,
      currency: `Số dư ${formatFootballCashEur(resolvedCash)} · ${formatFootballWageEurK(fallbackFootballMeta.weeklyWageEurK)}`,
      reputation: `Hype ${fallbackFootballMeta.hypePct}% · ${fallbackFootballMeta.fansLabel}`,
    };
  } else if (flavor === 'webnovel' && !snapshot.webnovel) {
    const wnProfile = payload.webnovelProfile || world.webnovelProfile;
    const wnClock = payload.startClock
      ? `${payload.startClock.year}-${String(payload.startClock.month).padStart(2, '0')}-${String(payload.startClock.day).padStart(2, '0')} ${String(payload.startClock.hour).padStart(2, '0')}:${String(payload.startClock.minute).padStart(2, '0')}`
      : startClockLabel || '2024-09-01 Chủ nhật 20:00';
    const wnMeta = createDefaultWebnovelMeta(wnProfile, wnClock);
    const syncedWn = syncWebnovelSnapshotFromMeta(wnMeta, snapshot, mcName);
    snapshot.webnovel = syncedWn.webnovel;
    snapshot.destiny = syncedWn.destiny;
    snapshot.vitals = syncedWn.vitals;
    snapshot.relations = syncedWn.relations;
  } else if (flavor === 'tycoon' && !snapshot.tycoon) {
    const tyProfile = payload.tycoonProfile || world.tycoonProfile;
    const tyMeta = createDefaultTycoonMeta(tyProfile, startClockLabel);
    if (cashUsd > 0) {
      tyMeta.cashBalance = Math.round(cashUsd);
      tyMeta.netWorth = Math.max(tyMeta.netWorth, Math.round(cashUsd));
    }
    const extraAssets = [
      ...(assets?.realEstate || []).map((r) => `${r.name}${r.city ? ` (${r.city})` : ''}`),
      ...(assets?.garage || []).map((v) => `${v.name}${v.brand ? ` (${v.brand})` : ''}`),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ].filter(Boolean);
    if (extraAssets.length > 0) {
      tyMeta.assets = Array.from(new Set([...extraAssets, ...tyMeta.assets])).slice(0, 16);
    }
    if (seededRelations.length > 0) {
      tyMeta.relationships = seededRelations.slice(0, 8).map((r) => ({
        name: r.name,
        role: r.kind || 'Nhân mạch',
        affinity: typeof r.affinity === 'number' ? r.affinity : 55,
        note: r.statusNote || r.attitude,
      }));
    }
    const syncedTy = syncTycoonSnapshotFromMeta(tyMeta, snapshot, mcName);
    snapshot.tycoon = syncedTy.tycoon;
    snapshot.destiny = syncedTy.destiny;
    snapshot.vitals = syncedTy.vitals;
    snapshot.relations = syncedTy.relations;
  } else if (flavor === 'sandbox_god' && !snapshot.sandboxGod) {
    const sgProfile = payload.sandboxGodProfile || world.sandboxGodProfile;
    const sgMeta = createDefaultSandboxGodMeta(sgProfile, startClockLabel);
    if (cashUsd > 0) {
      sgMeta.cashBalance = Math.round(cashUsd);
    }
    const extraAssets = [
      ...(assets?.realEstate || []).map((r) => `${r.name}${r.city ? ` (${r.city})` : ''}`),
      ...(assets?.garage || []).map((v) => `${v.name}${v.brand ? ` (${v.brand})` : ''}`),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ].filter(Boolean);
    if (extraAssets.length > 0) {
      sgMeta.realAssets = Array.from(new Set([...extraAssets, ...sgMeta.realAssets])).slice(0, 12);
    }
    const syncedSg = syncSandboxGodSnapshotFromMeta(sgMeta, snapshot, mcName);
    snapshot.sandboxGod = syncedSg.sandboxGod;
    snapshot.destiny = syncedSg.destiny;
    snapshot.vitals = syncedSg.vitals;
    snapshot.relations = syncedSg.relations;
  } else if (flavor === 'beast_tamer' && !snapshot.beastTamer) {
    const btProfile = payload.beastTamerProfile || world.beastTamerProfile;
    const btMeta = createDefaultBeastTamerMeta(btProfile, startClockLabel);
    if (cashUsd > 0) {
      btMeta.cashBalance = Math.round(cashUsd);
      btMeta.spiritStoneLabel = formatBeastTamerSpiritStones(btMeta.cashBalance);
    }
    const extraAssets = [
      ...(assets?.realEstate || []).map((r) => `${r.name}${r.city ? ` (${r.city})` : ''}`),
      ...(assets?.garage || []).map((v) => `${v.name}${v.brand ? ` (${v.brand})` : ''}`),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ].filter(Boolean);
    if (extraAssets.length > 0) {
      btMeta.assets = Array.from(new Set([...extraAssets, ...btMeta.assets])).slice(0, 16);
    }
    const syncedBt = syncBeastTamerSnapshotFromMeta(btMeta, snapshot, mcName);
    snapshot.beastTamer = syncedBt.beastTamer;
    snapshot.destiny = syncedBt.destiny;
    snapshot.vitals = syncedBt.vitals;
    snapshot.relations = syncedBt.relations;
  } else if (flavor === 'pokemon' && payload.pokemonStarter && !snapshot.pokemon) {
    snapshot.pokemon = buildStarterPokemonMetaFromProfile(payload.pokemonStarter);
  } else if (flavor === 'modern_life' && !snapshot.modernLife) {
    const seededAssets = [
      ...(assets?.realEstate || []).map((r) => `${r.name}${r.city ? ` · ${r.city}` : ''}`),
      ...(assets?.garage || []).map((v) => `${v.name}${v.brand ? ` (${v.brand})` : ''}`),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ];
    const cashLabel =
      cashUsd > 0 ? formatCompactAssetUsd(cashUsd) : 'Chưa kê khai / Tự cập nhật';
    snapshot.modernLife = {
      ...(startClockLabel ? { storyDate: startClockLabel } : {}),
      cashLabel,
      ...(player.role?.trim() ? { occupationOrSchool: player.role.trim() } : {}),
      ...(seededAssets.length > 0 ? { assets: seededAssets.slice(0, 15) } : {}),
    };
    if (snapshot.vitals && !snapshot.vitals.currency && cashUsd > 0) {
      snapshot.vitals.currency = cashLabel;
    }
  } else if (flavor === 'western_fantasy' && !snapshot.fantasy) {
    const seededAssets = [
      ...(assets?.realEstate || []).map((r) => r.name),
      ...(assets?.garage || []).map((v) => v.name),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ];
    const currencyLabel =
      cashUsd > 0 ? `${Math.round(cashUsd)} Đồng Vàng` : 'Khởi đầu hành trình';
    snapshot.fantasy = {
      ...(startClockLabel ? { storyDate: startClockLabel } : {}),
      currencyLabel,
      ...(player.role?.trim() ? { rankOrClass: player.role.trim() } : {}),
      ...(seededAssets.length > 0 ? { assets: seededAssets.slice(0, 15) } : {}),
    };
    if (snapshot.vitals && !snapshot.vitals.currency) {
      snapshot.vitals.currency = currencyLabel;
    }
  } else if (flavor === 'esports' && !snapshot.esports) {
    const seededAssets = [
      ...(assets?.realEstate || []).map((r) => r.name),
      ...(assets?.garage || []).map((v) => v.name),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ];
    snapshot.esports = {
      ign: mcName,
      role: player.role?.trim() || 'Đường Giữa',
      teamName: rawWorldLoc || 'Chiến đội mới',
      stats: { apm: 84, reflex: 84, tactics: 82, mentality: 82, championPool: 80, synergy: 78 },
      stage: 'Vòng bảng',
      wins: 0,
      losses: 0,
      ...(cashUsd > 0 ? { cashLabel: formatCompactAssetUsd(cashUsd) } : {}),
      ...(seededAssets.length > 0 ? { assets: seededAssets.slice(0, 12) } : {}),
    };
  } else if (flavor === 'hunter_jujutsu' && !snapshot.hunter) {
    const seededAssets = [
      ...(assets?.realEstate || []).map((r) => r.name),
      ...(assets?.garage || []).map((v) => v.name),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ];
    snapshot.hunter = {
      rank: 'Cấp E',
      techniqueSystem: player.role?.trim() || 'Thuật thức chưa khai mở',
      manaCurrent: 100,
      manaMax: 100,
      corruption: 0,
      ...(cashUsd > 0 ? { cashLabel: formatCompactAssetUsd(cashUsd) } : {}),
      ...(seededAssets.length > 0 ? { assets: seededAssets.slice(0, 12) } : {}),
    };
  } else if (flavor === 'hong_kong' && !snapshot.hongKong) {
    const personalAssets = [
      ...(assets?.realEstate || []).map((r) => r.name),
      ...(assets?.garage || []).map((v) => v.name),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ];
    snapshot.hongKong = {
      rank: 'Tứ Cửu',
      reputation: 25,
      brotherhood: 60,
      ...(cashUsd > 0 ? { cashHkd: Math.round(cashUsd), cashLabel: `HK$ ${Math.round(cashUsd).toLocaleString('en-US')}` } : {}),
      ...(personalAssets.length > 0 ? { personalAssets: personalAssets.slice(0, 12) } : {}),
      ...(startClockLabel ? { storyDate: startClockLabel } : {}),
    };
  } else if (flavor === 'douluo' && !snapshot.douluo) {
    const seededAssets = [
      ...(assets?.realEstate || []).map((r) => r.name),
      ...(assets?.equipmentCatalog || []).map((e) => e.name),
    ];
    snapshot.douluo = {
      soulPowerRank: 10,
      rankTitle: 'Hồn Sĩ',
      martialSouls: [],
      soulBones: [],
      ...(cashUsd > 0 ? { goldSoulCoins: `${Math.round(cashUsd)} Kim Hồn Tệ` } : {}),
      ...(seededAssets.length > 0 ? { assets: seededAssets.slice(0, 12) } : {}),
    };
  } else if (flavor === 'cyberpunk' && !snapshot.cyberpunk) {
    const cpMeta = createDefaultCyberpunkMeta(payload.cyberpunkProfile, mcName);
    if (cashUsd > 0) cpMeta.protagonist.credits = Math.round(cashUsd);
    const customAssets: Record<string, string> = { ...(cpMeta.assets || {}) };
    for (const r of assets?.realEstate || []) {
      customAssets[r.name] = r.location || r.city || 'Bất động sản';
    }
    for (const v of assets?.garage || []) {
      customAssets[v.name] = v.brand || 'Phương tiện';
    }
    cpMeta.assets = customAssets;
    const syncedCp = syncCyberpunkSnapshotFromMeta(cpMeta, snapshot, mcName);
    snapshot.cyberpunk = syncedCp.cyberpunk;
    snapshot.destiny = syncedCp.destiny;
    snapshot.vitals = syncedCp.vitals;
  }

  // Sync user-declared initial relations into specialized world ledgers if present
  if (flavor === 'dong_kinh' && snapshot.dongKinh && seededRelations.length > 0) {
    const existingKeys = new Set(
      (snapshot.dongKinh.relations || []).map((r) => normalizeMvuEntityKey(r.name)),
    );
    const extraDongKinhRels = seededRelations
      .filter((r) => !existingKeys.has(normalizeMvuEntityKey(r.name)))
      .map((r) => ({
        name: r.name,
        title: r.kind || 'Người quen',
        affinity: Math.max(0, Math.min(100, r.affinity ?? 50)),
        recentNote: r.statusNote || r.attitude || 'Quan hệ khởi đầu',
      }));
    if (extraDongKinhRels.length > 0) {
      snapshot.dongKinh = {
        ...snapshot.dongKinh,
        relations: [...extraDongKinhRels, ...(snapshot.dongKinh.relations || [])],
      };
    }
  }

  return snapshot;
}

