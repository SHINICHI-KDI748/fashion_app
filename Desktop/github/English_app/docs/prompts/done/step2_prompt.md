# Step 2 Prompt — Transcript / YouTubeベースListening機能

あなたは Next.js 15 / TypeScript / Supabase / Claude API に精通したシニアエンジニアです。

## 目的

ユーザーが「YouTube動画 or transcript」を入力し，
それをもとにSLAベースのListeningセッションを生成できるようにする。

今回は **YouTube API連携はやらない**。
まずは transcript入力ベースで確実に動かす。

---

## 実装スコープ

### 1. Setup画面に入力UI追加

`app/session/setup/page.tsx`

以下を追加：

- input type="text"（YouTube URL）
- textarea（transcript）

ルール：

- URLは optional
- transcriptは必須（今回のコア）
- transcriptが空ならセッション開始不可

UI例：

```txt
[ YouTube URL (optional) ]
[ Transcript (required) ]