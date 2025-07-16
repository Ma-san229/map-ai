# 05-ERROR.md - エラー処理

## 🚨 エラー処理戦略

### エラー分類
```typescript
enum ErrorType {
  // システムエラー
  SYSTEM_ERROR = 'system_error',
  NETWORK_ERROR = 'network_error',
  DATABASE_ERROR = 'database_error',
  
  // ユーザーエラー
  VALIDATION_ERROR = 'validation_error',
  AUTHENTICATION_ERROR = 'authentication_error',
  AUTHORIZATION_ERROR = 'authorization_error',
  
  // 外部サービスエラー
  MAPBOX_ERROR = 'mapbox_error',
  SUPABASE_ERROR = 'supabase_error',
  AI_SERVICE_ERROR = 'ai_service_error',
  
  // ビジネスロジックエラー
  BUSINESS_LOGIC_ERROR = 'business_logic_error',
  DATA_INCONSISTENCY = 'data_inconsistency'
}
```

### エラーレベル定義
```typescript
enum ErrorLevel {
  CRITICAL = 'critical',    // システム停止レベル
  HIGH = 'high',           // 主要機能影響
  MEDIUM = 'medium',       // 一部機能影響
  LOW = 'low',             // 軽微な影響
  INFO = 'info'            // 情報レベル
}
```

## 🔧 エラーハンドリング実装

### 統一エラー形式
```typescript
interface TerraError {
  type: ErrorType;
  level: ErrorLevel;
  message: string;
  code: string;
  timestamp: Date;
  requestId?: string;
  userId?: string;
  stackTrace?: string;
  context?: Record<string, any>;
}

class TerraError extends Error {
  constructor(
    public type: ErrorType,
    public level: ErrorLevel,
    message: string,
    public code: string,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = 'TerraError';
    this.timestamp = new Date();
    
    // スタックトレースを保持
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, TerraError);
    }
  }
}
```

### フロントエンドエラー処理
```typescript
// React Error Boundary
class TerraErrorBoundary extends React.Component {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // エラーログ送信
    errorLogger.log({
      type: ErrorType.SYSTEM_ERROR,
      level: ErrorLevel.HIGH,
      message: error.message,
      code: 'REACT_ERROR_BOUNDARY',
      stackTrace: error.stack,
      context: {
        componentStack: errorInfo.componentStack
      }
    });
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

### API エラー処理
```typescript
// API エラーハンドラー
export const apiErrorHandler = (error: any, req: Request, res: Response) => {
  const terraError = error instanceof TerraError ? error : new TerraError(
    ErrorType.SYSTEM_ERROR,
    ErrorLevel.HIGH,
    error.message || 'Unknown error',
    'API_ERROR',
    { url: req.url, method: req.method }
  );

  // ログ出力
  logger.error({
    type: terraError.type,
    level: terraError.level,
    message: terraError.message,
    code: terraError.code,
    requestId: req.headers['x-request-id'],
    userId: req.user?.id,
    stackTrace: terraError.stack,
    context: terraError.context
  });

  // レスポンス返却
  res.status(getHttpStatus(terraError.level)).json({
    error: {
      type: terraError.type,
      message: terraError.message,
      code: terraError.code,
      timestamp: terraError.timestamp
    }
  });
};
```

## 🎯 具体的エラー処理例

### Mapbox エラー処理
```typescript
class MapboxErrorHandler {
  static handleMapboxError(error: any): never {
    if (error.status === 401) {
      throw new TerraError(
        ErrorType.MAPBOX_ERROR,
        ErrorLevel.CRITICAL,
        'Mapbox認証エラー',
        'MAPBOX_AUTH_ERROR',
        { status: error.status }
      );
    }
    
    if (error.status === 429) {
      throw new TerraError(
        ErrorType.MAPBOX_ERROR,
        ErrorLevel.HIGH,
        'Mapboxレート制限エラー',
        'MAPBOX_RATE_LIMIT',
        { status: error.status }
      );
    }
    
    throw new TerraError(
      ErrorType.MAPBOX_ERROR,
      ErrorLevel.MEDIUM,
      `Mapboxエラー: ${error.message}`,
      'MAPBOX_GENERAL_ERROR',
      { status: error.status }
    );
  }
}
```

### Supabase エラー処理
```typescript
class SupabaseErrorHandler {
  static handleSupabaseError(error: any): never {
    if (error.code === 'PGRST116') {
      throw new TerraError(
        ErrorType.SUPABASE_ERROR,
        ErrorLevel.HIGH,
        'データが見つかりません',
        'SUPABASE_NOT_FOUND',
        { code: error.code }
      );
    }
    
    if (error.code === '23505') {
      throw new TerraError(
        ErrorType.VALIDATION_ERROR,
        ErrorLevel.MEDIUM,
        'データの重複エラー',
        'SUPABASE_DUPLICATE',
        { code: error.code }
      );
    }
    
    throw new TerraError(
      ErrorType.SUPABASE_ERROR,
      ErrorLevel.HIGH,
      `Supabaseエラー: ${error.message}`,
      'SUPABASE_GENERAL_ERROR',
      { code: error.code }
    );
  }
}
```

### AI サービス エラー処理
```typescript
class AIServiceErrorHandler {
  static handleAIError(error: any): never {
    if (error.type === 'rate_limit_exceeded') {
      throw new TerraError(
        ErrorType.AI_SERVICE_ERROR,
        ErrorLevel.HIGH,
        'AIサービスのレート制限に達しました',
        'AI_RATE_LIMIT',
        { type: error.type }
      );
    }
    
    if (error.type === 'model_overloaded') {
      throw new TerraError(
        ErrorType.AI_SERVICE_ERROR,
        ErrorLevel.MEDIUM,
        'AIモデルが過負荷状態です',
        'AI_MODEL_OVERLOADED',
        { type: error.type }
      );
    }
    
    throw new TerraError(
      ErrorType.AI_SERVICE_ERROR,
      ErrorLevel.HIGH,
      `AIサービスエラー: ${error.message}`,
      'AI_GENERAL_ERROR',
      { type: error.type }
    );
  }
}
```

## 📊 エラー監視・アラート

### エラーメトリクス
```typescript
interface ErrorMetrics {
  errorCount: number;
  errorRate: number;
  errorsByType: Record<ErrorType, number>;
  errorsByLevel: Record<ErrorLevel, number>;
  topErrors: Array<{
    code: string;
    count: number;
    lastOccurrence: Date;
  }>;
}
```

### アラート設定
```yaml
alerts:
  critical_errors:
    condition: error_level == 'critical'
    action: immediate_notification
    channels: [slack, email, sms]
    
  high_error_rate:
    condition: error_rate > 5%
    window: 5min
    action: team_notification
    channels: [slack, email]
    
  recurring_errors:
    condition: same_error_code > 10 times in 1hour
    action: investigation_required
    channels: [slack]
```

## 🔄 エラー復旧戦略

### 自動復旧
```typescript
class AutoRecoveryManager {
  static async handleRecoverableError(error: TerraError) {
    switch (error.type) {
      case ErrorType.NETWORK_ERROR:
        return await this.retryWithBackoff();
        
      case ErrorType.MAPBOX_ERROR:
        if (error.code === 'MAPBOX_RATE_LIMIT') {
          return await this.waitAndRetry();
        }
        break;
        
      case ErrorType.DATABASE_ERROR:
        return await this.switchToSecondaryDB();
        
      default:
        throw error;
    }
  }
  
  private static async retryWithBackoff(maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        await this.delay(Math.pow(2, i) * 1000); // 指数バックオフ
        return await this.retryOperation();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
      }
    }
  }
}
```

### 手動復旧手順
```markdown
# 障害対応手順

## 1. 初期対応
- [ ] 障害の確認・分析
- [ ] 影響範囲の特定
- [ ] 一次対応の実施

## 2. 復旧作業
- [ ] 根本原因の特定
- [ ] 修正の実施
- [ ] 動作確認

## 3. 事後対応
- [ ] ポストモーテムの作成
- [ ] 再発防止策の検討
- [ ] 監視・アラートの改善
```

## 🎨 ユーザーフレンドリーなエラー表示

### エラーUI コンポーネント
```typescript
interface ErrorDisplayProps {
  error: TerraError;
  onRetry?: () => void;
  onReport?: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  onReport
}) => {
  const userMessage = getUserFriendlyMessage(error);
  const canRetry = isRetryable(error);
  
  return (
    <div className="error-container">
      <div className="error-icon">
        {getErrorIcon(error.level)}
      </div>
      <h3>{userMessage.title}</h3>
      <p>{userMessage.description}</p>
      
      <div className="error-actions">
        {canRetry && (
          <Button onClick={onRetry}>再試行</Button>
        )}
        <Button variant="outline" onClick={onReport}>
          問題を報告
        </Button>
      </div>
    </div>
  );
};
```

### エラーメッセージ国際化
```typescript
const errorMessages = {
  ja: {
    MAPBOX_AUTH_ERROR: {
      title: '地図の読み込みエラー',
      description: '地図サービスに接続できません。しばらく経ってから再度お試しください。'
    },
    NETWORK_ERROR: {
      title: 'ネットワークエラー',
      description: 'インターネット接続を確認してください。'
    }
  },
  en: {
    MAPBOX_AUTH_ERROR: {
      title: 'Map Loading Error',
      description: 'Cannot connect to map service. Please try again later.'
    },
    NETWORK_ERROR: {
      title: 'Network Error',
      description: 'Please check your internet connection.'
    }
  }
};
```

## 📈 エラー分析・改善

### エラー分析ダッシュボード
- **エラー発生率**: 時系列でのエラー発生傾向
- **エラー分布**: タイプ・レベル別の分布
- **影響ユーザー**: エラーによる影響ユーザー数
- **復旧時間**: 平均復旧時間（MTTR）

### 継続的改善
```typescript
interface ErrorAnalysis {
  errorPattern: string;
  frequency: number;
  impact: 'low' | 'medium' | 'high';
  rootCause: string;
  preventionStrategy: string;
  implementationPriority: number;
}
```

エラー分析結果に基づいた改善タスクの優先度付けと実装計画の策定を行います。