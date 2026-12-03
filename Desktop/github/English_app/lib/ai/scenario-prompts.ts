import type { ScenarioType, SpeakingMode } from '@/lib/types'

const SCENARIO_CORRECTION_FOCUS: Record<ScenarioType, string> = {
  business_meeting: `Focus on:
- Formal business register (avoid slang or overly casual phrasing)
- Logical structure: position → reason → example
- Polite hedging and disagreement ("I see your point, but...", "Would it be possible to...")
- Progress reporting phrases ("We've made good progress on...", "I'd like to flag a concern...")
- Confirmation and clarification expressions`,

  small_talk: `Focus on:
- Natural, casual spoken English (contractions, conversational rhythm)
- Warm, engaging tone
- Follow-up questions and active listening phrases ("Oh really? What was that like?")
- Natural reactions ("That's so interesting!", "Tell me more about that")
- Avoiding stiff or over-formal phrasing`,

  restaurant: `Focus on:
- Polite service-industry register
- Ordering and request phrases ("Could I have...", "I'd like...", "Actually, could I change that to...")
- Handling issues gracefully ("Excuse me, I think there's been a mix-up...")
- Waiting and timing phrases ("Could you let us know how long it might be?")
- Travel and hospitality vocabulary`,

  workplace_daily: `Focus on:
- Clear, professional but friendly workplace tone
- Making requests politely ("Would you mind...", "Could you help me with...")
- Reporting updates concisely ("Just to let you know...", "I wanted to give you a quick update on...")
- Confirming understanding ("So just to confirm...", "Let me make sure I've got this right...")
- Raising issues diplomatically ("I've noticed an issue with...", "I wanted to flag something...")`,
}

const SCENARIO_CHUNKS_FOCUS: Record<ScenarioType, string> = {
  business_meeting: `Prioritize chunks that are:
- Useful in formal meetings (opinions, progress reports, polite pushback)
- Examples: "To be honest with you,", "I'd like to suggest that we...", "Could we revisit this point?"
- Avoid overly casual expressions`,

  small_talk: `Prioritize chunks that are:
- Natural in casual conversation (reactions, follow-ups, topic transitions)
- Examples: "That reminds me of...", "I've been meaning to ask you...", "What do you think about...?"
- Keep them natural and spontaneous-sounding`,

  restaurant: `Prioritize chunks that are:
- Useful for ordering, requesting changes, or handling problems
- Examples: "Could I swap that for...", "Is it possible to have that on the side?", "I'm sorry to bother you, but..."
- Include travel/hotel/airport expressions if present`,

  workplace_daily: `Prioritize chunks that are:
- Useful for daily workplace communication
- Examples: "I just wanted to check in on...", "Let me know if there's anything I can do to help", "I'll keep you posted"
- Focus on phrases that reduce friction in collaborative work`,
}

const SCENARIO_EVALUATION_FOCUS: Record<ScenarioType, string> = {
  business_meeting: `Evaluate with a business meeting lens:
- Did the student express their position clearly and logically?
- Did they use appropriate formality and politeness strategies?
- Were key business phrases used naturally (not awkwardly forced)?
- Would this response be effective in a real meeting?`,

  small_talk: `Evaluate with a small talk lens:
- Did the response sound natural and spontaneous?
- Did the student use follow-up questions or engaging reactions?
- Did they avoid overly formal or stiff phrasing?
- Would this response keep a conversation going?`,

  restaurant: `Evaluate with a restaurant/travel lens:
- Did the student use appropriate polite request forms?
- Were service-industry phrases used correctly?
- Would this response be clear and effective to a server or staff member?
- Did they handle any issue or request gracefully?`,

  workplace_daily: `Evaluate with a workplace lens:
- Did the student communicate their message clearly and professionally?
- Did they use appropriate workplace phrases?
- Was the tone collaborative and respectful?
- Would a colleague or manager respond positively to this?`,
}

const SCENARIO_MATERIAL_CONTEXT: Record<ScenarioType, string> = {
  business_meeting: `Setting: A professional business meeting
Participants: Colleagues at a company (e.g., project manager, team leads)
Focus: Include these functions naturally: expressing opinions, giving progress updates, polite disagreement, clarification requests, scheduling or priority discussions`,

  small_talk: `Setting: Casual workplace chat, break room, or social encounter
Participants: Colleagues or acquaintances
Focus: Include these functions naturally: sharing weekend stories, discussing hobbies or interests, asking follow-up questions, natural reactions, transitioning topics`,

  restaurant: `Setting: A restaurant, café, hotel, or airport
Participants: Customer and service staff (waiter, hotel receptionist, airline check-in agent)
Focus: Include these functions naturally: placing orders, making requests or changes, politely flagging a problem, confirming details, asking about wait times`,

  workplace_daily: `Setting: An office or remote work environment
Participants: Colleagues, a manager, or a direct report
Focus: Include these functions naturally: making a request, giving a brief update, raising a concern, confirming understanding, wrapping up or following up on a task`,
}

export function getScenarioCorrectionPrompt(scenario: ScenarioType | null | undefined): string {
  if (!scenario) return ''
  return `\nScenario context — ${scenario.replace('_', ' ')}:\n${SCENARIO_CORRECTION_FOCUS[scenario]}`
}

export function getScenarioChunksPrompt(scenario: ScenarioType | null | undefined): string {
  if (!scenario) return ''
  return `\nScenario context — ${scenario.replace('_', ' ')}:\n${SCENARIO_CHUNKS_FOCUS[scenario]}`
}

export function getScenarioEvaluationPrompt(scenario: ScenarioType | null | undefined): string {
  if (!scenario) return ''
  return `\nScenario context — ${scenario.replace('_', ' ')}:\n${SCENARIO_EVALUATION_FOCUS[scenario]}`
}

export function getScenarioMaterialContext(scenario: ScenarioType | null | undefined): string {
  if (!scenario) return ''
  return `\nScenario:\n${SCENARIO_MATERIAL_CONTEXT[scenario]}`
}

// ============================================================
// Mode-specific prompt hints (SpeakingMode)
// ============================================================

const MODE_CORRECTION_HINTS: Record<SpeakingMode, string> = {
  opinion: `Mode: Opinion / Argument
- Structure: clear position → reasons → examples → restatement
- Prioritize logical connectors: "In my view,", "One reason is that...", "For instance,", "Therefore,"
- Avoid hedging that weakens the argument; use confident but polite language
- Fix any missing claim or unsupported assertion`,

  small_talk: `Mode: Small Talk / Casual Conversation
- Keep the tone warm, natural, and conversational — contractions encouraged
- Prioritize: follow-up questions ("What was that like?"), reactions ("Oh, really?"), self-disclosure
- Remove over-formal phrasing; replace with spoken equivalents
- Ensure the response invites further conversation`,

  meeting: `Mode: Business Meeting / Discussion
- Register: professional but not overly stiff — clear, direct, respectful
- Prioritize: proposing ideas ("I'd suggest that..."), agreeing/disagreeing politely ("That's a good point, though I'd add..."), clarification requests
- Ensure ideas are structured: position + brief rationale
- Correct any vague or ambiguous phrasing`,

  story: `Mode: Storytelling / Narrative
- Structure: setting → event sequence → climax/point → reaction
- Prioritize: past tense consistency, narrative connectors ("First...", "Then...", "Eventually,", "Looking back,")
- Add vivid detail where possible; remove overly abstract sentences
- Ensure the story has a clear point or takeaway`,
}

const MODE_CHUNKS_HINTS: Record<SpeakingMode, string> = {
  opinion: `Mode focus: Opinion / Argument
Prioritize chunks useful for structuring arguments:
- Stance phrases: "My view is that...", "I strongly believe...", "It seems to me that..."
- Support phrases: "One reason for this is...", "This is supported by...", "Take for example..."
- Concession phrases: "While I understand...", "That said,", "To be fair,"`,

  small_talk: `Mode focus: Small Talk
Prioritize chunks for keeping conversations flowing:
- Reactions: "That's so interesting!", "No way!", "I totally get that."
- Follow-ups: "How did that go?", "What do you mean by that?", "Tell me more about..."
- Self-disclosure: "Actually, I've been meaning to...", "I've had a similar experience..."`,

  meeting: `Mode focus: Business Meeting
Prioritize chunks for professional discussion:
- Proposing: "I'd like to suggest...", "One option we could consider is..."
- Agreeing/disagreeing: "I see your point, but...", "That aligns with...", "I'd push back slightly on..."
- Clarifying: "Just to confirm...", "Could you elaborate on...", "What do you mean by..."`,

  story: `Mode focus: Storytelling / Narrative
Prioritize chunks for natural storytelling:
- Sequencing: "To begin with...", "Before long,", "At that point,", "Looking back,"
- Vivid description: "Out of nowhere,", "To my surprise,", "I couldn't believe it when..."
- Reactions: "It really made me think...", "I was completely caught off guard", "In the end,"`,
}

const MODE_EVALUATION_HINTS: Record<SpeakingMode, string> = {
  opinion: `Mode: Opinion / Argument — Evaluate:
- Was a clear position stated upfront?
- Were reasons or evidence provided?
- Were connectors used to link ideas logically?
- Was the response persuasive and confident?`,

  small_talk: `Mode: Small Talk — Evaluate:
- Was the tone warm and conversational?
- Did the response include a follow-up question or engaging reaction?
- Did it sound natural, not scripted or over-formal?
- Would a native speaker feel comfortable continuing the conversation?`,

  meeting: `Mode: Business Meeting — Evaluate:
- Was the message clear, structured, and professional?
- Did the student use appropriate meeting phrases?
- Was the tone respectful without being overly deferential?
- Would this response advance the meeting productively?`,

  story: `Mode: Storytelling — Evaluate:
- Did the narrative have a clear sequence of events?
- Were past tense forms used correctly and consistently?
- Did the story have a clear point or emotional beat?
- Were narrative connectors used to guide the listener?`,
}

export function getModeCorrectionHint(mode: SpeakingMode | null | undefined): string {
  if (!mode) return ''
  return `\n${MODE_CORRECTION_HINTS[mode]}`
}

export function getModeChunksHint(mode: SpeakingMode | null | undefined): string {
  if (!mode) return ''
  return `\n${MODE_CHUNKS_HINTS[mode]}`
}

export function getModeEvaluationHint(mode: SpeakingMode | null | undefined): string {
  if (!mode) return ''
  return `\n${MODE_EVALUATION_HINTS[mode]}`
}
