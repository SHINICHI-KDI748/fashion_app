export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { BottomNav } from '@/components/golf/BottomNav'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

function scoreDiff(score: number, par: number) {
  const d = score - par
  if (d <= -2) return { label: 'イーグル', cls: 'score-eagle' }
  if (d === -1) return { label: 'バーディ', cls: 'score-birdie' }
  if (d === 0) return { label: 'パー', cls: 'score-par' }
  if (d === 1) return { label: 'ボギー', cls: 'score-bogey' }
  return { label: 'Wボギー+', cls: 'score-double' }
}

export default async function ScoreDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: round } = await supabase
    .from('rounds')
    .select('*, hole_scores(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!round) notFound()

  const holes = (round.hole_scores ?? []).sort((a: { hole_number: number }, b: { hole_number: number }) => a.hole_number - b.hole_number)
  const totalPutts = holes.reduce((s: number, h: { putts: number | null }) => s + (h.putts ?? 0), 0)
  const totalOb = holes.reduce((s: number, h: { ob_count: number }) => s + h.ob_count, 0)
  const totalBunkers = holes.reduce((s: number, h: { bunker_count: number }) => s + h.bunker_count, 0)
  const diff = round.total_score ? round.total_score - round.total_par : 0

  const front9 = holes.filter((h: { hole_number: number }) => h.hole_number <= 9)
  const back9 = holes.filter((h: { hole_number: number }) => h.hole_number >= 10)
  const front9Score = front9.reduce((s: number, h: { score: number }) => s + h.score, 0)
  const back9Score = back9.reduce((s: number, h: { score: number }) => s + h.score, 0)
  const front9Par = front9.reduce((s: number, h: { par: number }) => s + h.par, 0)
  const back9Par = back9.reduce((s: number, h: { par: number }) => s + h.par, 0)

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 h-14 px-4 max-w-lg mx-auto">
          <Link href="/scores">
            <Button variant="ghost" size="icon" className="h-8 w-8"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold truncate">{round.course_name}</h1>
            <p className="text-xs text-muted-foreground">{round.played_at}</p>
          </div>
          {round.total_score && (
            <div className="text-right">
              <span className={`text-2xl font-bold ${scoreDiff(round.total_score, round.total_par).cls}`}>
                {round.total_score}
              </span>
              <p className="text-xs text-muted-foreground">
                {diff > 0 ? '+' : ''}{diff}
              </p>
            </div>
          )}
        </div>
      </div>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {/* Round summary */}
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-xs text-muted-foreground">前半</p>
              <p className="text-xl font-bold">{front9Score || '-'}</p>
              {front9Par > 0 && <p className="text-xs text-muted-foreground">{front9Score > 0 ? (front9Score - front9Par > 0 ? '+' : '') + (front9Score - front9Par) : ''}</p>}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-xs text-muted-foreground">後半</p>
              <p className="text-xl font-bold">{back9Score || '-'}</p>
              {back9Par > 0 && <p className="text-xs text-muted-foreground">{back9Score > 0 ? (back9Score - back9Par > 0 ? '+' : '') + (back9Score - back9Par) : ''}</p>}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-3 pb-3 text-center">
              <p className="text-xs text-muted-foreground">パット</p>
              <p className="text-xl font-bold">{totalPutts || '-'}</p>
            </CardContent>
          </Card>
        </div>

        {/* OB / Bunker badges */}
        {(totalOb > 0 || totalBunkers > 0) && (
          <div className="flex gap-2">
            {totalOb > 0 && <Badge variant="destructive" className="text-xs">OB {totalOb}回</Badge>}
            {totalBunkers > 0 && <Badge variant="secondary" className="text-xs">バンカー {totalBunkers}回</Badge>}
          </div>
        )}

        {/* Conditions */}
        {(round.weather || round.notes) && (
          <Card>
            <CardContent className="pt-3 pb-3 space-y-1">
              {round.weather && <p className="text-sm"><span className="text-muted-foreground">天気: </span>{round.weather}</p>}
              {round.notes && <p className="text-sm text-muted-foreground">{round.notes}</p>}
            </CardContent>
          </Card>
        )}

        {/* Scorecard */}
        {holes.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">スコアカード</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 px-3 text-left font-medium">H</th>
                      <th className="py-2 px-2 text-center font-medium">PAR</th>
                      <th className="py-2 px-2 text-center font-medium">SCR</th>
                      <th className="py-2 px-2 text-center font-medium">+/-</th>
                      <th className="py-2 px-2 text-center font-medium">PT</th>
                      <th className="py-2 px-2 text-center font-medium">OB</th>
                      <th className="py-2 px-2 text-center font-medium">BNK</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holes.map((h: { hole_number: number; par: number; score: number; putts: number | null; ob_count: number; bunker_count: number }) => {
                      const { cls } = scoreDiff(h.score, h.par)
                      const d = h.score - h.par
                      return (
                        <tr key={h.hole_number} className={`border-b border-border/50 ${h.hole_number === 9 ? 'border-b-2 border-border' : ''}`}>
                          <td className="py-2 px-3 font-medium text-muted-foreground">{h.hole_number}</td>
                          <td className="py-2 px-2 text-center">{h.par}</td>
                          <td className={`py-2 px-2 text-center font-bold ${cls}`}>{h.score}</td>
                          <td className={`py-2 px-2 text-center font-medium ${cls}`}>
                            {d > 0 ? '+' : ''}{d}
                          </td>
                          <td className="py-2 px-2 text-center text-muted-foreground">{h.putts ?? '-'}</td>
                          <td className="py-2 px-2 text-center text-muted-foreground">{h.ob_count || '-'}</td>
                          <td className="py-2 px-2 text-center text-muted-foreground">{h.bunker_count || '-'}</td>
                        </tr>
                      )
                    })}
                    {/* Totals row */}
                    <tr className="bg-secondary font-bold">
                      <td className="py-2 px-3">合計</td>
                      <td className="py-2 px-2 text-center">{round.total_par}</td>
                      <td className={`py-2 px-2 text-center ${round.total_score ? scoreDiff(round.total_score, round.total_par).cls : ''}`}>
                        {round.total_score || '-'}
                      </td>
                      <td className={`py-2 px-2 text-center ${round.total_score ? scoreDiff(round.total_score, round.total_par).cls : ''}`}>
                        {round.total_score ? (diff > 0 ? '+' : '') + diff : '-'}
                      </td>
                      <td className="py-2 px-2 text-center">{totalPutts || '-'}</td>
                      <td className="py-2 px-2 text-center">{totalOb || '-'}</td>
                      <td className="py-2 px-2 text-center">{totalBunkers || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {holes.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              ホールスコアが記録されていません
            </CardContent>
          </Card>
        )}
      </main>
      <BottomNav />
    </div>
  )
}
