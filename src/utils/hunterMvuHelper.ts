import type {
  MvuHunterMeta,
  MvuHunterMission,
  MvuHunterRank,
  MvuHunterRelic,
  MvuHunterSquadMate,
} from '../types/ark';

export const HUNTER_RANK_ORDER: readonly MvuHunterRank[] = [
  'Cấp E',
  'Cấp D',
  'Cấp C',
  'Cấp B',
  'Cấp A',
  'Cấp S',
  'Đặc Cấp',
] as const;

export const HUNTER_RANK_SHORT: Record<MvuHunterRank, string> = {
  'Cấp E': 'E',
  'Cấp D': 'D',
  'Cấp C': 'C',
  'Cấp B': 'B',
  'Cấp A': 'A',
  'Cấp S': 'S',
  'Đặc Cấp': 'SS',
};

function cleanStr(val: unknown, maxLen = 220): string {
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  if (typeof val !== 'string') return '';
  return val.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num =
    typeof val === 'number'
      ? val
      : typeof val === 'string'
        ? Number(val.replace(/[^\d.-]/g, ''))
        : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function normalizeKey(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeHunterRank(raw: unknown): MvuHunterRank {
  const text = cleanStr(raw, 60).toLowerCase();
  if (!text) return 'Cấp E';
  if (/đặc\s*cấp|special\s*grade|\bss\b|quốc\s*gia/i.test(text)) return 'Đặc Cấp';
  if (/cấp\s*s\b|\bs[\s-]*rank\b|^s$/i.test(text)) return 'Cấp S';
  if (/cấp\s*a\b|\ba[\s-]*rank\b|^a$|chú\s*thuật\s*sư\s*cấp\s*1/i.test(text)) return 'Cấp A';
  if (/cấp\s*b\b|\bb[\s-]*rank\b|^b$|bán\s*cấp\s*1|cấp\s*2/i.test(text)) return 'Cấp B';
  if (/cấp\s*c\b|\bc[\s-]*rank\b|^c$|cấp\s*3/i.test(text)) return 'Cấp C';
  if (/cấp\s*d\b|\bd[\s-]*rank\b|^d$|cấp\s*4/i.test(text)) return 'Cấp D';
  return 'Cấp E';
}

export function getHunterRankIndex(rank: MvuHunterRank): number {
  const idx = HUNTER_RANK_ORDER.indexOf(rank);
  return idx >= 0 ? idx : 0;
}

export function getDefaultCorruptionLabel(level: number): string {
  if (level >= 80) return 'Nguy cơ hắc hóa · Bạo tẩu';
  if (level >= 55) return 'Nhiễm chú nặng · Áp lực tâm trí';
  if (level >= 25) return 'Nhiễu chú nhẹ · Cần chú ý';
  return 'Tinh thần ổn định · Thanh sạch';
}

function cleanStringList(raw: unknown, limit = 6, itemMaxLen = 60): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((x) => cleanStr(x, itemMaxLen))
      .filter(Boolean)
      .slice(0, limit);
  }
  if (typeof raw === 'string') {
    return raw
      .split(/[,/·•|]+/)
      .map((s) => cleanStr(s, itemMaxLen))
      .filter(Boolean)
      .slice(0, limit);
  }
  return [];
}

export function sanitizeMvuHunterMeta(
  raw: Record<string, unknown>,
): MvuHunterMeta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;

  const associationName =
    cleanStr(raw.associationName ?? raw.organization ?? raw.guild ?? raw.school, 80) ||
    undefined;
  const rank = normalizeHunterRank(raw.rank ?? raw.grade ?? raw.tier);
  const codename = cleanStr(raw.codename ?? raw.title ?? raw.alias, 70) || undefined;
  const techniqueSystem =
    cleanStr(
      raw.techniqueSystem ?? raw.ability ?? raw.cursedTechnique ?? raw.system,
      110,
    ) || 'Thuật thức Dị năng';
  const signatureSkills = cleanStringList(
    raw.signatureSkills ?? raw.skills ?? raw.techniques,
    6,
  );
  const domainExpansion =
    cleanStr(raw.domainExpansion ?? raw.domain ?? raw.territory, 90) || undefined;

  const manaMax = clampInt(raw.manaMax ?? raw.maxMana ?? raw.cursedEnergyMax, 10, 999999, 100);
  const manaCurrent = clampInt(
    raw.manaCurrent ?? raw.mana ?? raw.cursedEnergy,
    0,
    manaMax,
    manaMax,
  );
  const manaLabel =
    cleanStr(raw.manaLabel ?? raw.energyLabel, 40) || 'Ma lực / Chú lực';

  const corruption = clampInt(
    raw.corruption ?? raw.erosion ?? raw.darkening,
    0,
    100,
    10,
  );
  const corruptionLabel =
    cleanStr(raw.corruptionLabel ?? raw.corruptionStatus, 80) ||
    getDefaultCorruptionLabel(corruption);

  const creditsLabel =
    cleanStr(raw.creditsLabel ?? raw.points ?? raw.money ?? raw.bounty, 70) ||
    undefined;
  const cashLabel =
    cleanStr(raw.cashLabel ?? raw.cashBalance ?? raw.cash ?? raw.funds, 80) ||
    undefined;
  const assets = cleanStringList(
    raw.assets ?? raw.properties ?? raw.holdings ?? raw.safehouses ?? raw.taiSan,
    12,
    80,
  );
  const storyDate = cleanStr(raw.storyDate ?? raw.date, 70) || undefined;
  const headline = cleanStr(raw.headline ?? raw.alert ?? raw.summary, 180) || undefined;

  const rawMissions = Array.isArray(raw.missions ?? raw.gates ?? raw.quests)
    ? ((raw.missions ?? raw.gates ?? raw.quests) as unknown[])
    : [];
  const missions: MvuHunterMission[] = [];
  const seenMissions = new Set<string>();
  for (const item of rawMissions) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title = cleanStr(rec.title ?? rec.name, 100);
    if (!title) continue;
    const key = normalizeKey(title);
    if (seenMissions.has(key)) continue;
    seenMissions.add(key);
    missions.push({
      title,
      ...(cleanStr(rec.kind ?? rec.type, 50)
        ? { kind: cleanStr(rec.kind ?? rec.type, 50) }
        : {}),
      dangerRank: cleanStr(rec.dangerRank ?? rec.rank ?? rec.danger, 40) || 'Cấp C',
      ...(cleanStr(rec.location ?? rec.area, 70)
        ? { location: cleanStr(rec.location ?? rec.area, 70) }
        : {}),
      ...(cleanStr(rec.reward, 90) ? { reward: cleanStr(rec.reward, 90) } : {}),
      ...(cleanStr(rec.status, 50) ? { status: cleanStr(rec.status, 50) } : {}),
      ...(cleanStr(rec.note ?? rec.desc, 160)
        ? { note: cleanStr(rec.note ?? rec.desc, 160) }
        : {}),
    });
  }

  const rawRelics = Array.isArray(raw.relics ?? raw.weapons ?? raw.cursedTools)
    ? ((raw.relics ?? raw.weapons ?? raw.cursedTools) as unknown[])
    : [];
  const relics: MvuHunterRelic[] = [];
  const seenRelics = new Set<string>();
  for (const item of rawRelics) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name ?? rec.title, 80);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenRelics.has(key)) continue;
    seenRelics.add(key);
    relics.push({
      name,
      ...(cleanStr(rec.grade ?? rec.rank ?? rec.tier, 40)
        ? { grade: cleanStr(rec.grade ?? rec.rank ?? rec.tier, 40) }
        : {}),
      ...(cleanStr(rec.kind ?? rec.type, 40)
        ? { kind: cleanStr(rec.kind ?? rec.type, 40) }
        : {}),
      effect:
        cleanStr(rec.effect ?? rec.desc ?? rec.ability, 170) ||
        'Ma cụ đặc chế hỗ trợ tác chiến',
      ...(typeof rec.equipped === 'boolean' ? { equipped: rec.equipped } : {}),
    });
  }

  const rawSquad = Array.isArray(raw.squad ?? raw.party ?? raw.teammates)
    ? ((raw.squad ?? raw.party ?? raw.teammates) as unknown[])
    : [];
  const squad: MvuHunterSquadMate[] = [];
  const seenSquad = new Set<string>();
  for (const item of rawSquad) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanStr(rec.name, 70);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seenSquad.has(key)) continue;
    seenSquad.add(key);
    squad.push({
      name,
      ...(cleanStr(rec.rank ?? rec.grade, 40)
        ? { rank: cleanStr(rec.rank ?? rec.grade, 40) }
        : {}),
      ...(cleanStr(rec.role, 50) ? { role: cleanStr(rec.role, 50) } : {}),
      ...(cleanStr(rec.ability ?? rec.technique, 80)
        ? { ability: cleanStr(rec.ability ?? rec.technique, 80) }
        : {}),
      trust: clampInt(rec.trust ?? rec.synergy ?? rec.bond, 0, 100, 72),
      ...(cleanStr(rec.status, 60) ? { status: cleanStr(rec.status, 60) } : {}),
      ...(cleanStr(rec.note ?? rec.desc, 140)
        ? { note: cleanStr(rec.note ?? rec.desc, 140) }
        : {}),
    });
  }

  const hasContent =
    Boolean(associationName) ||
    Boolean(codename) ||
    Boolean(domainExpansion) ||
    Boolean(cashLabel) ||
    Boolean(headline) ||
    assets.length > 0 ||
    signatureSkills.length > 0 ||
    missions.length > 0 ||
    relics.length > 0 ||
    squad.length > 0 ||
    raw.rank !== undefined ||
    raw.techniqueSystem !== undefined;

  if (!hasContent) return undefined;

  return {
    ...(associationName ? { associationName } : {}),
    rank,
    ...(codename ? { codename } : {}),
    techniqueSystem,
    ...(signatureSkills.length > 0 ? { signatureSkills } : {}),
    ...(domainExpansion ? { domainExpansion } : {}),
    manaCurrent,
    manaMax,
    manaLabel,
    corruption,
    corruptionLabel,
    ...(creditsLabel ? { creditsLabel } : {}),
    ...(cashLabel ? { cashLabel } : {}),
    ...(assets.length > 0 ? { assets } : {}),
    ...(storyDate ? { storyDate } : {}),
    ...(headline ? { headline } : {}),
    ...(missions.length > 0 ? { missions } : {}),
    ...(relics.length > 0 ? { relics } : {}),
    ...(squad.length > 0 ? { squad } : {}),
  };
}

function mergeListByKey<T>(
  prevList: T[] | undefined,
  incList: T[] | undefined,
  getKey: (item: T) => string,
  mergeItem: (a: T, b: T) => T,
): T[] | undefined {
  const prev = Array.isArray(prevList) ? prevList : [];
  const inc = Array.isArray(incList) ? incList : [];
  if (prev.length === 0 && inc.length === 0) return undefined;
  if (inc.length === 0) return prev;
  if (prev.length === 0) return inc;

  const out: T[] = prev.map((item) => ({ ...item }));
  const indexMap = new Map<string, number>();
  out.forEach((item, idx) => indexMap.set(normalizeKey(getKey(item)), idx));

  for (const next of inc) {
    const k = normalizeKey(getKey(next));
    const idx = indexMap.get(k);
    if (idx !== undefined) {
      out[idx] = mergeItem(out[idx], next);
    } else {
      indexMap.set(k, out.length);
      out.push({ ...next });
    }
  }
  return out;
}

export function mergeMvuHunterMeta(
  prev?: MvuHunterMeta,
  inc?: MvuHunterMeta,
): MvuHunterMeta | undefined {
  if (!prev && !inc) return undefined;
  if (!prev) return inc;
  if (!inc) return prev;

  const mergedMissions = mergeListByKey(
    prev.missions,
    inc.missions,
    (m) => m.title,
    (a, b) => ({
      ...a,
      ...b,
      kind: b.kind || a.kind,
      location: b.location || a.location,
      reward: b.reward || a.reward,
      status: b.status || a.status,
      note: b.note || a.note,
    }),
  );

  const mergedRelics = mergeListByKey(
    prev.relics,
    inc.relics,
    (r) => r.name,
    (a, b) => ({
      ...a,
      ...b,
      grade: b.grade || a.grade,
      kind: b.kind || a.kind,
      effect: b.effect || a.effect,
    }),
  );

  const mergedSquad = mergeListByKey(
    prev.squad,
    inc.squad,
    (s) => s.name,
    (a, b) => ({
      ...a,
      ...b,
      rank: b.rank || a.rank,
      role: b.role || a.role,
      ability: b.ability || a.ability,
      status: b.status || a.status,
      note: b.note || a.note,
    }),
  );

  const mergedSkills = Array.from(
    new Set([...(prev.signatureSkills || []), ...(inc.signatureSkills || [])]),
  ).slice(0, 8);

  return {
    ...(inc.associationName || prev.associationName
      ? { associationName: inc.associationName || prev.associationName }
      : {}),
    rank: inc.rank || prev.rank,
    ...(inc.codename || prev.codename
      ? { codename: inc.codename || prev.codename }
      : {}),
    techniqueSystem: inc.techniqueSystem || prev.techniqueSystem,
    ...(mergedSkills.length > 0 ? { signatureSkills: mergedSkills } : {}),
    ...(inc.domainExpansion || prev.domainExpansion
      ? { domainExpansion: inc.domainExpansion || prev.domainExpansion }
      : {}),
    manaCurrent: inc.manaCurrent ?? prev.manaCurrent,
    manaMax: inc.manaMax ?? prev.manaMax,
    manaLabel: inc.manaLabel || prev.manaLabel || 'Ma lực / Chú lực',
    corruption: inc.corruption ?? prev.corruption,
    corruptionLabel:
      inc.corruptionLabel ||
      prev.corruptionLabel ||
      getDefaultCorruptionLabel(inc.corruption ?? prev.corruption),
    ...(inc.creditsLabel || prev.creditsLabel
      ? { creditsLabel: inc.creditsLabel || prev.creditsLabel }
      : {}),
    ...(inc.cashLabel || prev.cashLabel
      ? { cashLabel: inc.cashLabel || prev.cashLabel }
      : {}),
    ...((inc.assets && inc.assets.length > 0) || (prev.assets && prev.assets.length > 0)
      ? {
          assets: Array.from(
            new Map(
              [...(prev.assets || []), ...(inc.assets || [])].map((item) => [
                normalizeKey(item),
                item,
              ]),
            ).values(),
          ).slice(0, 12),
        }
      : {}),
    ...(inc.storyDate || prev.storyDate
      ? { storyDate: inc.storyDate || prev.storyDate }
      : {}),
    ...(inc.headline || prev.headline
      ? { headline: inc.headline || prev.headline }
      : {}),
    ...(mergedMissions ? { missions: mergedMissions } : {}),
    ...(mergedRelics ? { relics: mergedRelics } : {}),
    ...(mergedSquad ? { squad: mergedSquad } : {}),
  };
}
