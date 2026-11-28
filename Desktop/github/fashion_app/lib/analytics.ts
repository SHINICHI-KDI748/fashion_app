"use client";

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export function trackEvent(
  event: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined" || !window.gtag || !GA_ID) return;
  window.gtag("event", event, params);
}

// Fashion-specific events
export const track = {
  scoreStart: () => trackEvent("score_start"),
  scoreComplete: (score: number, grade: string, isPremium: boolean) =>
    trackEvent("score_complete", { score, grade, is_premium: isPremium }),
  shareClick: (platform: string) => trackEvent("share_click", { platform }),
  shareComplete: (platform: string) => trackEvent("share_complete", { platform }),
  limitReached: () => trackEvent("limit_reached"),
  upgradeClick: (source: string) => trackEvent("upgrade_click", { source }),
  referralBonus: (bonus: number) => trackEvent("referral_bonus", { bonus }),
  achievementUnlocked: (id: string) => trackEvent("achievement_unlocked", { achievement_id: id }),
  influencerSelect: (persona: string) => trackEvent("influencer_select", { persona }),
  onboardingComplete: () => trackEvent("onboarding_complete"),
  installPromptShown: (platform: string) => trackEvent("install_prompt_shown", { platform }),
  installAccepted: () => trackEvent("install_accepted"),
  challengeComplete: (challengeId: string, score: number) =>
    trackEvent("challenge_complete", { challenge_id: challengeId, score }),
  premiumUpgraded: () => trackEvent("premium_upgraded"),
  pageView: (page: string) => trackEvent("page_view", { page_path: page }),
};
