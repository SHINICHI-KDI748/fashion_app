import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { handleAnthropicError, parseAIJson } from '@/lib/ai-error'
import { getScenarioEvaluationPrompt, getModeEvaluationHint } from '@/lib/ai/scenario-prompts'
import type { ScenarioType, SpeakingMode } from '@/lib/types'

const client = new Anthropic({ timeout: 25_000 })

export async function POST(req: NextRequest) {
  const { type, corrected, reproduced, topic, mode, material, summary, chunks, scenario_type } = await req.json()
  const scenarioHint = getScenarioEvaluationPrompt(scenario_type as ScenarioType | null)
  const modeHint = getModeEvaluationHint(mode as SpeakingMode | null)

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      score: 3,
      feedback: '(AI evaluation unavailable — set ANTHROPIC_API_KEY)',
      weak_points: [],
      tomorrow_focus: "Review today's chunks and practice again.",
    })
  }

  let prompt = ''

  if (type === 'reproduce') {
    prompt = `You are an English language coach evaluating a student's reproduction attempt.

Topic: "${topic}" | Mode: ${mode}${modeHint}${scenarioHint}

Original corrected version:
"${corrected}"

Student's reproduction:
"${reproduced}"

IMPORTANT — Evaluate based on SEMANTIC SIMILARITY, not word-for-word matching:
- If the student expressed the same ideas and meaning using different words, that is CORRECT and should score highly.
- Exact word matching is NOT required. Natural paraphrase with equivalent meaning counts as correct.
- Focus on: (1) Did the student convey the key ideas? (2) Were key expressions or chunks used (even if slightly reworded)? (3) Is the grammar natural?
- Score out of 5: 5 = same meaning expressed clearly, 4 = mostly there with minor gaps, 3 = core meaning present but some important parts missing, 2 = partial, 1 = mostly missed.
- If the student used their own natural phrasing that conveys the same message, score at least 4.

Respond in JSON:
{
  "score": 4,
  "feedback": "brief encouraging feedback noting what was good and what to improve",
  "weak_points": ["tag1"]
}`
  } else if (type === 'summary') {
    prompt = `You are an English language coach evaluating a student's listening summary.

Original material:
"${material}"

Useful chunks student noted:
${chunks}

Student's summary:
"${summary}"
${scenarioHint}
Evaluate: content coverage, accuracy, language quality, use of chunks.
Score out of 5.

Also suggest: what to focus on tomorrow in one sentence.

Respond in JSON:
{
  "score": 4,
  "feedback": "brief encouraging feedback",
  "weak_points": ["tag1", "tag2"],
  "tomorrow_focus": "Tomorrow, focus on..."
}`
  } else {
    return NextResponse.json({ error: 'Invalid type', code: 'BAD_REQUEST', retryable: false }, { status: 400 })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json(
        { error: 'AIから予期しない応答が返りました。再試行してください。', code: 'UNEXPECTED', retryable: true },
        { status: 500 }
      )
    }

    try {
      return NextResponse.json(parseAIJson(content.text))
    } catch {
      return NextResponse.json(
        { error: 'AIの応答を解析できませんでした。再試行してください。', code: 'PARSE', retryable: true },
        { status: 500 }
      )
    }
  } catch (err) {
    return handleAnthropicError(err, 'evaluate')
  }
}
