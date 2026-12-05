import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { Card } from '@/components/ui/Card'
import { SCENARIOS } from '@/lib/session-config'

interface Props {
  params: Promise<{ id: string }>
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-[#666] uppercase tracking-wider">{label}</p>
      {children}
    </div>
  )
}

export default async function LogDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: log } = await supabase
    .from('review_logs')
    .select(`*, sessions (*, mini_tests (*))`)
    .eq('id', id)
    .single()

  if (!log) notFound()

  const session = log.sessions as {
    id: string
    skill_type: string
    mode_type: string | null
    scenario_type: string | null
    topic: string
    completed: boolean
    mini_tests: Array<{ score: number; passed: boolean; feedback_text: string }>
  } | null

  const scenarioType = (log as Record<string, unknown>).scenario_type as string | null ?? session?.scenario_type ?? null
  const scenarioLabel = SCENARIOS.find((s) => s.value === scenarioType)?.label ?? null

  const miniTest = session?.mini_tests?.[0]

  // Parse useful chunks if it's JSON
  let chunksDisplay: string = log.useful_chunks_text || ''
  try {
    const arr = JSON.parse(log.useful_chunks_text || '[]')
    if (Array.isArray(arr)) {
      chunksDisplay = arr.map((c: { phrase: string; usage: string }) => `• ${c.phrase}  —  ${c.usage}`).join('\n')
    }
  } catch {}

  return (
    <>
      <Header
        title="Review"
        backHref="/log"
        backLabel="Log"
        right={
          session && (
            <span className="text-xs text-[#444] capitalize">
              {session.skill_type} {session.mode_type ? `· ${session.mode_type.replace('_', ' ')}` : ''}
            </span>
          )
        }
      />
      <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Scenario + Topic */}
        <Section label="Topic">
          {scenarioLabel && (
            <span className="text-xs px-2 py-0.5 bg-[#4ade80]/10 border border-[#4ade80]/20 rounded text-[#7dd3a8] self-start mb-1">
              {scenarioLabel}
            </span>
          )}
          <p className="text-sm text-[#e5e5e5] leading-relaxed">{log.topic || session?.topic}</p>
        </Section>

        {/* Mini test result */}
        {miniTest && (
          <Section label="Mini test">
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <span
                  className={`text-xl font-bold ${miniTest.passed ? 'text-[#4ade80]' : 'text-[#f87171]'}`}
                >
                  {miniTest.score}/3
                </span>
                <span
                  className={`text-sm ${miniTest.passed ? 'text-[#4ade80]' : 'text-[#f87171]'}`}
                >
                  {miniTest.passed ? 'Passed' : 'Needs review'}
                </span>
              </div>
              {miniTest.feedback_text && (
                <p className="text-xs text-[#888] leading-relaxed">{miniTest.feedback_text}</p>
              )}
            </Card>
          </Section>
        )}

        {/* Useful chunks */}
        {chunksDisplay && (
          <Section label="Useful chunks">
            <Card className="p-4">
              <pre className="text-sm text-[#e5e5e5] leading-relaxed whitespace-pre-wrap font-mono">
                {chunksDisplay}
              </pre>
            </Card>
          </Section>
        )}

        {/* Tomorrow's focus */}
        {log.tomorrow_focus_text && (
          <Section label="Tomorrow's focus">
            <Card className="p-4" accent>
              <p className="text-sm text-[#e5e5e5] leading-relaxed">{log.tomorrow_focus_text}</p>
            </Card>
          </Section>
        )}

        {/* Weak points */}
        {log.weak_point_text && (
          <Section label="Weak points">
            <div className="flex flex-wrap gap-1.5">
              {log.weak_point_text.split(',').map((tag: string) => {
                const t = tag.trim()
                if (!t) return null
                return (
                  <span
                    key={t}
                    className="text-xs px-2 py-0.5 bg-[#fbbf24]/10 text-[#fbbf24] rounded border border-[#fbbf24]/20"
                  >
                    {t}
                  </span>
                )
              })}
            </div>
          </Section>
        )}

        {/* JP note (used for function summary in listening) */}
        {log.jp_note && (
          <Section label="Notes">
            <Card className="p-4">
              <pre className="text-sm text-[#888] leading-relaxed whitespace-pre-wrap">{log.jp_note}</pre>
            </Card>
          </Section>
        )}

        {/* Actions */}
        {(() => {
          const retryParams = new URLSearchParams()
          retryParams.set('skill', session?.skill_type || 'speaking')
          if (session?.mode_type) retryParams.set('mode', session.mode_type)
          if (scenarioType) retryParams.set('scenario', scenarioType)
          const retryTopic = (log.topic || session?.topic || '').slice(0, 500)
          if (retryTopic) retryParams.set('topic', retryTopic)
          const retryHref = `/session/setup?${retryParams.toString()}`

          return (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href={retryHref}
                className="flex items-center justify-center py-2.5 text-sm bg-[#4ade80] text-[#0f0f0f] font-semibold rounded-md hover:bg-[#22c55e] transition-colors"
              >
                Retry same topic
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/session/setup"
                  className="flex items-center justify-center py-2.5 text-sm bg-[#1a1a1a] border border-[#2a2a2a] text-[#888] rounded-md hover:border-[#444] transition-colors"
                >
                  New session
                </Link>
                <Link
                  href="/log"
                  className="flex items-center justify-center py-2.5 text-sm bg-[#1a1a1a] border border-[#2a2a2a] text-[#888] rounded-md hover:border-[#444] transition-colors"
                >
                  All logs
                </Link>
              </div>
            </div>
          )
        })()}
      </div>
    </>
  )
}
