# トラブルシューティングマニュアル

> 発生した不具合と対処法の記録。新しい問題が出たら随時追記する。

---

## 目次

1. [Invalid supabaseUrl エラー（起動時）](#1-invalid-supabaseurl-エラー起動時)
2. [Invalid API key エラー（サインアップ時）](#2-invalid-api-key-エラーサインアップ時)
3. [確認メールが届かない](#3-確認メールが届かない)
4. [Failed to create session エラー](#4-failed-to-create-session-エラー)
5. [PGRST205 — テーブルが見つからない](#5-pgrst205--テーブルが見つからない)
6. [AI 機能が動かない（添削・chunks が空）](#6-ai-機能が動かない添削chunks-が空)
7. [ページリロードでセッションが最初に戻る](#7-ページリロードでセッションが最初に戻る)
3. [確認メールが届かない](#3-確認メールが届かない)
4. [Failed to create session エラー](#4-failed-to-create-session-エラー)
5. [AI 機能が動かない（添削・chunks が空）](#5-ai-機能が動かない添削chunks-が空)
6. [ページリロードでセッションが最初に戻る](#6-ページリロードでセッションが最初に戻る)

---

## 1. Invalid supabaseUrl エラー（起動時）

### 症状

```
Error: Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL.
at process (middleware.ts:8:4)
```

`npm run dev` 後、どのページを開いても 404 / エラーになる。

### 原因

`.env.local` の `NEXT_PUBLIC_SUPABASE_URL` がプレースホルダーのまま（`your_supabase_project_url`）か未設定。
middleware がすべてのリクエストで Supabase クライアントを作ろうとして落ちる。

### 対処法

1. Supabase Dashboard → **Settings → API** を開く
2. **Project URL** をコピー（`https://xxxxxxxxxx.supabase.co` の形式）
3. `.env.local` に貼り付け：
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxx.supabase.co
   ```
4. `npm run dev` を再起動（env は起動時にしか読み込まれない）

### 備考

- URL が正しく設定されていない間は middleware が `return NextResponse.next()` で素通りするよう修正済み（`middleware.ts` 10–13行目）
- ホーム画面に「Setup required」バナーが表示される

---

## 2. Invalid API key エラー（サインアップ時）

### 症状

サインアップ・サインイン時に画面に「Supabase の API キーが正しく設定されていません」と表示される。

元の Supabase の生エラー：`Invalid API key`

### 原因

`.env.local` の `NEXT_PUBLIC_SUPABASE_ANON_KEY` が：
- プレースホルダーのまま
- `service_role` キーを誤って貼り付けた（`anon` キーを使う必要がある）
- 途中でキーが切れている（コピーミス）

### 対処法

1. Supabase Dashboard → **Settings → API**
2. **`anon` `public`** のキーをコピー
   ⚠️ `service_role` ではなく必ず `anon public` を使う
3. `.env.local` を更新：
   ```
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...（長い文字列）
   ```
4. `npm run dev` を再起動

### 備考

- エラーメッセージは `app/auth/login/page.tsx` の `translateError()` 関数で日本語化済み
- `service_role` キーはフロントエンドに絶対使わない（セキュリティリスク）

---

## 3. 確認メールが届かない

### 症状

サインアップ後に「確認メールを送信しました」と表示されるが、メールが来ない。

### 原因

Supabase 無料プランの組み込みメール機能は **1時間に3通** までの制限がある。
開発・テスト中に何度もサインアップを試すと上限に達する。

### 対処法 A（推奨）：メール確認をオフにする

```
Supabase Dashboard
→ Authentication → Providers → Email
→ "Confirm email" トグルを OFF
→ Save
```

オフにするとサインアップ後に即ログイン状態になる。
コードは `data.session` の有無で分岐して即 `/` にリダイレクトするよう対応済み。

### 対処法 B：迷惑メールを確認する

Supabase からのメールが `no-reply@mail.supabase.io` から来ることがある。
Gmail / Outlook の迷惑メールフォルダを確認する。

### 対処法 C：手動で確認済みにする（開発時）

```
Supabase Dashboard → Authentication → Users
→ 該当ユーザーの「...」メニュー
→ "Confirm email" または "Send confirmation email"
```

### 対処法 D（本番運用時）：外部 SMTP を設定する

```
Authentication → SMTP Settings → Enable Custom SMTP
```

おすすめの無料 SMTP：
- [Resend](https://resend.com)（3,000通/月無料）
- SendGrid（100通/日無料）

---

## 5. PGRST205 — テーブルが見つからない

### 症状

```
DB error: Could not find the table 'public.sessions' in the schema cache (code: PGRST205)
```

Session Setup で「Start session」を押すと上記エラーが画面に表示される。

### 原因

Supabase の `public` スキーマにテーブルが存在しない。
`supabase/schema.sql` がまだ実行されていない状態。

### 対処法（これだけでOK）

1. Supabase Dashboard → **SQL Editor** を開く
2. `supabase/schema.sql` の内容を**全コピー**して貼り付ける
3. **Run** ボタンを押して実行（`IF NOT EXISTS` をつけているので何度実行しても安全）
4. 「Success」が出たら `npm run dev` を再起動して再試行

### 確認方法

```
Supabase Dashboard → Table Editor
```
`users` / `sessions` / `session_steps` / `mini_tests` / `review_logs` / `weak_points` の6テーブルが表示されていれば OK。

### エラーメッセージの変化（対応後）

- 修正前：`Failed to create session`（原因不明で詰まる）
- 修正後：`DBテーブルが見つかりません。Supabase の SQL Editor で supabase/schema.sql を実行してください。` と表示されるよう改善済み（2026-03-29）

---

## 4. Failed to create session エラー

### 症状

Session Setup で「Start session」を押すと画面に `Failed to create session` または `DB error: ...` と表示される。

### 原因

`public.users` テーブルにログインユーザーのプロファイルレコードが存在しない。

`sessions` テーブルの `user_id` は `public.users(id)` を参照しているため、プロファイルがないと外部キー制約エラーで INSERT が失敗する。

#### なぜプロファイルがないのか

Supabase の `auth.users` にユーザーが作成されると `on_auth_user_created` トリガーが `public.users` にレコードを作るはずだが、以下の状況で失敗することがある：

- スキーマ適用前にサインアップした
- email confirmation のオン/オフを切り替えたタイミングと重なった
- トリガーの定義にエラーがあった（再定義で解消）

### 対処法 A（コードで自動修復）

`app/session/setup/page.tsx` の `handleStart()` に、セッション作成前にプロファイルを upsert する処理を追加済み（2025-03-29 修正）。
次回 Start session を押すだけで自動的にプロファイルが作成・修復される。

### 対処法 B（手動で確認・修復）

Supabase Dashboard → **Table Editor → users テーブル** を開き、
ログインユーザーの `id`（auth.users の UUID と同じ）のレコードが存在するか確認する。

なければ手動で SQL を実行：

```sql
INSERT INTO public.users (id, email, name)
SELECT id, email, coalesce(raw_user_meta_data->>'name', split_part(email,'@',1))
FROM auth.users
WHERE id = '<ユーザーのUUID>'
ON CONFLICT (id) DO NOTHING;
```

### 対処法 C（スキーマを再適用する）

テーブル自体が存在しない場合、`supabase/schema.sql` を Supabase の SQL Editor に貼り付けて再実行する（`IF NOT EXISTS` をつけているので冪等に実行できる）。

### エラーコードの読み方

`DB error: insert or update on table "sessions" violates foreign key constraint (code: 23503)`
→ `public.users` にプロファイルがない → 対処法 A/B を試す

`DB error: new row violates row-level security policy (code: 42501)`
→ RLS ポリシーが拒否している → ログイン状態を確認、または Supabase で RLS ポリシーを確認する

`DB error: relation "sessions" does not exist (code: 42P01)`
→ schema.sql が未実行 → 対処法 C

---

## 5. AI 機能が動かない（添削・chunks が空）

### 症状

- Correction ステップで `(AI correction unavailable — set ANTHROPIC_API_KEY)` と表示される
- Chunks がプレースホルダーになる

### 原因

`.env.local` に `ANTHROPIC_API_KEY` が設定されていない、または値が間違っている。

### 対処法

1. [console.anthropic.com](https://console.anthropic.com) → **API Keys → Create Key**
2. `sk-ant-api03-...` の形式のキーをコピー（一度しか表示されない）
3. `.env.local` に追記：
   ```
   ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxx
   ```
4. `npm run dev` を再起動

### 備考

- API キーなしでもアプリは動作する（フォールバック用のダミーレスポンスを返す）
- フォールバック時は学習データの保存・ログ・mini test は通常通り動く
- Anthropic の無料クレジット：サインアップ時に $5 付与（有効期限あり）
- 1セッションあたりの API コスト目安：$0.01〜$0.03（claude-sonnet 使用時）

---

## 6. ページリロードでセッションが最初に戻る

### 症状

Speaking / Listening セッション中にページをリロードすると、ステップが最初（Step 1）に戻る。

### 原因

セッション状態（currentStep など）を React state で管理しているため、リロードでリセットされる。
DB にはステップが保存されているが、初期化時の復元ロジックが途中ステップに対応しきれていないケースがある。

### 現状の動作

- 保存済みのステップ数を読んで `currentStep` を復元しようとしているが、AI データ（corrected / chunks）はメモリから消えるため、正確な復元はできない

### 暫定対処法

- セッション中はリロードしない
- 誤ってリロードした場合：Step 2（Output）から入力し直すと AI データが再取得される

### 今後の対応予定（Phase 1 課題）

- localStorage にセッション状態（aiData）をキャッシュする
- または DB の session_steps から AI データを復元するロジックを強化する

---

## その他のよくある問題

### Cannot find module '.../.next/server/app/page.js'（500エラー）

#### 症状

```
⨯ [Error: Cannot find module '/.../.next/server/app/page.js'
  code: 'MODULE_NOT_FOUND'
```

ブラウザで `GET / 500` になり画面が開かない。

#### 原因

ソースファイルを更新した際に `.next` のビルドキャッシュと実体がズレる典型的な破損。

#### 対処法（1コマンドで直る）

```bash
rm -rf .next && npm run dev
```

---

### `npm run dev` が起動しない

```bash
# node_modules が壊れている場合
rm -rf node_modules .next
npm install
npm run dev
```

### Supabase の RLS で全データが取れない

ログアウト状態でアクセスすると RLS が全行を弾く。
必ずログイン後にアクセスしているか確認する。

### Vercel デプロイ後に動かない

Environment Variables が設定されているか確認：
```
Vercel Dashboard → Project → Settings → Environment Variables
→ NEXT_PUBLIC_SUPABASE_URL
→ NEXT_PUBLIC_SUPABASE_ANON_KEY
→ ANTHROPIC_API_KEY
```

Supabase の Authentication → URL Configuration に Vercel の URL を追加しているか確認：
```
Site URL: https://your-app.vercel.app
Redirect URLs: https://your-app.vercel.app/auth/callback
```
