# Step 1 Prompt — Scenario基盤追加

あなたは，Next.js 15 App Router / TypeScript / Supabase / Tailwind CSS に精通したシニアフルスタックエンジニアです。

このプロジェクトは，SLA理論に基づく英語学習アプリです。

## 現在の状態

既に以下は実装済みです。

- Speakingセッション
- Listeningセッション
- AI添削
- チャンク抽出
- 評価
- ミニテスト
- Supabase認証
- セッション保存
- レビューログ
- ダッシュボード
- localStorageによる復元
- AIエラーハンドリング

## 今回の目的

今回の目的は，既存機能を壊さずに，シチュエーション別学習の基盤を追加することです。

将来的には，以下のscenarioごとにYouTube素材を使ったListeningメニューと，それに連動したSpeakingメニューを作ります。

- business_meeting
- small_talk
- restaurant
- workplace_daily

今回は，その前段階として scenario_type をアプリ全体で扱えるようにしてください。

## 実装要件

### 1. scenario定義を追加

`lib/session-config.ts` または適切な新規ファイルに，scenario定義を追加してください。

最低限，以下を含めてください。

```ts
export type ScenarioType =
  | "business_meeting"
  | "small_talk"
  | "restaurant"
  | "workplace_daily";

export const SCENARIOS = [
  {
    value: "business_meeting",
    label: "Business Meeting",
    description: "Practice opinions, progress updates, clarification, and polite disagreement."
  },
  {
    value: "small_talk",
    label: "Small Talk",
    description: "Practice casual reactions, follow-up questions, and natural conversation flow."
  },
  {
    value: "restaurant",
    label: "Restaurant / Travel",
    description: "Practice ordering, requests, corrections, and travel-related conversations."
  },
  {
    value: "workplace_daily",
    label: "Workplace Daily English",
    description: "Practice daily workplace communication, requests, updates, and issue reporting."
  }
];