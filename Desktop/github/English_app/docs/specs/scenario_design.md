---

# 3. `docs/specs/scenario_design.md`

```md
# Scenario設計仕様（超重要）

このファイルは“設計の軸”。
ここブレると全部崩れる。

---

## 基本原則

SLAにおいて重要なのは：

- 意味のある文脈
- 実際に使う場面
- 再現可能な表現

つまり：

「単語学習」ではなく
「場面ごとの発話パターン学習」

---

## Scenario一覧

### 1. Business Meeting

目的：
論理的に話す

特徴：
- 明確な主張
- 理由
- 反論

例：

- I think we should...
- One concern is...
- That makes sense, but...

---

### 2. Small Talk

目的：
自然な会話

特徴：
- リアクション
- 質問返し
- 会話継続

例：

- That’s interesting!
- How about you?
- I’ve actually been...

---

### 3. Restaurant

目的：
正確に伝える

特徴：
- 丁寧な依頼
- 修正
- クレーム

例：

- Could I get...
- Actually, I ordered...
- I've been waiting...

---

### 4. Workplace Daily

目的：
実務コミュニケーション

特徴：
- 確認
- 依頼
- 報告

例：

- Just to confirm...
- Could you take a look?
- I ran into an issue...

---

## 設計ルール

### NG

- 抽象的な英語
- 教科書英語
- 文法中心

---

### OK

- そのまま使える表現
- 短いチャンク
- 再利用可能

---

## Listening設計

必ず抽出する：

1. summary
2. key_points
3. chunks
4. listening_focus

---

## Speaking設計

必ず含める：

- scenario
- task
- chunk usage

---

## 評価軸

- 正確性
- 自然さ
- 使用チャンク数
- 流暢さ

---

## 最重要

このアプリの価値は：

「聞いて理解」ではなく

👉 「使えるようになる」

ここを絶対に外さない