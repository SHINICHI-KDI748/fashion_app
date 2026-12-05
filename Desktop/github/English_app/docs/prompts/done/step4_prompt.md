# Step 4 Prompt — Scenario別AIプロンプト分離

## 目的

scenario_type ごとにAIの添削・チャンク抽出・評価基準を分ける。

これにより，Restaurantなら注文英語，Business Meetingなら会議英語として正しく修正・評価される状態にする。

## 実装内容

### 1. scenario prompt管理ファイルを作成

新規作成：

- lib/ai/scenario-prompts.ts

以下を実装：

- getScenarioCorrectionPrompt()
- getScenarioChunksPrompt()
- getScenarioEvaluationPrompt()
- getScenarioSpeakingTaskPrompt()

対象scenario：

- business_meeting
- small_talk
- restaurant
- workplace_daily

## 2. 各AI APIにscenario分岐を追加

対象：

- app/api/ai/correct/route.ts
- app/api/ai/chunks/route.ts
- app/api/ai/evaluate/route.ts
- app/api/ai/material/route.ts
- app/api/ai/generate-speaking-task/route.ts

## 3. scenario別評価基準

### business_meeting

重視：

- 論理性
- 丁寧な反論
- 確認表現
- 進捗報告

### small_talk

重視：

- 自然なリアクション
- 質問返し
- 会話継続
- カジュアルさ

### restaurant

重視：

- 丁寧な依頼
- 注文
- 修正
- 待ち時間確認
- トラブル対応

### workplace_daily

重視：

- 依頼
- 報告
- 確認
- 問題共有

## 完了条件

- scenario_typeによってAIの出力が変わる
- Restaurantではレストラン表現が優先される
- Meetingではビジネス表現が優先される
- 既存のSpeaking / Listeningが壊れない

## 出力要求

実装後，以下を報告する。

1. 変更ファイル一覧
2. scenario別プロンプトの構造
3. 各APIへの反映内容
4. 動作確認手順