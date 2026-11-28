# 承認待ち事項

## A001 - Supabase プロジェクト作成 【優先度: 高】
**要対応**: https://supabase.com でプロジェクト作成後
```
# .env.local に追記
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```
次に `schema.sql` をプロジェクトの SQL Editor に貼り付けて実行

## A002 - Stripe 設定 【優先度: 高】
**要対応**: https://dashboard.stripe.com で設定
1. 商品名「STYLSCORE Premium」¥980/月で作成
2. 年間プラン「STYLSCORE Premium 年間」¥7,980/年も作成
3. Webhook設定: `https://stylscore.app/api/stripe/webhook`
   - イベント: `customer.subscription.updated`, `customer.subscription.deleted`
```
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PREMIUM_PRICE_ID=price_...（月額プランのID）
STRIPE_WEBHOOK_SECRET=whsec_...
```

## A003 - Google Analytics 【優先度: 中】
**要対応**: https://analytics.google.com でGA4プロパティ作成
```
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

## A004 - Vercel デプロイ 【優先度: 高】
**要対応**: CLIインストール後
```bash
npm i -g vercel
vercel login
vercel deploy --prod
```
カスタムドメイン設定: stylscore.app → Vercelに追加

## A005 - CRON_SECRET 設定 【優先度: 低】
```
CRON_SECRET=（openssl rand -hex 32 で生成）
```

## A006 - NEXT_PUBLIC_APP_URL 設定 【優先度: 中】
デプロイ後に設定
```
NEXT_PUBLIC_APP_URL=https://stylscore.app
```
