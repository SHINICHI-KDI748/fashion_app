import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { handleAnthropicError, parseAIJson } from '@/lib/ai-error'

const client = new Anthropic({ timeout: 25_000 })

export async function POST(req: NextRequest) {
  const { action, topic, mode, corrected, chunks, questions, answers } = await req.json()

  if (!process.env.ANTHROPIC_API_KEY) {
    if (action === 'generate') {
      return NextResponse.json({
        questions: [
          { question: 'How would you express this opinion more formally?', type: 'usage' },
          { question: 'What chunk could you use to introduce your main point?', type: 'recall' },
          { question: 'Restate your argument in a different way.', type: 'transform' },
        ],
      })
    }
    return NextResponse.json({
      score: 2,
      passed: true,
      feedback: '(AI evaluation unavailable — set ANTHROPIC_API_KEY)',
      per_question: [],
    })
  }

  if (action === 'generate') {
    try {
      const message = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `Generate a mini test (3 questions) for an English speaking student.

Topic: "${topic}" | Mode: ${mode}

They practiced this corrected response:
"${corrected}"

Key chunks they learned:
${chunks}

Create 3 diverse questions:
1. A recall question (ask them to use a specific chunk)
2. A usage question (apply language in new context)
3. A transform question (restate/expand on their response)

Respond in JSON:
{
  "questions": [
    { "question": "...", "type": "recall" },
    { "question": "...", "type": "usage" },
    { "question": "...", "type": "transform" }
  ]
}`,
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

      try {
        return NextResponse.json(parseAIJson(content.text))
      } catch {
        return NextResponse.json(
          { error: 'AIの応答を解析できませんでした。', code: 'PARSE', retryable: true },
          { status: 500 }
        )
      }
    } catch (err) {
      return handleAnthropicError(err, 'test/generate')
    }
  }

  if (action === 'evaluate') {
    const qa = questions
      .map(
        (q: { question: string; type: string }, i: number) =>
          `Q${i + 1} [${q.type}]: ${q.question}\nA${i + 1}: ${answers[i] || '(no answer)'}`
      )
      .join('\n\n')

    try {
      const message = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `Evaluate these mini test answers for an English speaking student.

Topic: "${topic}" | Mode: ${mode}

${qa}

Score each answer 0–1 (1 = good attempt, 0 = missing or wrong).
Give total score out of 3.
Pass = score >= 2.

Respond in JSON:
{
  "score": 2,
  "passed": true,
  "feedback": "overall encouraging feedback",
  "per_question": [
    { "question": "...", "user_answer": "...", "evaluation": "brief note", "score": 1 }
  ]
}`,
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

      try {
        return NextResponse.json(parseAIJson(content.text))
      } catch {
        return NextResponse.json(
          { error: 'AIの応答を解析できませんでした。', code: 'PARSE', retryable: true },
          { status: 500 }
        )
      }
    } catch (err) {
      return handleAnthropicError(err, 'test/evaluate')
    }
  }

  return NextResponse.json({ error: 'Invalid action', code: 'BAD_REQUEST', retryable: false }, { status: 400 })
}
