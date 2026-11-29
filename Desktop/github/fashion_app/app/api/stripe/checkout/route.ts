import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    const { plan = "monthly" } = await req.json().catch(() => ({}));
    const priceId = plan === "yearly"
      ? process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID!
      : process.env.STRIPE_PREMIUM_PRICE_ID!;

    if (!priceId) {
      return NextResponse.json({ error: "決済設定中です。しばらくお待ちください。" }, { status: 503 });
    }

    const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://stylscore.vercel.app";
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      // Stripe collects email at checkout — no login required
      billing_address_collection: "auto",
      success_url: `${base}/?upgraded=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/premium`,
      metadata: { plan },
      locale: "ja",
      subscription_data: {
        // 7-day free trial
        trial_period_days: 7,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("[checkout] error:", e);
    return NextResponse.json({ error: "決済処理に失敗しました。" }, { status: 500 });
  }
}
