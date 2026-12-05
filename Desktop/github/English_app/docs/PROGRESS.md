# SLA英語学習アプリ — 進捗・設計メモ

> 最終更新: 2026-04-25（Phase 1 全Step完了 — Beta Ready）

---

## プロジェクト概要

### 目的

第二言語習得（SLA）理論に基づく1回30分の英語スピーキング・リスニング練習アプリ。
「気づき → 修正 → 再生産」というサイクルを1セッション内に凝縮し、AI（Claude）が添削・チャンク抽出・評価を担う。

学習者が行うこと：
- 話す（Opinion / Small talk / Meeting / Story）
- 聴いた素材を分析・要約する
- AIから返ってきた修正版を読み上げ → 再生産 → ミニテストで定着を確認

### 技術スタック

| レイヤー | 採用技術 |
|---|---|
| フロントエンド | Next.js 15 (App Router) + TypeScript |
| スタイリング | Tailwind CSS（ダークテーマ固定） |
| バックエンド | Next.js API Routes（サーバーレス） |
| AI | Anthropic Claude API（claude-sonnet-4-6） |
| DB / Auth | Supabase（PostgreSQL + Row Level Security） |
| デプロイ | Vercel |

---

## 現在の実装状況

### 完了している機能

#### Sprint 1（MVP基盤）
- [x] ホーム画面（セッション開始・ダッシュボード・ログへのナビゲーション）
- [x] セッションセットアップ画面（skill / mode / topic 選択、AI/Self-check モード切替）
- [x] Speakingセッション全ステップ（Topic → Output → Correction → Chunks → Read Aloud → Reproduce → Evaluate → Mini Test）
- [x] Listeningセッション全ステップ（Material → Topic → Functions → Chunks → Summary → Evaluate）
- [x] AI APIエンドポイント5本（correct / chunks / evaluate / material / test / status）
- [x] AIキーなし時の Self-check モード（フォールバック / 自己採点フロー）
- [x] Supabase認証（メールログイン、サインアップ、エラーの日本語訳）
- [x] セッション・ステップ・ミニテスト・レビューログ・弱点タグのDB保存
- [x] レビューログ一覧ページ（/log）・詳細ページ（/log/[id]）
- [x] ダッシュボード（/dashboard）
- [x] Row Level Security（全テーブルにユーザー自身のデータのみアクセス可）
- [x] ヘッダー・カード・ProgressBar 等の共通UIコンポーネント
- [x] ガイドページ（/guide）— アプリ内使い方ドキュメント

#### Sprint 2（UX強化・学習効果強化）
- [x] **セッション状態の localStorage 永続化** — ページリロード後もステップ・入力値・AIデータを復元（`lib/session-cache.ts`）
- [x] **Diff ハイライト表示** — Correction ステップで original vs corrected を単語単位で色分け（追加=緑、削除=赤打ち消し線）
- [x] **日本語メモ欄（jp_note）** — Speaking/Listening 最終ステップにメモ入力 UI を追加、`review_logs.jp_note` に保存、ログ詳細ページに表示
- [x] **同トピックで再挑戦ボタン** — ログ詳細ページに「Retry same topic」ボタンを追加、セッションセットアップ画面に skill/mode/topic をクエリパラメータで渡して自動プリフィル
- [x] **ログアウト機能** — ホーム画面フッターにログアウトボタンを追加（`components/ui/LogoutButton.tsx`）

#### Sprint 3（Beta品質 — AIエラーハンドリング・UX強化）
- [x] **`lib/ai-error.ts`** — Anthropic SDK エラー種別（RateLimit / Auth / Timeout / InternalServer）を分類し、構造化エラー `{ error, code, retryable }` を返すサーバーユーティリティ
- [x] **`lib/ai-fetch.ts`** — クライアント側 AI フェッチラッパー。35秒タイムアウト（`AbortSignal.timeout`）、HTTP/JSON エラーを `AIFetchError { message, code, retryable, status }` に変換
- [x] **全 AI API ルートにエラーハンドリング追加** — `correct / chunks / evaluate / material / test` の全5ルートに `handleAnthropicError` ラップを適用。module-level client に `timeout: 25_000` を設定
- [x] **`SpeakingSession` — エラーバナー＋リトライ/スキップ** — `SessionError` 型・`ErrorBanner` コンポーネント・`aiError` / `loadingMsg` / `skipReproEval` state を追加。AI失敗時に inline バナーで「再試行」「Self-checkで続ける」を提示
- [x] **`SpeakingSession` — ステップ別ローディングメッセージ** — "Correcting your English..." / "Extracting useful chunks..." / "Evaluating your response..." を animate-pulse で表示
- [x] **`ListeningSession` — エラーバナー＋リトライ/スキップ** — 同パターンを Listening にも適用。評価失敗時 `skipAIEval` フラグで `SummaryEvalManualStep` へフォールバック。ローディングメッセージ "Evaluating your summary..." 追加
- [x] **`test/page.tsx` — 問題生成・採点エラーハンドリング** — `initError`（問題生成失敗）・`submitError`（採点失敗）状態を追加。エラー時に赤バナーと再試行ボタンを表示
- [x] **`setup/page.tsx` — 素材生成エラーハンドリング** — `genError` 状態を追加。Generate material 失敗時にトピック入力欄下にエラーメッセージを表示
- [x] **`docs/QA_CHECKLIST.md`** — 外部ベータ向け手動 QA チェックリストを新規作成（Auth / Setup / Speaking AI+Self / Listening AI+Self / Mini Test / Log / Dashboard / Mobile / AI failure 全ルート）

#### Phase 1 Step 6（ベータ公開準備） — 2026-04-25 完了
- [x] `app/page.tsx` — Betaバナー追加、Scenario別クイックスタートカード追加、ナビ整理
- [x] `app/guide/page.tsx` — Scenario別練習セクション追加、Listening→Speaking連動フロー説明追加
- [x] ビルド・型チェック通過

#### Phase 1 Step 5（Scenario別ログ・ダッシュボード） — 2026-04-25 完了
- [x] `app/log/page.tsx` — Scenario filterタブを追加、各ログカードにscenarioラベルと弱点タグ表示
- [x] `app/log/[id]/page.tsx` — ログ詳細にscenarioバッジを表示、Retryボタンにscenarioパラメータを追加
- [x] `app/dashboard/page.tsx` — Scenario breakdownセクション追加（棒グラフ風に練習回数を可視化）
- [x] ビルド・型チェック通過

#### Phase 1 Step 4（Scenario別AIプロンプト分離） — 2026-04-25 完了
- [x] `lib/ai/scenario-prompts.ts` 新規作成（4種のscenario × 4種の用途別ヒントを定義）
- [x] `app/api/ai/correct/route.ts` — scenario_typeを受け取りプロンプトに注入
- [x] `app/api/ai/chunks/route.ts` — scenario_typeを受け取りプロンプトに注入
- [x] `app/api/ai/evaluate/route.ts` — scenario_typeを受け取りプロンプトに注入
- [x] `app/api/ai/material/route.ts` — scenario_typeを受け取りプロンプトに注入
- [x] SpeakingSession / ListeningSession からAPI呼び出し時にscenario_typeを渡す
- [x] ビルド・型チェック通過

#### Phase 1 Step 3（Listening → Speaking連動） — 2026-04-25 完了
- [x] `app/api/ai/generate-speaking-task/route.ts` 新規作成（chunks+scenario→スピーキングタスク生成）
- [x] `lib/session-cache.ts` に `linkedListeningChunks` フィールド追加
- [x] ListeningSessionのStep 6（評価完了後）に「Practice speaking with these chunks」ボタン追加
- [x] ボタンクリック時：セッション完了→タスク生成→新Speakingセッション作成→チャンクをlocalStorageに保存→遷移
- [x] SpeakingSessionのStep 1・Step 4にリスニングチャンクのヒントを表示
- [x] ビルド・型チェック通過

#### Phase 1 Step 2（Transcript/YouTube Listening） — 2026-04-25 完了
- [x] `Session` 型に `youtube_url` フィールドを追加
- [x] `MaterialAnalysis` 型を `lib/types.ts` に追加
- [x] `supabase/schema.sql` に `youtube_url` カラムとマイグレーション文を追加
- [x] `app/api/ai/analyze-material/route.ts` 新規作成（transcript → topic_summary/functions/key_chunks/listening_points抽出）
- [x] Setup画面のListening欄をTranscript入力 + YouTube URL + Generate from topicに再設計
- [x] ListeningSessionでanalyze-material自動呼び出し + Step 1にAI分析結果表示
- [x] ビルド・型チェック通過

#### Phase 1 Step 1（Scenario基盤追加） — 2026-04-25 完了
- [x] `ScenarioType` 型を `lib/types.ts` に追加
- [x] `SCENARIOS` 定義を `lib/session-config.ts` に追加
- [x] `Session` / `ReviewLog` 型に `scenario_type` フィールドを追加
- [x] `supabase/schema.sql` に `scenario_type` カラムとマイグレーション文を追加
- [x] セッションセットアップ画面にScenario選択UIを追加
- [x] DB保存時（sessions / review_logs）に `scenario_type` を含めるよう更新
- [x] ビルド・型チェック通過

### 未着手の機能（今後の実装候補）

- [ ] 音声入力（Web Speech API）
- [ ] ストリーク・学習継続記録
- [ ] 週次レポートの自動生成
- [ ] フラッシュカード（チャンクの反復練習）
- [ ] Anki連携（チャンクのエクスポート）
- [ ] IELTS / TOEICモード（試験特化プロンプト）
- [ ] プッシュ通知 / リマインダー
- [ ] 複数ラウンド連続セッション
- [ ] 共有・公開セッション（SNS投稿）

---

## ディレクトリ構成と各ファイルの役割

```
English_app/
├── app/
│   ├── page.tsx                  # ホーム画面（グリーティング＋LogoutButton）
│   ├── layout.tsx                # ルートレイアウト（フォント・背景色設定）
│   ├── globals.css               # グローバルスタイル
│   ├── guide/
│   │   └── page.tsx              # 使い方ガイドページ
│   ├── dashboard/
│   │   └── page.tsx              # ダッシュボード（セッション数・弱点タグ集計）
│   ├── log/
│   │   ├── page.tsx              # レビューログ一覧
│   │   └── [id]/
│   │       └── page.tsx          # ログ詳細（Retry same topic ボタン付き）
│   ├── auth/                     # Supabase認証ページ（ログイン・サインアップ）
│   ├── session/
│   │   ├── setup/
│   │   │   └── page.tsx          # セッション設定（skill/mode/topic クエリパラメータ対応）
│   │   └── [id]/
│   │       ├── page.tsx          # セッション振り分け（Speaking / Listening）
│   │       └── test/
│   │           └── page.tsx      # Mini Test（jp_note を localStorage から取得して保存）
│   └── api/
│       └── ai/
│           ├── correct/route.ts  # テキスト添削
│           ├── chunks/route.ts   # Useful Chunks抽出
│           ├── evaluate/route.ts # Reproduce / Summary評価
│           ├── material/route.ts # Listening用素材生成
│           ├── test/route.ts     # Mini Test問題生成・採点
│           └── status/route.ts   # APIキー有効確認
├── components/
│   ├── layout/
│   │   └── Header.tsx            # 共通ヘッダー（タイトル・戻るリンク）
│   ├── session/
│   │   ├── SpeakingSession.tsx   # Speaking フロー（Diff ハイライト・localStorage・jp_note）
│   │   └── ListeningSession.tsx  # Listening フロー（localStorage・jp_note）
│   └── ui/
│       ├── Card.tsx              # カードコンポーネント
│       ├── Button.tsx            # ボタンコンポーネント
│       ├── ProgressBar.tsx       # セッション進捗バー
│       └── LogoutButton.tsx      # ログアウトボタン（client component）
├── lib/
│   ├── supabase/                 # Supabaseクライアント（server / client 分離）
│   ├── session-cache.ts          # localStorage キャッシュ管理（SessionCache 型定義）
│   ├── session-config.ts         # セッションステップ定義・設定
│   ├── ai-error.ts               # Anthropic SDK エラー分類サーバーユーティリティ
│   ├── ai-fetch.ts               # クライアント側 AI フェッチラッパー（35s timeout / 構造化エラー）
│   └── types.ts                  # 共通型定義
├── supabase/
│   └── schema.sql                # DBスキーマ（テーブル・RLS・トリガー定義）
├── docs/
│   ├── PROGRESS.md               # 本ファイル
│   ├── QA_CHECKLIST.md           # 外部ベータ向け手動 QA チェックリスト
│   └── TROUBLESHOOTING.md        # 不具合対応マニュアル
├── .env.local                    # 環境変数（gitignore対象）
└── next.config.ts                # Next.js設定
```

---

## DB設計の解説

### `users`

Supabaseの`auth.users`を拡張するプロファイルテーブル。
サインアップ時にトリガー（`on_auth_user_created`）が自動実行し、`name`（メールのローカルパート）を初期値として挿入する。
ユーザーが後から名前を変更できるよう`update`ポリシーも付与している。

### `sessions`

1回のセッション全体を表すレコード。
- `skill_type`（speaking / listening）でどちらのフローかを区別
- `mode_type`はSpeakingのみ使用（opinion / small_talk / meeting / story）
- `exam_track`は将来的なIELTS/TOEICモード用の予約カラム
- `completed`フラグで途中離脱セッションを識別できる

### `session_steps`

各セッション内のステップを保存する。
- `step_number`でステップ順を管理（sessionとの複合ユニーク制約あり）
- `step_type`はステップの種類（output / correction / chunks 等）
- `user_response` / `corrected_response` / `useful_chunks_text`に各ステップの入出力を格納
- セッション削除時にカスケード削除される

### `mini_tests`

セッション末尾のミニテスト結果を保存。
- `score`（0〜3）と`passed`（bool）で合否判定
- `feedback_text`にAIの総評を保存

### `review_logs`

セッション全体の振り返りサマリ。
- `useful_chunks_text`：そのセッションで学んだチャンクの一覧
- `weak_point_text`：AIが指摘した弱点
- `tomorrow_focus_text`：次回練習すべき点
- `jp_note`：セッション最終ステップで入力した日本語メモ。Speaking AI はミニテストページ経由で保存（localStorage 経由）

### `weak_points`

ユーザーごとの弱点タグを集計するテーブル。
- `upsert_weak_point`関数でタグが既存の場合はcountをインクリメント
- これによりダッシュボードで「最も多い弱点」をランキング表示できる

---

## AI APIの使い方

すべてのエンドポイントは`POST`で`/api/ai/<endpoint>`にリクエストを送る。
`ANTHROPIC_API_KEY`が未設定の場合はフォールバックのダミーデータを返すので、APIキーなしでもUIの動作確認が可能。

### `POST /api/ai/correct`

**用途**: ユーザーの英語テキストを添削する（Speakingセッション Step 2）

**リクエスト**:
```json
{ "text": "...", "topic": "...", "mode": "opinion" }
```

**レスポンス**:
```json
{
  "corrected": "修正後テキスト",
  "diff_notes": "変更点の説明",
  "weak_points": ["article_misuse", "tense_error"]
}
```

### `POST /api/ai/chunks`

**用途**: 修正済みテキストからUseful Chunksを抽出する（Step 3）

**リクエスト**:
```json
{ "corrected": "...", "topic": "...", "mode": "opinion" }
```

**レスポンス**:
```json
{
  "chunks": [
    { "phrase": "To be honest,", "usage": "自分の意見を率直に述べるとき" }
  ]
}
```

### `POST /api/ai/evaluate`

**用途**: Reproduce（Speaking Step 5）またはListening Summaryの評価

**リクエスト**:
```json
{
  "type": "reproduce",
  "corrected": "...",
  "reproduced": "...",
  "topic": "...",
  "mode": "opinion"
}
```
または
```json
{
  "type": "listening",
  "material": "...",
  "summary": "...",
  "chunks": [...]
}
```

**レスポンス**:
```json
{
  "score": 4,
  "feedback": "...",
  "weak_points": ["filler_words"],
  "tomorrow_focus": "..."
}
```

### `POST /api/ai/material`

**用途**: Listeningセッション用の英語素材（会話・モノローグ）を生成する

**リクエスト**:
```json
{ "topic": "プロジェクトの締め切り調整" }
```

**レスポンス**:
```json
{ "material": "A: ...\nB: ..." }
```

### `POST /api/ai/test`

**用途**: セッション末尾のMini Testの問題生成（`action: "generate"`）と採点（`action: "grade"`）

**問題生成リクエスト**:
```json
{ "action": "generate", "topic": "...", "mode": "...", "corrected": "...", "chunks": [...] }
```

**採点リクエスト**:
```json
{ "action": "grade", "questions": [...], "answers": [...] }
```

**採点レスポンス**:
```json
{
  "score": 2,
  "passed": true,
  "feedback": "Well done! You recalled 2 out of 3 chunks correctly."
}
```

---

## ローカル起動手順

### 1. Supabaseプロジェクトを作成

1. [https://supabase.com](https://supabase.com) でプロジェクトを新規作成
2. プロジェクトの **Settings → API** から以下を取得：
   - `Project URL`
   - `anon public` キー

### 2. スキーマを実行

Supabaseの **SQL Editor** を開き、`supabase/schema.sql` の内容を全コピーして実行する。
テーブル・RLSポリシー・トリガーがすべて作成される。

### 3. 環境変数を設定

プロジェクトルートに `.env.local` を作成：

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# AIを使う場合（任意）
ANTHROPIC_API_KEY=sk-ant-...
```

`ANTHROPIC_API_KEY` は省略可能。省略時はフォールバック応答でUIの動作確認ができる。

### 4. 依存パッケージをインストール

```bash
npm install
```

### 5. 開発サーバーを起動

```bash
npm run dev
```

`http://localhost:3000` でアプリが起動する。

---

## Vercelデプロイ手順

1. GitHub / GitLabリポジトリにpush
2. [https://vercel.com](https://vercel.com) でリポジトリをインポート
3. **Settings → Environment Variables** に以下を追加：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ANTHROPIC_API_KEY`
4. Supabaseの **Authentication → URL Configuration** に、VercelのデプロイURL（例: `https://myapp.vercel.app`）を追加する
   - Site URL
   - Redirect URLs（`https://myapp.vercel.app/auth/callback`）
5. Vercelで **Deploy** を実行

---

## 今後の展開ロードマップ

### Phase 1: MVP安定化

**概要**
現在の基本機能を磨き、実際に使える品質に引き上げるフェーズ。バグ修正・エラーハンドリング・UX改善が主な作業。

**具体的な実装タスク**

| タスク | 詳細 |
|---|---|
| ネットワークエラーハンドリング | AI APIコール失敗時にリトライUI・エラーメッセージを表示 |
| セッション中断の復元 | ページリロード時にlocalStorageからステップ状態を復元 |
| ローディングスケルトン | AI応答待ち中のUXを改善（スピナー → スケルトンUI） |
| 入力バリデーション | 空テキスト送信・極端に短い入力を弾くチェック |
| モバイルレイアウト最適化 | タップターゲット・フォントサイズのモバイル調整 |
| ガイドページ（/guide） | アプリの使い方をアプリ内で参照できるページを追加 |
| 404 / エラーページ | 適切なエラーUIを設置 |
| Supabase接続エラーの分かりやすい表示 | 設定未完了ユーザーへの案内改善 |

**関連ファイル**
- `app/session/[id]/page.tsx`
- `app/api/ai/*/route.ts`（全エンドポイント）
- `app/guide/page.tsx`（新規追加）
- `components/ui/`（スケルトン等のUIコンポーネント追加）

**推定工数**: 1〜2週間

---

### Phase 2: 学習効果強化

**概要**
SLAの観点から「気づき → 修正 → 再生産」サイクルの質を高めるフェーズ。複数ラウンド、モード別のプロンプト最適化、音声入力が主な対象。

**具体的な実装タスク**

| タスク | 詳細 |
|---|---|
| 複数ラウンド対応 | 1セッション内で2〜3ラウンド繰り返す（チャンクを蓄積しながら再度Reproduce） |
| モード別プロンプト最適化 | Opinion / Small talk / Meeting / Story それぞれに最適なプロンプトを個別チューニング |
| Listeningレベル調整 | 素材の難易度（語彙・スピード・長さ）をユーザーが選択できる |
| 音声入力（Web Speech API） | ブラウザのSpeech Recognition APIでスピーキングをテキスト化 |
| チャンクの難易度タグ付け | 各チャンクにCEFRレベルを付与し、学習者に適したものを優先表示 |
| Reproduce自動採点の精度向上 | 意味的類似度でフレキシブルに評価（現状は文字列一致寄り） |
| セッション後フィードバックの詳細化 | 弱点ごとの例文・説明をAIが追加提供 |

**関連ファイル**
- `app/session/[id]/page.tsx`（ラウンド管理ロジック）
- `app/api/ai/correct/route.ts`（モード別プロンプト分岐）
- `app/api/ai/evaluate/route.ts`（採点ロジック改善）
- `lib/session-config.ts`（ステップ定義の拡張）

**推定工数**: 3〜4週間

---

### Phase 3: 継続性強化

**概要**
「毎日30分」の習慣化をサポートするフェーズ。ストリーク、通知、週次レポートで継続モチベーションを維持する。

**具体的な実装タスク**

| タスク | 詳細 |
|---|---|
| ストリーク記録 | 連続学習日数をDBに記録し、ホーム画面に表示 |
| ストリーク維持通知 | 当日セッション未実施の場合、夜にブラウザプッシュ通知を送る |
| 週次レポート生成 | 7日間のチャンク・弱点タグ・セッション数を集計してレポートページを生成 |
| 月次カレンダービュー | ダッシュボードにカレンダー形式で学習日を表示 |
| 目標設定 | ユーザーが「週X回」「月Y時間」の目標を設定できる |
| リマインダーメール | Supabase Edge FunctionsでCronジョブを設定し、メール通知を送る |

**関連ファイル**
- `supabase/schema.sql`（streaks テーブル追加）
- `app/dashboard/page.tsx`（ストリーク・カレンダー表示）
- `app/api/report/route.ts`（新規：週次レポートAPI）
- Supabase Edge Functions（新規：通知用Cron）

**推定工数**: 2〜3週間

---

### Phase 4: コンテンツ拡張

**概要**
学習素材のライブラリ化と、チャンクを活用した復習メカニズムを整えるフェーズ。Ankiとの連携でSRS（間隔反復学習）も実現する。

**具体的な実装タスク**

| タスク | 詳細 |
|---|---|
| 教材ライブラリ | ジャンル別（ビジネス / 日常会話 / ニュース）の既存素材を管理者がキュレーション |
| フラッシュカード | 過去セッションのチャンクを一問一答形式で復習するUI |
| SRS（間隔反復）ロジック | SM-2アルゴリズムで次回復習日を計算しDBに保存 |
| Ankiエクスポート | チャンクをAnkiのCSV/apkg形式でダウンロード |
| カスタム素材アップロード | ユーザーが自分のリスニング素材（テキスト）を貼り付けてセッションを開始 |
| チャンクお気に入り機能 | 重要と感じたチャンクに星を付けてリスト管理 |

**関連ファイル**
- `supabase/schema.sql`（materials / flashcards / srs_schedules テーブル追加）
- `app/flashcard/page.tsx`（新規）
- `app/library/page.tsx`（新規）
- `app/api/export/anki/route.ts`（新規）

**推定工数**: 4〜6週間

---

### Phase 5: スケール

**概要**
複数ユーザーが利用できる状態に整備し、試験特化コンテンツやコミュニティ機能を追加するフェーズ。

**具体的な実装タスク**

| タスク | 詳細 |
|---|---|
| マルチユーザー管理画面 | 管理者が登録ユーザーの利用状況を俯瞰できるダッシュボード |
| IELTS / TOEICモード | 各試験のスコアリング基準に合わせたプロンプト・評価ルーブリック |
| セッション共有 | セッション結果（チャンク・評価）を公開URLでシェア |
| SNS投稿テンプレート | 「本日の学習チャンク」をTwitter/X・Instagramに投稿しやすいカード形式に整形 |
| コミュニティ掲示板 | 同レベルの学習者同士でトピックを共有・ディスカッション |
| 使用量・課金管理 | API使用量の可視化、将来的なサブスクリプションプランへの対応準備 |
| パフォーマンス最適化 | ISR / Edge Runtime の活用、Supabaseインデックスの見直し |

**関連ファイル**
- `supabase/schema.sql`（plans / subscriptions テーブル追加）
- `app/admin/`（新規：管理者ページ群）
- `app/session/setup/page.tsx`（試験モード選択肢の追加）
- `app/api/ai/evaluate/route.ts`（IELTS/TOEICルーブリック対応）

**推定工数**: 2〜3ヶ月

---

## 既知の課題・改善点

1. ~~**セッション状態のリロード非対応**~~ → **Sprint 2 で解決**
   `lib/session-cache.ts` による localStorage 永続化を実装。DB で復元できない値（スコア・selectedFunctions・jp_note 等）は localStorage が補完する。

2. ~~**APIエラーがサイレントフェールしやすい**~~ → **Sprint 3 で解決**
   `lib/ai-error.ts` + `lib/ai-fetch.ts` + `ErrorBanner` により、全 AI ルートで構造化エラー＋リトライ/スキップUIを実装。

3. **音声入力未対応**
   スピーキングの練習なのに入力がテキストのみ。Web Speech API統合が短期的に最も学習体験を改善するはず。

4. **モバイルUXが未最適化**
   テキストエリアのサイズ感・フォントサイズがモバイルで見づらい箇所がある。

5. **Listeningの素材品質がトピックに依存**
   AIが生成する素材のトーン・難易度にばらつきがある。システムプロンプトの追加調整が必要。

6. **Evaluateスコアの基準が不透明**
   スコア1〜5の採点がAIの判断に依存しており、学習者に基準が見えていない。ルーブリックのUI表示を追加する必要がある。

---

## 設計上の判断と理由

### なぜ Next.js App Router を選んだか

- サーバーコンポーネントで認証チェックを初期レンダリング時に完結できる
- API Routesが同一リポジトリ内に置けるため、AI呼び出しのサーバーサイドキャッシュや認証が容易
- Vercelとの親和性が高く、CI/CDを簡単に構築できる

### なぜ Supabase を選んだか

- PostgreSQLのRow Level Securityで、API Routeを経由せずともユーザーデータの分離が保証される
- 認証（メール / OAuth）がすぐに使えるため、Auth部分の実装コストが大幅に削減できる
- リアルタイム機能（将来的なストリーク通知など）への拡張が容易

### なぜ AI呼び出しをすべてサーバーサイドに置いたか

- `ANTHROPIC_API_KEY` をクライアントに露出させないため
- Anthropic SDKはNode.js環境を想定しており、ブラウザで直接実行するのは不適切
- レート制限やログを一元管理しやすい

### なぜダークテーマ固定にしたか

- 長時間の学習時に目への負担が少ない
- デザインの一貫性を保つためにシステム設定対応（ライト/ダーク切替）の複雑性を意図的に削減
- `#0f0f0f` / `#1a1a1a` / `#2a2a2a` の3段階グレーで視覚的な階層を表現

### なぜ1セッションを30分に固定したか

- SLA研究では、短時間の集中練習を高頻度で繰り返す方が長期記憶への定着率が高い
- 「30分なら毎日できる」という心理的ハードルの低さを重視した
- 将来的には10分 / 45分など複数オプションを提供予定
