---

# `docs/prompts/active/step6_prompt.md`

```md
# Step 6 Prompt — ベータ公開・マネタイズ最低限整備

## 目的

アプリを身内・知人・英語学習者に使ってもらえる最低限のベータ版にする。

ここでは大規模課金機能やStripe連携は実装しない。
目的は，有料化前に「使えるプロダクト」として見せられる状態にすること。

## 実装内容

### 1. Landing / Guideを整理

対象：

- app/page.tsx
- app/guide/page.tsx

追加する内容：

- このアプリでできること
- 30分学習フロー
- scenario別練習の説明
- Listening → Speaking連動の説明

## 2. Beta利用導線を作る

ホーム画面に以下を明示：

- Start Practice
- View Logs
- Dashboard
- How to Use

## 3. 利用制限の最低限表示

APIコスト管理のため，UI上に以下を表示：

```txt
Beta version: Please use up to 3 AI sessions per day.