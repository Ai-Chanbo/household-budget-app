# 家計簿アプリ

シンプルで使いやすい個人向け家計簿Webアプリケーション。収入・支出を記録し、月ごとの収支やカテゴリ別支出をグラフで可視化できます。

## 機能

- **ダッシュボード** — 今月の収入・支出・収支サマリー、カテゴリ別支出グラフ（円グラフ）、日別推移グラフ（折れ線）、最近の取引一覧
- **収支登録** — 収入・支出をカテゴリ・支払い方法・メモ付きで登録。React Hook Form + Zodバリデーション
- **取引一覧** — 月・カテゴリ・種別・キーワードでフィルタリング、編集・削除
- **固定費管理** — 毎月の固定費（家賃・通信費・サブスクなど）を登録・管理、合計表示
- **カテゴリ管理** — カテゴリの追加・編集・削除、カラー設定
- **レポート** — 月次レポート、前月比、カテゴリ別支出明細、月別収支棒グラフ
- **レスポンシブ対応** — PC・タブレット・スマホに完全対応、スマホ入力を重視したUI

## 使用技術

| カテゴリ | 技術 |
|----------|------|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS |
| フォーム | React Hook Form + Zod |
| グラフ | Recharts |
| データ保存 | ローカルストレージ（将来的にSupabase移行可） |

## セットアップ

```bash
git clone <repository-url>
cd manufacturing-dashboard
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開く。

## ビルド

```bash
npm run build
npm start
```

## データ設計

```typescript
type Transaction = {
  id: string
  type: "income" | "expense"
  amount: number
  categoryId: string
  paymentMethod: "cash" | "credit_card" | "electronic_money" | "bank_transfer" | "other"
  date: string
  memo?: string
  createdAt: string
  updatedAt: string
}

type Category = {
  id: string
  name: string
  type: "income" | "expense"
  color: string
  createdAt: string
  updatedAt: string
}

type FixedCost = {
  id: string
  name: string
  amount: number
  categoryId: string
  paymentDay: number
  memo?: string
  createdAt: string
  updatedAt: string
}
```

## 画面構成

| URL | 画面 |
|-----|------|
| `/` | ダッシュボード |
| `/transactions/new` | 収支登録 |
| `/transactions` | 取引一覧 |
| `/transactions/[id]/edit` | 取引編集 |
| `/fixed-costs` | 固定費管理 |
| `/categories` | カテゴリ管理 |
| `/reports` | レポート |

## 初期カテゴリ

**支出**: 食費・外食・交通費・家賃・水道光熱費・通信費・日用品・医療費・娯楽・学習・交際費・サブスク・その他

**収入**: 給与・副業・事業収入・臨時収入・その他

## 将来的な拡張予定

- Supabase認証・データベース連携
- Googleログイン
- CSVエクスポート / レシートOCR
- AIによる支出分析・固定費削減提案
- 予算管理機能の充実
- PWA化・スマホアプリ化
- フリーランス向け事業経費分類・税金概算

## ライセンス

MIT
