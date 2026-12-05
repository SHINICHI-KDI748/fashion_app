import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { handleAnthropicError, parseAIJson } from '@/lib/ai-error'
import { getScenarioCorrectionPrompt, getModeCorrectionHint } from '@/lib/ai/scenario-prompts'
import type { ScenarioType, SpeakingMode } from '@/lib/types'

const client = new Anthropic({ timeout: 25_000 })

export async function POST(req: NextRequest) {
  const { text, topic, mode, scenario_type } = await req.json()
  const scenarioHint = getScenarioCorrectionPrompt(scenario_type as ScenarioType | null)
  const modeHint = getModeCorrectionHint(mode as SpeakingMode | null)

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      corrected: text,
      diff_notes: '(AI correction unavailable — set ANTHROPIC_API_KEY)',
      weak_points: [],
    })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are an expert English language coach specializing in spoken English for non-native speakers.

Topic: "${topic}"
Mode: ${mode}${modeHint}${scenarioHint}

Student's response:
"${text}"

Please:
1. Correct the English naturally (grammar, word choice, naturalness for spoken English)
2. Briefly note 2-3 key improvements made (concise, actionable)
3. Identify 1-2 weak point categories (e.g., "article usage", "verb tense", "word order", "collocation")

Respond in this exact JSON format:
{
  "corrected": "the corrected version here",
  "diff_notes": "brief notes on what was improved",
  "weak_points": ["tag1", "tag2"]
}`,
        },
      ],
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
    return handleAnthropicError(err, 'correct')
  }
}
