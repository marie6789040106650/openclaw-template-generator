import { parseRequirement, generateConfig, recommendTemplate, Requirement } from '../ai/openai.js';
import { loadTemplates, matchTemplate } from '../templates/index.js';
import * as fs from 'fs-extra';
import * as path from 'path';

export interface GenerationOptions {
  outputDir?: string;
  template?: string;
  dryRun?: boolean;
}

export interface GenerationResult {
  success: boolean;
  requirement?: Requirement;
  template?: string;
  config?: string;
  files?: Record<string, string>;
  error?: string;
}

// 主生成函数
export async function generate(
  prompt: string,
  options: GenerationOptions = {}
): Promise<GenerationResult> {
  try {
    console.log('🔍 分析需求...');
    
    // 1. 解析用户需求
    const requirement = await parseRequirement(prompt);
    console.log(`✅ 意图: ${requirement.intent}`);
    console.log(`✅ 推荐 Skills: ${requirement.skills.map(s => s.name).join(', ')}`);
    
    // 2. 匹配模板
    let usedTemplate = options.template;
    if (!usedTemplate) {
      const templates = loadTemplates();
      usedTemplate = await recommendTemplate(prompt, Object.keys(templates));
      if (usedTemplate) {
        console.log(`✅ 匹配模板: ${usedTemplate}`);
      }
    }
    
    // 3. 生成配置
    console.log('⚙️ 生成配置...');
    const config = await generateConfig(requirement, usedTemplate);
    
    // 4. 解析生成的配置，拆分为多个文件
    const files = parseConfigToFiles(config);
    
    // 5. 输出结果
    if (options.dryRun) {
      console.log('\n📄 生成配置预览:\n');
      console.log(config);
      return { success: true, requirement, template: usedTemplate, config, files };
    }
    
    // 6. 写入文件
    if (options.outputDir) {
      await writeFiles(options.outputDir, files);
      console.log(`\n✨ 已生成到: ${options.outputDir}`);
    }
    
    return { success: true, requirement, template: usedTemplate, config, files };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`❌ 生成失败: ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
}

// 解析配置文本为多个文件
function parseConfigToFiles(config: string): Record<string, string> {
  const files: Record<string, string> = {};
  
  // 简单的分割逻辑（按 Markdown 标题分割）
  const sections = config.split(/^## /m);
  
  for (const section of sections) {
    const lines = section.trim().split('\n');
    if (lines.length < 2) continue;
    
    const title = lines[0].trim().toLowerCase().replace(/\s+/g, '-');
    const content = lines.slice(1).join('\n').trim();
    
    if (title && content) {
      files[`${title}.md`] = content;
    }
  }
  
  return files;
}

// 写入文件
async function writeFiles(outputDir: string, files: Record<string, string>): Promise<void> {
  await fs.ensureDir(outputDir);
  
  for (const [filename, content] of Object.entries(files)) {
    const filePath = path.join(outputDir, filename);
    await fs.writeFile(filePath, content);
    console.log(`  📄 ${filename}`);
  }
}
