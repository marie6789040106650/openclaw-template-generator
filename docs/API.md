# API 文档

## 目录

- [CLI 使用说明](#cli-使用说明)
- [配置文件格式](#配置文件格式)
- [模板结构说明](#模板结构说明)
- [程序化 API](#程序化-api)

---

## CLI 使用说明

### 安装

```bash
# 全局安装 CLI
npm install -g openclaw-template-generator

# 或使用 npx 直接运行
npx openclaw-gen "你的需求"
```

### 基本命令

```bash
# 交互模式 - 进入问答流程
npx openclaw-gen

# 直接生成 - 传入需求描述
npx openclaw-gen "每天早上 8 点发送天气摘要到 Telegram"

# 查看所有可用模板
npx openclaw-gen --templates
npx openclaw-gen -t

# 预览模式 - 只显示配置，不写入文件
npx openclaw-gen "PR 审查助手" --dry-run
npx openclaw-gen "PR 审查助手" -d

# 指定输出目录
npx openclaw-gen "任务管理助手" --output ./my-project

# 查看帮助
npx openclaw-gen --help
npx openclaw-gen -h
```

### 命令行参数

| 参数 | 短格式 | 说明 |
|------|--------|------|
| `--templates` | `-t` | 列出所有可用模板 |
| `--dry-run` | `-d` | 预览模式，不写入文件 |
| `--output <dir>` | `-o` | 指定输出目录 |
| `--help` | `-h` | 显示帮助信息 |

---

## 配置文件格式

### 环境变量配置

项目根目录下的 `.env` 文件：

```bash
# 必需
OPENAI_API_KEY=your-api# 可选（支持-key

 OpenAI 兼容 API）
OPENAI_BASE_URL=https://api.openai.com/v1
MODEL_NAME=gpt-4o

# 或使用 MiniMax API
MINIMAXI_API_KEY=your-minimax-key
MINIMAXI_BASE_URL=https://api.minimax.chat/v1
```

### 模板配置文件 (template.json)

每个模板的根配置文件，定义模板元数据和触发词：

```json
{
  "name": "template-name",
  "description": "模板的简短描述",
  "prompts": ["关键词1", "关键词2", "关键词3"],
  "tags": ["tag1", "tag2"],
  "files": {
    "AGENTS.md": "# Agent 定义内容",
    "skills/README.md": "# 技能列表",
    "workflows/workflow1.yaml": "# 工作流配置",
    "MEMORY.md": "# 记忆配置",
    "README.md": "# 使用说明"
  }
}
```

#### 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | 是 | 模板唯一标识符（小写字母、中划线） |
| `description` | string | 是 | 模板简短描述（50字以内） |
| `prompts` | string[] | 是 | 触发关键词数组，用于匹配用户需求 |
| `tags` | string[] | 否 | 标签数组，用于分类和搜索 |
| `files` | object | 是 | 模板文件映射 |

### 工作流配置文件 (.yaml)

```yaml
# Morning Briefing Workflow

trigger:
  type: time          # 触发类型: time, event, webhook, manual
  value: "8:00 AM"    # 触发值

actions:
  - Action 1
  - Action 2
  - Action 3

context:
  category: morning   # 分类
  priority: high     # 优先级: high, medium, low, critical
```

---

## 模板结构说明

### 标准模板目录结构

```
templates/
└── [template-name]/
    ├── template.json          # 模板元数据（必需）
    ├── AGENTS.md             # Agent 角色定义（必需）
    ├── skills/
    │   └── README.md          # 所需技能列表（必需）
    ├── workflows/
    │   ├── workflow1.yaml    # 工作流配置
    │   └── workflow2.yaml
    ├── MEMORY.md              # 记忆配置
    └── README.md              # 使用说明
```

### 各文件说明

#### AGENTS.md

定义 Agent 的角色、身份和行为规范：

```markdown
# AGENTS.md - [模板名] Agent

_Agent 简短描述_

## Core Identity

- **Role:** Agent 角色名称
- **Personality:** 性格特点
- **Communication Style:** 沟通风格

## Responsibilities

- 职责列表
- 负责的事项

## Preferences

- 偏好设置
- 工作方式偏好

## Memory

- 需要记忆的内容
- 长期记忆要点
```

#### skills/README.md

列出所需安装的 Skills：

```markdown
# Required Skills

## Core Skills
- `skill-name` - 技能简短描述

## Optional Skills
- `optional-skill` - 可选技能描述

## Installation

```bash
npx clawhub@latest install skill-name
```
```

#### workflows/*.yaml

工作流配置文件，定义自动化任务：

```yaml
# [工作流名称]

trigger:
  type: [trigger_type]
  value: [trigger_value]

actions:
  - [动作1]
  - [动作2]

context:
  category: [类别]
  priority: [优先级]
```

#### MEMORY.md

配置 Agent 的记忆系统：

```markdown
# [模板名] Memory

## User Preferences

- **Preference 1:** 值
- **Preference 2:** 值

## Long-Term Goals

- 长期目标列表

## Patterns

- 行为模式记录
```

#### README.md

模板使用说明文档：

```markdown
# [模板名]

## Overview

模板功能概述

## Quick Start

1. 步骤1
2. 步骤2

## Features

- 功能列表

## Customization

自定义说明
```

---

## 程序化 API

### 从代码中使用

```typescript
import { generate, GenerationOptions, GenerationResult } from 'openclaw-template-generator';

// 基本使用
const result = await generate("每天早上发送天气摘要到 Telegram");

// 带选项
const result = await generate("PR 审查助手", {
  outputDir: "./my-openclaw",
  dryRun: false,
  template: "github-monitor",
});

// 访问结果
if (result.success) {
  console.log("意图:", result.requirement?.intent);
  console.log("匹配模板:", result.template);
  console.log("生成文件:", Object.keys(result.files));
} else {
  console.error("错误:", result.error);
}
```

### Generator API 类型

```typescript
interface GenerationOptions {
  outputDir?: string;   // 输出目录
  template?: string;    // 指定的模板名称
  dryRun?: boolean;     // 是否预览模式
}

interface GenerationResult {
  success: boolean;
  requirement?: Requirement;
  template?: string;
  config?: string;
  files?: Record<string, string>;
  error?: string;
}

interface Requirement {
  intent: string;
  features: { name: string; description: string; priority: string }[];
  platforms: string[];
  skills: { name: string; reason: string }[];
  workflows: { trigger: string; action: string; frequency?: string }[];
  memory: { shortTerm: string[]; longTerm: string[] };
  tone: string;
}
```

### 模板加载 API

```typescript
import { loadTemplates, listTemplates, getTemplate } from 'openclaw-template-generator';

// 加载所有模板
const templates = loadTemplates();
// 返回: { "daily-assistant": {...}, "weather-bot": {...} }

// 列出模板摘要
const list = listTemplates();
// 返回: [{ name, description, tags }, ...]

// 获取单个模板详情
const template = getTemplate("daily-assistant");
// 返回: Template 对象或 null
```

---

## 完整示例

### 1. 交互式使用

```bash
$ npx openclaw-gen
🤖 OpenClaw Template Generator
──────────────────────────────────────────────────

💬 请描述你的需求 (例如: "每天早上 8 点提醒我喝水")

> 我需要一个 GitHub PR 审查助手，能自动检查 PR 质量并提供反馈

🚀 开始生成...
🔍 分析需求...
✅ 意图: development
✅ 推荐 Skills: github, code-review
✅ 匹配模板: github-monitor
⚙️ 生成配置...

✅ 生成成功!

📁 生成的文件:
  • agents.md
  • skills/readme.md
  • workflows/pr-review.yaml
  • memory.md
  • readme.md
```

### 2. 直接生成 + 预览

```bash
$ npx openclaw-gen "天气摘要机器人" --dry-run

📄 生成配置预览:

## AGENTS.md
# AGENTS.md - Weather Bot Agent
...
```

### 3. 使用特定模板

```bash
npx openclaw-gen "管理我的社交媒体账号" --template social-media-manager
```
