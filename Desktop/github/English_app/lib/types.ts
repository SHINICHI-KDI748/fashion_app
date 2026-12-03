export type SkillType = 'speaking' | 'listening'
export type SpeakingMode = 'opinion' | 'small_talk' | 'meeting' | 'story'
export type ListeningFunction = 'clarification' | 'suggestion' | 'concern' | 'hold' | 'summary'
export type ScenarioType = 'business_meeting' | 'small_talk' | 'restaurant' | 'workplace_daily'

export type StepType =
  | 'topic_display'
  | 'user_output'
  | 'correction_display'
  | 'chunks_display'
  | 'read_aloud_confirm'
  | 'reproduce'
  | 'reproduce_evaluation'
  | 'material_display'
  | 'topic_write'
  | 'function_identify'
  | 'chunks_extract'
  | 'summary_write'
  | 'summary_evaluation'

export interface User {
  id: string
  email: string
  name: string | null
  created_at: string
}

export interface Session {
  id: string
  user_id: string
  skill_type: SkillType
  mode_type: SpeakingMode | null
  scenario_type: ScenarioType | null
  youtube_url: string | null
  topic: string
  duration: number
  exam_track: string | null
  ai_mode: boolean          // true: AI あり / false: Self-check
  completed: boolean
  created_at: string
}

export interface SessionStep {
  id: string
  session_id: string
  step_number: number
  step_type: StepType
  instruction_text: string
  user_response: string | null
  corrected_response: string | null
  useful_chunks_text: string | null
  created_at: string
}

export interface MiniTest {
  id: string
  session_id: string
  score: number
  passed: boolean
  feedback_text: string | null
  created_at: string
}

export interface ReviewLog {
  id: string
  session_id: string
  topic: string
  scenario_type: ScenarioType | null
  skill_type: SkillType | null
  useful_chunks_text: string | null
  weak_point_text: string | null
  tomorrow_focus_text: string | null
  jp_note: string | null
  created_at: string
}

export interface WeakPoint {
  id: string
  user_id: string
  tag: string
  count: number
  updated_at: string
}

// AI response types
export interface CorrectionResult {
  corrected: string
  diff_notes: string
  weak_points: string[]
}

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export interface ChunksResult {
  chunks: Array<{
    phrase: string
    usage: string
    cefr?: CEFRLevel
  }>
}

export interface TestQuestion {
  question: string
  type: 'recall' | 'usage' | 'transform'
}

export interface TestEvaluation {
  score: number
  passed: boolean
  feedback: string
  per_question: Array<{
    question: string
    user_answer: string
    evaluation: string
    score: number
  }>
}

export interface SummaryEvaluation {
  score: number
  feedback: string
  weak_points: string[]
  tomorrow_focus: string
}

export interface MaterialAnalysis {
  topic_summary: string
  functions: string[]
  key_chunks: Array<{ phrase: string; usage: string }>
  listening_points: string[]
}
