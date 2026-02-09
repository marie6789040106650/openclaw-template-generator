#!/usr/bin/env node
import * as fs from 'fs-extra';
import * as path from 'path';
import * as readline from 'readline';
import { fileURLToPath } from 'url';
import { generate, GenerationOptions } from '../src/generator/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
};

function log(msg: string, color: string = 'reset') {
  console.log(`${colors[color as keyof typeof colors]}${msg}${colors.reset}`);
}

function logSeparator() {
  console.log('─'.repeat(50));
}

interface Template {
  name: string;
  description: string;
  tags: string[];
}

// 加载模板（不依赖 AI）
function loadTemplates(): Record<string, Template> {
  const templates: Record<string, Template> = {};
  const templatesDir = path.join(PROJECT_ROOT, 'templates');
  
  if (!fs.existsSync(templatesDir)) {
    return {};
  }
  
  const dirs = fs.readdirSync(templatesDir);
  
  for (const dir of dirs) {
    const templatePath = path.join(templatesDir, dir);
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

// 显示可用模板
function showTemplates() {
  const templates = loadTemplates();
  
  if (Object.keys(templates).length === 0) {
    log('\n📦 暂无可用模板', 'yellow');
    return;
  }
  
  log('\n📦 可用模板:', 'blue');
  logSeparator();
  
  for (const template of Object.values(templates)) {
    log(`  • ${template.name}`);
    log(`    ${template.description}`);
    log(`    标签: ${template.tags.join(', ')}`);
  }
}

// 交互式输入
async function askQuestion(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

// 主函数
async function main() {
  log('\n🤖 OpenClaw Template Generator', 'bright');
  log('─'.repeat(50));
  
  // 显示帮助信息
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    log('\n使用方法:', 'blue');
    log('  npx openclaw-gen              # 交互模式');
    log('  npx openclaw-gen "你的需求"    # 直接生成');
    log('  npx openclaw-gen --templates  # 查看模板');
    log('  npx openclaw-gen --dry-run    # 预览模式');
    log('');
    process.exit(0);
  }
  
  if (args.includes('--templates') || args.includes('-t')) {
    showTemplates();
    rl.close();
    return;
  }
  
  const dryRun = args.includes('--dry-run') || args.includes('-d');
  const outputDir = args.find(a => !a.startsWith('-')) || './openclaw-output';
  
  // 获取用户输入
  let prompt: string;
  
  if (args.length > 0 && !args[0].startsWith('-')) {
    prompt = args[0];
  } else {
    log('\n💬 请描述你的需求 (例如: "每天早上 8 点提醒我喝水")', 'blue');
    log('   或直接按 Enter 使用交互模式\n');
    prompt = await askQuestion('> ');
    
    if (!prompt) {
      // 交互模式
      log('\n📋 交互式配置', 'bright');
      
      const category = await askQuestion('1. 项目类型 (productivity/communication/development/research/automation): ');
      const platform = await askQuestion('2. 使用平台 (Telegram/Discord/Slack/Web): ');
      const features = await askQuestion('3. 需要的功能 (多个用逗号分隔): ');
      
      prompt = `${category} 项目，使用 ${platform} 平台，需要: ${features}`;
    }
  }
  
  log('\n🚀 开始生成...', 'green');
  
  const options: GenerationOptions = {
    outputDir,
    dryRun,
  };
  
  const result = await generate(prompt, options);
  
  if (result.success) {
    log('\n✅ 生成成功!', 'green');
    
    if (!dryRun && result.files) {
      log(`\n📁 生成的文件:`, 'blue');
      for (const filename of Object.keys(result.files)) {
        log(`  • ${filename}`);
      }
    }
  } else {
    log(`\n❌ 生成失败: ${result.error}`, 'yellow');
    process.exit(1);
  }
  
  rl.close();
}

main().catch(console.error);
