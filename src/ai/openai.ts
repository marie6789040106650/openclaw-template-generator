import { generateObject } from 'ai';
import * as fs from 'fs';
import * as path from 'path';
import { z } from 'zod';

// OpenClaw 配置路径
const OPENCLAW_CONFIG_PATH = path.join(
  process.env.HOME || process.env.USERPROFILE || '/Users/bypasser',
  '.openclaw',
  'openclaw.json'
);

// 延迟初始化
let apiKey: string | null = null;
let baseUrl: string | null = null;
let modelName: string | null = null;

function loadOpenClawConfig() {
  // 如果已经加载过，直接返回
  if (apiKey) return { apiKey, baseUrl, modelName };

  try {
    if (fs.existsSync(OPENCLAW_CONFIG_PATH)) {
      const config = JSON.parse(fs.readFileSync(OPENCLAW_CONFIG_PATH, 'utf-8'));

      // 优先读取 MiniMaxi 配置
      if (config.models?.providers?.minimax-portal) {
        const minimax = config.models.providers['minimax-portal'];
        apiKey = minimax.apiKey || process.env.OPENAI_API_KEY || process.env.MINIMAXI_API_KEY;
        baseUrl = minimax.baseUrl || process.env.OPENAI_BASE_URL || process.env.MINIMAXI_BASE_URL;

        // 优先使用 M2.1 模型
        const m2_1 = minimax.models?.find((m: any) => m.id === 'MiniMax-M2.1');
        modelName = m2_1?.id || minimax.models?.[0]?.id || 'MiniMax-M2.1';

        console.log('📦 已加载 OpenClaw MiniMaxi 配置');
        console.log(`   模型: ${modelName}`);
        console.log(`   API: ${baseUrl}`);
      }
    }
  } catch (error) {
    // 静默失败，回退到环境变量
  }

  // 回退到环境变量
  if (!apiKey) {
    apiKey = process.env.OPENAI_API_KEY || process.env.MINIMAXI_API_KEY || null;
  }
  if (!baseUrl) {
    baseUrl = process.env.OPENAI_BASE_URL || process.env.MINIMAXI_BASE_URL || null;
  }
  if (!modelName) {
    modelName = process.env.MINIMAXI_MODEL || process.env.MODEL_NAME || 'gpt-4o';
  }

  return { apiKey, baseUrl, modelName };
}

function getClient() {
  const { apiKey, baseUrl } = loadOpenClawConfig();

  if (!apiKey) {
    throw new Error('未找到 API Key。请配置环境变量 OPENAI_API_KEY 或 MINIMAXI_API_KEY');
  }

  const OpenAI = require('openai').default;
  return new OpenAI({
    apiKey,
    baseURL: baseUrl || 'https://api.openai.com/v1',
  });
}

function getModel(): string {
  const { modelName } = loadOpenClawConfig();
  return modelName || 'gpt-4o';
}

// 需求解析 Schema
export const RequirementSchema = z.object({
  intent: z.enum([
    'productivity',
    'communication',
    'development',
    'research',
    'automation',
    'personal_assistant',
    'other'
  ]).describe('用户意图类型'),

  features: z.array(z.object({
    name: z.string(),
    description: z.string(),
    priority: z.enum(['high', 'medium', 'low']),
  })).describe('需要的功能特性'),

  platforms: z.array(z.string()).describe('使用的平台/渠道'),

  skills: z.array(z.object({
    name: z.string(),
    reason: z.string(),
  })).describe('推荐使用的 Skills'),

  workflows: z.array(z.object({
    trigger: z.string(),
    action: z.string(),
    frequency: z.string().optional(),
  })).describe('推荐的工作流'),

  memory: z.object({
    shortTerm: z.array(z.string()),
    longTerm: z.array(z.string()),
  }).describe('记忆配置'),

  tone: z.string().describe('Agent 的语气风格'),
});

export type Requirement = z.infer<typeof RequirementSchema>;

// 解析用户需求
export async function parseRequirement(prompt: string): Promise<Requirement> {
  const client = getClient();
  const model = getModel();

  const systemPrompt = `你是一个 OpenClaw 项目规划专家。你的任务是分析用户的自然语言输入，提取出 OpenClaw 项目所需的所有配置信息。

请分析用户需求，并返回以下信息：

1. **意图类型** (productivity/communication/development/research/automation/personal_assistant/other)
2. **功能特性** - 需要实现的具体功能
3. **平台/渠道** - Telegram/Discord/Slack/WhatsApp/Web 等
4. **推荐 Skills** - 根据需求推荐 OpenClaw Skills
5. **工作流** - 触发器和动作设计
6. **记忆配置** - 短期和长期记忆需求
7. **语气风格** - Agent 的沟通风格

请以 JSON 格式返回分析结果。`;

  const { object } = await generateObject({
    model: client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
    }),
    schema: RequirementSchema,
  });

  return object;
}

// 生成配置文本
export async function generateConfig(
  requirement: Requirement,
  template?: string
): Promise<string> {
  const client = getClient();
  const model = getModel();

  const systemPrompt = `你是一个 OpenClaw 配置文件专家。根据需求分析结果，生成完整的 OpenClaw 项目配置。

生成的配置应包含：
1. AGENTS.md - Agent 角色定义
2. skills/ - 需要安装的技能列表
3. workflows/ - 工作流配置
4. MEMORY.md - 记忆配置
5. README.md - 使用说明

请生成完整的配置文件内容，直接返回 Markdown 格式，不要添加额外的解释。`;

  const userPrompt = `
需求分析结果：
- 意图: ${requirement.intent}
- 功能: ${requirement.features.map(f => f.name).join(', ')}
- 平台: ${requirement.platforms.join(', ')}
- 推荐 Skills: ${requirement.skills.map(s => s.name).join(', ')}
- 工作流: ${requirement.workflows.map(w => `${w.trigger} → ${w.action}`).join('; ')}
- 语气: ${requirement.tone}
${template ? `- 参考模板: ${template}` : ''}

请生成完整的 OpenClaw 项目配置。
`;

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.5,
  });

  return response.choices[0]?.message?.content || '';
}

// 推荐模板
export async function recommendTemplate(
  prompt: string,
  templates: string[]
): Promise<string | null> {
  const client = getClient();
  const model = getModel();

  const systemPrompt = `给定一系列模板名称和用户需求，请判断是否有匹配的模板。

可用模板：
${templates.map(t => `- ${t}`).join('\n')}

如果有匹配的模板，请只返回模板名称。如果没有匹配的，请返回 "null"。`;

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `用户需求: ${prompt}` },
    ],
    temperature: 0.3,
    max_tokens: 50,
  });

  const result = response.choices[0]?.message?.content?.trim();
  return templates.includes(result || '') ? result : null;
}
