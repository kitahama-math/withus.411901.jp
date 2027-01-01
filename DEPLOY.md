# 独自ドメインでの公開手順（理科ラボ問題集）

外部アカウントの操作やドメイン設定は自動では行えないため、以下の手順で公開してください。`Dockerfile` と `.dockerignore` はあらかじめ用意してあります。

## 1. GitHubへコードを連携
画面の「GitHub」ボタンからリポジトリを作成・プッシュします。

## 2. ホスティングサービスへデプロイ
Node.js 22 以上または Docker 対応のサービスを使用します。

### 方法A：Render / Railway（かんたん）
1. GitHubリポジトリを接続
2. ビルドコマンド：`npm run build`
3. 起動コマンド：`npm start`
4. 環境変数に `GEMINI_API_KEY` を設定（任意で `NODE_ENV=production`）
5. デプロイ完了後、管理画面の「Custom Domain」に取得済みの独自ドメインを登録

### 方法B：Google Cloud Run（Dockerfile利用）
1. GitHubリポジトリを Cloud Run へ継続デプロイ設定（同梱の `Dockerfile` を自動認識）
2. 環境変数に `GEMINI_API_KEY` を設定
3. Cloud Run の「カスタム ドメインを管理」から独自ドメインを紐づけ

## 3. DNSレコードの設定
ホスティングサービスの画面に表示される `CNAME` または `A` レコードを、ドメイン管理会社（お名前.com、Cloudflare 等）のDNS設定に追加すると数分〜数時間で独自ドメインからアクセスできるようになります。
