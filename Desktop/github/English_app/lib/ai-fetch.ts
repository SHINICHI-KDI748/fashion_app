// lib/ai-fetch.ts
// クライアントサイド用 AI API fetch ラッパー
// - 35秒タイムアウト
// - 構造化エラー（retryable フラグ付き）

export type AIFetchError = Error & {
  code: string
  retryable: boolean
  status?: number
}

export async function aiFetch<T = Record<string, unknown>>(
  url: string,
  body: object
): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(35_000),
    })
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'TimeoutError'
    throw Object.assign(
      new Error(
        isTimeout
          ? 'AIの応答がタイムアウトしました。再試行してください。'
          : 'ネットワークエラーが発生しました。接続を確認してください。'
      ),
      { code: isTimeout ? 'TIMEOUT' : 'NETWORK', retryable: true }
    ) as AIFetchError
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await res.json().catch(() => ({}))

  if (!res.ok || data?.error) {
    throw Object.assign(
      new Error(data?.error ?? `サーバーエラー (${res.status})`),
      {
        code: data?.code ?? 'UNKNOWN',
        retryable: data?.retryable ?? res.status !== 401,
        status: res.status,
      }
    ) as AIFetchError
  }

  return data as T
}
