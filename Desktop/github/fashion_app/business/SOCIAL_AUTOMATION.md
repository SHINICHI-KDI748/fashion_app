# SNS自動運用システム

## 概要

STYLSCOREのコンテンツをClaudeが毎日自動生成し、Instagram・TikTokに投稿するシステム。

## アーキテクチャ

```
Vercel Cron (毎日 09:00 JST)
  └─ /api/cron/social-post
       ├─ Claude (claude-opus-5-5) でキャプション・ハッシュタグ生成
       ├─ Meta Graph API → Instagram 投稿
       └─ TikTok Content Posting API → TikTok 投稿
```

## 管理画面

`/social` ページからコンテンツを手動生成し、コピーして投稿できる。

---

## Instagram API セットアップ

### 必要なもの
- Instagram Professional Account（ビジネスまたはクリエイター）
- Facebookページ（Instagram Business Accountと連携済み）

### 手順

1. **Meta for Developers** にアクセス
   - https://developers.facebook.com
   - 新しいアプリを作成 → ビジネス用途を選択

2. **Instagram Graph API** を追加
   - アプリダッシュボード → 製品を追加 → Instagram Graph API

3. **権限リクエスト**
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_read_engagement`

4. **長期アクセストークンを取得**
   ```
   GET https://graph.facebook.com/oauth/access_token?
     grant_type=fb_exchange_token&
     client_id={APP_ID}&
     client_secret={APP_SECRET}&
     fb_exchange_token={SHORT_LIVED_TOKEN}
   ```

5. **環境変数に追加**（Vercel ダッシュボード → Settings → Environment Variables）
   ```
   INSTAGRAM_BUSINESS_ACCOUNT_ID = "17841400455970"  # 自分のID
   META_ACCESS_TOKEN = "EAAxxxxxx..."
   ```

---

## TikTok API セットアップ

### 必要なもの
- TikTok Business Account
- TikTok for Developers アカウント

### 手順

1. **TikTok for Developers** にアクセス
   - https://developers.tiktok.com
   - アプリを作成

2. **Content Posting API の審査申請**
   - 審査期間: 通常1〜2週間
   - ユースケースを詳しく記述（STYLSCOREのファッション採点コンテンツ）

3. **OAuth 2.0 でアクセストークンを取得**
   ```
   POST https://open.tiktokapis.com/v2/oauth/token/
   ```

4. **環境変数に追加**
   ```
   TIKTOK_ACCESS_TOKEN = "act.xxxxx..."
   TIKTOK_CLIENT_KEY = "awjvxxxxxx"
   TIKTOK_CLIENT_SECRET = "xxxxxxxx"
   ```

---

## Vercel 環境変数（全体）

| 変数名 | 説明 | 必須 |
|--------|------|------|
| `CRON_SECRET` | Cron APIの認証トークン（任意の文字列） | ✅ |
| `INSTAGRAM_BUSINESS_ACCOUNT_ID` | InstagramビジネスアカウントID | Instagram有効化後 |
| `META_ACCESS_TOKEN` | Meta長期アクセストークン | Instagram有効化後 |
| `TIKTOK_ACCESS_TOKEN` | TikTokアクセストークン | TikTok有効化後 |

## Cron スケジュール

| パス | スケジュール | 内容 |
|------|-------------|------|
| `/api/cron/social-post` | 毎日 00:00 UTC (09:00 JST) | SNS自動投稿 |
| `/api/cron/cleanup` | 毎日 03:00 UTC | スコアデータ整理 |
| `/api/cron/weekly-trend` | 毎週月曜 09:00 UTC | トレンドレポート生成 |

---

## コンテンツ生成ロジック

Claudeが以下を考慮して生成:
- 曜日ごとのテーマローテーション（7パターン）
- トレンドキーワードのランダム選択
- Instagram: 保存・シェア狙いのエディトリアルな文体
- TikTok: 冒頭3秒フック、テンポ感、Z世代向けトーン

## TikTok 動画投稿について

TikTokは静止画ではなく動画が必要。現在の実装では静止画投稿はスキップ。
将来的な拡張:
- スコア結果アニメーション動画を自動生成
- FFmpeg + Vercel Sandbox で動画変換
- Vercel Blob に動画を保存してTikTok APIに渡す
