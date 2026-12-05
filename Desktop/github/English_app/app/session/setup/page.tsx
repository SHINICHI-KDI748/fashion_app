'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Header } from '@/components/layout/Header'
import { TOPIC_SUGGESTIONS, SCENARIOS } from '@/lib/session-config'
import { aiFetch } from '@/lib/ai-fetch'
import type { SkillType, SpeakingMode, ScenarioType } from '@/lib/types'

// PGRST205 など DB エラーを人間向けに変換
function translateDbError(code: string, message: string): string {
  if (code === 'PGRST205' || code === '42P01' || message.includes('schema cache')) {
    return 'DBテーブルが見つかりません。Supabase の SQL Editor で supabase/schema.sql を実行してください。'
  }
  if (code === '23503') {
    return 'ユーザープロファイルの作成に失敗しました。ページを再読み込みして再度お試しください。'
  }
  if (code === '42501') {
    return 'アクセス権限エラーです。一度ログアウトして再ログインしてください。'
  }
  return `DB error: ${message} (code: ${code})`
}

function SetupForm() {
  const router = useRouter()
  const params = useSearchParams()
  const defaultSkill = (params.get('skill') as SkillType) || 'speaking'
  const defaultMode = (params.get('mode') as SpeakingMode) || 'opinion'
  const defaultTopic = params.get('topic') || ''
  const defaultScenario = (params.get('scenario') as ScenarioType) || null

  const [skill, setSkill] = useState<SkillType>(defaultSkill)
  const [mode, setMode] = useState<SpeakingMode>(defaultMode)
  const [scenario, setScenario] = useState<ScenarioType | null>(defaultScenario)
  const [topic, setTopic] = useState(defaultTopic)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [transcript, setTranscript] = useState('')
  const [examTrack, setExamTrack] = useState('')
  const [aiMode, setAiMode] = useState(true)          // true = AI あり / false = 自己チェック
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState('')

  // サーバー側で ANTHROPIC_API_KEY が設定されているか確認
  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((d) => {
        setAiAvailable(d.available)
        if (!d.available) setAiMode(false) // キーなしなら自動でマニュアルへ
      })
      .catch(() => {
        setAiAvailable(false)
        setAiMode(false)
      })
  }, [])

  useEffect(() => {
    setTopic('')
    setTranscript('')
    setYoutubeUrl('')
  }, [skill, mode])

  const suggestions =
    skill === 'speaking'
      ? TOPIC_SUGGESTIONS.speaking[mode] || []
      : TOPIC_SUGGESTIONS.listening[''] || []

  const handleGenerate = async () => {
    if (!topic.trim()) return
    setGenerating(true)
    setGenError('')
    try {
      const data = await aiFetch<{ material: string }>('/api/ai/material', { topic })
      if (data.material) setTopic(data.material)
    } catch (err) {
      const e = err as { message?: string }
      setGenError(e.message || '素材の生成に失敗しました。しばらくしてから再試行してください。')
    } finally {
      setGenerating(false)
    }
  }

  // listeningのとき、transcriptがあればそれを使い、なければtopicを使う
  const effectiveMaterial = skill === 'listening'
    ? (transcript.trim() || topic.trim())
    : topic.trim()

  const canStart = effectiveMaterial.length > 0

  const handleStart = async () => {
    if (!canStart) return
    setLoading(true)
    setError('')

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      // public.users にプロファイルがない場合（トリガー未発火）に備えて upsert
      const { error: profileError } = await supabase
        .from('users')
        .upsert(
          {
            id: user.id,
            email: user.email ?? '',
            name: user.user_metadata?.name ?? user.email?.split('@')[0] ?? '',
          },
          { onConflict: 'id', ignoreDuplicates: true }
        )
      if (profileError) {
        console.warn('Profile upsert warning:', profileError.message)
      }

      const { data: session, error: sessionError } = await supabase
        .from('sessions')
        .insert({
          user_id: user.id,
          skill_type: skill,
          mode_type: skill === 'speaking' ? mode : null,
          scenario_type: scenario,
          youtube_url: skill === 'listening' && youtubeUrl.trim() ? youtubeUrl.trim() : null,
          topic: effectiveMaterial,
          exam_track: examTrack.trim() || null,
          ai_mode: aiMode,
          completed: false,
        })
        .select()
        .single()

      if (sessionError) throw new Error(translateDbError(sessionError.code, sessionError.message))

      router.push(`/session/${session.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create session')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-8">

      {/* AI モード選択 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-[#666] uppercase tracking-wider">Assist mode</label>
          {aiAvailable === false && (
            <span className="text-xs text-[#fbbf24]">ANTHROPIC_API_KEY 未設定</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => aiMode !== true && aiAvailable && setAiMode(true)}
            disabled={!aiAvailable}
            className={`flex flex-col items-start px-4 py-3 rounded-md border text-left transition-colors ${
              aiMode
                ? 'bg-[#4ade80]/10 border-[#4ade80]/40'
                : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#444]'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <span className={`text-sm font-medium ${aiMode ? 'text-[#4ade80]' : 'text-[#888]'}`}>
              AI assist
            </span>
            <span className="text-xs text-[#555] mt-0.5">添削・採点を自動化</span>
          </button>
          <button
            onClick={() => setAiMode(false)}
            className={`flex flex-col items-start px-4 py-3 rounded-md border text-left transition-colors ${
              !aiMode
                ? 'bg-[#e5e5e5]/10 border-[#e5e5e5]/30'
                : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#444]'
            }`}
          >
            <span className={`text-sm font-medium ${!aiMode ? 'text-[#e5e5e5]' : 'text-[#888]'}`}>
              Self-check
            </span>
            <span className="text-xs text-[#555] mt-0.5">自己チェック・無料</span>
          </button>
        </div>
        {aiMode && aiAvailable && (
          <p className="text-xs text-[#444]">
            Claude API を使用します（1セッション約 $0.01〜0.03）
          </p>
        )}
        {!aiMode && (
          <p className="text-xs text-[#444]">
            AI なしで学習フローを回します。自分で気づき・修正・チャンクを記録します。
          </p>
        )}
      </div>

      {/* Scenario selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-[#666] uppercase tracking-wider">Scenario (optional)</label>
        <div className="grid grid-cols-2 gap-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.value}
              onClick={() => setScenario(scenario === s.value ? null : s.value)}
              className={`flex flex-col items-start px-3 py-2.5 rounded-md border text-left transition-colors ${
                scenario === s.value
                  ? 'bg-[#4ade80]/10 border-[#4ade80]/40'
                  : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#444]'
              }`}
            >
              <span className={`text-xs font-medium ${scenario === s.value ? 'text-[#4ade80]' : 'text-[#888]'}`}>
                {s.label}
              </span>
              <span className="text-[10px] text-[#555] mt-0.5 leading-relaxed">{s.description}</span>
            </button>
          ))}
        </div>
        {scenario && (
          <p className="text-xs text-[#555]">
            Selected: <span className="text-[#4ade80]">{SCENARIOS.find(s => s.value === scenario)?.label}</span>
            {' '}— <button onClick={() => setScenario(null)} className="text-[#666] hover:text-[#888] underline">clear</button>
          </p>
        )}
      </div>

      {/* Skill selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-[#666] uppercase tracking-wider">Skill</label>
        <div className="grid grid-cols-2 gap-2">
          {(['speaking', 'listening'] as SkillType[]).map((s) => (
            <button
              key={s}
              onClick={() => setSkill(s)}
              className={`py-2.5 rounded-md text-sm border transition-colors capitalize ${
                skill === s
                  ? 'bg-[#4ade80]/10 border-[#4ade80]/40 text-[#4ade80]'
                  : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#888] hover:border-[#444]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Mode selector (speaking only) */}
      {skill === 'speaking' && (
        <div className="flex flex-col gap-2">
          <label className="text-xs text-[#666] uppercase tracking-wider">Mode</label>
          <div className="grid grid-cols-2 gap-2">
            {(['opinion', 'small_talk', 'meeting', 'story'] as SpeakingMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`py-2.5 rounded-md text-sm border transition-colors ${
                  mode === m
                    ? 'bg-[#4ade80]/10 border-[#4ade80]/40 text-[#4ade80]'
                    : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#888] hover:border-[#444]'
                }`}
              >
                {m.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Topic / Transcript input */}
      {skill === 'listening' ? (
        <div className="flex flex-col gap-4">
          {/* Transcript section */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-[#666] uppercase tracking-wider">Transcript (required)</label>
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="YouTube動画のスクリプトや英文テキストをここに貼り付けてください..."
              rows={7}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none"
            />
            {transcript.trim() && (
              <p className="text-xs text-[#555]">{transcript.trim().split(/\s+/).length} words</p>
            )}
          </div>

          {/* YouTube URL (optional) */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-[#666] uppercase tracking-wider">YouTube URL (optional)</label>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50"
            />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t border-[#2a2a2a]" />
            <span className="text-xs text-[#444]">or generate from topic</span>
            <div className="flex-1 border-t border-[#2a2a2a]" />
          </div>

          {/* Generate from topic (fallback) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-[#555] uppercase tracking-wider">Topic → Generate material</label>
              {topic.trim() && aiAvailable && !transcript.trim() && (
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="text-xs text-[#4ade80] hover:text-[#22c55e] disabled:opacity-50 transition-colors"
                >
                  {generating ? 'Generating...' : 'Generate material'}
                </button>
              )}
            </div>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={transcript.trim() ? '(transcriptが優先されます)' : 'トピックを入力して "Generate material" を押す...'}
              rows={2}
              disabled={!!transcript.trim()}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none disabled:opacity-40"
            />
            {genError && (
              <p className="text-xs text-[#f87171] mt-1">{genError}</p>
            )}
            {!transcript.trim() && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setTopic(s)}
                    className="text-xs px-2.5 py-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded text-[#666] hover:text-[#e5e5e5] hover:border-[#444] transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label className="text-xs text-[#666] uppercase tracking-wider">Topic</label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="トピックを入力または下から選択..."
            rows={2}
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50 resize-none"
          />
          <div className="flex flex-wrap gap-1.5 mt-1">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => setTopic(s)}
                className="text-xs px-2.5 py-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded text-[#666] hover:text-[#e5e5e5] hover:border-[#444] transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Exam track (optional) */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-[#666] uppercase tracking-wider">Exam track (optional)</label>
        <input
          type="text"
          value={examTrack}
          onChange={(e) => setExamTrack(e.target.value)}
          placeholder="e.g. TOEIC, IELTS, TOEFL..."
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#444] focus:outline-none focus:border-[#4ade80]/50"
        />
      </div>

      {/* エラー表示 */}
      {error && (
        <div className="bg-[#f87171]/8 border border-[#f87171]/25 rounded-md px-3 py-3">
          <p className="text-xs text-[#f87171] leading-relaxed">{error}</p>
          {error.includes('schema.sql') && (
            <p className="text-xs text-[#f87171]/60 mt-2 leading-relaxed">
              Supabase Dashboard → SQL Editor → supabase/schema.sql の内容を貼り付けて実行してください。
            </p>
          )}
        </div>
      )}

      <Button
        onClick={handleStart}
        loading={loading}
        disabled={!canStart}
        size="lg"
        className="w-full"
      >
        Start session
      </Button>
    </div>
  )
}

export default function SessionSetupPage() {
  return (
    <>
      <Header title="New Session" backHref="/" />
      <Suspense>
        <SetupForm />
      </Suspense>
    </>
  )
}
