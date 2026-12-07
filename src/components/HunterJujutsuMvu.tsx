import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  Gift,
  MapPin,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { MvuHunterMeta, MvuSnapshot } from '../types/ark';
import {
  getDefaultCorruptionLabel,
  getHunterRankIndex,
  HUNTER_RANK_ORDER,
  HUNTER_RANK_SHORT,
} from '../utils/hunterMvuHelper';

export interface HunterJujutsuMvuProps {
  snapshot: MvuSnapshot | null;
  mcName: string;
  mcAvatarData?: string;
  storyDateLabel?: string;
  currentPageIndex?: number;
  sourcePageIndex?: number | null;
  isLiveStream?: boolean;
  onClose: () => void;
  onInjectAction?: (text: string) => void;
}

type HunterTabId = 'power' | 'missions' | 'arsenal';

function getDangerBadgeClass(dangerRank: string) {
  const lower = dangerRank.toLowerCase();
  if (/đặc\s*cấp|cấp\s*s\b|\bss\b|đỏ|báo\s*động/i.test(lower)) {
    return 'border-rose-500/50 bg-rose-500/15 text-rose-300';
  }
  if (/cấp\s*a\b|cấp\s*b\b/i.test(lower)) {
    return 'border-amber-400/45 bg-amber-500/15 text-amber-300';
  }
  return 'border-violet-400/40 bg-violet-500/15 text-violet-300';
}

function getCorruptionTone(level: number) {
  if (level >= 80) {
    return {
      bar: 'bg-gradient-to-r from-rose-600 via-red-500 to-fuchsia-500',
      text: 'text-rose-300',
      border: 'border-rose-500/45',
      badge: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
    };
  }
  if (level >= 55) {
    return {
      bar: 'bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-500',
      text: 'text-orange-300',
      border: 'border-orange-500/35',
      badge: 'border-orange-500/45 bg-orange-500/15 text-orange-300',
    };
  }
  if (level >= 25) {
    return {
      bar: 'bg-gradient-to-r from-amber-500 to-violet-400',
      text: 'text-amber-300',
      border: 'border-amber-400/35',
      badge: 'border-amber-400/45 bg-amber-500/15 text-amber-300',
    };
  }
  return {
    bar: 'bg-gradient-to-r from-emerald-500 to-cyan-400',
    text: 'text-emerald-300',
    border: 'border-emerald-500/30',
    badge: 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300',
  };
}

export const HunterJujutsuMvu: React.FC<HunterJujutsuMvuProps> = ({
  snapshot,
  mcName,
  mcAvatarData,
  storyDateLabel,
  currentPageIndex,
  sourcePageIndex,
  isLiveStream,
  onClose,
  onInjectAction,
}) => {
  const [activeTab, setActiveTab] = useState<HunterTabId>('power');

  const h: MvuHunterMeta = useMemo(() => {
    if (snapshot?.hunter) return snapshot.hunter;
    return {
      associationName: snapshot?.destiny?.faction || 'Hiệp hội Thợ Săn',
      rank: 'Cấp E',
      techniqueSystem: 'Thuật thức Dị năng',
      signatureSkills: [],
      manaCurrent: 100,
      manaMax: 100,
      manaLabel: 'Ma lực / Chú lực',
      corruption: 10,
      corruptionLabel: 'Tinh thần ổn định · Thanh sạch',
      missions: [],
      relics: [],
      squad: [],
    };
  }, [snapshot]);

  const rankIdx = getHunterRankIndex(h.rank);
  const rankShort = HUNTER_RANK_SHORT[h.rank];
  const manaPct =
    h.manaMax > 0
      ? Math.max(0, Math.min(100, Math.round((h.manaCurrent / h.manaMax) * 100)))
      : 100;
  const corruption = Math.max(0, Math.min(100, h.corruption ?? 0));
  const corruptionLabel =
    h.corruptionLabel || getDefaultCorruptionLabel(corruption);
  const corrTone = getCorruptionTone(corruption);

  const signatureSkills = h.signatureSkills || [];
  const missions = h.missions || [];
  const relics = h.relics || [];
  const squad = h.squad || [];
  const hunterAssets = h.assets || [];
  const hunterCash =
    h.cashLabel?.trim() || snapshot?.vitals?.currency?.trim() || '';
  const objectives = snapshot?.objectives || [];

  const portraitSrc = snapshot?.portraitImage || mcAvatarData || '';
  const displayName = snapshot?.destiny?.name || mcName || 'Thợ Săn';
  const locationText = snapshot?.destiny?.location || 'Đô thị · Khu Phong Tỏa';
  const dateText = h.storyDate || storyDateLabel || 'Đêm Đô Thị · Dị Năng';

  const triggerAction = (prompt: string) => {
    if (!onInjectAction) return;
    onInjectAction(prompt);
    onClose();
  };

  const tabs: Array<{
    id: HunterTabId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
  }> = [
    {
      id: 'power',
      label: 'Năng Lực',
      icon: Zap,
      badge: rankShort,
    },
    {
      id: 'missions',
      label: 'Nhiệm Vụ & Cổng',
      icon: Compass,
      badge: missions.length || undefined,
    },
    {
      id: 'arsenal',
      label: 'Tài Sản & Đội',
      icon: Swords,
      badge: relics.length + hunterAssets.length + squad.length || undefined,
    },
  ];

  const isHistorical =
    typeof currentPageIndex === 'number' &&
    typeof sourcePageIndex === 'number' &&
    sourcePageIndex !== currentPageIndex;

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end justify-center bg-black/82 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng MVU Thợ Săn & Chú Thuật Đô Thị"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-violet-500/35 bg-[#090813] text-slate-100 shadow-[0_0_42px_rgba(139,92,246,0.2)] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Cursed Energy Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-cyan-400 to-rose-500" />

        {/* Header */}
        <div className="border-b border-white/10 bg-gradient-to-b from-[#141129] to-[#0b0a18] px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {portraitSrc ? (
                <img
                  src={portraitSrc}
                  alt={displayName}
                  className="h-12 w-12 shrink-0 rounded-xl border border-violet-400/45 object-cover shadow-md"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/45 bg-violet-950/60 text-violet-200 font-black text-base">
                  {rankShort}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded border border-violet-400/45 bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-200">
                    {h.rank}
                  </span>
                  <span className="truncate rounded border border-cyan-400/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200">
                    {h.associationName || 'Hiệp hội Thợ Săn'}
                  </span>
                  {isLiveStream && (
                    <span className="text-[10px] font-medium text-cyan-300 animate-pulse">
                      Đang đồng bộ...
                    </span>
                  )}
                </div>

                <h2 className="mt-1 truncate text-base font-extrabold tracking-tight text-white">
                  {displayName}
                  {h.codename ? (
                    <span className="ml-1.5 text-xs font-semibold text-violet-300">
                      「{h.codename}」
                    </span>
                  ) : null}
                </h2>

                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 shrink-0 text-violet-400" />
                    <span className="truncate">{locationText}</span>
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="truncate">{dateText}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {(hunterCash || h.creditsLabel) && (
                <div className="hidden sm:flex flex-col items-end rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1">
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-amber-200/80">
                    {hunterCash ? 'Tiền mặt · Quỹ' : 'Cống hiến / Quỹ'}
                  </span>
                  <span className="text-xs font-bold text-amber-300">
                    {hunterCash && h.creditsLabel
                      ? `${hunterCash} · ${h.creditsLabel}`
                      : hunterCash || h.creditsLabel}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-violet-400/45 hover:bg-violet-500/15 hover:text-white"
                aria-label="Đóng bảng MVU Thợ Săn & Chú Thuật"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Dual Compact Energy & Corruption Bars */}
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-cyan-500/25 bg-[#0c0d1c] px-2.5 py-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 font-semibold text-cyan-200">
                  <Zap className="h-3.5 w-3.5 text-cyan-400" />
                  {h.manaLabel || 'Ma lực / Chú lực'}
                </span>
                <span className="font-bold tabular-nums text-cyan-300">
                  {h.manaCurrent}/{h.manaMax}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-sky-300 transition-all duration-300"
                  style={{ width: `${Math.max(4, manaPct)}%` }}
                />
              </div>
            </div>

            <div className={`rounded-lg border ${corrTone.border} bg-[#0c0d1c] px-2.5 py-1.5`}>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className={`inline-flex items-center gap-1 font-semibold ${corrTone.text}`}>
                  <Skull className="h-3.5 w-3.5" />
                  Ô nhiễm / Hắc hóa
                </span>
                <span className={`font-bold tabular-nums ${corrTone.text}`}>
                  {corruption}%
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${corrTone.bar}`}
                  style={{ width: `${Math.max(4, corruption)}%` }}
                />
              </div>
            </div>
          </div>

          {isHistorical && (
            <div className="mt-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200">
              Đang xem hồ sơ tại lượt cũ #{(sourcePageIndex ?? 0) + 1}.
            </div>
          )}
        </div>

        {/* 3-Tab Navigation */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-[#0d0c1c]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center justify-center gap-1.5 px-2 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-violet-500/12 text-white'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-violet-400' : 'text-slate-500'}`}
                />
                <span className="truncate">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`hidden sm:inline-block rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? 'bg-violet-500/20 text-violet-200'
                        : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-violet-500 via-cyan-400 to-rose-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
          {!snapshot && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
              <p className="text-sm font-medium text-slate-200">
                Hồ sơ Thợ Săn & Chú Thuật sẽ tự động đồng bộ ngay sau lượt kể đầu tiên.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Cấp bậc Hiệp hội, Ma lực/Chú lực, Ô nhiễm, Cổng Hầm Ngục, Ma cụ và Tổ đội được cập nhật 1 chiều từ chính văn.
              </p>
            </div>
          )}

          {/* TAB 1: CẤP BẬC & NĂNG LỰC */}
          {activeTab === 'power' && (
            <div className="space-y-3.5">
              {h.headline && (
                <div className="rounded-xl border border-violet-500/30 bg-violet-950/25 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                    <AlertTriangle className="h-3 w-3" />
                    Cảnh báo dị thường · Bản tin Hiệp hội
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {h.headline}
                  </p>
                </div>
              )}

              {/* Association Rank Progression E -> Special Grade */}
              <div className="rounded-xl border border-white/10 bg-[#121024] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Crown className="h-4 w-4 text-amber-400" />
                    Cấp Bậc Hiệp Hội
                  </div>
                  <span className="text-[11px] font-bold text-violet-300">
                    Hiện tại: {h.rank}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                  {HUNTER_RANK_ORDER.map((rankName, idx) => {
                    const isCurrent = idx === rankIdx;
                    const isPassed = idx < rankIdx;
                    const isSpecial = rankName === 'Đặc Cấp' || rankName === 'Cấp S';
                    return (
                      <div
                        key={rankName}
                        className={`rounded-lg border px-1.5 py-2 text-center transition ${
                          isCurrent
                            ? isSpecial
                              ? 'border-amber-400/75 bg-gradient-to-b from-amber-500/25 to-rose-950/35 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.22)]'
                              : 'border-violet-400/75 bg-gradient-to-b from-violet-500/30 to-indigo-950/40 text-white shadow-[0_0_14px_rgba(139,92,246,0.26)]'
                            : isPassed
                              ? 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200'
                              : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <div className="text-xs font-black">
                          {HUNTER_RANK_SHORT[rankName]}
                        </div>
                        <div className="mt-0.5 text-[10px] font-semibold leading-tight">
                          {rankName}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Technique System & Domain Expansion */}
              <div className="rounded-xl border border-white/10 bg-[#121024] p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Hệ Thuật Thức & Dị Năng Chính
                </div>

                <div className="rounded-lg border border-violet-400/30 bg-violet-500/10 px-3 py-2.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-violet-300/90">
                    Thuật thức cốt lõi
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-white">
                    {h.techniqueSystem}
                  </div>
                </div>

                {signatureSkills.length > 0 && (
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Chiêu thức / Ứng dụng đã nắm vững
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {signatureSkills.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-xs font-semibold text-cyan-200"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Triển Khai Lãnh Địa
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        h.domainExpansion
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-white/5 text-slate-500'
                      }`}
                    >
                      {h.domainExpansion ? 'Đã thức tỉnh' : 'Chưa thức tỉnh'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-200">
                    {h.domainExpansion ||
                      'Cần đạt cảnh giới cao hơn hoặc vượt qua ngưỡng sinh tử để hoàn thiện kết giới lãnh địa.'}
                  </div>
                </div>

                {/* Corruption Status Note */}
                <div className={`rounded-lg border ${corrTone.border} bg-black/25 px-3 py-2`}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-bold ${corrTone.text}`}>
                      Trạng thái Ô nhiễm / Hắc hóa: {corruption}%
                    </span>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${corrTone.badge}`}>
                      {corruptionLabel}
                    </span>
                  </div>
                </div>
              </div>

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Điều tức ổn định dòng chảy Ma lực / Chú lực, tập trung tinh thần để hạ thấp chỉ số ô nhiễm và chuẩn bị cho trận chiến kế tiếp.',
                      )
                    }
                    className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                  >
                    Ổn định chú lực & thanh lọc
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Ghé trụ sở Hiệp hội Thợ Săn đo lại chỉ số ma lực và kiểm tra điều kiện đăng ký đánh giá thăng cấp.',
                      )
                    }
                    className="rounded-lg border border-violet-400/35 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/20"
                  >
                    Đo ma lực & xét thăng cấp
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BẢNG NHIỆM VỤ & CỔNG HẦM NGỤC */}
          {activeTab === 'missions' && (
            <div className="space-y-3.5">
              <div className="rounded-xl border border-white/10 bg-[#121024] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Flame className="h-4 w-4 text-rose-400" />
                    Bảng Nhiệm Vụ & Cổng Hầm Ngục
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {missions.length} nhiệm vụ
                  </span>
                </div>

                {missions.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa có Cổng Hầm Ngục hay nhiệm vụ thanh tẩy nào đang nhận. Khi Hiệp hội điều động hoặc phát hiện vết nứt không gian, thông tin sẽ hiển thị tại đây.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2.5">
                    {missions.map((m, idx) => (
                      <div
                        key={`${m.title}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white">
                              {m.title}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                              {m.kind && (
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">
                                  {m.kind}
                                </span>
                              )}
                              {m.location && (
                                <span className="inline-flex items-center gap-0.5">
                                  <MapPin className="h-3 w-3 text-violet-400" />
                                  {m.location}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${getDangerBadgeClass(m.dangerRank)}`}
                            >
                              {m.dangerRank}
                            </span>
                            {m.status && (
                              <span className="text-[10px] font-semibold text-cyan-300">
                                {m.status}
                              </span>
                            )}
                          </div>
                        </div>

                        {m.note && (
                          <p className="text-[11px] leading-relaxed text-slate-300">
                            {m.note}
                          </p>
                        )}

                        {m.reward && (
                          <div className="flex items-center gap-1.5 rounded-md border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200">
                            <Gift className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                            <span>
                              <strong>Thưởng:</strong> {m.reward}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {objectives.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#121024] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                    Mục Tiêu Tác Chiến Hiện Tại
                  </div>
                  <div className="mt-2 space-y-2">
                    {objectives.map((obj, idx) => (
                      <div
                        key={`${obj.title}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2"
                      >
                        <div className="text-xs font-semibold text-white">
                          {obj.title}
                        </div>
                        {(obj.progress || obj.location) && (
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {obj.progress || ''}
                            {obj.progress && obj.location ? ' · ' : ''}
                            {obj.location || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Kiểm tra lại máy quét sóng ma lực, dựng Màn Chắn phong tỏa chắc chắn rồi dẫn đội tiến sâu vào bên trong Cổng Hầm Ngục.',
                      )
                    }
                    className="rounded-lg border border-rose-500/40 bg-rose-500/12 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                  >
                    Tiến sâu vào Cổng / Thanh tẩy
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Liên hệ phòng điều phối Hiệp hội Thợ Săn xem danh sách nhiệm vụ cấp cao và Cổng nứt mới mở quanh thành phố.',
                      )
                    }
                    className="rounded-lg border border-violet-400/35 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/20"
                  >
                    Nhận nhiệm vụ mới từ Hiệp hội
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TÀI SẢN, KHO MA CỤ & TỔ ĐỘI */}
          {activeTab === 'arsenal' && (
            <div className="space-y-3.5">
              {/* Finance & Assets */}
              <div className="rounded-xl border border-white/10 bg-[#121024] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                    <Briefcase className="h-4 w-4 text-amber-400" />
                    Tài Chính &amp; Tài Sản Sở Hữu
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200/80">
                      <Coins className="h-3 w-3 text-amber-400" />
                      Tiền mặt dân sự
                    </div>
                    <div className="mt-0.5 text-xs font-bold tabular-nums text-amber-200">
                      {hunterCash || 'Chưa ghi nhận'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-200/80">
                      Điểm Hiệp Hội / Cống hiến
                    </div>
                    <div className="mt-0.5 text-xs font-bold tabular-nums text-cyan-200">
                      {h.creditsLabel || 'Chưa ghi nhận'}
                    </div>
                  </div>
                </div>

                {hunterAssets.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Chưa ghi nhận bất động sản, safehouse, phương tiện hay kho ma thạch sở hữu.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {hunterAssets.map((asset, idx) => (
                      <span
                        key={`${asset}-${idx}`}
                        className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-100"
                      >
                        {asset}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Relics / Cursed Tools */}
              <div className="rounded-xl border border-white/10 bg-[#121024] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Swords className="h-4 w-4 text-violet-400" />
                  Kho Ma Cụ & Vũ Khí Đặc Chế
                </div>

                {relics.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa có vũ khí ma thạch hay chú cụ đặc chế nào được ghi nhận.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {relics.map((rel, idx) => (
                      <div
                        key={`${rel.name}-${idx}`}
                        className={`rounded-lg border p-3 ${
                          rel.equipped
                            ? 'border-violet-400/45 bg-violet-500/10'
                            : 'border-white/10 bg-white/[0.02]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">
                              {rel.name}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-slate-400">
                              {rel.grade && (
                                <span
                                  className={`rounded border px-1.5 py-0.5 font-bold ${getDangerBadgeClass(rel.grade)}`}
                                >
                                  {rel.grade}
                                </span>
                              )}
                              {rel.kind && <span>{rel.kind}</span>}
                            </div>
                          </div>
                          {rel.equipped && (
                            <span className="shrink-0 rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                              Đang mang
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                          {rel.effect}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Combat Squad */}
              <div className="rounded-xl border border-white/10 bg-[#121024] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
                  <Users className="h-4 w-4 text-cyan-400" />
                  Tổ Đội Phối Hợp Tác Chiến
                </div>

                {squad.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Chưa có đồng đội trong tổ tác chiến. Khi phối hợp đi hầm ngục hoặc thanh tẩy chú linh cùng đồng đội, danh sách sẽ hiển thị tại đây.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {squad.map((mate, idx) => (
                      <div
                        key={`${mate.name}-${idx}`}
                        className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-white">
                              {mate.name}
                            </span>
                            {mate.rank && (
                              <span
                                className={`ml-1.5 rounded border px-1.5 py-0.5 text-[10px] font-bold ${getDangerBadgeClass(mate.rank)}`}
                              >
                                {mate.rank}
                              </span>
                            )}
                            {mate.role && (
                              <span className="ml-1.5 text-[11px] text-slate-400">
                                · {mate.role}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-bold tabular-nums text-cyan-300">
                            Ăn ý {mate.trust}%
                          </span>
                        </div>

                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                            style={{ width: `${Math.max(4, mate.trust)}%` }}
                          />
                        </div>

                        {mate.ability && (
                          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-violet-200">
                            <Shield className="h-3 w-3 shrink-0 text-violet-400" />
                            <span>Thuật thức: {mate.ability}</span>
                          </div>
                        )}

                        {(mate.status || mate.note) && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            {mate.status || ''}
                            {mate.status && mate.note ? ' · ' : ''}
                            {mate.note || ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {onInjectAction && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Ghé xưởng chế tác Ma cụ của Hiệp hội để kiểm tra vũ khí đặc chế hoặc dùng ma thạch đổi trang bị mới.',
                      )
                    }
                    className="rounded-lg border border-violet-400/35 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/20"
                  >
                    Tới kho Ma cụ Hiệp hội
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerAction(
                        'Rủ cả tổ đội ghé quán mì đêm ăn khuya sau giờ trực để bàn chiến thuật phối hợp thuật thức cho nhiệm vụ tới.',
                      )
                    }
                    className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                  >
                    Ăn đêm & bàn chiến thuật tổ đội
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
