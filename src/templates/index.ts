import * as fs from 'fs-extra';
import * as path from 'path';

export interface Template {
  name: string;
  description: string;
  prompts: string[];
  files: Record<string, string>;
  tags: string[];
}

// 模板目录
const TEMPLATES_DIR = path.join(process.cwd(), 'templates');

// 加载所有模板
export function loadTemplates(): Record<string, Template> {
  if (!fs.existsSync(TEMPLATES_DIR)) {
    return {};
  }
  
  const templates: Record<string, Template> = {};
  const dirs = fs.readdirSync(TEMPLATES_DIR);
  
  for (const dir of dirs) {
    const templatePath = path.join(TEMPLATES_DIR, dir);
    if (!fs.statSync(templatePath).isDirectory()) continue;
    
    const templateFile = path.join(templatePath, 'template.json');
    if (!fs.existsSync(templateFile)) continue;
    
    try {
      const template = fs.readJsonSync(templateFile) as Template;
      templates[template.name] = template;
    } catch (error) {
      console.warn(`⚠️ 加载模板失败: ${dir}`);
    }
  }
  
  return templates;
}

// 匹配模板
export function matchTemplate(
  prompt: string,
  templates: Record<string, Template>
): Template | null {
  // 关键词匹配
  for (const template of Object.values(templates)) {
    for (const trigger of template.prompts) {
      if (prompt.toLowerCase().includes(trigger.toLowerCase())) {
        return template;
      }
    }
  }
  
  return null;
}

// 获取模板详情
export function getTemplate(name: string): Template | null {
  const templates = loadTemplates();
  return templates[name] || null;
}

// 列出所有模板
export function listTemplates(): { name: string; description: string; tags: string[] }[] {
  const templates = loadTemplates();
  return Object.values(templates).map(t => ({
    name: t.name,
    description: t.description,
    tags: t.tags,
  }));
}
