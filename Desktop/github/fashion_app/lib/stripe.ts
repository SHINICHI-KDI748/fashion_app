import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2026-11-18.endive" as any });
  }
  return _stripe;
}

export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return (getStripe() as any)[prop];
  },
});

export const PLANS = {
  free: {
    name: "Free",
    price: 0,
    limits: {
      scoresPerDay: 3,
      influencerMode: false,
      publicProfile: false,
    },
  },
  premium: {
    name: "Premium",
    price: 980,
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID!,
    limits: {
      scoresPerDay: 30,
      influencerMode: true,
      publicProfile: true,
    },
  },
} as const;
