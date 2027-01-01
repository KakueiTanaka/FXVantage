# FX Vantage

FXの騰落率を予想して、みんなの見通しや集計と比べられるコミュニティアプリ（MVP）。

## 開発

```bash
npm install
npm run dev
```

- `http://localhost:3000` で起動
- Supabase未設定時はデモ用インメモリモードで動作

## テスト

```bash
npm run test
```

## 主な環境変数

`.env.example` を参照。

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CRON_SECRET`
- `PRICE_DATA_URL`（任意。未設定時はFrankfurter/ECB参照レートを使用）

## 価格データ

- 既定: Frankfurter（ECB参照レート）を利用
- 8通貨（USD/JPY/CHF/EUR/GBP/CAD/MXN/AUD）から28ペアを算出
- 参照レートのため、取引所終値とは異なる場合があります

## 運用

デプロイ/運用手順の詳細はローカルの `OPERATIONS.md` を参照（git管理外）。