'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Header } from '@/components/layout/Header'
import { getSessionCache, clearSessionCache } from '@/lib/session-cache'
import { aiFetch } from '@/lib/ai-fetch'

interface Question {
  question: string
  type: 'recall' | 'usage' | 'transform'
}

interface Props {
  params: Promise<{ id: string }>
}

export default function MiniTestPage({ params }: Props) {
  const { id } = use(params)
  const router = useRouter()

  const [session, setSession] = useState<Record<string, string> | null>(null)
  const [corrected, setCorrected] = useState('')
  const [chunks, setChunks] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<string[]>(['', '', ''])
  const [phase, setPhase] = useState<'loading' | 'test' | 'result'>('loading')
  const [result, setResult] = useState<{
    score: number
    passed: boolean
    feedback: string
    per_question: Array<{ question: string; user_answer: string; evaluation: string; score: number }>
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [initError, setInitError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitRetryable, setSubmitRetryable] = useState(true)

  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: sessionData } = await supabase
        .from('sessions')
        .select('*')
        .eq('id', id)
        .single()

      if (!sessionData) return

      setSession(sessionData)

      const { data: steps } = await supabase
        .from('session_steps')
        .select('*')
        .eq('session_id', id)
        .order('step_number')

      const correctionStep = steps?.find((s) => s.step_type === 'correction_display')
      const chunksStep = steps?.find((s) => s.step_type === 'chunks_display')

      const correctedText = correctionStep?.corrected_response || ''
      let chunksText = ''
      try {
        const chunkArr = JSON.parse(chunksStep?.useful_chunks_text || '[]')
        chunksText = chunkArr.map((c: { phrase: string }) => c.phrase).join(', ')
      } catch {}

      setCorrected(correctedText)
      setChunks(chunksText)

      // Generate questions
      try {
        const data = await aiFetch<{ questions: Question[] }>('/api/ai/test', {
          action: 'generate',
          topic: sessionData.topic,
          mode: sessionData.mode_type,
          corrected: correctedText,
          chunks: chunksText,
        })
        setQuestions(data.questions || [])
        setPhase('test')
      } catch (err) {
        const e = err as { message?: string }
        setInitError(e.message || 'テストの生成に失敗しました。')
        setPhase('test')
      }
    }

    init()
  }, [id])

  const handleSubmit = async () => {
    if (answers.some((a) => !a.trim())) return
    setLoading(true)
    setSubmitError(null)

    try {
      const evalResult = await aiFetch<{
        score: number
        passed: boolean
        feedback: string
        per_question: Array<{ question: string; user_answer: string; evaluation: string; score: number }>
      }>('/api/ai/test', {
        action: 'evaluate',
        topic: session?.topic,
        mode: session?.mode_type,
        questions,
        answers,
      })

      // Save to DB
      const supabase = createClient()
      await supabase.from('mini_tests').insert({
        session_id: id,
        score: evalResult.score,
        passed: evalResult.passed,
        feedback_text: evalResult.feedback,
      })

      // Save review log (jp_note を localStorage から取得)
      const jpNoteFromCache = getSessionCache(id)?.jpNote ?? null

      const { data: log } = await supabase
        .from('review_logs')
        .insert({
          session_id: id,
          topic: session?.topic || '',
          scenario_type: session?.scenario_type ?? null,
          skill_type: session?.skill_type ?? null,
          useful_chunks_text: chunks,
          weak_point_text: '',
          tomorrow_focus_text: evalResult.passed
            ? 'Try using today\'s chunks in a new context.'
            : 'Review and redo the session with the same topic.',
          jp_note: jpNoteFromCache,
        })
        .select()
        .single()

      await supabase.from('sessions').update({ completed: true }).eq('id', id)
      clearSessionCache(id)

      setResult(evalResult)
      setPhase('result')

      // Navigate to log after short delay
      setTimeout(() => {
        router.push(log ? `/log/${log.id}` : '/log')
      }, 3000)
    } catch (err) {
      const e = err as { message?: string; retryable?: boolean }
      setSubmitError(e.message || 'AI評価に失敗しました。')
      setSubmitRetryable(e.retryable !== false)
    } finally {
      setLoading(false)
    }
  }

  if (phase === 'loading') {
    return (
      <>
        <Header title="Mini Test" backHref={`/session/${id}`} />
        <div className="max-w-2xl mx-auto px-4 py-16 flex flex-col items-center gap-3">
          <div className="w-5 h-5 border-2 border-[#4ade80] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[#666]">Preparing test...</p>
        </div>
      </>
    )
  }

  return (
    <>
      <Header title="Mini Test" backHref={`/session/${id}`} />
      <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-6">
        {phase === 'test' && (
          <>
            {initError && (
              <div className="rounded-md border border-[#f87171]/30 bg-[#f87171]/5 p-4 flex flex-col gap-2">
                <p className="text-sm text-[#f87171]">{initError}</p>
                <p className="text-xs text-[#555]">ページをリロードすると再試行できます。</p>
              </div>
            )}
            {!initError && (
            <div>
              <p className="text-xs text-[#666] mb-1">3 questions · Answers are checked for quality, not perfection</p>
              <p className="text-xs text-[#444]">Topic: {session?.topic}</p>
            </div>
            )}

            {!initError && questions.map((q, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <span className="text-xs text-[#666] mt-0.5 shrink-0">Q{i + 1}</span>
                  <p className="text-sm text-[#e5e5e5]">{q.question}</p>
                </div>
                <textarea
                  value={answers[i]}
                  onChange={(e) => {
                    const next = [...answers]
                    next[i] = e.target.value
                    setAnswers(next)
                  }}
                  placeholder="Your answer..."
                  rows={3}
                  className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none"
                />
              </div>
            ))}

            {submitError && (
              <div className="rounded-md border border-[#f87171]/30 bg-[#f87171]/5 p-4 flex flex-col gap-2">
                <p className="text-sm text-[#f87171]">{submitError}</p>
                <p className="text-xs text-[#555]">
                  問題が続く場合はページをリロードすると直前の状態から再開できます。
                </p>
                {submitRetryable && (
                  <button
                    onClick={() => { setSubmitError(null); handleSubmit() }}
                    className="self-start text-xs px-3 py-1.5 rounded border border-[#4ade80]/40 text-[#4ade80] hover:bg-[#4ade80]/10 transition-colors"
                  >
                    再試行する
                  </button>
                )}
              </div>
            )}

            {!initError && (
            <Button
              onClick={handleSubmit}
              loading={loading}
              disabled={answers.some((a) => !a.trim())}
              size="lg"
              className="w-full"
            >
              Submit test
            </Button>
            )}
          </>
        )}

        {phase === 'result' && result && (
          <>
            <div className="flex items-center gap-3">
              <span
                className={`text-3xl font-bold ${result.passed ? 'text-[#4ade80]' : 'text-[#f87171]'}`}
              >
                {result.score}/3
              </span>
              <div>
                <p className={`text-sm font-medium ${result.passed ? 'text-[#4ade80]' : 'text-[#f87171]'}`}>
                  {result.passed ? 'Passed' : 'Keep practicing'}
                </p>
                <p className="text-xs text-[#666]">Redirecting to review log...</p>
              </div>
            </div>

            <Card className="p-4">
              <p className="text-xs text-[#666] mb-2">Feedback</p>
              <p className="text-sm text-[#e5e5e5] leading-relaxed">{result.feedback}</p>
            </Card>

            {result.per_question?.map((pq, i) => (
              <Card key={i} className="p-4">
                <p className="text-xs text-[#666] mb-1">Q{i + 1} · {pq.score === 1 ? '✓' : '✗'}</p>
                <p className="text-xs text-[#888] mb-2">{pq.user_answer}</p>
                <p className="text-xs text-[#e5e5e5]">{pq.evaluation}</p>
              </Card>
            ))}

            <Button onClick={() => router.push('/log')} variant="secondary" className="w-full">
              Go to review log
            </Button>
          </>
        )}
      </div>
    </>
  )
}
