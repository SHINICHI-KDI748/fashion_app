import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { analysis, imageUrl, isPublic } = await req.json();
    if (!analysis) return NextResponse.json({ error: "analysis required" }, { status: 400 });

    const { data, error } = await supabase
      .from("scores")
      .insert({
        user_id: user.id,
        overall_score: analysis.overallScore,
        analysis,
        image_url: imageUrl ?? null,
        is_public: isPublic ?? false,
      })
      .select("id, share_id")
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("scores")
      .select("id, share_id, overall_score, analysis, is_public, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
