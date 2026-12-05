'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import {
  getListeningSteps,
  LISTENING_STEP_LABELS,
  LISTENING_TOTAL_STEPS,
  LISTENING_FUNCTIONS,
} from '@/lib/session-config'
import { getSessionCache, setSessionCache, clearSessionCache } from '@/lib/session-cache'
import { aiFetch } from '@/lib/ai-fetch'
import type { Session, SessionStep, MaterialAnalysis } from '@/lib/types'

interface Props {
  session: Session
}

interface AiData {
  evaluation?: string
  score?: number
  weak_points?: string[]
  tomorrow_focus?: string
  analysis?: MaterialAnalysis
}

type SessionError = {
  message: string
  retryable: boolean
  onRetry: (() => void) | null
  onSkip: (() => void) | null
  skipLabel?: string
}

function ErrorBanner({ error, onDismiss }: { error: SessionError; onDismiss: () => void }) {
  return (
    <div className="rounded-md border border-[#f87171]/30 bg-[#f87171]/5 p-4 flex flex-col gap-3">
      <p className="text-sm text-[#f87171]">{error.message}</p>
      <p className="text-xs text-[#555]">
        問題が続く場合はページをリロードすると直前のステップから再開できます。
      </p>
      <div className="flex flex-wrap gap-2">
        {error.retryable && error.onRetry && (
          <button
            onClick={() => { onDismiss(); error.onRetry!() }}
            className="text-xs px-3 py-1.5 rounded border border-[#4ade80]/40 text-[#4ade80] hover:bg-[#4ade80]/10 transition-colors"
          >
            再試行する
          </button>
        )}
        {error.onSkip && (
          <button
            onClick={() => { onDismiss(); error.onSkip!() }}
            className="text-xs px-3 py-1.5 rounded border border-[#555] text-[#888] hover:bg-[#2a2a2a] transition-colors"
          >
            {error.skipLabel ?? 'スキップ'}
          </button>
        )}
      </div>
    </div>
  )
}

// ============================================================
// マニュアルモード: 自己評価ステップ
// ============================================================

const SUMMARY_SELF_CHECKS = [
  'メイントピックを正確に捉えられた',
  'コミュニケーション機能を少なくとも1つ特定できた',
  '自分が書いたチャンクを要約の中で使えた',
  '80語以上書けた',
]

function SummaryEvalManualStep({
  summary,
  onFinish,
}: {
  summary: string
  onFinish: (score: number, jpNote: string) => void
}) {
  const [checks, setChecks] = useState([false, false, false, false])
  const [jpNote, setJpNote] = useState('')
  const score = checks.filter(Boolean).length

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#666]">要約を自己チェックしてください。</p>

      <Card className="p-4">
        <p className="text-xs text-[#666] mb-2">Your summary</p>
        <p className="text-sm text-[#888] leading-relaxed whitespace-pre-wrap">{summary}</p>
        <p className="text-xs text-[#444] mt-2">{summary.split(/\s+/).filter(Boolean).length} words</p>
      </Card>

      <div className="flex flex-col gap-2">
        {SUMMARY_SELF_CHECKS.map((item, i) => (
          <label key={i} className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={checks[i]}
              onChange={(e) => {
                const next = [...checks]
                next[i] = e.target.checked
                setChecks(next)
              }}
              className="w-4 h-4 accent-[#4ade80]"
            />
            <span className="text-sm text-[#888] group-hover:text-[#e5e5e5] transition-colors">
              {item}
            </span>
          </label>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-[#666]">Self score</span>
        <span className={`text-sm font-semibold ${
          score === 4 ? 'text-[#4ade80]' : score >= 2 ? 'text-[#fbbf24]' : 'text-[#f87171]'
        }`}>
          {score}/4
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-[#555]">メモ（日本語OK・任意）</label>
        <textarea
          value={jpNote}
          onChange={(e) => setJpNote(e.target.value)}
          placeholder="気づいたこと・次回のフォーカスなど..."
          rows={2}
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none"
        />
      </div>

      <Button onClick={() => onFinish(score, jpNote)} size="lg" className="w-full">
        Save & finish
      </Button>
    </div>
  )
}

// ============================================================
// メインコンポーネント
// ============================================================

export function ListeningSession({ session }: Props) {
  const router = useRouter()
  const isAI = session.ai_mode !== false

  const [currentStep, setCurrentStep] = useState(1)
  const [practicingLoading, setPracticingLoading] = useState(false)
  const [topicText, setTopicText] = useState('')
  const [selectedFunctions, setSelectedFunctions] = useState<string[]>([])
  const [functionExamples, setFunctionExamples] = useState<Record<string, string>>({})
  const [chunksText, setChunksText] = useState('')
  const [summaryText, setSummaryText] = useState('')
  const [jpNote, setJpNote] = useState('')
  const [aiData, setAiData] = useState<AiData>({})
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [aiError, setAiError] = useState<SessionError | null>(null)
  const [skipAIEval, setSkipAIEval] = useState(false)
  const [initDone, setInitDone] = useState(false)

  const steps = getListeningSteps(session.topic)

  // ---- Load from DB + fill gaps from localStorage ----
  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('session_steps')
        .select('*')
        .eq('session_id', session.id)
        .order('step_number')

      if (data && data.length > 0) {
        const lastStep = data[data.length - 1]
        const topicStep = data.find((s: SessionStep) => s.step_type === 'topic_write')
        const chunksStep = data.find((s: SessionStep) => s.step_type === 'chunks_extract')
        const summaryStep = data.find((s: SessionStep) => s.step_type === 'summary_write')

        if (topicStep?.user_response) setTopicText(topicStep.user_response)
        if (chunksStep?.user_response) setChunksText(chunksStep.user_response)
        if (summaryStep?.user_response) setSummaryText(summaryStep.user_response)

        const next = Math.min(lastStep.step_number + 1, LISTENING_TOTAL_STEPS)
        setCurrentStep(next)
      }

      // localStorage で DB が持っていない値を補完（selectedFunctions / aiData / jpNote）
      const cache = getSessionCache(session.id)
      if (cache && cache.skill === 'listening') {
        if (cache.selectedFunctions?.length) setSelectedFunctions(cache.selectedFunctions)
        if (Object.keys(cache.functionExamples || {}).length) setFunctionExamples(cache.functionExamples)
        if (cache.aiData && Object.keys(cache.aiData).length) {
          setAiData((prev) => ({ ...cache.aiData, ...prev }))
        }
        if (cache.jpNote) setJpNote(cache.jpNote)
      }

      setInitDone(true)
    }
    load()
  }, [session.id])

  // ---- Save to localStorage whenever state changes ----
  useEffect(() => {
    if (!initDone) return
    setSessionCache(session.id, {
      sessionId: session.id,
      skill: 'listening',
      currentStep,
      topicText,
      selectedFunctions,
      functionExamples,
      chunksText,
      summaryText,
      jpNote,
      aiData,
    })
  }, [initDone, currentStep, topicText, selectedFunctions, functionExamples, chunksText, summaryText, jpNote, aiData, session.id])

  // ---- AI mode: analyze material on load (once) ----
  useEffect(() => {
    if (!initDone || !isAI || aiData.analysis) return
    const analyze = async () => {
      try {
        const result = await aiFetch<MaterialAnalysis>('/api/ai/analyze-material', {
          transcript: session.topic,
          scenario_type: session.scenario_type ?? undefined,
        })
        setAiData((prev) => ({ ...prev, analysis: result }))
      } catch {
        // analysis is optional — silent fail
      }
    }
    analyze()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initDone])

  const saveStep = useCallback(
    async (stepNum: number, updates: Partial<SessionStep>) => {
      const supabase = createClient()
      const stepDef = steps[stepNum - 1]
      await supabase.from('session_steps').upsert(
        {
          session_id: session.id,
          step_number: stepNum,
          step_type: stepDef.step_type,
          instruction_text: stepDef.instruction_text.slice(0, 200),
          ...updates,
        },
        { onConflict: 'session_id,step_number' }
      )
    },
    [session.id, steps]
  )

  const toggleFunction = (key: string) => {
    setSelectedFunctions((prev) =>
      prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key]
    )
  }

  // ---- AI mode: summary 送信 ----
  const handleSummarySubmitAI = useCallback(async () => {
    if (!summaryText.trim()) return
    setLoading(true)
    setLoadingMsg('Evaluating your summary...')
    setAiError(null)
    try {
      await saveStep(5, { user_response: summaryText })

      const evalData = await aiFetch<{
        feedback: string
        score: number
        weak_points?: string[]
        tomorrow_focus?: string
      }>('/api/ai/evaluate', {
        type: 'summary',
        material: session.topic,
        summary: summaryText,
        chunks: chunksText,
        scenario_type: session.scenario_type ?? undefined,
      })

      await saveStep(6, { corrected_response: evalData.feedback, user_response: summaryText })

      if (evalData.weak_points?.length) {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          for (const tag of evalData.weak_points) {
            await supabase.rpc('upsert_weak_point', { p_user_id: user.id, p_tag: tag })
          }
        }
      }

      setAiData({
        evaluation: evalData.feedback,
        score: evalData.score,
        weak_points: evalData.weak_points || [],
        tomorrow_focus: evalData.tomorrow_focus,
      })
      setCurrentStep(6)
    } catch (err) {
      const e = err as { message?: string; retryable?: boolean }
      setAiError({
        message: e.message || 'AI評価に失敗しました。',
        retryable: e.retryable !== false,
        onRetry: handleSummarySubmitAI,
        onSkip: () => {
          setSkipAIEval(true)
          setCurrentStep(6)
        },
        skipLabel: '自分で評価する',
      })
    } finally {
      setLoading(false)
      setLoadingMsg('')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summaryText, chunksText, session.topic, saveStep])

  const finishSession = async (opts: {
    chunksText: string
    weakPoints: string
    tomorrowFocus: string
    jpNote?: string
  }) => {
    setLoading(true)
    try {
      const supabase = createClient()

      const { data: log } = await supabase
        .from('review_logs')
        .insert({
          session_id: session.id,
          topic: session.topic.slice(0, 200),
          scenario_type: session.scenario_type ?? null,
          skill_type: session.skill_type,
          useful_chunks_text: opts.chunksText,
          weak_point_text: opts.weakPoints,
          tomorrow_focus_text: opts.tomorrowFocus,
          jp_note: opts.jpNote ?? null,
        })
        .select()
        .single()

      await supabase.from('sessions').update({ completed: true }).eq('id', session.id)
      clearSessionCache(session.id)
      router.push(log ? `/log/${log.id}` : '/log')
    } finally {
      setLoading(false)
    }
  }

  const handlePractiseSpeaking = async (finishOpts: {
    chunksText: string
    weakPoints: string
    tomorrowFocus: string
    jpNote?: string
  }) => {
    setPracticingLoading(true)
    try {
      const supabase = createClient()

      // 1. finish the listening session
      const { data: log } = await supabase
        .from('review_logs')
        .insert({
          session_id: session.id,
          topic: session.topic.slice(0, 200),
          scenario_type: session.scenario_type ?? null,
          skill_type: session.skill_type,
          useful_chunks_text: finishOpts.chunksText,
          weak_point_text: finishOpts.weakPoints,
          tomorrow_focus_text: finishOpts.tomorrowFocus,
          jp_note: finishOpts.jpNote ?? null,
        })
        .select()
        .single()

      await supabase.from('sessions').update({ completed: true }).eq('id', session.id)
      clearSessionCache(session.id)

      // 2. generate speaking task
      let speakingTask = `Using the chunks you extracted, practice speaking about the same topic: "${session.topic.slice(0, 80)}". Use at least 2 phrases naturally in 3–5 sentences.`
      try {
        const taskData = await aiFetch<{ task: string }>('/api/ai/generate-speaking-task', {
          chunks: finishOpts.chunksText,
          scenario_type: session.scenario_type ?? undefined,
          material_topic: session.topic.slice(0, 100),
        })
        if (taskData.task) speakingTask = taskData.task
      } catch {
        // use default task on failure
      }

      // 3. create new speaking session
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const { data: newSession, error: newSessionError } = await supabase
        .from('sessions')
        .insert({
          user_id: user.id,
          skill_type: 'speaking',
          mode_type: session.scenario_type === 'small_talk' ? 'small_talk'
            : session.scenario_type === 'business_meeting' ? 'meeting'
            : 'opinion',
          scenario_type: session.scenario_type ?? null,
          topic: speakingTask,
          ai_mode: session.ai_mode,
          completed: false,
        })
        .select()
        .single()

      if (newSessionError || !newSession) {
        router.push(log ? `/log/${log.id}` : '/log')
        return
      }

      // 4. store listening chunks in localStorage for the new session
      setSessionCache(newSession.id, {
        sessionId: newSession.id,
        skill: 'speaking',
        currentStep: 1,
        linkedListeningChunks: finishOpts.chunksText,
      } as Parameters<typeof setSessionCache>[1])

      router.push(`/session/${newSession.id}`)
    } finally {
      setPracticingLoading(false)
    }
  }

  if (!initDone) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-[#4ade80] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <ProgressBar
          current={currentStep}
          total={LISTENING_TOTAL_STEPS}
          labels={LISTENING_STEP_LABELS}
        />
        <span className={`text-xs shrink-0 px-2 py-0.5 rounded border ${
          isAI
            ? 'text-[#4ade80] border-[#4ade80]/30 bg-[#4ade80]/5'
            : 'text-[#e5e5e5] border-[#444] bg-[#1a1a1a]'
        }`}>
          {isAI ? 'AI' : 'Self'}
        </span>
      </div>

      {/* Step 1: Material */}
      {currentStep === 1 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#666] uppercase tracking-wider">Listening material</p>
            {session.youtube_url && (
              <a
                href={session.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#4ade80] hover:text-[#22c55e] transition-colors"
              >
                YouTube →
              </a>
            )}
          </div>
          <Card className="p-5">
            <pre className="text-sm text-[#e5e5e5] leading-relaxed whitespace-pre-wrap font-sans">
              {session.topic}
            </pre>
          </Card>
          <p className="text-xs text-[#444]">
            読み込んでください：誰が・何について・どんな機能（提案・懸念など）を使っているか。
          </p>

          {/* AI analysis hints */}
          {isAI && aiData.analysis && (
            <Card className="p-4 border-[#2a3a2a]">
              <p className="text-xs text-[#4ade80] uppercase tracking-wider mb-3">AI Analysis</p>
              <p className="text-xs text-[#888] mb-3 leading-relaxed">{aiData.analysis.topic_summary}</p>

              {aiData.analysis.listening_points.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-[#555] mb-1.5">Listening focus:</p>
                  <ul className="flex flex-col gap-1">
                    {aiData.analysis.listening_points.map((pt, i) => (
                      <li key={i} className="text-xs text-[#666] pl-3 border-l border-[#2a2a2a]">{pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {aiData.analysis.key_chunks.length > 0 && (
                <div>
                  <p className="text-xs text-[#555] mb-1.5">Key chunks to notice:</p>
                  <div className="flex flex-col gap-1.5">
                    {aiData.analysis.key_chunks.map((c, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-xs text-[#7dd3a8] font-mono shrink-0">"{c.phrase}"</span>
                        <span className="text-xs text-[#444]">— {c.usage}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

          {isAI && !aiData.analysis && (
            <p className="text-xs text-[#444] animate-pulse">Analyzing material...</p>
          )}

          <Button
            onClick={() => { saveStep(1, {}); setCurrentStep(2) }}
            size="lg"
            className="w-full"
          >
            Done reading →
          </Button>
        </div>
      )}

      {/* Step 2: Topic Write */}
      {currentStep === 2 && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#666]">{steps[1].instruction_text}</p>
          <textarea
            value={topicText}
            onChange={(e) => setTopicText(e.target.value)}
            placeholder="The main topic is..."
            rows={3}
            autoFocus
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-3 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none leading-relaxed"
          />
          <Button
            onClick={async () => {
              await saveStep(2, { user_response: topicText })
              setCurrentStep(3)
            }}
            disabled={!topicText.trim()}
            size="lg"
            className="w-full"
          >
            Next →
          </Button>
        </div>
      )}

      {/* Step 3: Function Identify */}
      {currentStep === 3 && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#666]">{steps[2].instruction_text}</p>
          <div className="flex flex-col gap-2">
            {LISTENING_FUNCTIONS.map((fn) => (
              <div key={fn.key} className="flex flex-col gap-1.5">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedFunctions.includes(fn.key)}
                    onChange={() => toggleFunction(fn.key)}
                    className="w-4 h-4 accent-[#4ade80]"
                  />
                  <div>
                    <span className="text-sm text-[#e5e5e5]">{fn.label}</span>
                    <span className="text-xs text-[#444] ml-2">{fn.example}</span>
                  </div>
                </label>
                {selectedFunctions.includes(fn.key) && (
                  <input
                    type="text"
                    placeholder="素材から抜き出したフレーズ..."
                    value={functionExamples[fn.key] || ''}
                    onChange={(e) =>
                      setFunctionExamples((prev) => ({ ...prev, [fn.key]: e.target.value }))
                    }
                    className="ml-7 bg-[#1a1a1a] border border-[#2a2a2a] rounded px-3 py-1.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50"
                  />
                )}
              </div>
            ))}
          </div>
          <Button
            onClick={async () => {
              const summary = selectedFunctions
                .map((f) => `${f}: ${functionExamples[f] || ''}`)
                .join(' | ')
              await saveStep(3, { user_response: summary })
              setCurrentStep(4)
            }}
            disabled={selectedFunctions.length === 0}
            size="lg"
            className="w-full"
          >
            Next →
          </Button>
        </div>
      )}

      {/* Step 4: Chunks Extract */}
      {currentStep === 4 && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#666]">{steps[3].instruction_text}</p>
          <textarea
            value={chunksText}
            onChange={(e) => setChunksText(e.target.value)}
            placeholder={'• "I\'m worried that..."\n• "Why don\'t we..."\n• "Let me think about that..."'}
            rows={7}
            autoFocus
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-3 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none leading-relaxed font-mono"
          />
          <Button
            onClick={async () => {
              await saveStep(4, { useful_chunks_text: chunksText })
              setCurrentStep(5)
            }}
            disabled={!chunksText.trim()}
            size="lg"
            className="w-full"
          >
            Next →
          </Button>
        </div>
      )}

      {/* Step 5: Summary Write */}
      {currentStep === 5 && (
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm text-[#666] mb-1">{steps[4].instruction_text}</p>
            <p className="text-xs text-[#444]">Target: 80–120 words</p>
          </div>
          <textarea
            value={summaryText}
            onChange={(e) => setSummaryText(e.target.value)}
            placeholder="Write your summary here..."
            rows={7}
            autoFocus
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-3 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none leading-relaxed"
          />
          <div className="text-xs text-[#444] text-right">
            {summaryText.split(/\s+/).filter(Boolean).length} words
          </div>
          {loading && loadingMsg && (
            <p className="text-xs text-[#555] text-center animate-pulse">
              {loadingMsg} — This may take a few seconds.
            </p>
          )}
          {aiError && <ErrorBanner error={aiError} onDismiss={() => setAiError(null)} />}
          <Button
            onClick={isAI ? handleSummarySubmitAI : () => {
              saveStep(5, { user_response: summaryText })
              setCurrentStep(6)
            }}
            loading={loading}
            disabled={!summaryText.trim()}
            size="lg"
            className="w-full"
          >
            Submit
          </Button>
        </div>
      )}

      {/* Step 6: Evaluation (AI) or Self-eval (Manual or fallback) */}
      {currentStep === 6 && (
        isAI && !skipAIEval ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#666]">Summary score</span>
              {aiData.score !== undefined && (
                <span className={`text-sm font-semibold ${
                  aiData.score >= 4 ? 'text-[#4ade80]'
                  : aiData.score >= 3 ? 'text-[#fbbf24]'
                  : 'text-[#f87171]'
                }`}>
                  {aiData.score}/5
                </span>
              )}
            </div>

            {aiData.evaluation && (
              <Card className="p-4" accent>
                <p className="text-xs text-[#4ade80] mb-2">Feedback</p>
                <p className="text-sm text-[#e5e5e5] leading-relaxed">{aiData.evaluation}</p>
              </Card>
            )}

            {aiData.tomorrow_focus && (
              <Card className="p-4">
                <p className="text-xs text-[#666] mb-2">Tomorrow's focus</p>
                <p className="text-sm text-[#e5e5e5] leading-relaxed">{aiData.tomorrow_focus}</p>
              </Card>
            )}

            {aiData.weak_points && aiData.weak_points.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {aiData.weak_points.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-0.5 bg-[#fbbf24]/10 text-[#fbbf24] rounded border border-[#fbbf24]/20">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555]">メモ（日本語OK・任意）</label>
              <textarea
                value={jpNote}
                onChange={(e) => setJpNote(e.target.value)}
                placeholder="気づいたこと・次回のフォーカスなど..."
                rows={2}
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              {chunksText.trim() && (
                <Button
                  onClick={() =>
                    handlePractiseSpeaking({
                      chunksText,
                      weakPoints: aiData.weak_points?.join(', ') || '',
                      tomorrowFocus: aiData.tomorrow_focus || '',
                      jpNote: jpNote || undefined,
                    })
                  }
                  loading={practicingLoading}
                  size="lg"
                  className="w-full bg-[#4ade80]/10 border-[#4ade80]/40 text-[#4ade80] hover:bg-[#4ade80]/20"
                >
                  Practice speaking with these chunks →
                </Button>
              )}
              <Button
                onClick={() =>
                  finishSession({
                    chunksText,
                    weakPoints: aiData.weak_points?.join(', ') || '',
                    tomorrowFocus: aiData.tomorrow_focus || '',
                    jpNote: jpNote || undefined,
                  })
                }
                loading={loading}
                size="lg"
                variant="secondary"
                className="w-full"
              >
                Save & finish
              </Button>
            </div>
          </div>
        ) : (
          <SummaryEvalManualStep
            summary={summaryText}
            onFinish={(score, note) =>
              finishSession({
                chunksText,
                weakPoints: '',
                tomorrowFocus:
                  score >= 3
                    ? 'Good job! Try a harder topic next time.'
                    : 'Review the functions you identified and try summarizing again.',
                jpNote: note || `Self score: ${score}/4`,
              })
            }
          />
        )
      )}
    </div>
  )
}
