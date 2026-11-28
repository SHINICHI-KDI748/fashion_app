import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { plan = "monthly" } = await req.json().catch(() => ({}));
  const priceId = plan === "yearly"
    ? process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID!
    : process.env.STRIPE_PREMIUM_PRICE_ID!;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/?upgraded=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/premium`,
    client_reference_id: user.id,
    metadata: { userId: user.id, plan },
    locale: "ja",
  });

  return NextResponse.json({ url: session.url });
}
