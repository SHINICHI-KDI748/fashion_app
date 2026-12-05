import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card } from '@/components/ui/Card'
import { SCENARIOS } from '@/lib/session-config'

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-[#666] mb-1">{label}</p>
      <p className="text-2xl font-semibold text-[#e5e5e5]">{value}</p>
      {sub && <p className="text-xs text-[#444] mt-0.5">{sub}</p>}
    </Card>
  )
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [sessionsRes, weakRes, logsRes, testsRes] = await Promise.all([
    supabase
      .from('sessions')
      .select('id, skill_type, mode_type, scenario_type, topic, completed, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('weak_points')
      .select('tag, count')
      .eq('user_id', user.id)
      .order('count', { ascending: false })
      .limit(10),
    supabase
      .from('review_logs')
      .select('tomorrow_focus_text, created_at')
      .order('created_at', { ascending: false })
      .limit(1),
    supabase
      .from('mini_tests')
      .select('score, passed'),
  ])

  const sessions = sessionsRes.data || []
  const weakPoints = weakRes.data || []
  const latestLog = logsRes.data?.[0]
  const tests = testsRes.data || []

  const totalSessions = sessions.length
  const completedSessions = sessions.filter((s) => s.completed).length
  const speakingSessions = sessions.filter((s) => s.skill_type === 'speaking').length
  const listeningSession = sessions.filter((s) => s.skill_type === 'listening').length
  const passedTests = tests.filter((t) => t.passed).length
  const testPassRate = tests.length > 0 ? Math.round((passedTests / tests.length) * 100) : 0

  // Streak: count consecutive days with at least 1 session
  const sessionDays = new Set(
    sessions.map((s) => new Date(s.created_at).toLocaleDateString('en-CA'))
  )
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 30; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toLocaleDateString('en-CA')
    if (sessionDays.has(key)) {
      streak++
    } else if (i > 0) {
      break
    }
  }

  const recentSessions = sessions.slice(0, 8)

  // Scenario breakdown
  const scenarioCounts = SCENARIOS.map((s) => ({
    ...s,
    count: sessions.filter((sess) => (sess as Record<string, unknown>).scenario_type === s.value).length,
  })).filter((s) => s.count > 0)

  return (
    <>
      <Header title="Dashboard" backHref="/" />
      <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-8">

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total sessions" value={totalSessions} />
          <StatCard label="Streak" value={`${streak}d`} sub="consecutive days" />
          <StatCard
            label="Completed"
            value={completedSessions}
            sub={`of ${totalSessions}`}
          />
          <StatCard
            label="Test pass rate"
            value={tests.length > 0 ? `${testPassRate}%` : '—'}
            sub={`${passedTests}/${tests.length} tests`}
          />
        </div>

        {/* Skill breakdown */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-[#666] uppercase tracking-wider">Skill breakdown</p>
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p className="text-xs text-[#666] mb-1">Speaking</p>
              <p className="text-xl font-semibold text-[#e5e5e5]">{speakingSessions}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-[#666] mb-1">Listening</p>
              <p className="text-xl font-semibold text-[#e5e5e5]">{listeningSession}</p>
            </Card>
          </div>
        </div>

        {/* Scenario breakdown */}
        {scenarioCounts.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[#666] uppercase tracking-wider">Scenario breakdown</p>
            <div className="flex flex-col gap-1.5">
              {SCENARIOS.map((s) => {
                const cnt = sessions.filter((sess) => (sess as Record<string, unknown>).scenario_type === s.value).length
                const max = Math.max(...scenarioCounts.map((x) => x.count), 1)
                const pct = Math.round((cnt / max) * 100)
                return (
                  <div key={s.value} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/log?scenario=${s.value}`}
                        className="text-xs text-[#888] hover:text-[#e5e5e5] transition-colors"
                      >
                        {s.label}
                      </Link>
                      <span className="text-xs text-[#444]">{cnt}</span>
                    </div>
                    {cnt > 0 && (
                      <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#4ade80]/50 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Tomorrow's focus */}
        {latestLog?.tomorrow_focus_text && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[#666] uppercase tracking-wider">Today's focus</p>
            <Card className="p-4" accent>
              <p className="text-sm text-[#e5e5e5] leading-relaxed">
                {latestLog.tomorrow_focus_text}
              </p>
              <p className="text-xs text-[#444] mt-2">from {formatDate(latestLog.created_at)}</p>
            </Card>
          </div>
        )}

        {/* Weak points */}
        {weakPoints.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[#666] uppercase tracking-wider">Weak points</p>
            <div className="flex flex-wrap gap-2">
              {weakPoints.map((wp) => (
                <div
                  key={wp.tag}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[#fbbf24]/10 border border-[#fbbf24]/20 rounded text-xs text-[#fbbf24]"
                >
                  <span>{wp.tag}</span>
                  <span className="text-[#fbbf24]/60">×{wp.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent sessions */}
        {recentSessions.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#666] uppercase tracking-wider">Recent sessions</p>
              <Link href="/log" className="text-xs text-[#666] hover:text-[#e5e5e5] transition-colors">
                View all
              </Link>
            </div>
            <div className="flex flex-col gap-1.5">
              {recentSessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between py-2.5 border-b border-[#1a1a1a] last:border-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs px-1.5 py-0.5 bg-[#2a2a2a] rounded text-[#666] capitalize shrink-0">
                      {s.skill_type.slice(0, 3)}
                    </span>
                    <span className="text-sm text-[#888] truncate">
                      {s.topic.length > 50 ? s.topic.slice(0, 50) + '…' : s.topic}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {s.completed && (
                      <span className="text-xs text-[#4ade80]">✓</span>
                    )}
                    <span className="text-xs text-[#444]">{formatDate(s.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {totalSessions === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-[#666] mb-4">No sessions yet. Start practicing!</p>
            <Link
              href="/session/setup"
              className="text-[#4ade80] text-sm hover:text-[#22c55e] transition-colors"
            >
              Start your first session →
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
