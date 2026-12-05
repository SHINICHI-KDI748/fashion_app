import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { handleAnthropicError } from '@/lib/ai-error'
import { getScenarioMaterialContext } from '@/lib/ai/scenario-prompts'
import type { ScenarioType } from '@/lib/types'

const client = new Anthropic({ timeout: 25_000 })

export async function POST(req: NextRequest) {
  const { topic, scenario_type } = await req.json()
  const scenarioContext = getScenarioMaterialContext(scenario_type as ScenarioType | null)

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      material: `[Sample material — set ANTHROPIC_API_KEY for AI-generated content]

A: I wanted to bring up a concern about the project timeline.
B: Sure, what's on your mind?
A: I'm worried that we won't meet the deadline with the current pace. Could we clarify what the priorities are?
B: That's a fair point. Let me suggest we hold a quick sync with the team tomorrow to align on priorities.
A: That sounds good. I'll hold off on the report until after that meeting.
B: Perfect. So to summarize: we'll meet tomorrow, clarify priorities, and then finalize the report.`,
    })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Generate a short English dialogue (8–12 lines) for English listening practice.

Topic: "${topic}"${scenarioContext}

Requirements:
- Natural, spoken English
- Include these communicative functions naturally: clarification, suggestion, concern, hold/hedging, summary
- 2 speakers (A and B)
- Clear topic and outcome

Format as a plain dialogue only, no labels or explanations.`,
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

    return NextResponse.json({ material: content.text })
  } catch (err) {
    return handleAnthropicError(err, 'material')
  }
}
