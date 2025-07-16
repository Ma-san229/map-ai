# 07-TEMPLATES.md - テンプレート群

## 📋 コードテンプレート

### React コンポーネントテンプレート
```typescript
import React from 'react';
import { cn } from '@/lib/utils';

interface ${ComponentName}Props {
  className?: string;
  children?: React.ReactNode;
}

export const ${ComponentName}: React.FC<${ComponentName}Props> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div className={cn("base-styles", className)} {...props}>
      {children}
    </div>
  );
};

${ComponentName}.displayName = '${ComponentName}';
```

### カスタムフック テンプレート
```typescript
import { useState, useEffect } from 'react';

interface Use${HookName}Options {
  initialValue?: ${Type};
  enabled?: boolean;
}

interface Use${HookName}Return {
  data: ${Type} | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

export const use${HookName} = (
  options: Use${HookName}Options = {}
): Use${HookName}Return => {
  const [data, setData] = useState<${Type} | null>(options.initialValue || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = async () => {
    if (!options.enabled) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // データ取得ロジック
      const result = await fetch${Data}();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [options.enabled]);

  return {
    data,
    loading,
    error,
    refetch: fetchData
  };
};
```

### API ルート テンプレート
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ${ErrorType} } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    
    // 認証チェック
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // パラメータ取得
    const searchParams = request.nextUrl.searchParams;
    const param = searchParams.get('param');

    // バリデーション
    if (!param) {
      return NextResponse.json(
        { error: 'Parameter is required' },
        { status: 400 }
      );
    }

    // メインロジック
    const result = await process${Data}(param);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## 🎨 UI テンプレート

### フォーム テンプレート
```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ${FormName}Data {
  field1: string;
  field2: string;
}

interface ${FormName}Props {
  onSubmit: (data: ${FormName}Data) => void;
  loading?: boolean;
  initialData?: Partial<${FormName}Data>;
}

export const ${FormName}: React.FC<${FormName}Props> = ({
  onSubmit,
  loading = false,
  initialData = {}
}) => {
  const [formData, setFormData] = useState<${FormName}Data>({
    field1: initialData.field1 || '',
    field2: initialData.field2 || '',
  });

  const [errors, setErrors] = useState<Partial<${FormName}Data>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<${FormName}Data> = {};
    
    if (!formData.field1) {
      newErrors.field1 = 'Field1 is required';
    }
    
    if (!formData.field2) {
      newErrors.field2 = 'Field2 is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>${FormName}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="field1">Field 1</Label>
            <Input
              id="field1"
              type="text"
              value={formData.field1}
              onChange={(e) => setFormData({
                ...formData,
                field1: e.target.value
              })}
              className={errors.field1 ? 'border-red-500' : ''}
            />
            {errors.field1 && (
              <p className="text-red-500 text-sm">{errors.field1}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="field2">Field 2</Label>
            <Input
              id="field2"
              type="text"
              value={formData.field2}
              onChange={(e) => setFormData({
                ...formData,
                field2: e.target.value
              })}
              className={errors.field2 ? 'border-red-500' : ''}
            />
            {errors.field2 && (
              <p className="text-red-500 text-sm">{errors.field2}</p>
            )}
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? 'Processing...' : 'Submit'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
```

### ダッシュボード テンプレート
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ${DashboardName}Props {
  metrics: {
    total: number;
    active: number;
    pending: number;
    completed: number;
  };
  recentItems: Array<{
    id: string;
    title: string;
    status: 'active' | 'pending' | 'completed';
    timestamp: Date;
  }>;
}

export const ${DashboardName}: React.FC<${DashboardName}Props> = ({
  metrics,
  recentItems
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* メトリクスカード */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Total</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{metrics.total}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Active</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{metrics.active}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Pending</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-600">{metrics.pending}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">{metrics.completed}</div>
        </CardContent>
      </Card>

      {/* 最近のアイテム */}
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle>Recent Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-2 border rounded">
                <div>
                  <div className="font-medium">{item.title}</div>
                  <div className="text-sm text-gray-500">
                    {item.timestamp.toLocaleDateString()}
                  </div>
                </div>
                <Badge variant={
                  item.status === 'active' ? 'default' :
                  item.status === 'pending' ? 'secondary' :
                  'outline'
                }>
                  {item.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
```

## 🧪 テストテンプレート

### コンポーネントテスト テンプレート
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { ${ComponentName} } from './${ComponentName}';

describe('${ComponentName}', () => {
  const defaultProps = {
    // デフォルトprops
  };

  it('renders correctly', () => {
    render(<${ComponentName} {...defaultProps} />);
    
    // 基本的な表示確認
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<${ComponentName} {...defaultProps} onClick={handleClick} />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('displays error state', () => {
    render(<${ComponentName} {...defaultProps} error="Error message" />);
    
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('handles loading state', () => {
    render(<${ComponentName} {...defaultProps} loading={true} />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
```

### API テスト テンプレート
```typescript
import { createMocks } from 'node-mocks-http';
import { GET, POST } from './route';

describe('/api/${endpoint}', () => {
  describe('GET', () => {
    it('returns data successfully', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: { param: 'value' },
      });

      await GET(req);
      
      expect(res._getStatusCode()).toBe(200);
      
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
    });

    it('handles missing parameters', async () => {
      const { req, res } = createMocks({
        method: 'GET',
      });

      await GET(req);
      
      expect(res._getStatusCode()).toBe(400);
    });

    it('handles authentication errors', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        headers: {
          authorization: 'Bearer invalid-token'
        },
      });

      await GET(req);
      
      expect(res._getStatusCode()).toBe(401);
    });
  });

  describe('POST', () => {
    it('creates resource successfully', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          field1: 'value1',
          field2: 'value2'
        },
      });

      await POST(req);
      
      expect(res._getStatusCode()).toBe(201);
    });

    it('validates input data', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          // 不完全なデータ
          field1: 'value1'
        },
      });

      await POST(req);
      
      expect(res._getStatusCode()).toBe(400);
    });
  });
});
```

## 📊 データ処理テンプレート

### データ変換 テンプレート
```typescript
interface Input${Type} {
  rawField1: string;
  rawField2: number;
  rawField3: boolean;
}

interface Output${Type} {
  processedField1: string;
  processedField2: number;
  processedField3: boolean;
  computedField: string;
}

export class ${Type}Transformer {
  static transform(input: Input${Type}): Output${Type} {
    return {
      processedField1: this.processField1(input.rawField1),
      processedField2: this.processField2(input.rawField2),
      processedField3: input.rawField3,
      computedField: this.computeField(input)
    };
  }

  private static processField1(value: string): string {
    // 処理ロジック
    return value.trim().toLowerCase();
  }

  private static processField2(value: number): number {
    // 処理ロジック
    return Math.round(value * 100) / 100;
  }

  private static computeField(input: Input${Type}): string {
    // 計算ロジック
    return `${input.rawField1}-${input.rawField2}`;
  }
}
```

### バリデーター テンプレート
```typescript
import { z } from 'zod';

export const ${Schema}Schema = z.object({
  field1: z.string().min(1, 'Field1 is required'),
  field2: z.number().min(0, 'Field2 must be positive'),
  field3: z.boolean().optional(),
  field4: z.enum(['option1', 'option2', 'option3']),
  field5: z.string().email('Invalid email format').optional(),
});

export type ${Schema}Type = z.infer<typeof ${Schema}Schema>;

export class ${Schema}Validator {
  static validate(data: unknown): ${Schema}Type {
    return ${Schema}Schema.parse(data);
  }

  static validatePartial(data: unknown): Partial<${Schema}Type> {
    return ${Schema}Schema.partial().parse(data);
  }

  static isValid(data: unknown): boolean {
    try {
      ${Schema}Schema.parse(data);
      return true;
    } catch {
      return false;
    }
  }

  static getErrors(data: unknown): string[] {
    try {
      ${Schema}Schema.parse(data);
      return [];
    } catch (error) {
      if (error instanceof z.ZodError) {
        return error.errors.map(err => err.message);
      }
      return ['Validation failed'];
    }
  }
}
```

## 🔧 ユーティリティ テンプレート

### 汎用ヘルパー テンプレート
```typescript
export class ${Helper}Utils {
  /**
   * 値が空かどうかチェック
   */
  static isEmpty(value: any): boolean {
    return value == null || value === '' || 
           (Array.isArray(value) && value.length === 0) ||
           (typeof value === 'object' && Object.keys(value).length === 0);
  }

  /**
   * 深いオブジェクトのコピー
   */
  static deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime()) as any;
    if (obj instanceof Array) return obj.map(item => this.deepClone(item)) as any;
    if (typeof obj === 'object') {
      const cloned: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = this.deepClone(obj[key]);
        }
      }
      return cloned;
    }
    return obj;
  }

  /**
   * 配列を指定サイズのチャンクに分割
   */
  static chunk<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * 重複を除去
   */
  static unique<T>(array: T[]): T[] {
    return [...new Set(array)];
  }

  /**
   * 遅延実行
   */
  static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * デバウンス
   */
  static debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  /**
   * スロットル
   */
  static throttle<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let lastTime = 0;
    return (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastTime >= wait) {
        lastTime = now;
        func(...args);
      }
    };
  }
}
```

これらのテンプレートを使用することで、一貫性のあるコード構造を維持し、開発効率を向上させることができます。