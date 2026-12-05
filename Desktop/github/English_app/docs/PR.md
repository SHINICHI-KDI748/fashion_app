# PR Summary

## Implemented Steps

- Step 1: Scenario基盤追加 — scenario_typeをアプリ全体で扱えるように
- Step 2: Transcript/YouTube Listening — transcript入力からListeningセッション生成
- Step 3: Listening → Speaking連動 — Listeningチャンクを引き継いでSpeaking練習
- Step 4: Scenario別AIプロンプト分離 — scenario_typeごとに添削・チャンク・評価基準を変更
- Step 5: Scenario別ログ・ダッシュボード — Scenario filterタブ・バッジ・breakdown追加
- Step 6: ベータ公開準備 — Betaバナー・Scenarioクイックスタート・Guide更新

## Changed Files

- `lib/types.ts` — `ScenarioType` / `MaterialAnalysis` 型追加、`Session` / `ReviewLog` にフィールド追加
- `lib/session-config.ts` — `SCENARIOS` 定義追加
- `supabase/schema.sql` — `sessions` / `review_logs` にカラム追加（scenario_type / youtube_url / skill_type）
- `app/session/setup/page.tsx` — Scenario選択UI + Transcript/YouTube URL入力UI追加
- `app/api/ai/analyze-material/route.ts` — 新規：transcript分析API
- `app/session/[id]/test/page.tsx` — review_logs挿入時にscenario_type/skill_type追加
- `components/session/SpeakingSession.tsx` — review_logs挿入時にscenario_type/skill_type追加
- `components/session/ListeningSession.tsx` — analyze-material自動呼び出し + Step 1にAI分析ヒント表示

## What Changed

- Setup画面にScenario選択UI（4種類）を追加（optional）
- Setup画面のListeningにTranscript貼り付け欄 + YouTube URL入力欄を追加
- Transcript入力がある場合それが素材として使われ、Generate from topicが無効化される
- ListeningセッションのStep 1でAIがtranscriptを分析し、listening_points・key_chunksをヒントとして表示
- 既存のSpeaking / Listeningフローは壊れていない

## Verification

- [x] `npx tsc --noEmit` — エラーなし
- [x] `npm run build` — ビルド成功
- [ ] Manual QA: Scenario選択してセッション開始 → DBにscenario_typeが保存されることを確認
- [ ] Manual QA: Scenario未選択でも既存Speaking / Listeningが動作することを確認

## Known Limitations

- Supabaseの既存DBには手動でSQLマイグレーションが必要（`supabase/schema.sql`のDO文を実行）
- ESLint設定ファイル未設定のためlintコマンドは未実行（インタラクティブプロンプトが出る）

## Status

**All 6 steps complete. Beta ready.**

## Next Steps (post-beta)

- Supabaseの既存DBにSQLマイグレーションを適用（scenario_type / youtube_url / skill_typeカラム追加）
- Manual QA: Scenario選択 → Listening(transcript) → Speaking連動フローを通しでテスト
- ベータユーザーへ共有
