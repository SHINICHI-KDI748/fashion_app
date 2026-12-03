'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { getSpeakingSteps, SPEAKING_STEP_LABELS, SPEAKING_TOTAL_STEPS } from '@/lib/session-config'
import { getSessionCache, setSessionCache, clearSessionCache } from '@/lib/session-cache'
import { aiFetch } from '@/lib/ai-fetch'
import { useVoiceInput } from '@/hooks/useVoiceInput'
import type { Session, SessionStep, SpeakingMode } from '@/lib/types'

interface Props {
  session: Session
}

interface AiData {
  corrected?: string
  diff_notes?: string
  chunks?: Array<{ phrase: string; usage: string; cefr?: string }>
  reproduce_feedback?: string
  reproduce_score?: number
  weak_points?: string[]
}

type SessionError = {
  message: string
  retryable: boolean
  onRetry: (() => void) | null
  onSkip: (() => void) | null
  skipLabel?: string
}

// ============================================================
// エラーバナー（インライン）
// ============================================================

function ErrorBanner({
  error,
  onDismiss,
}: {
  error: SessionError
  onDismiss: () => void
}) {
  return (
    <div className="bg-[#f87171]/8 border border-[#f87171]/25 rounded-md px-4 py-3 flex flex-col gap-2">
      <p className="text-sm text-[#f87171] leading-relaxed">{error.message}</p>
      <div className="flex flex-wrap gap-2">
        {error.retryable && error.onRetry && (
          <button
            onClick={() => { onDismiss(); error.onRetry!() }}
            className="text-xs text-[#f87171] border border-[#f87171]/30 rounded px-3 py-1.5 hover:bg-[#f87171]/10 transition-colors"
          >
            再試行する
          </button>
        )}
        {error.onSkip && (
          <button
            onClick={() => { onDismiss(); error.onSkip!() }}
            className="text-xs text-[#888] border border-[#444] rounded px-3 py-1.5 hover:border-[#666] transition-colors"
          >
            {error.skipLabel ?? 'AIなしで続ける'}
          </button>
        )}
      </div>
      <p className="text-xs text-[#555]">
        問題が続く場合はページをリロードすると直前のステップから再開できます。
      </p>
    </div>
  )
}

// ============================================================
// Word-level diff highlighting
// ============================================================

function diffWords(
  original: string,
  corrected: string
): Array<{ text: string; type: 'same' | 'added' | 'removed' }> {
  const a = original.trim().split(/\s+/).filter(Boolean)
  const b = corrected.trim().split(/\s+/).filter(Boolean)
  const n = a.length
  const m = b.length

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        a[i].toLowerCase() === b[j].toLowerCase()
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const result: Array<{ text: string; type: 'same' | 'added' | 'removed' }> = []
  let i = 0
  let j = 0
  while (i < n || j < m) {
    if (i < n && j < m && a[i].toLowerCase() === b[j].toLowerCase()) {
      result.push({ text: b[j], type: 'same' })
      i++; j++
    } else if (i < n && (j >= m || dp[i + 1][j] >= dp[i][j + 1])) {
      result.push({ text: a[i], type: 'removed' })
      i++
    } else {
      result.push({ text: b[j], type: 'added' })
      j++
    }
  }
  return result
}

function DiffView({ original, corrected }: { original: string; corrected: string }) {
  const tokens = diffWords(original, corrected)
  return (
    <p className="text-sm leading-relaxed">
      {tokens.map((t, idx) => {
        if (t.type === 'same') return <span key={idx} className="text-[#e5e5e5]">{t.text} </span>
        if (t.type === 'added') return (
          <span key={idx} className="text-[#4ade80] bg-[#4ade80]/10 rounded px-0.5 mx-0.5">{t.text}{' '}</span>
        )
        return (
          <span key={idx} className="text-[#f87171] line-through opacity-60 mx-0.5">{t.text}{' '}</span>
        )
      })}
    </p>
  )
}

// ============================================================
// 音声入力ボタン
// ============================================================

function MicButton({
  onTranscript,
  disabled,
}: {
  onTranscript: (text: string) => void
  disabled?: boolean
}) {
  const { isRecording, isSupported, toggleRecording, interimTranscript } = useVoiceInput({
    onTranscript,
    language: 'en-US',
  })

  if (!isSupported) return null

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggleRecording}
        disabled={disabled}
        title={isRecording ? 'Stop recording' : 'Start voice input'}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs border transition-colors ${
          isRecording
            ? 'bg-[#f87171]/10 border-[#f87171]/40 text-[#f87171] animate-pulse'
            : 'bg-[#1a1a1a] border-[#333] text-[#888] hover:border-[#4ade80]/40 hover:text-[#4ade80]'
        } disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="22" />
        </svg>
        {isRecording ? 'Recording…' : 'Voice input'}
      </button>
      {isRecording && interimTranscript && (
        <span className="text-xs text-[#666] italic truncate max-w-[200px]">{interimTranscript}</span>
      )}
    </div>
  )
}

// ============================================================
// マニュアルモード コンポーネント
// ============================================================

const SELF_CHECK_QUESTIONS = [
  '文法的に問題はないか？（動詞の形・冠詞・前置詞など）',
  'もっと自然・簡潔な言い回しはあるか？',
  '伝えたいことが正確に伝わっているか？',
]

function SelfCheckStep({ userText, onNext }: { userText: string; onNext: (notes: string) => void }) {
  const [checks, setChecks] = useState([false, false, false])
  const [notes, setNotes] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#666]">自分のアウトプットを読み返して、以下の観点でチェックしてください。</p>
      <Card className="p-4">
        <p className="text-xs text-[#666] mb-2">あなたのアウトプット</p>
        <p className="text-sm text-[#888] leading-relaxed">{userText}</p>
      </Card>
      <div className="flex flex-col gap-2">
        {SELF_CHECK_QUESTIONS.map((q, i) => (
          <label key={i} className="flex items-start gap-3 cursor-pointer group">
            <input type="checkbox" checked={checks[i]} onChange={(e) => {
              const next = [...checks]; next[i] = e.target.checked; setChecks(next)
            }} className="mt-0.5 w-4 h-4 accent-[#4ade80] shrink-0" />
            <span className="text-sm text-[#888] group-hover:text-[#e5e5e5] transition-colors leading-relaxed">{q}</span>
          </label>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-[#555]">気づいたこと・修正案（任意）</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="例：I think → I believe の方が自然かも..." rows={3}
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none" />
      </div>
      <Button onClick={() => onNext(notes)} size="lg" className="w-full">Next →</Button>
    </div>
  )
}

function MyChunksStep({ onNext }: { onNext: (chunks: string) => void }) {
  const [chunks, setChunks] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-[#666] mb-1">今日の表現の中から、覚えたい chunk を 2〜3 個書き留めてください。</p>
        <p className="text-xs text-[#444]">フレーズ・コロケーション・定型表現など「まとまり」で書くのがコツです。</p>
      </div>
      <textarea value={chunks} onChange={(e) => setChunks(e.target.value)}
        placeholder={'• To be honest, ...\n• That said, ...\n• I would argue that ...'} rows={6} autoFocus
        className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-3 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none leading-relaxed font-mono" />
      <Button onClick={() => onNext(chunks)} disabled={!chunks.trim()} size="lg" className="w-full">Next →</Button>
    </div>
  )
}

function SelfEvalStep({
  reproduceText, originalText, chunks, onFinish,
}: {
  reproduceText: string; originalText: string; chunks: string
  onFinish: (score: number, jpNote: string) => void
}) {
  const items = ['チャンクをひとつ以上使えた', '最初のアウトプットより自然に表現できた', '言いたいことを最後まで書ききれた']
  const [checks, setChecks] = useState([false, false, false])
  const [jpNote, setJpNote] = useState('')
  const score = checks.filter(Boolean).length
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#666]">再産出を振り返って評価してください。</p>
      <div className="grid gap-3">
        <Card className="p-4">
          <p className="text-xs text-[#666] mb-2">最初のアウトプット</p>
          <p className="text-sm text-[#666] leading-relaxed">{originalText}</p>
        </Card>
        <Card className="p-4" accent>
          <p className="text-xs text-[#4ade80] mb-2">再産出</p>
          <p className="text-sm text-[#e5e5e5] leading-relaxed">{reproduceText}</p>
        </Card>
      </div>
      <div className="flex flex-col gap-2 pt-1">
        {items.map((item, i) => (
          <label key={i} className="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" checked={checks[i]} onChange={(e) => {
              const next = [...checks]; next[i] = e.target.checked; setChecks(next)
            }} className="w-4 h-4 accent-[#4ade80]" />
            <span className="text-sm text-[#888] group-hover:text-[#e5e5e5] transition-colors">{item}</span>
          </label>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-[#666]">Self score</span>
        <span className={`text-sm font-semibold ${score === 3 ? 'text-[#4ade80]' : score >= 2 ? 'text-[#fbbf24]' : 'text-[#f87171]'}`}>
          {score}/3
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-[#555]">メモ（日本語OK・任意）</label>
        <textarea value={jpNote} onChange={(e) => setJpNote(e.target.value)}
          placeholder="気づいたこと・次回のフォーカスなど..." rows={2}
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none" />
      </div>
      <Button onClick={() => onFinish(score, jpNote)} size="lg" className="w-full">Save & finish</Button>
    </div>
  )
}

// ============================================================
// メインコンポーネント
// ============================================================

export function SpeakingSession({ session }: Props) {
  const router = useRouter()
  const isAI = session.ai_mode !== false

  const [currentStep, setCurrentStep] = useState(1)
  const [userText, setUserText] = useState('')
  const [reproduceText, setReproduceText] = useState('')
  const [readAloudDone, setReadAloudDone] = useState(false)
  const [aiData, setAiData] = useState<AiData>({})
  const [manualChunks, setManualChunks] = useState('')
  const [linkedListeningChunks, setLinkedListeningChunks] = useState<string | null>(null)
  const [jpNote, setJpNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [aiError, setAiError] = useState<SessionError | null>(null)
  const [skipReproEval, setSkipReproEval] = useState(false)
  const [initDone, setInitDone] = useState(false)
  const [currentRound, setCurrentRound] = useState(1)
  const [prevRoundsChunks, setPrevRoundsChunks] = useState<string>('')

  const steps = getSpeakingSteps(session.topic, session.mode_type as SpeakingMode)

  // ---- DB + localStorage からの復元 ----
  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('session_steps').select('*').eq('session_id', session.id).order('step_number')

      let restoredAiData: AiData = {}
      let restoredUserText = ''
      let restoredReproduceText = ''
      let restoredManualChunks = ''
      let restoredStep = 1

      if (data && data.length > 0) {
        const lastStep = data[data.length - 1]
        const outputStep = data.find((s: SessionStep) => s.step_type === 'user_output')
        const corrStep = data.find((s: SessionStep) => s.step_type === 'correction_display')
        const chunkStep = data.find((s: SessionStep) => s.step_type === 'chunks_display')
        const reproduceStep = data.find((s: SessionStep) => s.step_type === 'reproduce')
        const evalStep = data.find((s: SessionStep) => s.step_type === 'reproduce_evaluation')

        if (outputStep?.user_response) restoredUserText = outputStep.user_response
        if (reproduceStep?.user_response) restoredReproduceText = reproduceStep.user_response

        if (corrStep?.corrected_response) {
          let chunks: Array<{ phrase: string; usage: string }> = []
          try { if (chunkStep?.useful_chunks_text) chunks = JSON.parse(chunkStep.useful_chunks_text) } catch {}
          restoredAiData = {
            corrected: corrStep.corrected_response,
            diff_notes: corrStep.instruction_text,
            chunks,
            reproduce_feedback: evalStep?.corrected_response,
          }
        }
        if (chunkStep?.useful_chunks_text && !isAI) restoredManualChunks = chunkStep.useful_chunks_text
        restoredStep = Math.min(lastStep.step_number + 1, SPEAKING_TOTAL_STEPS)
      }

      const cache = getSessionCache(session.id)
      if (cache) {
        restoredAiData = {
          reproduce_score: cache.aiData?.reproduce_score,
          weak_points: cache.aiData?.weak_points,
          ...restoredAiData,
          reproduce_feedback: restoredAiData.reproduce_feedback ?? cache.aiData?.reproduce_feedback,
        }
        if (!restoredReproduceText && cache.reproduceText) restoredReproduceText = cache.reproduceText
        if (cache.jpNote) setJpNote(cache.jpNote)
        if (cache.linkedListeningChunks) setLinkedListeningChunks(cache.linkedListeningChunks)
      }

      setUserText(restoredUserText)
      setReproduceText(restoredReproduceText)
      setAiData(restoredAiData)
      setManualChunks(restoredManualChunks)
      setCurrentStep(restoredStep)
      setInitDone(true)
    }
    load()
  }, [session.id, isAI])

  // ---- localStorage 自動保存 ----
  useEffect(() => {
    if (!initDone) return
    setSessionCache(session.id, {
      sessionId: session.id, skill: 'speaking', currentStep,
      userText, reproduceText, readAloudDone, manualChunks, jpNote, aiData,
    })
  }, [initDone, currentStep, userText, reproduceText, readAloudDone, manualChunks, jpNote, aiData, session.id])

  const saveStep = useCallback(async (stepNum: number, updates: Partial<SessionStep>) => {
    const supabase = createClient()
    const stepDef = steps[stepNum - 1]
    await supabase.from('session_steps').upsert(
      { session_id: session.id, step_number: stepNum, step_type: stepDef.step_type,
        instruction_text: stepDef.instruction_text.slice(0, 500), ...updates },
      { onConflict: 'session_id,step_number' }
    )
  }, [session.id, steps])

  // ---- AI: Output 送信 ----
  const handleSubmitOutputAI = async () => {
    if (!userText.trim()) return
    setLoading(true)
    setAiError(null)
    setLoadingMsg('Correcting your English...')
    try {
      await saveStep(2, { user_response: userText })

      const correction = await aiFetch<{ corrected: string; diff_notes: string; weak_points: string[] }>(
        '/api/ai/correct',
        { text: userText, topic: session.topic, mode: session.mode_type, scenario_type: session.scenario_type ?? undefined }
      )
      await saveStep(3, {
        corrected_response: correction.corrected,
        instruction_text: correction.diff_notes || steps[2].instruction_text,
      })

      setLoadingMsg('Extracting useful chunks...')
      const chunkData = await aiFetch<{ chunks: Array<{ phrase: string; usage: string }> }>(
        '/api/ai/chunks',
        { corrected: correction.corrected, topic: session.topic, mode: session.mode_type, scenario_type: session.scenario_type ?? undefined }
      )
      await saveStep(4, { useful_chunks_text: JSON.stringify(chunkData.chunks || []) })

      setAiData({
        corrected: correction.corrected,
        diff_notes: correction.diff_notes,
        weak_points: correction.weak_points || [],
        chunks: chunkData.chunks || [],
      })
      setCurrentStep(3)
    } catch (err) {
      const e = err as Error & { retryable?: boolean }
      setAiError({
        message: e.message || 'AI添削に失敗しました。',
        retryable: e.retryable ?? true,
        onRetry: handleSubmitOutputAI,
        onSkip: () => setCurrentStep(3), // aiData.corrected が空 → SelfCheckStep が表示される
        skipLabel: 'Self-checkで続ける',
      })
    } finally {
      setLoading(false)
      setLoadingMsg('')
    }
  }

  // ---- Manual: Output 送信 ----
  const handleSubmitOutputManual = async () => {
    if (!userText.trim()) return
    await saveStep(2, { user_response: userText })
    setCurrentStep(3)
  }

  // ---- AI: Reproduce 評価 ----
  const handleReproduceAI = async () => {
    if (!reproduceText.trim()) return
    setLoading(true)
    setAiError(null)
    setLoadingMsg('Evaluating your response...')
    try {
      await saveStep(6, { user_response: reproduceText })

      const evalData = await aiFetch<{ score: number; feedback: string; weak_points: string[] }>(
        '/api/ai/evaluate',
        { type: 'reproduce', corrected: aiData.corrected, reproduced: reproduceText,
          topic: session.topic, mode: session.mode_type, scenario_type: session.scenario_type ?? undefined }
      )
      await saveStep(7, { corrected_response: evalData.feedback, user_response: reproduceText })

      if (evalData.weak_points?.length) {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          for (const tag of [...(aiData.weak_points || []), ...(evalData.weak_points || [])]) {
            await supabase.rpc('upsert_weak_point', { p_user_id: user.id, p_tag: tag })
          }
        }
      }

      setAiData((prev) => ({ ...prev, reproduce_feedback: evalData.feedback, reproduce_score: evalData.score }))
      setCurrentStep(7)
    } catch (err) {
      const e = err as Error & { retryable?: boolean }
      setAiError({
        message: e.message || '評価に失敗しました。',
        retryable: e.retryable ?? true,
        onRetry: handleReproduceAI,
        onSkip: () => { setSkipReproEval(true); setCurrentStep(7) },
        skipLabel: '自分で評価する',
      })
    } finally {
      setLoading(false)
      setLoadingMsg('')
    }
  }

  // ---- Manual: Finish ----
  const handleManualFinish = async (selfScore: number, note: string) => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: log } = await supabase.from('review_logs').insert({
        session_id: session.id, topic: session.topic,
        scenario_type: session.scenario_type ?? null,
        skill_type: session.skill_type,
        useful_chunks_text: manualChunks, weak_point_text: '',
        tomorrow_focus_text: selfScore === 3 ? 'Great job! Try a new topic next time.' : 'Review your chunks and try reproducing again.',
        jp_note: note || `Self score: ${selfScore}/3`,
      }).select().single()

      await supabase.from('sessions').update({ completed: true }).eq('id', session.id)
      clearSessionCache(session.id)
      router.push(log ? `/log/${log.id}` : '/log')
    } finally {
      setLoading(false)
    }
  }

  const handleGoToTest = () => {
    setSessionCache(session.id, { jpNote })
    router.push(`/session/${session.id}/test`)
  }

  const MAX_ROUNDS = 3
  const handleStartNextRound = () => {
    const newChunks = isAI
      ? (aiData.chunks || []).map((c) => `• ${c.phrase}  —  ${c.usage}`).join('\n')
      : manualChunks
    if (newChunks) {
      setPrevRoundsChunks((prev) =>
        prev ? `${prev}\n\n[Round ${currentRound}]\n${newChunks}` : `[Round ${currentRound}]\n${newChunks}`
      )
    }
    setCurrentRound((r) => r + 1)
    setUserText('')
    setReproduceText('')
    setReadAloudDone(false)
    setAiData({})
    setManualChunks('')
    setSkipReproEval(false)
    setAiError(null)
    setCurrentStep(2)
  }

  const chunksText = isAI
    ? (aiData.chunks || []).map((c) => `${c.phrase}  —  ${c.usage}`).join('\n')
    : manualChunks
  const readAloudText = isAI ? aiData.corrected : userText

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
        <ProgressBar current={currentStep} total={SPEAKING_TOTAL_STEPS} labels={SPEAKING_STEP_LABELS} />
        {currentRound > 1 && (
          <span className="text-xs shrink-0 px-2 py-0.5 rounded border text-[#fbbf24] border-[#fbbf24]/30 bg-[#fbbf24]/5">
            R{currentRound}
          </span>
        )}
        <span className={`text-xs shrink-0 px-2 py-0.5 rounded border ${isAI
          ? 'text-[#4ade80] border-[#4ade80]/30 bg-[#4ade80]/5'
          : 'text-[#e5e5e5] border-[#444] bg-[#1a1a1a]'}`}>
          {isAI ? 'AI' : 'Self'}
        </span>
      </div>

      {/* Step 1: Topic */}
      {currentStep === 1 && (
        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <p className="text-xs text-[#666] uppercase tracking-wider mb-3">Your topic</p>
            <p className="text-[#e5e5e5] text-base leading-relaxed whitespace-pre-wrap">{steps[0].instruction_text}</p>
          </Card>
          {linkedListeningChunks && (
            <Card className="p-4 border-[#2a3a2a]">
              <p className="text-xs text-[#4ade80] mb-2">Suggested chunks from Listening</p>
              <pre className="text-xs text-[#888] leading-relaxed whitespace-pre-wrap font-mono">{linkedListeningChunks}</pre>
              <p className="text-xs text-[#555] mt-2">Try to use these phrases naturally in your response.</p>
            </Card>
          )}
          {prevRoundsChunks && (
            <Card className="p-4 border-[#3a3a1a]">
              <p className="text-xs text-[#fbbf24] mb-2">Chunks from previous rounds — try to use them</p>
              <pre className="text-xs text-[#888] leading-relaxed whitespace-pre-wrap font-mono">{prevRoundsChunks}</pre>
            </Card>
          )}
          {!isAI && <p className="text-xs text-[#555]">Self-check モード：AIなしでフローを回します。</p>}
          <Button onClick={() => setCurrentStep(2)} size="lg" className="w-full">
            {currentRound > 1 ? `Round ${currentRound} — start` : 'Ready — start'}
          </Button>
        </div>
      )}

      {/* Step 2: User Output */}
      {currentStep === 2 && (
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm text-[#666] mb-1">{steps[1].instruction_text}</p>
            <p className="text-xs text-[#444]">Topic: {session.topic}</p>
          </div>
          <textarea value={userText} onChange={(e) => setUserText(e.target.value)}
            placeholder="Write or speak your response here..." rows={5} autoFocus
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-3 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none leading-relaxed" />
          <MicButton onTranscript={(t) => setUserText((prev) => prev ? prev.trimEnd() + ' ' + t : t)} disabled={loading} />
          <Button onClick={isAI ? handleSubmitOutputAI : handleSubmitOutputManual}
            loading={loading} disabled={!userText.trim()} size="lg" className="w-full">Submit</Button>
          {loading && loadingMsg && (
            <p className="text-xs text-[#555] text-center animate-pulse">{loadingMsg} — This may take a few seconds.</p>
          )}
          {aiError && <ErrorBanner error={aiError} onDismiss={() => setAiError(null)} />}
        </div>
      )}

      {/* Step 3: Correction (AI) or Self-check (Manual) */}
      {currentStep === 3 && (
        isAI && aiData.corrected ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-[#666]">{steps[2].instruction_text}</p>
            <div className="flex flex-col gap-3">
              <Card className="p-4">
                <p className="text-xs text-[#666] mb-2">Your output</p>
                <p className="text-sm text-[#888] leading-relaxed">{userText}</p>
              </Card>
              <Card className="p-4" accent>
                <p className="text-xs text-[#4ade80] mb-3">Corrected version — diff highlighted</p>
                <DiffView original={userText} corrected={aiData.corrected} />
              </Card>
              {aiData.diff_notes && (
                <Card className="p-4">
                  <p className="text-xs text-[#666] mb-2">What changed</p>
                  <p className="text-xs text-[#888] leading-relaxed">{aiData.diff_notes}</p>
                </Card>
              )}
            </div>
            <Button onClick={() => setCurrentStep(4)} size="lg" className="w-full">Got it →</Button>
          </div>
        ) : (
          <SelfCheckStep userText={userText} onNext={async (notes) => {
            await saveStep(3, { user_response: notes, corrected_response: userText })
            setCurrentStep(4)
          }} />
        )
      )}

      {/* Step 4: Chunks */}
      {currentStep === 4 && (
        isAI && aiData.chunks ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-[#666]">{steps[3].instruction_text}</p>
            <div className="flex flex-col gap-2">
              {aiData.chunks.map((chunk, i) => (
                <Card key={i} className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm text-[#e5e5e5] font-mono">{chunk.phrase}</p>
                    {chunk.cefr && (
                      <span className={`text-xs px-1.5 py-0.5 rounded border shrink-0 font-mono ${
                        chunk.cefr === 'A1' || chunk.cefr === 'A2'
                          ? 'text-[#60a5fa] border-[#60a5fa]/30 bg-[#60a5fa]/5'
                          : chunk.cefr === 'B1' || chunk.cefr === 'B2'
                          ? 'text-[#4ade80] border-[#4ade80]/30 bg-[#4ade80]/5'
                          : 'text-[#c084fc] border-[#c084fc]/30 bg-[#c084fc]/5'
                      }`}>
                        {chunk.cefr}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#666]">{chunk.usage}</p>
                </Card>
              ))}
            </div>
            {linkedListeningChunks && (
              <Card className="p-4 border-[#2a3a2a]">
                <p className="text-xs text-[#4ade80] mb-2">Chunks from Listening</p>
                <pre className="text-xs text-[#888] leading-relaxed whitespace-pre-wrap font-mono">
                  {linkedListeningChunks}
                </pre>
              </Card>
            )}
            <Button onClick={() => setCurrentStep(5)} size="lg" className="w-full">Got it →</Button>
          </div>
        ) : (
          <MyChunksStep onNext={async (chunks) => {
            setManualChunks(chunks)
            await saveStep(4, { useful_chunks_text: chunks })
            setCurrentStep(5)
          }} />
        )
      )}

      {/* Step 5: Read Aloud */}
      {currentStep === 5 && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[#666]">{steps[4].instruction_text}</p>
          <Card className="p-5" accent>
            <p className="text-xs text-[#4ade80] mb-2">Read this aloud 3x</p>
            <p className="text-[#e5e5e5] leading-relaxed">{readAloudText}</p>
          </Card>
          {chunksText && (
            <Card className="p-4">
              <p className="text-xs text-[#666] mb-2">Chunks to use</p>
              <pre className="text-xs text-[#888] leading-relaxed whitespace-pre-wrap font-mono">{chunksText}</pre>
            </Card>
          )}
          <label className="flex items-center gap-3 cursor-pointer group">
            <input type="checkbox" checked={readAloudDone} onChange={(e) => setReadAloudDone(e.target.checked)}
              className="w-4 h-4 accent-[#4ade80]" />
            <span className="text-sm text-[#888] group-hover:text-[#e5e5e5] transition-colors">Done — I read it 3 times</span>
          </label>
          <Button onClick={() => { setCurrentStep(6); setReproduceText('') }}
            disabled={!readAloudDone} size="lg" className="w-full">Reproduce now →</Button>
        </div>
      )}

      {/* Step 6: Reproduce */}
      {currentStep === 6 && (
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm text-[#666] mb-1">{steps[5].instruction_text}</p>
            <p className="text-xs text-[#444]">Topic: {session.topic}</p>
          </div>
          <textarea value={reproduceText} onChange={(e) => setReproduceText(e.target.value)}
            placeholder="Reproduce without looking..." rows={5} autoFocus
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-3 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none leading-relaxed" />
          <MicButton onTranscript={(t) => setReproduceText((prev) => prev ? prev.trimEnd() + ' ' + t : t)} disabled={loading} />
          <Button onClick={isAI ? handleReproduceAI : () => setCurrentStep(7)}
            loading={loading} disabled={!reproduceText.trim()} size="lg" className="w-full">Submit</Button>
          {loading && loadingMsg && (
            <p className="text-xs text-[#555] text-center animate-pulse">{loadingMsg} — This may take a few seconds.</p>
          )}
          {aiError && <ErrorBanner error={aiError} onDismiss={() => setAiError(null)} />}
        </div>
      )}

      {/* Step 7: Evaluation */}
      {currentStep === 7 && (
        isAI && !skipReproEval ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#666]">Reproduction score</span>
              {aiData.reproduce_score !== undefined && (
                <span className={`text-sm font-semibold ${aiData.reproduce_score >= 4 ? 'text-[#4ade80]' : aiData.reproduce_score >= 3 ? 'text-[#fbbf24]' : 'text-[#f87171]'}`}>
                  {aiData.reproduce_score}/5
                </span>
              )}
            </div>
            {aiData.reproduce_feedback && (
              <Card className="p-4">
                <p className="text-xs text-[#666] mb-2">Feedback</p>
                <p className="text-sm text-[#e5e5e5] leading-relaxed">{aiData.reproduce_feedback}</p>
              </Card>
            )}
            <Card className="p-4">
              <p className="text-xs text-[#666] mb-2">Your reproduction</p>
              <p className="text-sm text-[#888] leading-relaxed">{reproduceText}</p>
            </Card>
            <Card className="p-4" accent>
              <p className="text-xs text-[#4ade80] mb-2">Target</p>
              <p className="text-sm text-[#e5e5e5] leading-relaxed">{aiData.corrected}</p>
            </Card>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555]">メモ（日本語OK・任意）</label>
              <textarea value={jpNote} onChange={(e) => setJpNote(e.target.value)}
                placeholder="気づいたこと・次回のフォーカスなど..." rows={2}
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none" />
            </div>
            <div className="flex flex-col gap-2">
              {currentRound < MAX_ROUNDS && (
                <Button
                  onClick={handleStartNextRound}
                  size="lg"
                  className="w-full !bg-[#1a1a1a] !border-[#fbbf24]/30 !text-[#fbbf24] hover:!border-[#fbbf24]/60"
                >
                  Round {currentRound + 1} — try again with these chunks
                </Button>
              )}
              <Button onClick={handleGoToTest} size="lg" className="w-full">Mini test →</Button>
            </div>
          </div>
        ) : (
          <SelfEvalStep reproduceText={reproduceText} originalText={userText}
            chunks={manualChunks} onFinish={handleManualFinish} />
        )
      )}
    </div>
  )
}
