import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { LogoutButton } from '@/components/ui/LogoutButton'
import { SCENARIOS } from '@/lib/session-config'

export default async function HomePage() {
  let userName = 'there'
  let supabaseReady = true

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
    supabaseReady = false
  } else {
    try {
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('users')
          .select('name')
          .eq('id', user.id)
          .single()
        if (profile?.name) userName = profile.name
      }
    } catch {
      // ignore
    }
  }

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <main className="min-h-screen flex flex-col">
      <div className="max-w-2xl mx-auto w-full px-4 py-12 flex flex-col gap-10 flex-1">
        {/* Greeting */}
        <div>
          <p className="text-[#666] text-sm mb-1">{greeting}</p>
          <h1 className="text-2xl font-semibold text-[#e5e5e5]">
            Ready to practice?
          </h1>
        </div>

        {/* Beta notice */}
        <div className="bg-[#4ade80]/5 border border-[#4ade80]/20 rounded-lg px-4 py-3">
          <p className="text-xs text-[#4ade80] font-medium mb-0.5">Beta version</p>
          <p className="text-xs text-[#666] leading-relaxed">
            Please use up to 3 AI sessions per day to keep costs sustainable. Thank you for testing!
          </p>
        </div>

        {/* Start practice */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-[#555] uppercase tracking-wider">Start practice</p>
          <div className="grid gap-3">
            <Link
              href="/session/setup?skill=speaking"
              className="group flex items-center justify-between bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5 hover:border-[#4ade80]/50 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-[#e5e5e5] mb-0.5">Speaking Session</p>
                <p className="text-xs text-[#666]">Opinion · Small talk · Meeting · Story</p>
              </div>
              <span className="text-[#666] group-hover:text-[#4ade80] transition-colors text-lg">→</span>
            </Link>

            <Link
              href="/session/setup?skill=listening"
              className="group flex items-center justify-between bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5 hover:border-[#4ade80]/50 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-[#e5e5e5] mb-0.5">Listening Session</p>
                <p className="text-xs text-[#666]">Transcript → Analysis · Chunks → Speaking</p>
              </div>
              <span className="text-[#666] group-hover:text-[#4ade80] transition-colors text-lg">→</span>
            </Link>
          </div>
        </div>

        {/* Scenario shortcuts */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-[#555] uppercase tracking-wider">Practice by scenario</p>
          <div className="grid grid-cols-2 gap-2">
            {SCENARIOS.map((s) => (
              <Link
                key={s.value}
                href={`/session/setup?scenario=${s.value}`}
                className="group bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-3 hover:border-[#444] transition-colors"
              >
                <p className="text-xs font-medium text-[#888] group-hover:text-[#e5e5e5] transition-colors">{s.label}</p>
                <p className="text-[10px] text-[#444] mt-0.5 leading-relaxed line-clamp-2">{s.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Secondary nav */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/dashboard"
            className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 hover:border-[#444] transition-colors"
          >
            <p className="text-xs text-[#666] mb-1">Overview</p>
            <p className="text-sm font-medium text-[#e5e5e5]">Dashboard</p>
          </Link>
          <Link
            href="/log"
            className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 hover:border-[#444] transition-colors"
          >
            <p className="text-xs text-[#666] mb-1">History</p>
            <p className="text-sm font-medium text-[#e5e5e5]">Review Log</p>
          </Link>
        </div>

        {/* Setup warning */}
        {!supabaseReady && (
          <div className="bg-[#1a1a1a] border border-[#fbbf24]/30 rounded-lg p-4">
            <p className="text-xs text-[#fbbf24] font-medium mb-1">Setup required</p>
            <p className="text-xs text-[#888] leading-relaxed">
              Add your Supabase credentials to <code className="font-mono text-[#e5e5e5]">.env.local</code> to enable sessions and logging.
            </p>
            <p className="text-xs text-[#555] mt-2 font-mono">
              NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co<br/>
              NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <Link href="/guide" className="text-xs text-[#555] hover:text-[#888] transition-colors">
            How to use →
          </Link>
          <LogoutButton />
        </div>

        <div className="text-xs text-[#444] text-center">
          30 min · noticing → correction → reproduction
        </div>
      </div>
    </main>
  )
}
