import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { handleAnthropicError } from '@/lib/ai-error'

const client = new Anthropic({ timeout: 25_000 })

const SCENARIO_CONTEXT: Record<string, string> = {
  business_meeting: 'a professional business meeting (opinions, progress updates, polite disagreement, clarification)',
  small_talk: 'casual small talk (reactions, follow-up questions, natural conversation)',
  restaurant: 'a restaurant or travel situation (ordering, making requests, handling issues)',
  workplace_daily: 'daily workplace English (making requests, sharing updates, reporting problems)',
}

export async function POST(req: NextRequest) {
  const { chunks, scenario_type, material_topic } = await req.json()

  if (!process.env.ANTHROPIC_API_KEY) {
    const scenarioLabel = scenario_type
      ? SCENARIO_CONTEXT[scenario_type] || scenario_type
      : 'a general English conversation'
    return NextResponse.json({
      task: `Using the chunks you extracted from the listening material, practice speaking in ${scenarioLabel}. Try to use at least 2 of the phrases naturally in a 3–5 sentence response.`,
    })
  }

  const scenarioContext = scenario_type
    ? SCENARIO_CONTEXT[scenario_type] || scenario_type
    : 'a general English conversation'

  const topicHint = material_topic ? `The listening material was about: "${material_topic}".` : ''

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 256,
      messages: [
        {
          role: 'user',
          content: `Create a short speaking task for English learners.

Context:
- Scenario: ${scenarioContext}
- ${topicHint}
- Extracted chunks from listening: ${chunks}

Requirements:
- The task should prompt the learner to speak 3–5 sentences
- It should encourage natural use of the extracted chunks
- Keep it realistic and practical for the scenario
- Write the task as a direct instruction (e.g. "You are in a meeting...")
- Maximum 2–3 sentences

Return only the task text, no labels.`,
        },
      ],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json(
        { error: 'AI応答が取得できませんでした。', code: 'UNEXPECTED', retryable: true },
        { status: 500 }
      )
    }

    return NextResponse.json({ task: content.text.trim() })
  } catch (err) {
    return handleAnthropicError(err, 'generate-speaking-task')
  }
}
