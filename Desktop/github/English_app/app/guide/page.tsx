import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Card } from '@/components/ui/Card'
import { SCENARIOS } from '@/lib/session-config'

export default function GuidePage() {
  return (
    <main className="min-h-screen bg-[#0f0f0f]">
      <Header title="How to use" backHref="/" backLabel="Home" />

      <div className="max-w-2xl mx-auto px-4 py-10 flex flex-col gap-8">

        {/* About */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            このアプリについて
          </h2>
          <Card className="p-5">
            <p className="text-sm text-[#ccc] leading-relaxed mb-3">
              このアプリは<span className="text-[#4ade80]">第二言語習得（SLA）理論</span>に基づく、1回30分の英語スピーキング・リスニング練習ツールです。
            </p>
            <p className="text-sm text-[#ccc] leading-relaxed mb-3">
              SLAでは「気づき（Noticing）→ 修正（Correction）→ 再生産（Reproduction）」のサイクルを繰り返すことが、自然な産出能力の定着につながると言われています。
              このアプリはそのサイクルを1セッション内に凝縮し、AIがリアルタイムで添削・フィードバックを行います。
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Noticing', 'Correction', 'Reproduction', 'Chunking', 'Mini Test'].map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-full bg-[#0f0f0f] border border-[#2a2a2a] text-[#4ade80]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </Card>
        </section>

        {/* AI vs Self-check mode */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            AI assist と Self-check の違い
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4" accent>
              <p className="text-sm font-semibold text-[#4ade80] mb-2">AI assist</p>
              <ul className="text-xs text-[#888] leading-relaxed flex flex-col gap-1.5">
                <li>・AIが英語を添削</li>
                <li>・Useful Chunks を自動抽出</li>
                <li>・Reproduce を自動採点</li>
                <li>・Mini Test で定着確認</li>
                <li className="text-[#666] mt-1">1セッション約 $0.01〜0.03</li>
              </ul>
            </Card>
            <Card className="p-4">
              <p className="text-sm font-semibold text-[#e5e5e5] mb-2">Self-check</p>
              <ul className="text-xs text-[#888] leading-relaxed flex flex-col gap-1.5">
                <li>・自分でチェックリストを確認</li>
                <li>・使いたいChunkを自己記録</li>
                <li>・自己スコアで振り返り</li>
                <li>・完全無料・APIキー不要</li>
              </ul>
            </Card>
          </div>
          <p className="text-xs text-[#444] leading-relaxed px-1">
            セッション設定画面の「Assist mode」で切り替えられます。APIキーが未設定の場合は自動的に Self-check モードになります。
          </p>
        </section>

        {/* Speaking Session */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            Speaking セッションの使い方
          </h2>
          <Card className="p-5">
            <p className="text-xs text-[#666] mb-4">
              Opinion / Small talk / Meeting / Story の4モードから1つを選び、30分でサイクルを回します。
            </p>
            <ol className="flex flex-col gap-4">
              {[
                {
                  num: 1,
                  label: 'Topic',
                  desc: 'AIが今日のトピックを提示します。テーマを確認して練習の方向性をつかみましょう。',
                },
                {
                  num: 2,
                  label: 'Output',
                  desc: 'トピックについて自分の英語で自由に書いてみます。文法が多少間違っていても構いません—まずアウトプットすることが重要です。',
                },
                {
                  num: 3,
                  label: 'Correction（Diff ハイライト）',
                  desc: 'AIがあなたの英語を添削します。修正版には差分がハイライト表示されます（追加=緑、削除=赤打ち消し線）。変更箇所をひとつずつ確認して「気づき（Noticing）」を得ましょう。',
                },
                {
                  num: 4,
                  label: 'Chunks',
                  desc: '修正済みテキストから、使えるフレーズ（Useful Chunks）をAIが抽出します。各チャンクの使用場面も確認してください。',
                },
                {
                  num: 5,
                  label: 'Read Aloud',
                  desc: 'Corrected version を声に出して読みます（実際に3回音読してください）。目・耳・口を同時に動かすことで記憶への定着が深まります。',
                },
                {
                  num: 6,
                  label: 'Reproduce',
                  desc: 'Corrected version を見ずに、自分の言葉でもう一度書いてみます。チャンクを活用しながら再生産しましょう。多少不完全でも構いません。',
                },
                {
                  num: 7,
                  label: 'Evaluate → メモ → Mini Test',
                  desc: 'AIがReproduceを評価し、弱点と次回フォーカスを提示します。自由に日本語メモを残してから Mini Test（3問）に進みましょう。',
                },
              ].map(({ num, label, desc }) => (
                <li key={num} className="flex gap-4">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#0f0f0f] border border-[#2a2a2a] text-[#4ade80] text-xs flex items-center justify-center font-mono font-semibold">
                    {num}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#e5e5e5] mb-0.5">{label}</p>
                    <p className="text-xs text-[#888] leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        {/* Scenario-based practice */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            Scenario別練習
          </h2>
          <Card className="p-5">
            <p className="text-xs text-[#666] mb-4">
              場面ごとに練習することで，実際に使える表現が身につきます。セッション開始前にScenarioを選ぶと，AIがその場面に合った添削・チャンク抽出・評価を行います。
            </p>
            <div className="grid gap-3">
              {SCENARIOS.map((s) => (
                <div key={s.value} className="flex gap-3">
                  <Link
                    href={`/session/setup?scenario=${s.value}`}
                    className="text-xs text-[#4ade80] hover:text-[#22c55e] transition-colors shrink-0 font-medium mt-0.5"
                  >
                    {s.label}
                  </Link>
                  <p className="text-xs text-[#888] leading-relaxed">{s.description}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#444] mt-4 leading-relaxed">
              Scenarioはoptionalです。選ばなくても既存のSpeaking / Listeningフローは通常どおり動作します。
            </p>
          </Card>
        </section>

        {/* Listening → Speaking */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            Listening → Speaking 連動フロー
          </h2>
          <Card className="p-5">
            <p className="text-xs text-[#666] mb-4">
              YouTubeのスクリプトや英文テキストを貼り付けてListeningセッションを行い，そのまま抽出したチャンクを使ってSpeaking練習に移行できます。
            </p>
            <ol className="flex flex-col gap-4">
              {[
                {
                  num: 1,
                  label: 'Transcriptを貼り付ける',
                  desc: 'セッション設定画面のListening → Transcript欄に，YouTubeのスクリプトや任意の英文テキストを貼り付けます。YouTube URLは参照用として任意入力できます。',
                },
                {
                  num: 2,
                  label: 'AIが素材を分析',
                  desc: 'ListeningセッションのStep 1でAIがトピック要約・コミュニケーション機能・Key chunks・リスニングフォーカスを自動抽出して表示します。',
                },
                {
                  num: 3,
                  label: '通常のListeningフローを行う',
                  desc: 'Topic → Functions → Chunks → Summary → Evaluate の順に学習します。',
                },
                {
                  num: 4,
                  label: '「Practice speaking with these chunks」',
                  desc: 'Listening完了後の評価画面に「Practice speaking with these chunks」ボタンが表示されます。クリックすると，抽出済みチャンクを使うスピーキングタスクが自動生成され，新しいSpeakingセッションが始まります。',
                },
              ].map(({ num, label, desc }) => (
                <li key={num} className="flex gap-4">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#0f0f0f] border border-[#2a2a2a] text-[#4ade80] text-xs flex items-center justify-center font-mono font-semibold">
                    {num}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#e5e5e5] mb-0.5">{label}</p>
                    <p className="text-xs text-[#888] leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        {/* Listening Session */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            Listening セッションの使い方
          </h2>
          <Card className="p-5">
            <p className="text-xs text-[#666] mb-4">
              AIが生成した英語素材を分析・要約することで、聴解力と「機能的理解」を鍛えます。
            </p>
            <ol className="flex flex-col gap-4">
              {[
                {
                  num: 1,
                  label: 'Material',
                  desc: 'トピックを入力するとAIが英語素材（会話・モノローグ）を生成します。自分の興味あるテーマを自由に入力してください。素材を自分で貼り付けることも可能です。',
                },
                {
                  num: 2,
                  label: 'Topic',
                  desc: '素材を読み、「このやり取りのメイントピックは何か」を自分の言葉で答えます。',
                },
                {
                  num: 3,
                  label: 'Functions',
                  desc: '話者が使っているコミュニケーション機能（提案 / 謝罪 / 懸念表明など）を分析し、該当フレーズを抜き出します。',
                },
                {
                  num: 4,
                  label: 'Chunks',
                  desc: '素材の中から覚えたいUseful Chunksを書き留めます。フレーズのまとまりで記録するのがコツです。',
                },
                {
                  num: 5,
                  label: 'Summary',
                  desc: '素材全体を自分の英語で要約します（目標80〜120語）。チャンクを積極的に使うことがポイントです。',
                },
                {
                  num: 6,
                  label: 'Evaluate → メモ',
                  desc: 'AIがSummaryを評価し、的確さ・語彙・構成についてフィードバックを返します。弱点は次回セッションに引き継がれます。自由に日本語メモを残してから保存しましょう。',
                },
              ].map(({ num, label, desc }) => (
                <li key={num} className="flex gap-4">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#0f0f0f] border border-[#2a2a2a] text-[#4ade80] text-xs flex items-center justify-center font-mono font-semibold">
                    {num}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#e5e5e5] mb-0.5">{label}</p>
                    <p className="text-xs text-[#888] leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        {/* Features */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            各機能の説明
          </h2>
          <div className="grid gap-3">
            {[
              {
                title: 'Diff ハイライト（Corrected version）',
                desc: '添削後のテキストに差分がハイライト表示されます。緑のマーカーは追加・変更された部分、赤の打ち消し線は削除された部分です。どこがどう変わったかを一目で把握できます。',
              },
              {
                title: 'Useful Chunks',
                desc: 'ネイティブがよく使う表現の塊（コロケーション・定型句）です。単語単体ではなく「まとまり」で覚えることで、流暢さが向上します。',
              },
              {
                title: 'Mini Test',
                desc: 'セッション末尾の3問クイズです（Speaking AI モードのみ）。チャンクの使い方・意味・変換を問います。2問以上正解でパスとなり、結果はDBに保存されます。',
              },
              {
                title: 'JP メモ（日本語メモ）',
                desc: '最終ステップで自由に日本語のメモを入力できます。気づいたこと・次回の目標・疑問点など何でもOKです。入力したメモはレビューログ詳細ページに表示されます。',
              },
              {
                title: 'Retry same topic',
                desc: 'レビューログ詳細ページの「Retry same topic」ボタンで、同じトピック・モードでセッションを再開始できます。苦手だったトピックを繰り返し練習するのに便利です。',
              },
              {
                title: 'Weak Points',
                desc: 'AIが採点時に識別した弱点タグ（例: article_misuse / tense_error）です。ダッシュボードで累計回数が確認でき、重点的に練習すべき領域が分かります。',
              },
              {
                title: 'Review Log',
                desc: '過去のセッション結果（チャンク・弱点・次回フォーカス・JP メモ）の一覧です。/log ページから参照でき、復習や振り返りに使えます。',
              },
              {
                title: 'セッション再開',
                desc: 'セッション途中でページを閉じたり誤ってリロードした場合でも、再度同じセッションURLにアクセスすれば、最後に保存したステップから再開できます（24時間以内）。',
              },
            ].map(({ title, desc }) => (
              <Card key={title} className="p-4">
                <p className="text-sm font-medium text-[#e5e5e5] mb-1">{title}</p>
                <p className="text-xs text-[#888] leading-relaxed">{desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Tips */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            学習のコツ
          </h2>
          <Card accent className="p-5">
            <ul className="flex flex-col gap-4">
              {[
                {
                  icon: '01',
                  tip: '毎日同じ時間帯に30分だけ',
                  detail:
                    '短時間の集中練習を高頻度で繰り返すことが、長期記憶への定着につながります。週1回の長時間練習より、毎日30分の方が効果的です。',
                },
                {
                  icon: '02',
                  tip: 'Diff ハイライトをじっくり読む',
                  detail:
                    'SLAでは「気づき（Noticing）」が習得の入口です。緑と赤のハイライトを確認して、自分の英語との違いをひとつひとつ意識しましょう。',
                },
                {
                  icon: '03',
                  tip: 'Chunksを声に出して繰り返す',
                  detail:
                    'チャンクは「音として」覚えることが重要です。黙読だけでなく、必ずRead Aloudステップで声に出して何度も繰り返してください。',
                },
                {
                  icon: '04',
                  tip: 'Reproduceは「見ないで」書く',
                  detail:
                    'Corrected version を見ながら書き写すのではなく、記憶から再生産することに意味があります。多少不完全でも構いません。',
                },
                {
                  icon: '05',
                  tip: 'JP メモを活用する',
                  detail:
                    '「この表現は〇〇のシーンで使えそう」「□□の文法がまだ怪しい」など、その場で気づいたことを日本語で残しておくと、次回のレビューが深まります。',
                },
                {
                  icon: '06',
                  tip: '苦手トピックは「Retry same topic」で繰り返す',
                  detail:
                    'ログ詳細画面の「Retry same topic」ボタンで同じトピックを再練習できます。一度うまくできなかったトピックこそ繰り返すことで定着します。',
                },
                {
                  icon: '07',
                  tip: '弱点タグをダッシュボードで定期確認',
                  detail:
                    '同じ弱点タグが積み上がっている場合、そのカテゴリに特化したセッションを意識的に増やしましょう。パターンエラーの根本修正につながります。',
                },
              ].map(({ icon, tip, detail }) => (
                <li key={icon} className="flex gap-4">
                  <span className="flex-shrink-0 font-mono text-xs text-[#4ade80] w-6 pt-0.5">
                    {icon}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#e5e5e5] mb-0.5">{tip}</p>
                    <p className="text-xs text-[#888] leading-relaxed">{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* FAQ */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#e5e5e5] tracking-wide uppercase">
            よくある質問
          </h2>
          <div className="flex flex-col gap-3">
            {[
              {
                q: 'AIキー（ANTHROPIC_API_KEY）なしでも使えますか？',
                a: 'はい、使えます。APIキーが未設定または無効な場合、セッション設定画面が自動的に Self-check モードに切り替わります。AI添削・採点なしで学習フロー全体を体験できます。実際の添削・評価を受けるにはAPIキーの設定が必要です（1セッション約$0.01〜0.03）。',
              },
              {
                q: 'セッション途中でページを閉じてしまいました。再開できますか？',
                a: 'はい。同じセッションURL（/session/[id]）に再度アクセスすれば、最後に保存したステップから再開できます。入力テキスト・AIの添削結果・チャンクなどはlocalStorageに自動保存されており、24時間以内であれば復元されます。',
              },
              {
                q: 'データはどこに保存されますか？',
                a: 'セッション結果・チャンク・弱点タグ・JPメモはSupabase（PostgreSQL）に永続保存されます。Row Level Securityにより自分のデータにしかアクセスできません。ブラウザのlocalStorageにはセッション中の一時状態が保存され、セッション完了時に自動削除されます。',
              },
              {
                q: 'Diff ハイライトはどう読めばいいですか？',
                a: '緑のハイライトはAIが追加・変更した部分、赤の打ち消し線はあなたの元の表現で削除された部分です。「なぜここが変わったのか」を意識しながら読むと学習効果が高まります。',
              },
              {
                q: 'Supabaseを設定しなくても動きますか？',
                a: '一部の機能は動作しますが、セッション結果の保存・ログ参照・ダッシュボードはSupabaseが必要です。Supabase URLが未設定の場合、ホーム画面に設定案内が表示されます。',
              },
              {
                q: '音声入力には対応していますか？',
                a: '現在はテキスト入力のみです。Web Speech APIを使った音声入力は今後のアップデートで対応予定です。',
              },
              {
                q: 'IELTS・TOEICの対策にも使えますか？',
                a: '現在は汎用的な英語力向上を目的とした設計です。IELTS / TOEICに特化したモードは今後のロードマップで追加予定です。',
              },
            ].map(({ q, a }) => (
              <Card key={q} className="p-4">
                <p className="text-sm font-medium text-[#e5e5e5] mb-2">{q}</p>
                <p className="text-xs text-[#888] leading-relaxed">{a}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Footer spacer */}
        <div className="text-xs text-[#444] text-center pb-4">
          SLA-based English Practice — 30 min · noticing → correction → reproduction
        </div>

      </div>
    </main>
  )
}
