# GolfUp セットアップ TODO

## 1. Supabase スキーマの適用（必須）

`supabase/schema.sql` を Supabase ダッシュボードで実行してください。

手順:
1. [Supabase ダッシュボード](https://supabase.com/dashboard) を開く
2. 対象プロジェクトを選択
3. 左メニュー「SQL Editor」を開く
4. `supabase/schema.sql` の内容を貼り付けて「Run」

## 2. 環境変数の確認

Vercel の環境変数に以下が設定されていることを確認:

| 変数名 | 説明 |
|--------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase プロジェクト URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `ANTHROPIC_API_KEY` | Claude API キー |
| `YOUTUBE_API_KEY` | YouTube Data API v3 キー |

## 3. Supabase Auth の設定

- Site URL: `https://golfapp-jade.vercel.app`
- Redirect URLs: `https://golfapp-jade.vercel.app/**`

## 実装済み機能

- [x] ログイン / 新規登録
- [x] ダッシュボード（スコア推移グラフ、スキルレベル表示）
- [x] スコア記録（18ホール、パー/スコア/パット/OB/バンカー）
- [x] スコア一覧 → 詳細ページ（スコアカード表示）
- [x] 練習ログ記録・一覧
- [x] AI 練習メニュー生成（Claude API）
- [x] AI スイングアドバイス（Claude API）
- [x] YouTube 動画レコメンド
- [x] プロフィール設定（ハンディキャップ、スキルレベル）
