"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function getSupabase() {
    return createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = getSupabase();
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      });
      if (error) setError(error.message);
      else setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else router.push("/profile");
    }
    setLoading(false);
  }

  async function handleMagicLink() {
    if (!email) { setError("メールアドレスを入力してください"); return; }
    setLoading(true);
    setError("");
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (error) setError(error.message);
    else setSent(true);
    setLoading(false);
  }

  if (sent) {
    return (
      <main className="min-h-dvh flex items-center justify-center px-4" style={{ background: "var(--background)" }}>
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">📧</div>
          <h1 className="text-xl font-black mb-2">メールを確認してください</h1>
          <p style={{ color: "var(--muted)" }} className="mb-6">
            {email} に確認メールを送りました。リンクをクリックしてログインしてください。
          </p>
          <Link href="/" className="text-sm" style={{ color: "#e879f9" }}>トップへ戻る</Link>
        </div>
      </main>
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const isConfigured = url.startsWith("https://") && url.includes(".supabase.co") &&
    !url.includes("your_supabase") && !url.includes("your-project") &&
    (key.startsWith("eyJ") || key.startsWith("sb_publishable_") || key.startsWith("sb_secret_")) && key.length >= 20;

  if (!isConfigured) {
    return (
      <main className="min-h-dvh flex items-center justify-center px-4" style={{ background: "var(--background)" }}>
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">🔧</div>
          <h1 className="text-xl font-black mb-2">Supabase未設定</h1>
          <p style={{ color: "var(--muted)" }} className="mb-6 text-sm">
            ログイン機能を使うにはSupabaseの設定が必要です。<br />
            .env.localにSUPABASE_URLとSUPABASE_ANON_KEYを設定してください。
          </p>
          <Link href="/" className="inline-block py-3 px-6 rounded-xl font-bold text-white"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)" }}>
            採点する（ゲストモード）
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh flex items-center justify-center px-4" style={{ background: "var(--background)" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="font-black tracking-widest text-2xl inline-block"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            STYLSCORE
          </Link>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            採点履歴の保存・ランキング参加はログインが必要です
          </p>
        </div>

        {/* Tab toggle */}
        <div className="flex rounded-xl p-1 mb-6" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)" }}>
          {(["login", "signup"] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(""); }}
              className="flex-1 py-2 rounded-lg text-sm font-bold transition-all"
              style={mode === m
                ? { background: "linear-gradient(135deg,#e879f9,#7c3aed)", color: "white" }
                : { color: "var(--muted)" }}>
              {m === "login" ? "ログイン" : "新規登録"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs mb-1 font-medium" style={{ color: "var(--muted)" }}>メールアドレス</label>
            <input
              type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "white" }}
            />
          </div>
          <div>
            <label className="block text-xs mb-1 font-medium" style={{ color: "var(--muted)" }}>パスワード</label>
            <input
              type="password" required value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8文字以上"
              minLength={8}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "white" }}
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-white mt-1"
            style={{ background: "linear-gradient(135deg,#e879f9,#7c3aed)", opacity: loading ? 0.6 : 1 }}>
            {loading ? "処理中..." : mode === "login" ? "ログイン" : "アカウント作成"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px" style={{ background: "var(--card-border)" }}/>
          <span className="text-xs" style={{ color: "var(--muted)" }}>または</span>
          <div className="flex-1 h-px" style={{ background: "var(--card-border)" }}/>
        </div>

        <button onClick={handleMagicLink} disabled={loading}
          className="w-full py-3 rounded-xl font-bold text-sm"
          style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--muted)" }}>
          ✉️ マジックリンクで送る（パスワード不要）
        </button>

        <p className="text-center text-xs mt-6" style={{ color: "var(--muted)" }}>
          <Link href="/" style={{ color: "#e879f9" }}>ゲストとして採点する</Link>
        </p>
      </div>
    </main>
  );
}
