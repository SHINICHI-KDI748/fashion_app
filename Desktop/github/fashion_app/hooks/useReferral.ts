"use client";

import { useCallback } from "react";

const KEY = "stylscore_referral";
const BONUS_PER_REFERRAL = 3;
const MAX_REFERRAL_BONUS = 15;

interface ReferralData {
  totalBonus: number;
  referralCount: number;
  lastClaimedDate: string;
}

function getReferralData(): ReferralData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { totalBonus: 0, referralCount: 0, lastClaimedDate: "" };
}

function saveReferralData(data: ReferralData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function useReferral() {
  const claimReferralBonus = useCallback((): { success: boolean; bonus: number; total: number } => {
    const data = getReferralData();
    if (data.totalBonus >= MAX_REFERRAL_BONUS) {
      return { success: false, bonus: 0, total: data.totalBonus };
    }
    const newBonus = Math.min(data.totalBonus + BONUS_PER_REFERRAL, MAX_REFERRAL_BONUS);
    const added = newBonus - data.totalBonus;
    const updated: ReferralData = {
      totalBonus: newBonus,
      referralCount: data.referralCount + 1,
      lastClaimedDate: new Date().toISOString().slice(0, 10),
    };
    saveReferralData(updated);
    return { success: true, bonus: added, total: newBonus };
  }, []);

  const getReferralBonus = useCallback((): number => {
    return getReferralData().totalBonus;
  }, []);

  const getReferralCount = useCallback((): number => {
    return getReferralData().referralCount;
  }, []);

  const canClaimMore = useCallback((): boolean => {
    return getReferralData().totalBonus < MAX_REFERRAL_BONUS;
  }, []);

  return { claimReferralBonus, getReferralBonus, getReferralCount, canClaimMore, MAX_REFERRAL_BONUS, BONUS_PER_REFERRAL };
}
