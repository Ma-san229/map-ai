# DS.md - Data Source定義

## 🗃️ データソース概要

Terra Talkプラットフォームで使用するデータソースの定義と管理方針を記載します。

## 📊 データソース分類

### 1. 地理・地図データ
```typescript
interface GeographicDataSource {
  id: string;
  name: string;
  type: 'raster' | 'vector' | 'elevation';
  provider: string;
  url: string;
  format: string;
  srs: string; // 座標参照系
  bounds: [number, number, number, number]; // [west, south, east, north]
  minZoom: number;
  maxZoom: number;
  attribution: string;
  license: string;
  updateFrequency: string;
}
```

#### 主要データソース
```yaml
mapbox_satellite:
  id: "mapbox-satellite"
  name: "Mapbox Satellite"
  type: "raster"
  provider: "Mapbox"
  url: "mapbox://mapbox.satellite"
  format: "jpeg"
  srs: "EPSG:3857"
  bounds: [-180, -85, 180, 85]
  minZoom: 0
  maxZoom: 22
  attribution: "© Mapbox © OpenStreetMap"
  license: "Commercial"
  updateFrequency: "monthly"

mapbox_terrain:
  id: "mapbox-terrain"
  name: "Mapbox Terrain"
  type: "elevation"
  provider: "Mapbox"
  url: "mapbox://mapbox.terrain-rgb"
  format: "png"
  srs: "EPSG:3857"
  bounds: [-180, -85, 180, 85]
  minZoom: 0
  maxZoom: 14
  attribution: "© Mapbox"
  license: "Commercial"
  updateFrequency: "quarterly"

gsi_aerial:
  id: "gsi-aerial"
  name: "GSI Aerial Photos"
  type: "raster"
  provider: "Geospatial Information Authority of Japan"
  url: "https://cyberjapandata.gsi.go.jp/xyz/ort/{z}/{x}/{y}.jpg"
  format: "jpeg"
  srs: "EPSG:3857"
  bounds: [122.0, 20.0, 154.0, 46.0]
  minZoom: 2
  maxZoom: 18
  attribution: "© GSI Japan"
  license: "CC BY 4.0"
  updateFrequency: "irregular"

gsi_historical:
  id: "gsi-historical"
  name: "GSI Historical Aerial Photos"
  type: "raster"
  provider: "GSI Japan"
  url: "https://cyberjapandata.gsi.go.jp/xyz/gazo{era}/{z}/{x}/{y}.jpg"
  format: "jpeg"
  srs: "EPSG:3857"
  bounds: [122.0, 20.0, 154.0, 46.0]
  minZoom: 2
  maxZoom: 18
  attribution: "© GSI Japan"
  license: "CC BY 4.0"
  updateFrequency: "static"
  eras: ["1", "2", "3", "4"] # 1940年代、1950年代、1960年代、1970年代

gsj_geology:
  id: "gsj-geology"
  name: "GSJ Seamless Geological Map"
  type: "raster"
  provider: "Geological Survey of Japan"
  url: "https://gbank.gsj.jp/seamless/v2/api/1.2/tiles/{z}/{x}/{y}.png"
  format: "png"
  srs: "EPSG:3857"
  bounds: [122.0, 20.0, 154.0, 46.0]
  minZoom: 2
  maxZoom: 16
  attribution: "© GSJ/AIST"
  license: "CC BY 4.0"
  updateFrequency: "annual"
```

### 2. ユーザーデータ
```typescript
interface UserDataSource {
  id: string;
  table: string;
  primaryKey: string;
  columns: Record<string, ColumnDefinition>;
  relationships: Relationship[];
  indexes: Index[];
  constraints: Constraint[];
}

interface ColumnDefinition {
  type: 'text' | 'integer' | 'real' | 'boolean' | 'timestamp' | 'json';
  nullable: boolean;
  default?: any;
  unique?: boolean;
  references?: {
    table: string;
    column: string;
  };
}
```

#### ユーザー関連テーブル
```yaml
users:
  id: "users"
  table: "users"
  primaryKey: "id"
  columns:
    id:
      type: "text"
      nullable: false
      default: "uuid_generate_v4()"
    email:
      type: "text"
      nullable: false
      unique: true
    name:
      type: "text"
      nullable: true
    avatar_url:
      type: "text"
      nullable: true
    preferences:
      type: "json"
      nullable: true
    created_at:
      type: "timestamp"
      nullable: false
      default: "now()"
    updated_at:
      type: "timestamp"
      nullable: false
      default: "now()"

user_sessions:
  id: "user_sessions"
  table: "user_sessions"
  primaryKey: "id"
  columns:
    id:
      type: "text"
      nullable: false
      default: "uuid_generate_v4()"
    user_id:
      type: "text"
      nullable: false
      references:
        table: "users"
        column: "id"
    session_data:
      type: "json"
      nullable: true
    map_state:
      type: "json"
      nullable: true
    created_at:
      type: "timestamp"
      nullable: false
      default: "now()"
    expires_at:
      type: "timestamp"
      nullable: false

learning_progress:
  id: "learning_progress"
  table: "learning_progress"
  primaryKey: "id"
  columns:
    id:
      type: "text"
      nullable: false
      default: "uuid_generate_v4()"
    user_id:
      type: "text"
      nullable: false
      references:
        table: "users"
        column: "id"
    topic:
      type: "text"
      nullable: false
    level:
      type: "integer"
      nullable: false
      default: 1
    progress:
      type: "real"
      nullable: false
      default: 0.0
    last_activity:
      type: "timestamp"
      nullable: false
      default: "now()"
```

### 3. 地理学習データ
```typescript
interface LearningDataSource {
  id: string;
  category: string;
  subcategory: string;
  content: LearningContent;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  location?: {
    type: 'Point' | 'Polygon';
    coordinates: number[] | number[][];
  };
}

interface LearningContent {
  title: string;
  description: string;
  explanation: string;
  examples: Example[];
  quiz?: Quiz;
  resources: Resource[];
}
```

#### 学習コンテンツ例
```yaml
topography_basics:
  id: "topography-basics"
  category: "地形学"
  subcategory: "基礎概念"
  content:
    title: "地形の基本概念"
    description: "標高、傾斜、地形分類の基本を学習します"
    explanation: "地形は標高差によって平地、丘陵、山地に分類されます..."
    examples:
      - title: "関東平野の地形"
        description: "標高100m以下の平坦な土地"
        location:
          type: "Polygon"
          coordinates: [[[139.0, 35.0], [140.0, 35.0], [140.0, 36.0], [139.0, 36.0], [139.0, 35.0]]]
      - title: "富士山の地形"
        description: "標高3776mの火山"
        location:
          type: "Point"
          coordinates: [138.7274, 35.3606]
    quiz:
      questions:
        - question: "関東平野の平均標高は？"
          options: ["50m以下", "100m以下", "200m以下", "500m以下"]
          correct: 1
    resources:
      - title: "地理院地図"
        url: "https://maps.gsi.go.jp/"
        type: "external"
  difficulty: "beginner"
  tags: ["地形", "標高", "平野", "山地"]

geological_formations:
  id: "geological-formations"
  category: "地質学"
  subcategory: "地質構造"
  content:
    title: "日本の地質構造"
    description: "日本列島の地質の形成過程を学習します"
    explanation: "日本列島は複数のプレートの境界に位置し..."
    examples:
      - title: "関東地方の地質"
        description: "関東ローム層と基盤岩"
        location:
          type: "Polygon"
          coordinates: [[[138.0, 35.0], [141.0, 35.0], [141.0, 37.0], [138.0, 37.0], [138.0, 35.0]]]
  difficulty: "intermediate"
  tags: ["地質", "プレート", "岩石", "地層"]
```

### 4. AIエージェントデータ
```typescript
interface AIAgentDataSource {
  id: string;
  name: string;
  type: 'geography' | 'map' | 'chat' | 'context';
  model: string;
  parameters: ModelParameters;
  prompts: Record<string, string>;
  knowledgeBase: KnowledgeBase;
  capabilities: string[];
}

interface ModelParameters {
  temperature: number;
  max_tokens: number;
  top_p: number;
  frequency_penalty: number;
  presence_penalty: number;
}

interface KnowledgeBase {
  documents: Document[];
  embeddings: Embedding[];
  index: SearchIndex;
}
```

#### AIエージェント設定
```yaml
geography_agent:
  id: "geography-agent"
  name: "Geography Learning Agent"
  type: "geography"
  model: "gpt-4"
  parameters:
    temperature: 0.3
    max_tokens: 2000
    top_p: 0.9
    frequency_penalty: 0.1
    presence_penalty: 0.1
  prompts:
    system: |
      あなたは地理学習を専門とするAIアシスタントです。
      日本の地理・地形・地質について、初心者から上級者まで
      理解しやすい説明を提供してください。
    
    location_analysis: |
      以下の位置について地理学的に分析してください：
      座標: {coordinates}
      現在表示中のレイヤー: {layers}
      
      以下の観点から説明してください：
      1. 地形的特徴
      2. 地質的特徴
      3. 歴史的変遷
      4. 教育的ポイント
    
    quiz_generation: |
      以下のトピックについて学習クイズを生成してください：
      トピック: {topic}
      難易度: {difficulty}
      
      4択問題を3問作成し、解説も含めてください。
  
  knowledgeBase:
    documents:
      - title: "日本の地形分類"
        path: "/knowledge/topography.md"
        type: "markdown"
      - title: "地質図の読み方"
        path: "/knowledge/geology.md"
        type: "markdown"
    embeddings:
      model: "text-embedding-ada-002"
      dimension: 1536
      storage: "supabase_vector"
    index:
      type: "vector"
      similarity: "cosine"
      threshold: 0.8
  
  capabilities:
    - "location_analysis"
    - "terrain_explanation"
    - "geological_interpretation"
    - "quiz_generation"
    - "learning_path_suggestion"

map_agent:
  id: "map-agent"
  name: "Map Control Agent"
  type: "map"
  model: "gpt-3.5-turbo"
  parameters:
    temperature: 0.1
    max_tokens: 1000
    top_p: 0.8
    frequency_penalty: 0.0
    presence_penalty: 0.0
  prompts:
    system: |
      あなたは地図操作を支援するAIアシスタントです。
      ユーザーの地図操作意図を理解し、適切な操作を提案してください。
    
    layer_suggestion: |
      現在の地図状態: {map_state}
      ユーザーの質問: {user_query}
      
      最適なレイヤー組み合わせを提案してください：
      1. 推奨レイヤー
      2. 表示設定（透明度等）
      3. 推奨ズームレベル
      4. 注目すべきポイント
  
  capabilities:
    - "layer_optimization"
    - "viewport_suggestion"
    - "drawing_assistance"
    - "navigation_guidance"
```

## 🔧 データソース管理

### データソース接続設定
```typescript
interface DataSourceConnection {
  id: string;
  type: 'mapbox' | 'supabase' | 'external_api' | 'file';
  config: ConnectionConfig;
  credentials: Credentials;
  healthCheck: HealthCheck;
}

interface ConnectionConfig {
  host?: string;
  port?: number;
  database?: string;
  ssl?: boolean;
  timeout?: number;
  retries?: number;
}

interface Credentials {
  apiKey?: string;
  token?: string;
  username?: string;
  password?: string;
}

interface HealthCheck {
  endpoint: string;
  interval: number;
  timeout: number;
  retries: number;
}
```

### データアクセス制御
```typescript
interface DataAccessPolicy {
  dataSourceId: string;
  permissions: Permission[];
  restrictions: Restriction[];
  auditing: AuditingConfig;
}

interface Permission {
  role: string;
  operations: ('read' | 'write' | 'delete')[];
  conditions?: string[];
}

interface Restriction {
  type: 'rate_limit' | 'ip_whitelist' | 'time_window';
  config: Record<string, any>;
}
```

## 📊 データ品質管理

### データ検証ルール
```typescript
interface DataValidationRule {
  id: string;
  dataSourceId: string;
  field: string;
  rule: ValidationRule;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

interface ValidationRule {
  type: 'required' | 'format' | 'range' | 'unique' | 'custom';
  parameters: Record<string, any>;
}
```

### データ品質メトリクス
```yaml
data_quality_metrics:
  completeness:
    description: "データの完全性"
    calculation: "(valid_records / total_records) * 100"
    threshold: 95
    
  accuracy:
    description: "データの正確性"
    calculation: "(accurate_records / total_records) * 100"
    threshold: 98
    
  consistency:
    description: "データの一貫性"
    calculation: "(consistent_records / total_records) * 100"
    threshold: 99
    
  timeliness:
    description: "データの最新性"
    calculation: "avg(current_time - last_updated)"
    threshold: "24h"
```

## 🔄 データ更新・同期

### 更新スケジュール
```yaml
update_schedules:
  gsi_aerial:
    frequency: "monthly"
    schedule: "0 2 1 * *"  # 毎月1日 2:00 AM
    priority: "high"
    
  gsj_geology:
    frequency: "quarterly"
    schedule: "0 3 1 1,4,7,10 *"  # 四半期初日 3:00 AM
    priority: "medium"
    
  user_analytics:
    frequency: "daily"
    schedule: "0 1 * * *"  # 毎日 1:00 AM
    priority: "low"
```

### 同期処理
```typescript
class DataSynchronizer {
  async syncDataSource(sourceId: string): Promise<SyncResult> {
    const source = await this.getDataSource(sourceId);
    const lastSync = await this.getLastSyncTime(sourceId);
    
    try {
      const changes = await this.detectChanges(source, lastSync);
      await this.applyChanges(changes);
      await this.updateSyncTime(sourceId);
      
      return {
        success: true,
        recordsUpdated: changes.length,
        syncTime: new Date()
      };
    } catch (error) {
      await this.logSyncError(sourceId, error);
      throw error;
    }
  }
}
```

これらのデータソース定義により、Terra Talkプラットフォームの全データを統一的に管理し、品質を保証できます。