# STYLSCORE セッション状態

最終更新: 2026-11-26（入浴中自律開発セッション完了）

---

## 完了済みタスク

### 技術開発（コード）
- [x] B001: 写真確認モーダル（ImageUploader改善）
- [x] B002: スコア展開アニメーション（ScoreDisplay改善）
- [x] B003: Supabase統合（リーダーボード/プロフィール）
- [x] B004: AI採点シェア画像生成（1080×1920 + OGP）
- [x] B005: Google Analytics 4統合（カスタムイベント）
- [x] B006: PWA最適化（Service Worker, manifest.json）
- [x] B007: JSON-LD構造化データ
- [x] B008: リテンション機能（ストリーク、実績、オンボーディング）
- [x] B009: Premiumページ改善（FAQ、価格アンカリング）
- [x] B010: 離脱防止モーダル（ExitIntentModal）
- [x] チャット機能（/chat + /api/chat）
- [x] コーデ比較機能（/compare）
- [x] トレンドレポート（/trends + Cron API）
- [x] BottomNavに相談タブ追加
- [x] Supabase新keyフォーマット対応（sb_publishable_/sb_secret_）
- [x] 新ページのmetadata（SEO用layout.tsx）
- [x] sitemap.xml更新（chat/compare/trends追加）
- [x] manifest.json改善（shortcuts, share_target追加）

### マーケティング・ビジネス
- [x] Note記事5本（business/NOTE_ARTICLES.md）
- [x] YouTubeスクリプト3本（business/YOUTUBE_SCRIPTS.md）
- [x] SNSコンテンツ集（business/SNS_CONTENT.md）
- [x] マーケティング戦略（business/MARKETING.md）
- [x] TikTok 30日カレンダー（business/TIKTOK_CALENDAR.md）
- [x] Instagram戦略（business/INSTAGRAM_PLAN.md）
- [x] X (Twitter) 戦略（business/X_STRATEGY.md）
- [x] 成長戦略プレイブック（business/GROWTH_PLAYBOOK.md）
- [x] バックログ管理（business/BACKLOG.md）

---

## ユーザー作業待ち（A001〜A006）

### A004: Vercelデプロイ（最優先）
```bash
# プロジェクトディレクトリで実行
cd /Users/maedashinichi/Desktop/github/fashion_app
vercel login  # まだ認証が通っていない場合
vercel        # デプロイ
```
**質問への回答例**:
- Set up and deploy? → Y
- Which scope? → 個人アカウント
- Link to existing project? → N
- Project name: → stylscore
- In which directory? → ./
- Want to modify settings? → N

### A002: Stripe設定
1. https://dashboard.stripe.com でプロダクト作成
   - 「STYLSCORE Premium 月額」¥980/月
   - 「STYLSCORE Premium 年額」¥7,980/年
2. `.env.local` に追記:
   ```
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_PREMIUM_PRICE_ID=price_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   ```
3. Webhookエンドポイント登録: `https://stylscore.app/api/stripe/webhook`

### A003: Google Analytics
1. https://analytics.google.com でGA4プロパティ作成
2. `.env.local` に追記:
   ```
   NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
   ```

### A005: CRON_SECRET
```bash
openssl rand -hex 32
```
結果を `.env.local` に追記:
```
CRON_SECRET=<生成した文字列>
```

### A006: デプロイ後の環境変数
Vercel Dashboard → Settings → Environment Variables に以下を設定:
- 全ての .env.local 変数
- `NEXT_PUBLIC_APP_URL=https://stylscore.app`

---

## 次のアクション優先順位

1. **[TODAY]** Vercelデプロイ → 実際にアプリをネットに出す
2. **[TODAY]** StripeでPremiumプラン作成
3. **[TODAY]** Google Analytics設定
4. **[WEEK1]** TikTok/Instagram/Xアカウント開設
5. **[WEEK1]** Note記事1本目公開
6. **[WEEK1]** TikTok Day1動画撮影・投稿

---

## 技術的メモ

### Supabase
- プロジェクトID: `gaiuqwqjqidqubabrvsh`
- リージョン: ap-northeast-1 (Tokyo)
- Key形式: `sb_publishable_...` (anon) / `sb_secret_...` (service role)
- SQL schema: 実行済み

### APIコスト見積もり
- Claude Opus 5.5採点: 約¥25/回
- チャット: 約¥5/回
- トレンドレポート生成: 約¥50/回（週1回）

### Premium月間コスト（100ユーザー想定）
- 採点: 100人 × 30回/日 × 30日 × ¥25 = ¥2,250,000（赤字！）
- **要対策**: Premium採点上限を30回/日ではなく10回/日に変更推奨
- または月額を¥1,980に改定

### ファイル構成（主要）
```
app/
  page.tsx          # メイン採点画面
  chat/page.tsx     # AIスタイリスト相談
  compare/page.tsx  # コーデ比較
  trends/page.tsx   # トレンドレポート
  premium/page.tsx  # Premiumページ
  api/
    analyze/        # AI採点API
    chat/           # チャットAPI
    cron/           # Cronジョブ
business/           # マーケティング資料
```
