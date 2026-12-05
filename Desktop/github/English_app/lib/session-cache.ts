// lib/session-cache.ts
// セッション状態のlocalStorageキャッシュ管理（Step2: リロード復元用）

export interface SessionCacheAiData {
  // Speaking
  corrected?: string
  diff_notes?: string
  chunks?: Array<{ phrase: string; usage: string }>
  reproduce_feedback?: string
  reproduce_score?: number
  weak_points?: string[]
  // Listening
  evaluation?: string
  score?: number
  tomorrow_focus?: string
  analysis?: import('./types').MaterialAnalysis
}

export interface SessionCache {
  sessionId: string
  skill: 'speaking' | 'listening'
  currentStep: number
  // Speaking
  userText: string
  reproduceText: string
  readAloudDone: boolean
  manualChunks: string
  // Listening
  topicText: string
  selectedFunctions: string[]
  functionExamples: Record<string, string>
  chunksText: string
  summaryText: string
  // Shared
  jpNote: string
  aiData: SessionCacheAiData
  updatedAt: number
  // Listening → Speaking 連動
  linkedListeningChunks?: string
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours
const cacheKey = (id: string) => `session_cache_${id}`

export function getSessionCache(sessionId: string): SessionCache | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(cacheKey(sessionId))
    if (!raw) return null
    const cache = JSON.parse(raw) as SessionCache
    if (Date.now() - cache.updatedAt > CACHE_TTL_MS) {
      localStorage.removeItem(cacheKey(sessionId))
      return null
    }
    return cache
  } catch {
    return null
  }
}

export function setSessionCache(sessionId: string, data: Partial<SessionCache>): void {
  if (typeof window === 'undefined') return
  try {
    const existing = getSessionCache(sessionId) ?? ({ sessionId } as SessionCache)
    localStorage.setItem(
      cacheKey(sessionId),
      JSON.stringify({ ...existing, ...data, updatedAt: Date.now() })
    )
  } catch {}
}

export function clearSessionCache(sessionId: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(cacheKey(sessionId))
  } catch {}
}
