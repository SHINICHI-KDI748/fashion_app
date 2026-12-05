# Step 5 Prompt — Scenario別ログ・ダッシュボード

## 目的

ユーザーが，どのシチュエーションを練習したか，どの場面に弱いかを確認できるようにする。

## 実装内容

### 1. ログ一覧にscenario表示を追加

対象：

- app/log/page.tsx

表示内容：

- scenario label
- skill_type
- topic
- date
- weak_point

## 2. ログ詳細にscenario情報を表示

対象：

- app/log/[id]/page.tsx

表示内容：

```txt
Scenario: Restaurant / Travel