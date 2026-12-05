---

# 2. `docs/prompts/active/step3_prompt.md`

```md
# Step 3 Prompt — Listening → Speaking連動

あなたはSLA設計に強いフルスタックエンジニアです。

---

## 目的

Listeningで抽出した「チャンク」をそのまま使って
Speaking練習に移行できるようにする。

---

## 実装概要

Listening → ボタン → Speaking

---

## 1. ボタン追加

`ListeningSession.tsx`

```txt
[ Practice speaking with these chunks ]