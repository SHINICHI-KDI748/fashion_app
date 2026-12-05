import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card } from '@/components/ui/Card'
import { SCENARIOS } from '@/lib/session-config'
import type { ScenarioType } from '@/lib/types'

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getScenarioLabel(value: string | null): string | null {
  if (!value) return null
  return SCENARIOS.find((s) => s.value === value)?.label ?? null
}

interface Props {
  searchParams: Promise<{ scenario?: string }>
}

export default async function LogPage({ searchParams }: Props) {
  const { scenario } = await searchParams
  const activeScenario = scenario as ScenarioType | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  let query = supabase
    .from('review_logs')
    .select(`
      id, topic, scenario_type, skill_type, weak_point_text, tomorrow_focus_text, created_at,
      sessions (
        skill_type,
        mode_type,
        scenario_type
      )
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  if (activeScenario) {
    query = query.eq('scenario_type', activeScenario)
  }

  const { data: logs } = await query

  return (
    <>
      <Header title="Review Log" backHref="/" />
      <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">

        {/* Scenario filter tabs */}
        <div className="flex flex-wrap gap-1.5">
          <Link
            href="/log"
            className={`text-xs px-2.5 py-1 rounded border transition-colors ${
              !activeScenario
                ? 'bg-[#4ade80]/10 border-[#4ade80]/40 text-[#4ade80]'
                : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#666] hover:border-[#444]'
            }`}
          >
            All
          </Link>
          {SCENARIOS.map((s) => (
            <Link
              key={s.value}
              href={`/log?scenario=${s.value}`}
              className={`text-xs px-2.5 py-1 rounded border transition-colors ${
                activeScenario === s.value
                  ? 'bg-[#4ade80]/10 border-[#4ade80]/40 text-[#4ade80]'
                  : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#666] hover:border-[#444]'
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>

        {!logs || logs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-[#666] text-sm mb-4">
              {activeScenario ? `No logs for ${getScenarioLabel(activeScenario) ?? activeScenario} yet.` : 'No sessions yet.'}
            </p>
            <Link
              href="/session/setup"
              className="text-[#4ade80] text-sm hover:text-[#22c55e] transition-colors"
            >
              Start your first session →
            </Link>
          </div>
        ) : (
          logs.map((log) => {
            const session = (Array.isArray(log.sessions) ? log.sessions[0] : log.sessions) as { skill_type: string; mode_type: string | null; scenario_type: string | null } | null
            const scenarioLabel = getScenarioLabel(log.scenario_type ?? session?.scenario_type ?? null)
            const skillType = log.skill_type ?? session?.skill_type
            return (
              <Link key={log.id} href={`/log/${log.id}`}>
                <Card className="p-4 hover:border-[#444] transition-colors cursor-pointer">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs px-2 py-0.5 bg-[#2a2a2a] rounded text-[#888] capitalize">
                        {skillType || 'session'}
                      </span>
                      {scenarioLabel && (
                        <span className="text-xs px-2 py-0.5 bg-[#4ade80]/10 border border-[#4ade80]/20 rounded text-[#7dd3a8]">
                          {scenarioLabel}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#444] shrink-0">{formatDate(log.created_at)}</span>
                  </div>
                  <p className="text-sm text-[#e5e5e5] mb-2 line-clamp-2">
                    {log.topic}
                  </p>
                  {log.tomorrow_focus_text && (
                    <p className="text-xs text-[#666] line-clamp-1">
                      Focus: {log.tomorrow_focus_text}
                    </p>
                  )}
                  {log.weak_point_text && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {log.weak_point_text.split(',').slice(0, 3).map((tag: string) => {
                        const t = tag.trim()
                        if (!t) return null
                        return (
                          <span key={t} className="text-[10px] px-1.5 py-0.5 bg-[#fbbf24]/10 text-[#fbbf24]/70 rounded">
                            {t}
                          </span>
                        )
                      })}
                    </div>
                  )}
                </Card>
              </Link>
            )
          })
        )}
      </div>
    </>
  )
}
