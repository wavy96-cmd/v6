import type {
  MvuFootballMeta,
  MvuFootballRelationship,
  MvuFootballSeasonStats,
  MvuFootballStats,
} from '../types/ark';

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === 'number' ? val : Number(String(val ?? '').replace(/[^\d.-]/g, ''));
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function clampFloat(val: unknown, min: number, max: number, fallback: number, decimals = 1): number {
  const num = typeof val === 'number' ? val : Number(String(val ?? '').replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(num)) return fallback;
  const clamped = Math.max(min, Math.min(max, num));
  const factor = 10 ** decimals;
  return Math.round(clamped * factor) / factor;
}

function safeText(val: unknown, fallback = '', maxLen = 220): string {
  if (typeof val !== 'string') return fallback;
  const clean = val.replace(/\s+/g, ' ').trim();
  return clean ? clean.slice(0, maxLen) : fallback;
}

export function formatFootballMarketValueEurM(valueM: number): string {
  const n = Number.isFinite(valueM) ? Math.max(0, valueM) : 0;
  if (n >= 1000) {
    return `€${(n / 1000).toFixed(2).replace(/\.00$/, '')}B`;
  }
  return `€${Number.isInteger(n) ? n : n.toFixed(1)}M`;
}

export function formatFootballWageEurK(wageK: number): string {
  const n = Number.isFinite(wageK) ? Math.max(0, Math.round(wageK)) : 0;
  return `€${n.toLocaleString('en-US')}K/tuần`;
}

export function formatFootballCashEur(eur: number): string {
  const n = Number.isFinite(eur) ? Math.max(0, Math.round(eur)) : 0;
  return `€${n.toLocaleString('en-US')}`;
}

export function computeDefaultFootballCashBalance(
  weeklyWageEurK: number,
): number {
  const cleanWageK = Number.isFinite(weeklyWageEurK)
    ? Math.max(1, Math.min(5000, Math.round(weeklyWageEurK)))
    : 35;
  // 16 weeks of savings (right in the middle of 12x–20x weekly wage)
  const proportionalCash = cleanWageK * 1000 * 16;
  const minStarTierCash = cleanWageK >= 100 ? 1_500_000 : 10_000;
  return Math.max(minStarTierCash, Math.min(2_000_000_000, proportionalCash));
}

function parseMoneyEur(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.max(0, Math.round(val));
  }
  const raw = String(val ?? '').trim();
  if (!raw) return Math.max(0, Math.round(fallback));
  const scaled = raw.match(/([\d.,]+)\s*([BMK])\b/i);
  if (scaled?.[1]) {
    const num = Number(scaled[1].replace(/,/g, '.'));
    if (Number.isFinite(num)) {
      const unit = scaled[2].toUpperCase();
      const mult = unit === 'B' ? 1_000_000_000 : unit === 'M' ? 1_000_000 : 1_000;
      return Math.max(0, Math.round(num * mult));
    }
  }
  const clean = raw.replace(/[€EUR\s_]/gi, '');
  const grouped = clean.match(/^\d{1,3}(?:[.,]\d{3})+$/);
  if (grouped) {
    const n = Number(clean.replace(/[.,]/g, ''));
    if (Number.isFinite(n)) return Math.max(0, Math.round(n));
  }
  const digits = clean.replace(/[^\d]/g, '');
  if (!digits) return Math.max(0, Math.round(fallback));
  const n = Number(digits);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : Math.max(0, Math.round(fallback));
}

export function createDefaultFootballMeta(
  overrides?: Partial<MvuFootballMeta>,
): MvuFootballMeta {
  const weeklyWageEurK = clampInt(overrides?.weeklyWageEurK, 1, 5000, 35);
  const defaultCashBalance = computeDefaultFootballCashBalance(weeklyWageEurK);
  const baseStats: MvuFootballStats = {
    pac: 76,
    sho: 72,
    pas: 73,
    dri: 77,
    def: 46,
    phy: 70,
    ...(overrides?.stats || {}),
  };
  const baseSeason: MvuFootballSeasonStats = {
    matches: 0,
    goals: 0,
    assists: 0,
    avgRating: 7.0,
    ...(overrides?.seasonStats || {}),
  };
  return {
    club: overrides?.club || 'Real Madrid Castilla / Đang thử việc',
    position: overrides?.position || 'LW / ST',
    fcIqRole: overrides?.fcIqRole || 'Inside Forward+',
    nationality: overrides?.nationality || '',
    dateLabel: overrides?.dateLabel || '15/08/2026',
    season: overrides?.season || '2026/27',
    ovr: clampInt(overrides?.ovr, 40, 99, 75),
    potential: clampInt(overrides?.potential, 50, 99, 91),
    xpCurrent: clampInt(overrides?.xpCurrent, 0, 999_999, 450),
    xpRequired: clampInt(overrides?.xpRequired, 100, 999_999, 2000),
    xpGain: clampInt(overrides?.xpGain, 0, 50_000, 0),
    stats: baseStats,
    sharpnessLabel: overrides?.sharpnessLabel || '🟢 Tốt (+1)',
    sharpnessBonus: clampInt(overrides?.sharpnessBonus, -5, 10, 1),
    playStylesPlus:
      Array.isArray(overrides?.playStylesPlus) && overrides.playStylesPlus.length > 0
        ? overrides.playStylesPlus.slice(0, 6)
        : ['Quick Step+', 'Finesse Shot'],
    hypePct: clampInt(overrides?.hypePct, 0, 100, 38),
    hypeDelta: clampInt(overrides?.hypeDelta, -100, 100, 0),
    fansLabel: overrides?.fansLabel || '120K',
    managerRatingPct: clampInt(overrides?.managerRatingPct, 0, 100, 62),
    squadRoleStatus: overrides?.squadRoleStatus || 'Xoay tua / Dự bị chiến lược',
    marketValueEurM: clampFloat(overrides?.marketValueEurM, 0.1, 500, 12, 1),
    weeklyWageEurK,
    cashBalance: clampInt(
      overrides?.cashBalance,
      0,
      2_000_000_000,
      defaultCashBalance,
    ),
    assets:
      overrides?.assets ||
      overrides?.residenceAndAssets ||
      'Căn hộ tiêu chuẩn gần trung tâm huấn luyện CLB',
    seasonStats: baseSeason,
    romanticStatus: overrides?.romanticStatus || 'Độc thân',
    romanticPartner: overrides?.romanticPartner || '',
    romanticIntimacyPct: clampInt(overrides?.romanticIntimacyPct, 0, 100, 0),
    familyBackground:
      overrides?.familyBackground || 'Gia đình luôn ủng hộ từ quê nhà',
    residenceAndAssets:
      overrides?.residenceAndAssets ||
      overrides?.assets ||
      'Căn hộ tiêu chuẩn gần trung tâm huấn luyện CLB',
    featuredRelationships: Array.isArray(overrides?.featuredRelationships)
      ? overrides.featuredRelationships
      : [],
    headline: overrides?.headline || '',
  };
}

function sanitizeRelationshipsList(raw: unknown): MvuFootballRelationship[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: MvuFootballRelationship[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = safeText(rec.name, '', 80);
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      name,
      role: safeText(rec.role, 'Đồng đội / Nhân vật', 80),
      affinity: clampInt(rec.affinity, -100, 100, 50),
      ...(safeText(rec.note, '', 140) ? { note: safeText(rec.note, '', 140) } : {}),
    });
    if (out.length >= 16) break;
  }
  return out;
}

export function sanitizeMvuFootballMeta(
  raw: unknown,
  fallback?: Partial<MvuFootballMeta>,
): MvuFootballMeta | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const base = createDefaultFootballMeta(fallback);

  const rawStats =
    obj.stats && typeof obj.stats === 'object'
      ? (obj.stats as Record<string, unknown>)
      : {};
  const rawSeason =
    obj.seasonStats && typeof obj.seasonStats === 'object'
      ? (obj.seasonStats as Record<string, unknown>)
      : {};

  const playStylesPlusRaw = Array.isArray(obj.playStylesPlus)
    ? obj.playStylesPlus
        .map((x) => safeText(x, '', 60))
        .filter(Boolean)
        .slice(0, 6)
    : typeof obj.playStylesPlus === 'string'
      ? obj.playStylesPlus
          .split(/[,|/;]+/)
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 6)
      : base.playStylesPlus;

  const relationships = sanitizeRelationshipsList(obj.featuredRelationships);

  return {
    club: safeText(obj.club, base.club, 100),
    position: safeText(obj.position, base.position, 40),
    fcIqRole: safeText(obj.fcIqRole, base.fcIqRole, 70),
    nationality: safeText(obj.nationality, base.nationality || '', 60),
    dateLabel: safeText(obj.dateLabel, base.dateLabel, 50),
    season: safeText(obj.season, base.season, 30),
    ovr: clampInt(obj.ovr, 40, 99, base.ovr),
    potential: clampInt(obj.potential, 50, 99, base.potential),
    xpCurrent: clampInt(obj.xpCurrent, 0, 999_999, base.xpCurrent),
    xpRequired: clampInt(obj.xpRequired, 100, 999_999, base.xpRequired),
    xpGain: clampInt(obj.xpGain, 0, 50_000, base.xpGain),
    stats: {
      pac: clampInt(rawStats.pac ?? obj.pac, 30, 99, base.stats.pac),
      sho: clampInt(rawStats.sho ?? obj.sho, 30, 99, base.stats.sho),
      pas: clampInt(rawStats.pas ?? obj.pas, 30, 99, base.stats.pas),
      dri: clampInt(rawStats.dri ?? obj.dri, 30, 99, base.stats.dri),
      def: clampInt(rawStats.def ?? obj.def, 20, 99, base.stats.def),
      phy: clampInt(rawStats.phy ?? obj.phy, 30, 99, base.stats.phy),
    },
    sharpnessLabel: safeText(obj.sharpnessLabel, base.sharpnessLabel, 80),
    sharpnessBonus: clampInt(obj.sharpnessBonus, -5, 10, base.sharpnessBonus),
    playStylesPlus: playStylesPlusRaw,
    hypePct: clampInt(obj.hypePct, 0, 100, base.hypePct),
    hypeDelta: clampInt(obj.hypeDelta, -100, 100, base.hypeDelta),
    fansLabel: safeText(obj.fansLabel, base.fansLabel, 40),
    managerRatingPct: clampInt(obj.managerRatingPct, 0, 100, base.managerRatingPct),
    squadRoleStatus: safeText(obj.squadRoleStatus, base.squadRoleStatus, 80),
    marketValueEurM: clampFloat(obj.marketValueEurM, 0.1, 500, base.marketValueEurM, 1),
    weeklyWageEurK: (() => {
      return clampInt(obj.weeklyWageEurK, 1, 5000, base.weeklyWageEurK);
    })(),
    cashBalance: (() => {
      const resolvedWageK = clampInt(
        obj.weeklyWageEurK,
        1,
        5000,
        base.weeklyWageEurK,
      );
      const fallbackCash =
        typeof fallback?.cashBalance === 'number' &&
        Number.isFinite(fallback.cashBalance)
          ? fallback.cashBalance
          : computeDefaultFootballCashBalance(resolvedWageK);
      return parseMoneyEur(obj.cashBalance ?? obj.bankBalance, fallbackCash);
    })(),
    assets: safeText(
      obj.assets ?? obj.residenceAndAssets,
      base.assets || base.residenceAndAssets,
      240,
    ),
    seasonStats: {
      matches: clampInt(rawSeason.matches ?? obj.matches, 0, 500, base.seasonStats.matches),
      goals: clampInt(rawSeason.goals ?? obj.goals, 0, 500, base.seasonStats.goals),
      assists: clampInt(rawSeason.assists ?? obj.assists, 0, 500, base.seasonStats.assists),
      avgRating: clampFloat(rawSeason.avgRating ?? obj.avgRating, 1, 10, base.seasonStats.avgRating, 1),
    },
    romanticStatus: safeText(obj.romanticStatus, base.romanticStatus, 100),
    romanticPartner: safeText(obj.romanticPartner, base.romanticPartner || '', 80),
    romanticIntimacyPct: clampInt(
      obj.romanticIntimacyPct,
      0,
      100,
      base.romanticIntimacyPct,
    ),
    familyBackground: safeText(obj.familyBackground, base.familyBackground, 180),
    residenceAndAssets: safeText(
      obj.residenceAndAssets ?? obj.assets,
      base.residenceAndAssets,
      180,
    ),
    featuredRelationships:
      relationships.length > 0 ? relationships : base.featuredRelationships,
    ...(safeText(obj.headline, '', 180) ? { headline: safeText(obj.headline, '', 180) } : {}),
  };
}

export function hasFootballLevelUpMarker(text: string): boolean {
  return /đã\s*lên\s*cấp|lên\s*cấp\s*!|\blevel\s*up\b|thăng\s*cấp|\+\s*1\s*ovr\b/i.test(
    String(text || ''),
  );
}

export function pickFootballPositionBoostStats(
  position: string,
): Array<keyof MvuFootballStats> {
  const p = String(position || '').toUpperCase();
  if (/\b(?:GK|CB|CDM|LB|RB|LWB|RWB|SW)\b/.test(p)) {
    return ['def', 'phy'];
  }
  if (/\b(?:CM|CAM|LM|RM)\b/.test(p)) {
    return ['pas', 'dri'];
  }
  if (/\b(?:LW|RW|W)\b/.test(p)) {
    return ['pac', 'dri'];
  }
  if (/\b(?:ST|CF)\b/.test(p)) {
    return ['sho', 'pac'];
  }
  return ['pac', 'sho'];
}

function extractFootballHudSlice(source: string): {
  hudIdx: number;
  sliceEnd: number;
  hudBlock: string;
} | null {
  const hudIdx = source.search(
    /⚽?\s*\[EA\s*(?:SPORTS\s*)?FC\s*26\s*[·|]\s*PLAYER\s*CAREER\s*HUD\]/i,
  );
  if (hudIdx === -1) return null;
  const afterHeader = source.slice(hudIdx);
  const endFenceIdx = afterHeader.indexOf('```');
  const nextTagIdx = afterHeader.search(
    /<(?:mvu_state|lk_choices|story_image_prompts)\b/i,
  );
  const candidates = [endFenceIdx, nextTagIdx].filter((idx) => idx > 10);
  const sliceEnd =
    candidates.length > 0
      ? Math.min(...candidates)
      : Math.min(afterHeader.length, 2600);
  return {
    hudIdx,
    sliceEnd,
    hudBlock: afterHeader.slice(0, sliceEnd),
  };
}

export function enforceFootballLevelUpConsistency(
  meta: MvuFootballMeta,
  options?: {
    prev?: MvuFootballMeta;
    hudText?: string;
  },
): {
  meta: MvuFootballMeta;
  leveledUp: boolean;
  statsChanged: boolean;
} {
  const prev = options?.prev;
  let ovr = clampInt(meta.ovr, 40, 99, 75);
  const pot = Math.max(ovr, clampInt(meta.potential, 50, 99, 91));
  let xpCurrent = clampInt(meta.xpCurrent, 0, 999_999, 0);
  let xpRequired = clampInt(meta.xpRequired, 100, 999_999, 2000);
  const nextStats: MvuFootballStats = { ...meta.stats };

  let leveledUp = false;
  let loops = 0;

  // 1. Deterministic rollover whenever xpCurrent >= xpRequired
  while (xpCurrent >= xpRequired && xpRequired > 0 && loops < 10) {
    xpCurrent -= xpRequired;
    xpRequired = Math.min(999_999, xpRequired + 200);
    if (ovr < pot) {
      ovr = Math.min(pot, ovr + 1);
      leveledUp = true;
    }
    loops += 1;
  }

  // 2. Catch silent level-ups where AI wrote "Đã lên cấp!" / "LEVEL UP" or raised xpRequired without incrementing OVR
  const hudSlice = options?.hudText
    ? extractFootballHudSlice(options.hudText)?.hudBlock || ''
    : '';
  const hasLevelMarker = hudSlice ? hasFootballLevelUpMarker(hudSlice) : false;
  const xpNextRaised = Boolean(prev && xpRequired > prev.xpRequired);

  if (
    prev &&
    (hasLevelMarker || xpNextRaised) &&
    ovr <= prev.ovr &&
    ovr < pot &&
    !leveledUp
  ) {
    ovr = Math.min(pot, prev.ovr + 1);
    leveledUp = true;
  }

  // 3. Ensure at least 1-2 position-matched component stats rise (+1) if AI left all 6 unchanged on level-up
  let statsChanged = false;
  if (leveledUp) {
    const prevStats = prev?.stats;
    const statsUnchangedFromPrev =
      !prevStats ||
      (nextStats.pac === prevStats.pac &&
        nextStats.sho === prevStats.sho &&
        nextStats.pas === prevStats.pas &&
        nextStats.dri === prevStats.dri &&
        nextStats.def === prevStats.def &&
        nextStats.phy === prevStats.phy);
    if (statsUnchangedFromPrev) {
      const targets = pickFootballPositionBoostStats(meta.position);
      for (const key of targets) {
        const curVal = nextStats[key];
        if (curVal < 99) {
          nextStats[key] = curVal + 1;
          statsChanged = true;
        }
      }
    }
  }

  return {
    meta: {
      ...meta,
      ovr,
      potential: pot,
      xpCurrent,
      xpRequired,
      stats: nextStats,
    },
    leveledUp,
    statsChanged,
  };
}

export function patchFootballHudTextWithMeta(
  text: string,
  meta: MvuFootballMeta,
  opts?: {
    leveledUp?: boolean;
    statsChanged?: boolean;
    updateJsonBlock?: boolean;
  },
): string {
  let out = String(text || '');
  const slice = extractFootballHudSlice(out);
  if (slice) {
    const lines = slice.hudBlock.split(/\r?\n/);
    const updatedLines = lines.map((line) => {
      if (/OVR\s*:/i.test(line)) {
        let nextLine = line.replace(
          /OVR\s*:\s*\d{2,3}(?:\s*\([^)]*(?:LEVEL\s*UP|lên\s*cấp)[^)]*\))?/i,
          opts?.leveledUp
            ? `OVR: ${meta.ovr} (+1 LEVEL UP!)`
            : `OVR: ${meta.ovr}`,
        );
        nextLine = nextLine.replace(
          /XP\s*:\s*[\d.,]+\s*\/\s*[\d.,]+(\s*XP)?/i,
          (_m, xpUnit?: string) =>
            `XP: ${meta.xpCurrent}/${meta.xpRequired}${xpUnit || ''}`,
        );
        return nextLine;
      }
      if (
        opts?.statsChanged &&
        (/Chỉ\s*số\s*:/i.test(line) || /\bPAC\b/i.test(line))
      ) {
        return line.replace(
          /\bPAC\s*:?\s*\d{2,3}\s*[·|,/\s]+SHO\s*:?\s*\d{2,3}\s*[·|,/\s]+PAS\s*:?\s*\d{2,3}\s*[·|,/\s]+DRI\s*:?\s*\d{2,3}\s*[·|,/\s]+DEF\s*:?\s*\d{2,3}\s*[·|,/\s]+PHY\s*:?\s*\d{2,3}/i,
          `PAC ${meta.stats.pac} · SHO ${meta.stats.sho} · PAS ${meta.stats.pas} · DRI ${meta.stats.dri} · DEF ${meta.stats.def} · PHY ${meta.stats.phy}`,
        );
      }
      return line;
    });
    const patchedHud = updatedLines.join('\n');
    out =
      out.slice(0, slice.hudIdx) +
      patchedHud +
      out.slice(slice.hudIdx + slice.sliceEnd);
  }

  if (opts?.updateJsonBlock) {
    out = out.replace(
      /(<mvu_state\b[^>]*>)([\s\S]*?)(<\/mvu_state\s*>)/i,
      (full, openTag: string, jsonBody: string, closeTag: string) => {
        try {
          const parsed = JSON.parse(jsonBody.trim());
          if (!parsed || typeof parsed !== 'object') return full;
          if (parsed.destiny && typeof parsed.destiny === 'object') {
            parsed.destiny.realm = `OVR ${meta.ovr} · POT ${meta.potential}`;
          }
          if (parsed.football && typeof parsed.football === 'object') {
            parsed.football = {
              ...parsed.football,
              ovr: meta.ovr,
              potential: meta.potential,
              xpCurrent: meta.xpCurrent,
              xpRequired: meta.xpRequired,
              stats: {
                ...(parsed.football.stats || {}),
                ...meta.stats,
              },
            };
          }
          return `${openTag}\n${JSON.stringify(parsed)}\n${closeTag}`;
        } catch {
          return full;
        }
      },
    );
  }

  return out;
}

export function reconcileSelfContainedFootballHudInText(text: string): string {
  const source = String(text || '');
  if (
    !/⚽?\s*\[EA\s*(?:SPORTS\s*)?FC\s*26\s*[·|]\s*PLAYER\s*CAREER\s*HUD\]/i.test(
      source,
    )
  ) {
    return source;
  }
  const slice = extractFootballHudSlice(source);
  if (!slice) return source;
  const ovrLine = slice.hudBlock
    .split(/\r?\n/)
    .find((l) => /OVR\s*:/i.test(l) && /XP\s*:/i.test(l));
  if (!ovrLine) return source;

  const xpPair = ovrLine.match(/XP\s*:\s*([\d.,]+)\s*\/\s*([\d.,]+)/i);
  if (!xpPair?.[1] || !xpPair?.[2]) return source;
  const rawCur = Number(xpPair[1].replace(/[,.\s]/g, ''));
  const rawReq = Number(xpPair[2].replace(/[,.\s]/g, ''));
  if (!Number.isFinite(rawCur) || !Number.isFinite(rawReq) || rawReq <= 0) {
    return source;
  }
  if (rawCur < rawReq) return source;

  const parsed = parseFootballCareerHudFromText(source);
  if (!parsed) return source;
  const rawOvrMatch = ovrLine.match(/OVR\s*:\s*(\d{2,3})/i);
  const rawOvr = rawOvrMatch?.[1] ? Number(rawOvrMatch[1]) : parsed.ovr;
  return patchFootballHudTextWithMeta(source, parsed, {
    leveledUp: parsed.ovr > rawOvr,
    statsChanged: parsed.ovr > rawOvr,
  });
}

export function mergeMvuFootballMeta(
  prev?: MvuFootballMeta,
  incoming?: MvuFootballMeta,
  options?: { hudText?: string },
): MvuFootballMeta | undefined {
  if (!prev && !incoming) return undefined;
  if (!prev) {
    return incoming
      ? enforceFootballLevelUpConsistency(incoming, {
          hudText: options?.hudText,
        }).meta
      : undefined;
  }
  if (!incoming) return prev;

  const relMap = new Map<string, MvuFootballRelationship>();
  for (const r of prev.featuredRelationships || []) {
    if (r?.name) relMap.set(r.name.trim().toLowerCase(), r);
  }
  for (const r of incoming.featuredRelationships || []) {
    if (r?.name) relMap.set(r.name.trim().toLowerCase(), r);
  }

  const merged: MvuFootballMeta = {
    ...prev,
    ...incoming,
    cashBalance:
      typeof incoming.cashBalance === 'number' &&
      Number.isFinite(incoming.cashBalance)
        ? incoming.cashBalance
        : prev.cashBalance ??
          computeDefaultFootballCashBalance(
            incoming.weeklyWageEurK ?? prev.weeklyWageEurK,
          ),
    assets:
      incoming.assets ||
      prev.assets ||
      incoming.residenceAndAssets ||
      prev.residenceAndAssets ||
      'Căn hộ tiêu chuẩn gần trung tâm huấn luyện CLB',
    stats: {
      ...prev.stats,
      ...incoming.stats,
    },
    seasonStats: {
      ...prev.seasonStats,
      ...incoming.seasonStats,
    },
    playStylesPlus:
      incoming.playStylesPlus?.length > 0
        ? incoming.playStylesPlus
        : prev.playStylesPlus,
    featuredRelationships: Array.from(relMap.values()).slice(0, 16),
  };

  return enforceFootballLevelUpConsistency(merged, {
    prev,
    hudText: options?.hudText,
  }).meta;
}

function parseIntFromChunk(chunk: string, pattern: RegExp): number | undefined {
  const m = chunk.match(pattern);
  if (!m?.[1]) return undefined;
  const parsed = Number(m[1].replace(/[,.\s]/g, ''));
  return Number.isFinite(parsed) ? Math.round(parsed) : undefined;
}

function parseFloatFromChunk(chunk: string, pattern: RegExp): number | undefined {
  const m = chunk.match(pattern);
  if (!m?.[1]) return undefined;
  const parsed = Number(m[1].replace(/,/g, '.').replace(/[^\d.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseFeaturedRelationshipsLine(rawChunk: string): MvuFootballRelationship[] {
  const clean = rawChunk.replace(/^🤝\s*Quan\s*hệ\s*nổi\s*bật\s*:\s*/i, '').trim();
  if (!clean) return [];
  const parts = clean
    .split(/[;|]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const out: MvuFootballRelationship[] = [];
  const seen = new Set<string>();

  for (const part of parts) {
    const pctMatch = part.match(/(-?\d{1,3})\s*%/);
    const affinity = pctMatch ? clampInt(Number(pctMatch[1]), -100, 100, 60) : 65;
    const parenMatch = part.match(/\(([^)]+)\)/);
    let role = parenMatch?.[1]?.trim() || 'Quan hệ thân thiết';
    role = role.replace(/(-?\d{1,3})\s*%/g, '').replace(/[·,:]+$/g, '').trim() || 'Quan hệ thân thiết';
    const name = part
      .replace(/\([^)]*\)/g, '')
      .replace(/(-?\d{1,3})\s*%/g, '')
      .replace(/[-–—:]\s*$/g, '')
      .replace(/^(?:độ\s*thiện\s*cảm|thiện\s*cảm)\s*:?/i, '')
      .trim();
    if (!name || name.length < 2) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      name: name.slice(0, 80),
      role: role.slice(0, 80),
      affinity,
    });
  }
  return out;
}

/**
 * Parses the exact 14-line `⚽ [EA FC 26 · PLAYER CAREER HUD]` markdown block
 * (whether inside fenced ``` blocks or raw lines) so UI/MVU stays 100% in sync.
 */
export function parseFootballCareerHudFromText(
  text: string,
  prev?: MvuFootballMeta,
): MvuFootballMeta | undefined {
  const source = String(text || '');
  if (!source.trim()) return undefined;

  const hudIdx = source.search(
    /⚽?\s*\[EA\s*(?:SPORTS\s*)?FC\s*26\s*[·|]\s*PLAYER\s*CAREER\s*HUD\]/i,
  );
  if (hudIdx === -1) return undefined;

  const afterHeader = source.slice(hudIdx);
  const endFenceIdx = afterHeader.indexOf('```');
  const nextTagIdx = afterHeader.search(
    /<(?:mvu_state|lk_choices|story_image_prompts)\b/i,
  );
  const candidates = [endFenceIdx, nextTagIdx].filter((idx) => idx > 10);
  const sliceEnd =
    candidates.length > 0
      ? Math.min(...candidates)
      : Math.min(afterHeader.length, 2600);
  const hudBlock = afterHeader.slice(0, sliceEnd);

  const lines = hudBlock
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 3) return undefined;

  const patch: Partial<MvuFootballMeta> = {};
  const statsPatch: Partial<MvuFootballStats> = {};
  const seasonPatch: Partial<MvuFootballSeasonStats> = {};

  for (const line of lines) {
    if (/CLB\s*:/i.test(line) || /Vị\s*trí\s*:/i.test(line)) {
      const clubMatch = line.match(/CLB\s*:\s*([^|\n]+)/i);
      if (clubMatch?.[1]?.trim()) patch.club = clubMatch[1].trim();
      const posMatch = line.match(/Vị\s*trí\s*:\s*([^|\n(]+?)(?:\(([^)]+)\))?(?:\||$)/i);
      if (posMatch?.[1]?.trim()) patch.position = posMatch[1].trim();
      if (posMatch?.[2]?.trim()) patch.fcIqRole = posMatch[2].trim();
      continue;
    }

    if (/Thời\s*gian\s*:/i.test(line) || /Mùa\s*giải\s*:/i.test(line)) {
      const dateMatch = line.match(/Thời\s*gian\s*:\s*([^|\n]+)/i);
      if (dateMatch?.[1]?.trim()) patch.dateLabel = dateMatch[1].trim();
      const seasonMatch = line.match(/Mùa\s*giải\s*:\s*([^|\n]+)/i);
      if (seasonMatch?.[1]?.trim()) patch.season = seasonMatch[1].trim();
      continue;
    }

    if (/OVR\s*:/i.test(line)) {
      const ovrVal = parseIntFromChunk(line, /OVR\s*:\s*(\d{2,3})/i);
      if (ovrVal !== undefined) patch.ovr = ovrVal;
      const potVal = parseIntFromChunk(line, /(?:Tiềm\s*năng|POT)\s*:\s*(\d{2,3})/i);
      if (potVal !== undefined) patch.potential = potVal;
      const xpMatch = line.match(
        /XP\s*:\s*([\d.,]+)\s*\/\s*([\d.,]+)(?:\s*XP)?(?:\s*\(\+?([\d.,]+)(?:\s*XP)?[^)]*\))?/i,
      );
      if (xpMatch) {
        const cur = parseIntFromChunk(xpMatch[1], /(\d+)/);
        const req = parseIntFromChunk(xpMatch[2], /(\d+)/);
        const gain = xpMatch[3] ? parseIntFromChunk(xpMatch[3], /(\d+)/) : undefined;
        if (cur !== undefined) patch.xpCurrent = cur;
        if (req !== undefined && req > 0) patch.xpRequired = req;
        if (gain !== undefined) patch.xpGain = gain;
      }
      continue;
    }

    if (/Chỉ\s*số\s*:/i.test(line) || /\bPAC\b/i.test(line)) {
      const pac = parseIntFromChunk(line, /\bPAC\s*:?\s*(\d{2})/i);
      const sho = parseIntFromChunk(line, /\bSHO\s*:?\s*(\d{2})/i);
      const pas = parseIntFromChunk(line, /\bPAS\s*:?\s*(\d{2})/i);
      const dri = parseIntFromChunk(line, /\bDRI\s*:?\s*(\d{2})/i);
      const def = parseIntFromChunk(line, /\bDEF\s*:?\s*(\d{2})/i);
      const phy = parseIntFromChunk(line, /\bPHY\s*:?\s*(\d{2})/i);
      if (pac !== undefined) statsPatch.pac = pac;
      if (sho !== undefined) statsPatch.sho = sho;
      if (pas !== undefined) statsPatch.pas = pas;
      if (dri !== undefined) statsPatch.dri = dri;
      if (def !== undefined) statsPatch.def = def;
      if (phy !== undefined) statsPatch.phy = phy;
      continue;
    }

    if (/Phong\s*độ|Sharpness/i.test(line)) {
      const sharpMatch = line.match(/(?:Phong\s*độ(?:\s*\(Sharpness\))?|Sharpness)\s*:\s*(.+)$/i);
      if (sharpMatch?.[1]?.trim()) {
        patch.sharpnessLabel = sharpMatch[1].trim();
        const bonusMatch = sharpMatch[1].match(/\(\s*([+-]?\d+)\s*\)/);
        if (bonusMatch?.[1]) {
          patch.sharpnessBonus = clampInt(Number(bonusMatch[1]), -5, 10, 0);
        }
      }
      continue;
    }

    if (/PlayStyles\+/i.test(line)) {
      const psMatch = line.match(/PlayStyles\+?\s*:\s*(.+)$/i);
      if (psMatch?.[1]?.trim()) {
        patch.playStylesPlus = psMatch[1]
          .split(/[,|/;]+/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 6);
      }
      continue;
    }

    if (/Điểm\s*Sốt|Hype/i.test(line)) {
      const hypeVal = parseIntFromChunk(line, /(?:Điểm\s*Sốt(?:\s*\(Hype\))?|Hype)\s*:\s*(\d{1,3})\s*%/i);
      if (hypeVal !== undefined) patch.hypePct = hypeVal;
      const hypeDeltaMatch = line.match(/\(\s*([+-]?\d+)\s*%/);
      if (hypeDeltaMatch?.[1]) {
        patch.hypeDelta = clampInt(Number(hypeDeltaMatch[1]), -100, 100, 0);
      }
      const fanMatch = line.match(/Fan\s*:\s*([^|\n]+)/i);
      if (fanMatch?.[1]?.trim()) patch.fansLabel = fanMatch[1].trim();
      continue;
    }

    if (/Lòng\s*tin\s*HLV|Manager\s*Rating/i.test(line)) {
      const mgrVal = parseIntFromChunk(line, /:\s*(\d{1,3})\s*%/);
      if (mgrVal !== undefined) patch.managerRatingPct = mgrVal;
      const roleMatch = line.match(/\(([^()]+)\)\s*$/);
      if (roleMatch?.[1]?.trim()) patch.squadRoleStatus = roleMatch[1].trim();
      continue;
    }

    if (/Giá\s*trị\s*thị\s*trường|Lương\s*tuần/i.test(line)) {
      const valMatch = line.match(/Giá\s*trị\s*thị\s*trường\s*:\s*€?\s*([\d.,]+)\s*([BMK])?/i);
      if (valMatch?.[1]) {
        const rawNum = parseFloatFromChunk(valMatch[1], /([\d.,]+)/);
        if (rawNum !== undefined) {
          const unit = (valMatch[2] || 'M').toUpperCase();
          patch.marketValueEurM =
            unit === 'B' ? rawNum * 1000 : unit === 'K' ? rawNum / 1000 : rawNum;
        }
      }
      const wageMatch = line.match(/Lương\s*tuần\s*:\s*€?\s*([\d.,]+)\s*([MK])?/i);
      if (wageMatch?.[1]) {
        const rawNum = parseFloatFromChunk(wageMatch[1], /([\d.,]+)/);
        if (rawNum !== undefined) {
          const unit = (wageMatch[2] || 'K').toUpperCase();
          patch.weeklyWageEurK =
            unit === 'M' ? Math.round(rawNum * 1000) : Math.round(rawNum);
        }
      }
      continue;
    }

    if (/Số\s*dư\s*tài\s*khoản|💎\s*Tài\s*sản\s*:/i.test(line)) {
      const cashMatch = line.match(/Số\s*dư\s*tài\s*khoản\s*:\s*([^|\n]+)/i);
      if (cashMatch?.[1]?.trim()) {
        patch.cashBalance = parseMoneyEur(
          cashMatch[1],
          prev?.cashBalance ??
            computeDefaultFootballCashBalance(
              patch.weeklyWageEurK ?? prev?.weeklyWageEurK ?? 35,
            ),
        );
      }
      const assetsMatch = line.match(/Tài\s*sản\s*:\s*(.+)$/i);
      if (assetsMatch?.[1]?.trim()) {
        patch.assets = assetsMatch[1].trim();
        patch.residenceAndAssets = assetsMatch[1].trim();
      }
      continue;
    }

    if (/Thống\s*kê\s*mùa\s*giải|Avg\s*Rating/i.test(line)) {
      const matches = parseIntFromChunk(line, /(\d+)\s*Trận/i);
      const goals = parseIntFromChunk(line, /(\d+)\s*Bàn/i);
      const assists = parseIntFromChunk(line, /(\d+)\s*Kiến\s*tạo/i);
      const avgRating = parseFloatFromChunk(line, /Avg\s*Rating\s*:\s*([\d.,]+)/i);
      if (matches !== undefined) seasonPatch.matches = matches;
      if (goals !== undefined) seasonPatch.goals = goals;
      if (assists !== undefined) seasonPatch.assists = assists;
      if (avgRating !== undefined) seasonPatch.avgRating = avgRating;
      continue;
    }

    if (/Tình\s*cảm|Hẹn\s*hò/i.test(line)) {
      const statusMatch = line.match(
        /(?:Tình\s*cảm\s*\/\s*Hẹn\s*hò|Tình\s*cảm|Hẹn\s*hò)\s*:\s*([^|\n]+)/i,
      );
      if (statusMatch?.[1]?.trim()) {
        patch.romanticStatus = statusMatch[1].trim();
        const withMatch = statusMatch[1].match(/(?:hẹn\s*hò|tìm\s*hiểu|yêu|cùng|với)\s+(.+)$/i);
        if (withMatch?.[1]?.trim()) {
          patch.romanticPartner = withMatch[1].trim();
        }
      }
      const intVal = parseIntFromChunk(line, /Độ\s*thân\s*mật\s*:\s*(\d{1,3})\s*%/i);
      if (intVal !== undefined) patch.romanticIntimacyPct = intVal;
      continue;
    }

    if (/Gia\s*đình|Hậu\s*phương/i.test(line)) {
      const famMatch = line.match(
        /(?:Gia\s*đình\s*(?:&\s*Hậu\s*phương)?|Hậu\s*phương)\s*:\s*(.+)$/i,
      );
      if (famMatch?.[1]?.trim()) {
        const textVal = famMatch[1].trim();
        patch.familyBackground = textVal;
        if (!patch.assets) {
          patch.residenceAndAssets = textVal;
        }
      }
      continue;
    }

    if (/Quan\s*hệ\s*nổi\s*bật/i.test(line)) {
      const rels = parseFeaturedRelationshipsLine(line);
      if (rels.length > 0) {
        patch.featuredRelationships = rels;
      }
      continue;
    }
  }

  const resolvedWageForBase = patch.weeklyWageEurK ?? prev?.weeklyWageEurK;
  const base = createDefaultFootballMeta({
    ...(prev || {}),
    ...(resolvedWageForBase !== undefined
      ? { weeklyWageEurK: resolvedWageForBase }
      : {}),
  });
  const sanitized = sanitizeMvuFootballMeta(
    {
      ...base,
      ...patch,
      stats: { ...base.stats, ...statsPatch },
      seasonStats: { ...base.seasonStats, ...seasonPatch },
    },
    prev,
  );
  if (!sanitized) return undefined;
  return enforceFootballLevelUpConsistency(sanitized, {
    prev,
    hudText: hudBlock,
  }).meta;
}
