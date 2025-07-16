# 00-CRITICAL.md - 致命的条件・絶対遵守

## 🚨 CRITICAL RULES - 絶対遵守事項

### セキュリティ
- **API キー・トークンの露出禁止**: 環境変数以外でのシークレット情報の記述は絶対禁止
- **SQL インジェクション対策**: 動的クエリ生成時は必ずパラメータ化クエリを使用
- **XSS 対策**: ユーザー入力の直接レンダリング禁止（dangerouslySetInnerHTML使用時は要サニタイズ）

### コード品質
- **型安全性**: TypeScript strict mode準拠、any型の使用禁止（unknown型推奨）
- **エラー処理**: 全非同期処理にtry-catchまたはResult型パターンを適用
- **メモリリーク防止**: useEffectのクリーンアップ関数必須、MapboxGL JSのインスタンス適切な破棄

### Terra Talk固有制約
- **Mapbox GL JS**: メモリリークを防ぐため、map.remove()の明示的呼び出し必須
- **Supabase認証**: クライアント/サーバー用途に応じたクライアント使い分け必須
- **マイクロサービス**: サービス間通信は必ずAPI経由、直接DB接続禁止

## 🔒 データ保護

### 環境変数管理
```typescript
// ❌ 禁止
const apiKey = "sk-1234567890abcdef";

// ✅ 正しい
const apiKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!apiKey) throw new Error("API key not found");
```

### 認証状態の適切な処理
```typescript
// ❌ 禁止 - 未認証状態の考慮なし
const user = await supabase.auth.getUser();
console.log(user.data.user!.id);

// ✅ 正しい
const { data: { user }, error } = await supabase.auth.getUser();
if (error || !user) {
  redirect('/auth/login');
  return;
}
```

## 📋 必須チェックリスト

開発前に以下を確認：
- [ ] 環境変数設定済み（.env.local）
- [ ] TypeScript strict mode有効
- [ ] ESLint設定適用済み
- [ ] 認証フロー理解済み
- [ ] Mapboxインスタンス管理方法確認済み

## 🚫 絶対禁止事項

1. **直接的なDOM操作**: React外でのDOMアクセス
2. **グローバル変数の乱用**: window オブジェクトへの直接代入
3. **同期的処理のブロッキング**: 重い処理はWeb Workers使用
4. **エラーの無視**: try-catch内での空のcatch文
5. **型アサーション乱用**: as any、as unknown の多用

## 📊 パフォーマンス制約

### 地図レンダリング
- タイル読み込み: 同時リクエスト数上限6個
- レイヤー切り替え: 200ms以内の応答時間
- 3D地形: フレームレート30fps以上維持

### メモリ使用量
- ヒープメモリ: 500MB以下
- Mapboxインスタンス: 1画面につき1個まで
- 画像キャッシュ: 100MB以下

これらの制約を守らない場合、アプリケーションの安定性とセキュリティが損なわれる可能性があります。