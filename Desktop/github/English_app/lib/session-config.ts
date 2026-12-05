import type { SkillType, SpeakingMode, StepType, ScenarioType } from './types'

export interface ScenarioDefinition {
  value: ScenarioType
  label: string
  description: string
}

export const SCENARIOS: ScenarioDefinition[] = [
  {
    value: 'business_meeting',
    label: 'Business Meeting',
    description: 'Practice opinions, progress updates, clarification, and polite disagreement.',
  },
  {
    value: 'small_talk',
    label: 'Small Talk',
    description: 'Practice casual reactions, follow-up questions, and natural conversation flow.',
  },
  {
    value: 'restaurant',
    label: 'Restaurant / Travel',
    description: 'Practice ordering, requests, corrections, and travel-related conversations.',
  },
  {
    value: 'workplace_daily',
    label: 'Workplace Daily English',
    description: 'Practice daily workplace communication, requests, updates, and issue reporting.',
  },
]

export interface StepDefinition {
  step_number: number
  step_type: StepType
  instruction_text: string
}

const MODE_PROMPTS: Record<SpeakingMode, string> = {
  opinion:
    'Express your opinion clearly. State your position, give one reason, and add a brief example.',
  small_talk:
    'Respond naturally as in casual conversation. Keep it warm, brief, and engaging.',
  meeting:
    'Respond as in a professional meeting. Be concise, clear, and constructive.',
  story:
    'Tell a short story or anecdote. Use past tense, set the scene, and have a clear point.',
}

export function getSpeakingSteps(topic: string, mode: SpeakingMode): StepDefinition[] {
  const modePrompt = MODE_PROMPTS[mode]
  return [
    {
      step_number: 1,
      step_type: 'topic_display',
      instruction_text: `Topic: "${topic}"\nMode: ${mode.replace('_', ' ')}\n\n${modePrompt}\n\nRead the topic carefully and prepare your thoughts.`,
    },
    {
      step_number: 2,
      step_type: 'user_output',
      instruction_text:
        'Write your response in English. Aim for 2–4 sentences. Focus on content, not perfection.',
    },
    {
      step_number: 3,
      step_type: 'correction_display',
      instruction_text:
        'Review the corrected version. Notice what changed and why. Read it once silently.',
    },
    {
      step_number: 4,
      step_type: 'chunks_display',
      instruction_text:
        'Study these useful chunks. Each one is a pattern worth memorizing. Read them aloud.',
    },
    {
      step_number: 5,
      step_type: 'read_aloud_confirm',
      instruction_text:
        'Read the corrected version aloud 3 times. Focus on rhythm, not just words. Check when done.',
    },
    {
      step_number: 6,
      step_type: 'reproduce',
      instruction_text:
        'Close your eyes and recall. Now write your response again without looking at the correction. Use the chunks naturally.',
    },
    {
      step_number: 7,
      step_type: 'reproduce_evaluation',
      instruction_text: 'Evaluating your reproduction...',
    },
  ]
}

export function getListeningSteps(material: string): StepDefinition[] {
  return [
    {
      step_number: 1,
      step_type: 'material_display',
      instruction_text: material,
    },
    {
      step_number: 2,
      step_type: 'topic_write',
      instruction_text:
        "What is the main topic of this conversation? Write 1–2 sentences.\nTip: Who is speaking, about what, and what's the key point?",
    },
    {
      step_number: 3,
      step_type: 'function_identify',
      instruction_text:
        'Identify the communicative functions used in this material. Select all that apply and write one example phrase for each.',
    },
    {
      step_number: 4,
      step_type: 'chunks_extract',
      instruction_text:
        'Extract 3–5 useful chunks from the material that you could use yourself. Write them exactly as they appear.',
    },
    {
      step_number: 5,
      step_type: 'summary_write',
      instruction_text:
        'Write a 1-minute summary of the material in your own words. Include: topic, key points, and any decisions or outcomes. Aim for 80–120 words.',
    },
    {
      step_number: 6,
      step_type: 'summary_evaluation',
      instruction_text: 'Evaluating your summary...',
    },
  ]
}

export const SPEAKING_STEP_LABELS: Record<number, string> = {
  1: 'Topic',
  2: 'Output',
  3: 'Correction',
  4: 'Chunks',
  5: 'Read Aloud',
  6: 'Reproduce',
  7: 'Evaluate',
}

export const LISTENING_STEP_LABELS: Record<number, string> = {
  1: 'Material',
  2: 'Topic',
  3: 'Functions',
  4: 'Chunks',
  5: 'Summary',
  6: 'Evaluate',
}

export const SPEAKING_TOTAL_STEPS = 7
export const LISTENING_TOTAL_STEPS = 6

export const LISTENING_FUNCTIONS = [
  { key: 'clarification', label: 'Clarification', example: '"What do you mean by...?"' },
  { key: 'suggestion', label: 'Suggestion', example: '"Why don\'t we...?"' },
  { key: 'concern', label: 'Concern', example: '"I\'m worried that..."' },
  { key: 'hold', label: 'Hold / Hedging', example: '"Let me think about that..."' },
  { key: 'summary', label: 'Summary', example: '"So to sum up..."' },
]

export const TOPIC_SUGGESTIONS: Record<SkillType, Record<string, string[]>> = {
  speaking: {
    opinion: [
      'Should companies enforce a 4-day work week?',
      'Is remote work better than office work?',
      'Should social media have age limits?',
      'Is AI replacing human creativity?',
      'Should public transport be free?',
    ],
    small_talk: [
      'Your weekend plans',
      'A movie or show you recently watched',
      'A hobby you picked up recently',
      'Your favorite way to relax',
      'A travel destination on your bucket list',
    ],
    meeting: [
      'Proposing a new project timeline',
      'Addressing a team performance issue',
      'Presenting Q3 results summary',
      'Suggesting a process improvement',
      'Handling a client complaint',
    ],
    story: [
      'A mistake that taught you something',
      'A time you were surprised',
      'A challenge you overcame at work',
      'A memorable travel experience',
      'A conversation that changed your mind',
    ],
  },
  listening: {
    '': [
      'Office meeting about project delay',
      'Customer service call about a complaint',
      'Team discussion about a new feature',
      'Job interview conversation',
      'Colleagues discussing a team conflict',
    ],
  },
}
