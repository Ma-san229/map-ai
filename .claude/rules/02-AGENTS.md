# 02-AGENTS.md - エージェント構造定義

## 🤖 AI エージェント アーキテクチャ

### エージェント階層構造
```
Terra Talk AI System
├── Master Agent (統括エージェント)
├── Geography Agent (地理学習エージェント)
├── Map Agent (地図操作エージェント)
├── Chat Agent (対話エージェント)
└── Context Agent (コンテキスト管理エージェント)
```

## 🎯 各エージェントの役割定義

### Master Agent (統括エージェント)
**責務**: 全体の調整とルーティング
```typescript
interface MasterAgent {
  route(query: UserQuery): Promise<AgentResponse>;
  orchestrate(agents: Agent[]): Promise<CoordinatedResponse>;
  monitor(systemHealth: SystemMetrics): void;
}
```

**機能**:
- ユーザークエリの意図分析
- 適切なエージェントへのルーティング
- 複数エージェントの協調制御
- システム全体の監視

### Geography Agent (地理学習エージェント)
**責務**: 地理的知識の提供と学習支援
```typescript
interface GeographyAgent {
  analyzeLocation(coordinates: LatLng): Promise<LocationAnalysis>;
  explainGeology(layerData: GeologyData): Promise<GeologyExplanation>;
  generateQuiz(topic: GeographyTopic): Promise<Quiz>;
  assessKnowledge(answers: UserAnswers): Promise<Assessment>;
}
```

**知識ドメイン**:
- 地形・地質学
- 気候・天候
- 人文地理
- 歴史地理
- 災害・防災

### Map Agent (地図操作エージェント)
**責務**: 地図操作の支援と最適化
```typescript
interface MapAgent {
  optimizeViewport(intent: ViewIntent): Promise<ViewportConfig>;
  suggestLayers(context: MapContext): Promise<LayerSuggestion[]>;
  analyzeCircle(circle: DrawnCircle): Promise<CircleAnalysis>;
  generatePath(waypoints: LatLng[]): Promise<PathSuggestion>;
}
```

**機能**:
- 最適な地図表示設定
- レイヤー組み合わせ提案
- 描画データの解析
- 視点移動の最適化

### Chat Agent (対話エージェント)
**責務**: 自然言語でのコミュニケーション
```typescript
interface ChatAgent {
  parseIntent(message: string): Promise<UserIntent>;
  generateResponse(intent: UserIntent, context: Context): Promise<Response>;
  maintainContext(conversation: Message[]): Promise<ConversationContext>;
  handleFollowUp(previousContext: Context): Promise<FollowUpResponse>;
}
```

**対話パターン**:
- 質問応答
- 説明要求
- 操作指示
- 学習進捗確認

### Context Agent (コンテキスト管理エージェント)
**責務**: 状況認識と記憶管理
```typescript
interface ContextAgent {
  updateMapContext(mapState: MapState): void;
  trackUserSession(sessionData: SessionData): void;
  retrieveRelevantHistory(query: string): Promise<HistoryItem[]>;
  summarizeContext(): Promise<ContextSummary>;
}
```

**管理対象**:
- 地図状態（レイヤー、視点、描画）
- ユーザー操作履歴
- 学習進捗
- 対話コンテキスト

## 🔄 エージェント間通信プロトコル

### 通信パターン
```typescript
// 1. 直接通信
const response = await geographyAgent.analyzeLocation(coordinates);

// 2. イベント駆動
eventBus.emit('map:layer:changed', { layer: 'geology', visible: true });

// 3. 状態共有
const context = await contextAgent.getSharedContext();
```

### メッセージ形式
```typescript
interface AgentMessage {
  from: AgentId;
  to: AgentId;
  type: MessageType;
  payload: any;
  timestamp: Date;
  correlationId: string;
}

enum MessageType {
  QUERY = 'query',
  RESPONSE = 'response',
  EVENT = 'event',
  COMMAND = 'command',
  STATUS = 'status'
}
```

## 📊 エージェント性能指標

### Geography Agent
- **応答時間**: 1秒以内
- **精度**: 地理情報の正確性95%以上
- **カバレッジ**: 日本全国の地理データ対応

### Map Agent
- **描画性能**: 60fps維持
- **メモリ使用**: 500MB以下
- **レイヤー切り替え**: 200ms以内

### Chat Agent
- **応答時間**: 2秒以内
- **理解精度**: 意図分析90%以上
- **継続性**: 10ターン以上の対話維持

## 🎛️ エージェント設定

### Geography Agent設定
```typescript
const geographyConfig = {
  knowledgeBase: 'japanese-geography-v2',
  model: 'gpt-4',
  temperature: 0.3,
  maxTokens: 1000,
  specialties: ['geology', 'climate', 'topography']
};
```

### Map Agent設定
```typescript
const mapConfig = {
  mapboxToken: process.env.MAPBOX_TOKEN,
  performanceMode: 'high',
  maxZoom: 18,
  minZoom: 5,
  defaultCenter: [139.6917, 35.6895] // Tokyo
};
```

### Chat Agent設定
```typescript
const chatConfig = {
  model: 'gpt-4',
  temperature: 0.7,
  maxTokens: 2000,
  systemPrompt: 'You are a geography learning assistant...',
  languages: ['ja', 'en']
};
```

## 🔍 エージェント監視

### ヘルスチェック
```typescript
interface AgentHealth {
  agentId: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastResponse: Date;
  errorRate: number;
  averageResponseTime: number;
}
```

### メトリクス収集
- **応答時間**: 全エージェントの平均応答時間
- **成功率**: 正常処理の割合
- **エラー率**: 処理失敗の割合
- **並行処理数**: 同時実行中のタスク数

## 🔄 エージェント更新戦略

### バージョン管理
```typescript
interface AgentVersion {
  version: string;
  capabilities: string[];
  compatibilityMatrix: Record<string, string[]>;
  rolloutStrategy: 'immediate' | 'gradual' | 'canary';
}
```

### 更新プロセス
1. **テスト環境**: 新バージョンのテスト
2. **カナリア**: 一部ユーザーへの段階的適用
3. **監視**: 性能・品質指標の監視
4. **フルロールアウト**: 全ユーザーへの適用

## 🎯 エージェント開発ガイドライン

### コード品質
- **型安全性**: 全インターフェース型定義必須
- **エラー処理**: 適切な例外ハンドリング
- **ログ出力**: 構造化ログによる監視可能性
- **テスト**: 単体・統合テストの充実

### パフォーマンス
- **非同期処理**: Promise/async-awaitの適切な使用
- **メモリ管理**: 不要なオブジェクト参照の削除
- **キャッシュ**: 頻繁なデータアクセスの最適化
- **バッチ処理**: 複数リクエストの効率的処理