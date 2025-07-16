import { promises as fs } from 'fs';
import path from 'path';

const DOCS_DIR = '.docs';

// 実装ログを保存
export async function saveLog(functionName: string, content: string) {
  const date = new Date().toISOString().split('T')[0];
  const fileName = `${date}_${functionName}.md`;
  const filePath = path.join(DOCS_DIR, fileName);
  
  await fs.writeFile(filePath, content, 'utf8');
  console.log(`📝 Saved: ${fileName}`);
}

// 起動時に全ログを読み込み
export async function loadLogs() {
  try {
    const files = await fs.readdir(DOCS_DIR);
    const mdFiles = files.filter(f => f.endsWith('.md'));
    
    const logs = [];
    for (const file of mdFiles) {
      const content = await fs.readFile(path.join(DOCS_DIR, file), 'utf8');
      logs.push({ file, content });
    }
    
    console.log(`📚 Loaded ${logs.length} logs`);
    return logs;
  } catch {
    return [];
  }
}