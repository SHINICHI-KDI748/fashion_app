import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function isValidSupabaseCredentials(url: string, key: string): boolean {
  if (!url || !key) return false;
  if (!url.startsWith("https://") || !url.includes(".supabase.co")) return false;
  if (url.includes("your_supabase") || url.includes("your-project") || url.includes("placeholder")) return false;
  if (!key.startsWith("eyJ") || key.length < 100) return false;
  return true;
}

export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!isValidSupabaseCredentials(url, key)) throw new Error("Supabase not configured");
  const cookieStore = await cookies();
  return createServerClient(
    url,
    key,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(toSet) {
          try {
            toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {}
        },
      },
    }
  );
}
