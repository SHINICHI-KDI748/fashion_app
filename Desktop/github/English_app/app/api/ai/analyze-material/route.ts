import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { handleAnthropicError, parseAIJson } from '@/lib/ai-error'

const client = new Anthropic({ timeout: 25_000 })

export async function POST(req: NextRequest) {
  const { transcript, scenario_type } = await req.json()

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({
      topic_summary: 'A conversation about project deadlines and team priorities.',
      functions: ['clarification', 'suggestion', 'concern'],
      key_chunks: [
        { phrase: "I wanted to bring up a concern about", usage: "切り出し・懸念を伝える" },
        { phrase: "Could we clarify what the priorities are?", usage: "確認・明確化を求める" },
        { phrase: "That's a fair point.", usage: "相手の意見を認める" },
        { phrase: "So to summarize:", usage: "まとめ・確認" },
      ],
      listening_points: [
        "What is the main concern raised by Speaker A?",
        "What solution does Speaker B propose?",
        "What communicative function is used when B says 'That\'s a fair point'?",
      ],
    })
  }

  const scenarioHint = scenario_type
    ? `This is a "${scenario_type.replace('_', ' ')}" scenario. Focus on relevant expressions.`
    : ''

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Analyze the following English transcript for SLA-based listening practice.
${scenarioHint}

Transcript:
"""
${transcript}
"""

Return a JSON object with this exact structure:
{
  "topic_summary": "1-2 sentence summary of the main topic and outcome",
  "functions": ["list of 2-4 communicative functions present, from: clarification, suggestion, concern, hold, summary, request, complaint, apology, disagreement, agreement"],
  "key_chunks": [
    { "phrase": "exact phrase from transcript", "usage": "brief Japanese explanation of when/why to use it" }
  ],
  "listening_points": ["2-3 questions to guide focused listening"]
}

Rules:
- key_chunks: 4-6 phrases, pick the most useful for real-world use
- listening_points: focus on comprehension and function, not trivia
- Return only the JSON object, no markdown fencing`,
        },
      ],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json(
        { error: 'AIから予期しない応答が返りました。', code: 'UNEXPECTED', retryable: true },
        { status: 500 }
      )
    }

    const parsed = parseAIJson(content.text)
    return NextResponse.json(parsed)
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'AI応答の解析に失敗しました。再試行してください。', code: 'PARSE_ERROR', retryable: true },
        { status: 500 }
      )
    }
    return handleAnthropicError(err, 'analyze-material')
  }
}
