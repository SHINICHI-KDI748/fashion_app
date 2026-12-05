# SLA英語学習アプリ — 最短ロードマップ

## 現在地

Sprint 3まで完了。

実装済み：
- Speaking基本セッション
- Listening基本セッション
- AI添削
- チャンク抽出
- 評価
- ミニテスト
- Supabase保存
- ログ表示
- ダッシュボード
- localStorage復元
- AIエラーハンドリング

未実装：
- シチュエーション別メニュー
- YouTube URL / transcript入力
- Listening → Speaking連動セッション
- scenario別ログ・分析
- scenario別AIプロンプト

## Phase 1: Scenario基盤追加

目的：
既存のmode_typeに加えて，学習場面を管理できるようにする。

実装内容：
- scenario_type を追加
- scenario定義ファイルを作成
- setup画面にscenario選択UIを追加
- session / review_logs にscenario情報を保存
- 既存Speaking / Listeningを壊さない

対象ファイル：
- lib/session-config.ts
- lib/types.ts
- app/session/setup/page.tsx
- supabase/schema.sql
- components/session/SpeakingSession.tsx
- components/session/ListeningSession.tsx

完了条件：
- Business Meeting / Small Talk / Restaurant を選択できる
- 選択したscenarioがDBとログに保存される
- 既存のOpinion / Small talk / Meeting / Storyが壊れない

## Phase 2: YouTube / Transcript Listening機能

目的：
YouTube動画のスクリプトや手入力transcriptからListeningメニューを作成できるようにする。

実装内容：
- URL入力欄を追加
- transcript貼り付け欄を追加
- まずはYouTube API連携ではなく，transcript貼り付け方式を優先
- AIがtranscriptを分析
- 場面，機能，チャンク，聞き取りポイントを抽出

対象ファイル：
- app/session/setup/page.tsx
- app/api/ai/analyze-material/route.ts
- components/session/ListeningSession.tsx
- lib/types.ts

完了条件：
- transcriptを貼るとListeningセッションを開始できる
- AIが重要チャンクを抽出する
- 学習者がsummaryを書ける
- 評価結果が保存される

## Phase 3: Listening → Speaking連動セッション

目的：
聞いた素材から抽出したチャンクを使い，そのままスピーキング練習へ移行できるようにする。

実装内容：
- Listening完了後に「Practice speaking with these chunks」ボタンを追加
- 抽出済みチャンクをSpeakingSessionへ引き継ぐ
- scenarioに合わせたスピーキング課題をAIが生成
- Reproduce / Evaluate / Mini Testまで実行

対象ファイル：
- components/session/ListeningSession.tsx
- components/session/SpeakingSession.tsx
- app/session/[id]/page.tsx
- app/api/ai/speaking-task/route.ts

完了条件：
- Listeningで抽出したチャンクをSpeakingで使える
- Restaurantなら注文練習，Meetingなら意見・確認練習になる
- ログにListeningとSpeakingの連動情報が残る

## Phase 4: Scenario別AIプロンプト分離

目的：
全シチュエーションで同じAI指示を使うのではなく，場面ごとに評価基準と出力形式を変える。

実装内容：
- prompts/scenarios/ を作成
- business_meeting.ts
- small_talk.ts
- restaurant.ts
- workplace.ts
- AI API側でscenario_typeに応じてプロンプトを切り替える

対象ファイル：
- lib/ai/prompts/
- app/api/ai/correct/route.ts
- app/api/ai/chunks/route.ts
- app/api/ai/evaluate/route.ts
- app/api/ai/material/route.ts

完了条件：
- Restaurantでは注文・依頼・クレーム表現を重視
- Meetingでは論理展開・丁寧な反論・確認表現を重視
- Small Talkでは自然なリアクション・質問返しを重視

## Phase 5: Scenario別ログ・ダッシュボード

目的：
どの場面で弱いか，どのチャンクを覚えたかを見える化する。

実装内容：
- review_logsにscenario_typeを表示
- log一覧でscenario filterを追加
- dashboardにscenario別セッション数を表示
- 弱点タグをscenario別に集計

対象ファイル：
- app/log/page.tsx
- app/log/[id]/page.tsx
- app/dashboard/page.tsx
- supabase/schema.sql

完了条件：
- Restaurantだけのログを確認できる
- Business Meetingの弱点だけを確認できる
- 次に練習すべきscenarioが分かる

## 最短実装順

1. scenario_type追加
2. setup画面にscenario選択追加
3. DB保存対応
4. transcript入力対応
5. material分析API追加
6. Listeningにscenario分析結果を表示
7. Listening → Speaking連動
8. scenario別プロンプト分離
9. scenario別ログ表示
10. dashboard拡張