import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { handleAnthropicError, parseAIJson } from '@/lib/ai-error'
import { getScenarioChunksPrompt, getModeChunksHint } from '@/lib/ai/scenario-prompts'
import type { ScenarioType, SpeakingMode } from '@/lib/types'

const client = new Anthropic({ timeout: 25_000 })

export async function POST(req: NextRequest) {
  const { corrected, topic, mode, scenario_type } = await req.json()
  const scenarioHint = getScenarioChunksPrompt(scenario_type as ScenarioType | null)
  const modeHint = getModeChunksHint(mode as SpeakingMode | null)

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      chunks: [
        { phrase: '(AI unavailable)', usage: 'Set ANTHROPIC_API_KEY to enable chunk extraction' },
      ],
    })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are an English language coach. Extract useful chunks from this corrected student response.

Topic: "${topic}" | Mode: ${mode}${modeHint}${scenarioHint}

Corrected text:
"${corrected}"

Extract 3–5 useful chunks (phrases, collocations, or expressions) that the student should memorize. Choose ones that are:
- Natural in spoken English
- Transferable to other situations
- Not too obvious

For each chunk, also assign a CEFR level (A1, A2, B1, B2, C1, or C2) based on how advanced the vocabulary and grammar are.
- A1/A2: very common, basic everyday words
- B1/B2: intermediate, useful for general conversation
- C1/C2: sophisticated, nuanced, advanced expressions

Respond in this exact JSON format:
{
  "chunks": [
    { "phrase": "the exact phrase", "usage": "brief note on when/how to use it", "cefr": "B2" },
    ...
  ]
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
    return handleAnthropicError(err, 'chunks')
  }
}
