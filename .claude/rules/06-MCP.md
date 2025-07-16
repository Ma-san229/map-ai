# 06-MCP.md - MCP制御規約

## 🔧 MCP (Model Context Protocol) 制御規約

### MCP 基本原則
- **透明性**: MCP使用時の動作を明確に説明
- **効率性**: 必要最小限のコンテキスト転送
- **安全性**: 機密情報の適切な制御
- **拡張性**: 将来の機能拡張に対応

### MCP 適用範囲
```typescript
interface MCPScope {
  // 地理情報コンテキスト
  geographic: {
    coordinates: LatLng;
    zoom: number;
    layers: LayerState[];
    drawnShapes: Shape[];
  };
  
  // ユーザーコンテキスト
  user: {
    sessionId: string;
    preferences: UserPreferences;
    learningProgress: LearningState;
  };
  
  // システムコンテキスト
  system: {
    version: string;
    capabilities: string[];
    performance: PerformanceMetrics;
  };
}
```

## 🎯 MCP 実装戦略

### 1. コンテキスト管理
```typescript
class MCPContextManager {
  private context: MCPScope;
  
  updateGeographicContext(mapState: MapState): void {
    this.context.geographic = {
      coordinates: mapState.center,
      zoom: mapState.zoom,
      layers: mapState.activeLayers,
      drawnShapes: mapState.drawnShapes
    };
  }
  
  updateUserContext(userState: UserState): void {
    this.context.user = {
      sessionId: userState.sessionId,
      preferences: userState.preferences,
      learningProgress: userState.learningProgress
    };
  }
  
  getContextForQuery(query: string): Partial<MCPScope> {
    // クエリに基づいて必要なコンテキストを選択
    return this.selectRelevantContext(query);
  }
}
```

### 2. コンテキスト圧縮
```typescript
interface CompressedContext {
  essential: Record<string, any>;
  supplementary: Record<string, any>;
  metadata: {
    compressionRatio: number;
    originalSize: number;
    compressedSize: number;
  };
}

class ContextCompressor {
  static compress(context: MCPScope): CompressedContext {
    const essential = this.extractEssentialData(context);
    const supplementary = this.extractSupplementaryData(context);
    
    return {
      essential,
      supplementary,
      metadata: {
        compressionRatio: this.calculateCompressionRatio(context, essential),
        originalSize: this.calculateSize(context),
        compressedSize: this.calculateSize(essential)
      }
    };
  }
}
```

### 3. プライバシー保護
```typescript
class PrivacyFilter {
  static filterSensitiveData(context: MCPScope): MCPScope {
    return {
      geographic: {
        ...context.geographic,
        // 正確な座標をぼかす
        coordinates: this.obfuscateCoordinates(context.geographic.coordinates)
      },
      user: {
        sessionId: this.hashSessionId(context.user.sessionId),
        preferences: this.filterPreferences(context.user.preferences),
        learningProgress: context.user.learningProgress
      },
      system: context.system
    };
  }
}
```

## 🚀 MCP 最適化

### パフォーマンス最適化
```typescript
class MCPOptimizer {
  private static readonly MAX_CONTEXT_SIZE = 100000; // 100KB
  
  static optimizeContext(context: MCPScope): MCPScope {
    const size = this.calculateContextSize(context);
    
    if (size > this.MAX_CONTEXT_SIZE) {
      return this.compressContext(context);
    }
    
    return context;
  }
  
  private static compressContext(context: MCPScope): MCPScope {
    // 重要度に基づいてコンテキストを圧縮
    return {
      geographic: this.compressGeographicContext(context.geographic),
      user: this.compressUserContext(context.user),
      system: this.compressSystemContext(context.system)
    };
  }
}
```

### キャッシュ戦略
```typescript
class MCPCache {
  private static cache = new Map<string, CachedContext>();
  
  static getCachedContext(key: string): CachedContext | null {
    const cached = this.cache.get(key);
    
    if (cached && this.isValid(cached)) {
      return cached;
    }
    
    return null;
  }
  
  static setCachedContext(key: string, context: MCPScope): void {
    this.cache.set(key, {
      context,
      timestamp: Date.now(),
      ttl: 300000 // 5分
    });
  }
}
```

## 🔄 MCP ワークフロー

### 1. リクエスト処理フロー
```mermaid
graph TD
    A[ユーザークエリ] --> B[コンテキスト分析]
    B --> C[必要コンテキスト選択]
    C --> D[プライバシーフィルタ]
    D --> E[コンテキスト圧縮]
    E --> F[MCPリクエスト]
    F --> G[AI処理]
    G --> H[レスポンス]
    H --> I[コンテキスト更新]
```

### 2. エラーハンドリング
```typescript
class MCPErrorHandler {
  static handleMCPError(error: any): TerraError {
    if (error.type === 'context_too_large') {
      return new TerraError(
        ErrorType.MCP_ERROR,
        ErrorLevel.MEDIUM,
        'コンテキストサイズが大きすぎます',
        'MCP_CONTEXT_SIZE_ERROR',
        { maxSize: MCPOptimizer.MAX_CONTEXT_SIZE }
      );
    }
    
    if (error.type === 'invalid_context') {
      return new TerraError(
        ErrorType.MCP_ERROR,
        ErrorLevel.HIGH,
        'コンテキストが無効です',
        'MCP_INVALID_CONTEXT',
        { contextType: error.contextType }
      );
    }
    
    return new TerraError(
      ErrorType.MCP_ERROR,
      ErrorLevel.HIGH,
      `MCPエラー: ${error.message}`,
      'MCP_GENERAL_ERROR',
      { originalError: error }
    );
  }
}
```

## 📊 MCP 監視・メトリクス

### パフォーマンス監視
```typescript
interface MCPMetrics {
  contextSize: {
    average: number;
    max: number;
    min: number;
    percentile95: number;
  };
  
  processingTime: {
    contextPreparation: number;
    aiProcessing: number;
    responseGeneration: number;
  };
  
  cacheHitRate: number;
  compressionRatio: number;
  errorRate: number;
}

class MCPMonitor {
  private metrics: MCPMetrics;
  
  recordContextSize(size: number): void {
    // コンテキストサイズの記録
  }
  
  recordProcessingTime(phase: string, duration: number): void {
    // 処理時間の記録
  }
  
  recordCacheHit(hit: boolean): void {
    // キャッシュヒット率の記録
  }
}
```

### アラート設定
```yaml
mcp_alerts:
  context_size_exceeded:
    condition: context_size > 150KB
    action: optimization_required
    
  high_processing_time:
    condition: processing_time > 5000ms
    action: performance_investigation
    
  low_cache_hit_rate:
    condition: cache_hit_rate < 70%
    action: cache_strategy_review
```

## 🎨 MCP UI 統合

### コンテキスト可視化
```typescript
const MCPContextViewer: React.FC = () => {
  const [context, setContext] = useState<MCPScope | null>(null);
  
  return (
    <div className="mcp-context-viewer">
      <h3>現在のコンテキスト</h3>
      
      <div className="context-section">
        <h4>地理情報</h4>
        <pre>{JSON.stringify(context?.geographic, null, 2)}</pre>
      </div>
      
      <div className="context-section">
        <h4>ユーザー情報</h4>
        <pre>{JSON.stringify(context?.user, null, 2)}</pre>
      </div>
      
      <div className="context-actions">
        <Button onClick={() => downloadContext()}>
          コンテキストをダウンロード
        </Button>
        <Button onClick={() => clearContext()}>
          コンテキストをクリア
        </Button>
      </div>
    </div>
  );
};
```

### プライバシー設定
```typescript
const MCPPrivacySettings: React.FC = () => {
  const [settings, setSettings] = useState<PrivacySettings>({
    shareLocation: true,
    sharePreferences: true,
    shareHistory: false
  });
  
  return (
    <div className="mcp-privacy-settings">
      <h3>プライバシー設定</h3>
      
      <div className="setting-item">
        <label>
          <input
            type="checkbox"
            checked={settings.shareLocation}
            onChange={(e) => setSettings({
              ...settings,
              shareLocation: e.target.checked
            })}
          />
          位置情報の共有
        </label>
      </div>
      
      <div className="setting-item">
        <label>
          <input
            type="checkbox"
            checked={settings.sharePreferences}
            onChange={(e) => setSettings({
              ...settings,
              sharePreferences: e.target.checked
            })}
          />
          設定の共有
        </label>
      </div>
    </div>
  );
};
```

## 🔒 MCP セキュリティ

### データ暗号化
```typescript
class MCPEncryption {
  private static readonly ENCRYPTION_KEY = process.env.MCP_ENCRYPTION_KEY;
  
  static encryptContext(context: MCPScope): string {
    const jsonString = JSON.stringify(context);
    return this.encrypt(jsonString, this.ENCRYPTION_KEY);
  }
  
  static decryptContext(encryptedContext: string): MCPScope {
    const jsonString = this.decrypt(encryptedContext, this.ENCRYPTION_KEY);
    return JSON.parse(jsonString);
  }
}
```

### アクセス制御
```typescript
class MCPAccessControl {
  static checkPermission(user: User, contextType: string): boolean {
    const permissions = user.permissions || [];
    return permissions.includes(`mcp:${contextType}:read`);
  }
  
  static filterContextByPermission(user: User, context: MCPScope): MCPScope {
    return {
      geographic: this.checkPermission(user, 'geographic') ? context.geographic : null,
      user: this.checkPermission(user, 'user') ? context.user : null,
      system: this.checkPermission(user, 'system') ? context.system : null
    };
  }
}
```

## 🔄 MCP 進化戦略

### バージョン管理
```typescript
interface MCPVersion {
  version: string;
  contextSchema: object;
  backwardCompatible: boolean;
  migrationPath?: string;
}

class MCPVersionManager {
  static migrateContext(context: any, fromVersion: string, toVersion: string): MCPScope {
    // バージョン間のコンテキスト移行
    return this.applyMigration(context, fromVersion, toVersion);
  }
}
```

### 機能拡張
```typescript
interface MCPPlugin {
  name: string;
  version: string;
  contextProcessors: ContextProcessor[];
  validators: ContextValidator[];
}

class MCPPluginManager {
  private plugins: MCPPlugin[] = [];
  
  registerPlugin(plugin: MCPPlugin): void {
    this.plugins.push(plugin);
  }
  
  processContext(context: MCPScope): MCPScope {
    return this.plugins.reduce(
      (acc, plugin) => plugin.contextProcessors.reduce(
        (ctx, processor) => processor.process(ctx),
        acc
      ),
      context
    );
  }
}
```