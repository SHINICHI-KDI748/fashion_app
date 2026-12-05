// lib/ai-error.ts
// サーバーサイド（API Routes）用 Anthropic エラーハンドラー
import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'

// Strip markdown code fences from AI JSON responses (Claude sometimes wraps JSON in ```json...```)
export function parseAIJson(text: string): unknown {
  const stripped = text.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/, '').trim()
  return JSON.parse(stripped)
}

export function handleAnthropicError(err: unknown, route: string): NextResponse {
  console.error(`[ai/${route}]`, err instanceof Error ? err.message : err)

  if (err instanceof Anthropic.RateLimitError) {
    return NextResponse.json(
      {
        error: 'AIが混み合っています。数秒後に再試行してください。',
        code: 'RATE_LIMIT',
        retryable: true,
      },
      { status: 429 }
    )
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return NextResponse.json(
      {
        error: 'AI設定エラーです。ANTHROPIC_API_KEY を確認してください。',
        code: 'AUTH',
        retryable: false,
      },
      { status: 500 }
    )
  }
  if (
    err instanceof Anthropic.APIConnectionTimeoutError ||
    err instanceof Anthropic.APIConnectionError
  ) {
    return NextResponse.json(
      {
        error: 'AIへの接続がタイムアウトしました。再試行してください。',
        code: 'TIMEOUT',
        retryable: true,
      },
      { status: 504 }
    )
  }
  if (err instanceof Anthropic.InternalServerError) {
    return NextResponse.json(
      {
        error: 'AIサービスが一時的に利用できません。しばらく待ってから再試行してください。',
        code: 'SERVER_ERROR',
        retryable: true,
      },
      { status: 503 }
    )
  }
  return NextResponse.json(
    {
      error: 'AIサービスエラーです。再試行してください。',
      code: 'UNKNOWN',
      retryable: true,
    },
    { status: 500 }
  )
}
