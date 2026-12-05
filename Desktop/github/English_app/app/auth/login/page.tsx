'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Mode = 'signin' | 'signup'

// Supabase の生エラーを人間向けに変換
function translateError(msg: string): { text: string; hint?: string } {
  const m = msg.toLowerCase()
  if (m.includes('invalid api key') || m.includes('apikey')) {
    return {
      text: 'Supabase の API キーが正しく設定されていません。',
      hint: '.env.local の NEXT_PUBLIC_SUPABASE_ANON_KEY を確認してください。',
    }
  }
  if (m.includes('invalid login credentials') || m.includes('invalid email or password')) {
    return { text: 'メールアドレスまたはパスワードが間違っています。' }
  }
  if (m.includes('email not confirmed')) {
    return {
      text: 'メールアドレスが未確認です。',
      hint: '届いている確認メールのリンクをクリックしてからサインインしてください。',
    }
  }
  if (m.includes('user already registered')) {
    return {
      text: 'このメールアドレスはすでに登録されています。',
      hint: 'Sign in タブからログインしてください。',
    }
  }
  if (m.includes('password should be at least')) {
    return { text: 'パスワードは6文字以上で設定してください。' }
  }
  if (m.includes('unable to validate email address')) {
    return { text: 'メールアドレスの形式が正しくありません。' }
  }
  return { text: msg }
}

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<{ text: string; hint?: string } | null>(null)
  const [done, setDone] = useState('')

  const switchMode = (next: Mode) => {
    setMode(next)
    setError(null)
    setDone('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setDone('')

    const supabase = createClient()

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name: name.trim() || email.split('@')[0] } },
      })
      if (error) {
        setError(translateError(error.message))
      } else if (data.session) {
        // メール確認オフ → 即ログイン済み
        router.push('/')
        router.refresh()
      } else {
        // メール確認オン → 確認待ち
        setDone('確認メールを送信しました。届いていない場合は迷惑メールフォルダも確認してください。')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(translateError(error.message))
      } else {
        router.push('/')
        router.refresh()
      }
    }

    setLoading(false)
  }

  const isSignUp = mode === 'signup'

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-[#0f0f0f]">
      <div className="w-full max-w-sm">

        {/* App name */}
        <p className="text-xs text-[#444] text-center mb-8 tracking-widest uppercase">
          English Practice
        </p>

        {/* Tab switcher */}
        <div className="flex bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-1 mb-6">
          <button
            onClick={() => switchMode('signin')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'signin'
                ? 'bg-[#0f0f0f] text-[#e5e5e5] shadow-sm'
                : 'text-[#555] hover:text-[#888]'
            }`}
          >
            Sign in
          </button>
          <button
            onClick={() => switchMode('signup')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'signup'
                ? 'bg-[#0f0f0f] text-[#4ade80] shadow-sm'
                : 'text-[#555] hover:text-[#888]'
            }`}
          >
            Create account
          </button>
        </div>

        {/* Header per mode */}
        <div className="mb-6">
          {isSignUp ? (
            <>
              <h1 className="text-lg font-semibold text-[#e5e5e5] mb-0.5">
                アカウントを作成
              </h1>
              <p className="text-xs text-[#555]">
                無料で始められます。設定は1分で完了します。
              </p>
            </>
          ) : (
            <>
              <h1 className="text-lg font-semibold text-[#e5e5e5] mb-0.5">
                おかえりなさい
              </h1>
              <p className="text-xs text-[#555]">
                アカウントにサインインして学習を再開します。
              </p>
            </>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {isSignUp && (
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[#555]">お名前（任意）</label>
              <input
                type="text"
                placeholder="Taro"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#333] focus:outline-none focus:border-[#4ade80]/40 transition-colors"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs text-[#555]">メールアドレス</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#333] focus:outline-none focus:border-[#4ade80]/40 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-[#555]">
              パスワード{isSignUp && <span className="text-[#444] ml-1">（6文字以上）</span>}
            </label>
            <input
              type="password"
              placeholder={isSignUp ? '••••••••' : '••••••••'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2.5 text-sm text-[#e5e5e5] placeholder:text-[#333] focus:outline-none focus:border-[#4ade80]/40 transition-colors"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-[#f87171]/8 border border-[#f87171]/25 rounded-md px-3 py-2.5">
              <p className="text-xs text-[#f87171] leading-relaxed">{error.text}</p>
              {error.hint && (
                <p className="text-xs text-[#f87171]/60 mt-1 leading-relaxed">{error.hint}</p>
              )}
            </div>
          )}

          {/* Success */}
          {done && (
            <div className="bg-[#4ade80]/8 border border-[#4ade80]/25 rounded-md px-3 py-2.5">
              <p className="text-xs text-[#4ade80] leading-relaxed">{done}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`
              w-full mt-1 py-2.5 rounded-md text-sm font-semibold transition-colors
              flex items-center justify-center gap-2
              disabled:opacity-50 disabled:cursor-not-allowed
              ${isSignUp
                ? 'bg-[#4ade80] text-[#0f0f0f] hover:bg-[#22c55e]'
                : 'bg-[#e5e5e5] text-[#0f0f0f] hover:bg-white'
              }
            `}
          >
            {loading && (
              <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            )}
            {isSignUp ? 'アカウントを作成する' : 'サインイン'}
          </button>
        </form>

        {/* Divider hint */}
        <p className="text-xs text-[#333] text-center mt-6">
          {isSignUp
            ? 'すでにアカウントをお持ちの場合は「Sign in」タブへ'
            : 'はじめての方は「Create account」タブへ'}
        </p>

      </div>
    </main>
  )
}
