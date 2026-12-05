import { NextResponse } from 'next/server'

export async function GET() {
  const available = !!(
    process.env.ANTHROPIC_API_KEY &&
    process.env.ANTHROPIC_API_KEY.startsWith('sk-ant')
  )
  return NextResponse.json({ available })
}
