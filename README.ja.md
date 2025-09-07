# Doc Shelf

Doc Shelf は、JavaScript モノレポとして構成されたローカルファーストのドキュメント管理アプリです。Web UI（Next.js）、REST API（Fastify）、SQLite データベース（Prisma）を同梱し、Node.js と pnpm だけで「Dev Lite」モードを実行できます。

[English](README.md) | 日本語

## クイックスタート（Dev Lite）

前提条件:

- Node.js 20.11+ または 22.x
- pnpm 9+（Corepack 経由推奨）

手順:

1) pnpm をインストール（未導入の場合）

```
corepack enable && corepack prepare pnpm@9 --activate
# あるいは: npm i -g pnpm
```

2) 依存パッケージをインストール

```
pnpm install
```

3) SQLite データベースを初期化（初回のみ）

```
pnpm run db:migrate:sqlite
```

4) Dev Lite で Web と API を起動

```
pnpm run dev:lite
```

- Web UI: http://localhost:3000
- API: http://localhost:4000/health

## 構成

- Web: Next.js App Router、TypeScript、Tailwind（`apps/web`）
- API: Fastify（CORS + Zod バリデーション）（`apps/api`）
- DB: Prisma + SQLite スキーマ（`packages/db`）

リポジトリ構成:

```
apps/
  web/        # Next.js app router UI
  api/        # Fastify REST API
packages/
  db/         # Prisma schemas and migrations
```

## 環境設定

Dev Lite はデフォルトで SQLite を使用します。

- 設定ファイル: `packages/db/.env`

```
DATABASE_URL="file:./devlite.db"
```

任意の環境変数:

- API: `API_PORT`（デフォルト 4000）
- Web: 開発サーバは 3000 番ポート（スクリプトで設定）

## よく使うコマンド

- 依存のインストール: `pnpm install`
- Prisma クライアント生成: `pnpm run db:generate:sqlite`
- DB スキーマの作成/更新: `pnpm run db:migrate:sqlite`
- Dev Lite 起動: `pnpm run dev:lite`
- サーバ停止: コンソールで Ctrl+C

## 使い方（概要）

トップページには以下 4 つのタブへのリンクがあります（現時点ではプレースホルダー）：

- Library: ドキュメントライブラリの閲覧と管理
- Document: ドキュメント詳細と操作
- Management: バックグラウンドタスクと取り込み
- Settings: プロバイダ鍵やアプリ設定

Dev Lite ではライブラリ検索が実装済みです（SQLite のチャンク本文に対する高速な部分一致）。マッチ周辺のスニペットと簡易スコアを返します。

## API エンドポイント（Dev Lite）

- ヘルスチェック:

```
curl http://localhost:4000/health
# => { "ok": true }
```

- プロバイダエコー（形の検証のみ）:

```
curl -X POST http://localhost:4000/providers/test \
  -H 'Content-Type: application/json' \
  -d '{"baseUrl":"https://api.example.com","apiKey":"secret","model":"demo-model"}'
# => { "reachable": true, "model": "demo-model" }
```

- ライブラリ検索:

クエリ: `q`（必須）、`limit`（1–50、既定 10）、`offset`（0+、既定 0）、`documentId`（任意）

```
curl "http://localhost:4000/libraries/<libraryId>/search?q=hello&limit=5"
# => {
#   "total": 2,
#   "items": [
#     {
#       "id": "chunk_cuid",
#       "documentId": "doc_cuid",
#       "documentTitle": "Example Document",
#       "idx": 12,
#       "snippet": "…some context before hello some context after…",
#       "score": 0.5
#     }
#   ]
# }
```

補足: SQLite の部分一致はデフォルトで大文字小文字を区別します。あいまい検索や大規模検索は、将来的な Postgres/pgvector などの Full Stack を検討してください。

## トラブルシューティング

- macOS の pnpm/Corepack 権限エラー:
  - `corepack enable` が失敗する場合は `npm i -g pnpm` を試すか、Corepack がシムを管理できる権限でシェルを実行してください。
- ポート競合:
  - Web: `apps/web/package.json` の dev スクリプトを書き換えるか、`pnpm -C apps/web dev -- -p 3001` を使用します。
  - API: `API_PORT=4001 pnpm -C apps/api dev:lite` を実行、または事前に環境変数を設定します。
- Prisma が `DATABASE_URL` を見つけられない:
  - `packages/db/.env` に `DATABASE_URL="file:./devlite.db"` が含まれていることを確認してください。
- 開発中に DB を初期化し直す:
  - サーバを停止し、`packages/db/devlite.db` を削除後、`pnpm run db:migrate:sqlite` を実行します。

## ロードマップ

- PostgreSQL + pgvector、Redis、S3 を用いた Full Stack モード
- 取り込みワーカーと OCR サポート
- ベクター検索と大規模ライブラリ向け RAG

## ライセンス

MIT — 詳細は `LICENSE` を参照してください。
