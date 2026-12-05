import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { SpeakingSession } from '@/components/session/SpeakingSession'
import { ListeningSession } from '@/components/session/ListeningSession'
import type { Session } from '@/lib/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function SessionPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: session, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !session) notFound()

  const title = `${session.skill_type === 'speaking' ? 'Speaking' : 'Listening'} — ${
    session.topic.length > 40 ? session.topic.slice(0, 40) + '…' : session.topic
  }`

  return (
    <>
      <Header
        title={title}
        backHref="/session/setup"
        backLabel="Setup"
        right={
          <span className="text-xs text-[#444] capitalize">
            {session.mode_type?.replace('_', ' ') || session.skill_type}
          </span>
        }
      />
      {session.skill_type === 'speaking' ? (
        <SpeakingSession session={session as Session} />
      ) : (
        <ListeningSession session={session as Session} />
      )}
    </>
  )
}
