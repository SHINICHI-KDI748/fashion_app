"use client";

const KEY = "stylscore_usage";
const FREE_DAILY_LIMIT = 3;
const REFERRAL_KEY = "stylscore_referral";

interface UsageData {
  date: string;
  count: number;
  isPremium: boolean;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function useRateLimit() {
  function getUsage(): UsageData {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { date: todayStr(), count: 0, isPremium: false };
      const data = JSON.parse(raw) as UsageData;
      if (data.date !== todayStr()) return { date: todayStr(), count: 0, isPremium: data.isPremium };
      return data;
    } catch {
      return { date: todayStr(), count: 0, isPremium: false };
    }
  }

  function getReferralBonus(): number {
    try {
      const raw = localStorage.getItem(REFERRAL_KEY);
      if (raw) return (JSON.parse(raw) as { totalBonus: number }).totalBonus ?? 0;
    } catch {}
    return 0;
  }

  function canScore(): boolean {
    const usage = getUsage();
    if (usage.isPremium) return true;
    return usage.count < FREE_DAILY_LIMIT + getReferralBonus();
  }

  function incrementUsage(): void {
    const usage = getUsage();
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...usage, count: usage.count + 1 }));
    } catch {}
  }

  function remainingToday(): number {
    const usage = getUsage();
    if (usage.isPremium) return 999;
    return Math.max(0, FREE_DAILY_LIMIT + getReferralBonus() - usage.count);
  }

  function usedToday(): number {
    return getUsage().count;
  }

  function checkIsPremium(): boolean {
    return getUsage().isPremium;
  }

  function setPremium(val: boolean): void {
    const usage = getUsage();
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...usage, isPremium: val }));
    } catch {}
  }

  return { canScore, incrementUsage, remainingToday, usedToday, isPremium: checkIsPremium, setPremium };
}
