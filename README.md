# OpenClaw Template Generator

AI 驱动的 OpenClaw 项目脚手架生成器。

## 🎯 一句话定位

**在 OpenClaw Agent 内运行**，使用 OpenClaw 统一接口 (`llm-task`)，无需额外 API 配置。

## 🏗️ 两种使用方式

### 方式 1：OpenClaw Agent 内（推荐）

```
用户需求 → Agent → llm-task → MiniMaxi API
```

**优点**：
- ✅ 使用 OpenClaw 统一接口
- ✅ 无需额外 API Key
- ✅ 自动复用 OpenClaw 配置

### 方式 2：独立 CLI 工具

```bash
npx openclaw-gen "你的需求"
```

---

## ⚙️ OpenClaw 统一接口

### llm-task 插件

OpenClaw 提供了统一的 LLM 调用接口：

```json
{
  "plugins": {
    "entries": {
      "llm-task": { "enabled": true }
    }
  }
}
```

### 统一调用

```json
{
  "tool": "llm-task",
  "parameters": {
    "prompt": "用户需求...",
    "model": "MiniMax-M2.1",
    "schema": { /* JSON Schema */ }
  }
}
```

---

## 📦 预设模板

| 模板 | 描述 | 标签 |
|------|------|------|
| daily-assistant | 每日任务助手：提醒、汇总、任务管理 | productivity, daily, reminder |
| weather-bot | 天气摘要机器人：定时发送天气信息 | communication, weather, daily |
| github-monitor | GitHub 仓库监控：PR 审查、Issues 跟踪 | development, github, monitoring |
| email-assistant | 邮件助手：邮件摘要、提醒、自动化处理 | communication, email, automation |
| social-media-manager | 社交媒体管理：多平台内容发布与互动 | communication, social media |
| research-assistant | 研究助手：自动抓取、摘要、追踪 | research, automation |
| finance-tracker | 财务追踪：支出分析、预算管理、提醒 | productivity, finance |
| content-creator | 内容创作者助手：选题、写作、排程 | productivity, content, creator |
| devops-monitor | DevOps 监控：服务器状态、告警、日志 | development, devops, monitoring |
| fitness-tracker | 健身追踪：运动记录、目标提醒 | productivity, fitness, health |
| language-learner | 语言学习助手：词汇、口语、复习 | productivity, learning, language |
| meeting-assistant | 会议助手：议程、记录、跟进 | productivity, meeting, calendar |
| personal-assistant | 个人助理：日程、提醒、信息管理 | productivity, personal, assistant |
| reading-companion | 阅读伴侣：摘要、笔记、知识管理 | productivity, reading, learning |
| travel-planner | 旅行规划：行程、预算、清单 | productivity, travel, planning |

## 快速开始

### 安装

```bash
# 使用 npx 直接运行
npx openclaw-gen "你的需求"

# 或全局安装
npm install -g openclaw-template-generator
openclaw-gen "你的需求"
```

### 环境配置

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env，填入 API Key
# 必须: OPENAI_API_KEY
# 可选: OPENAI_BASE_URL, MODEL_NAME
```

### 使用方式

#### 1. 直接生成

```bash
# 传入自然语言需求（ClawHub / OpenClaw）
npx openclaw-gen "每天早上发送天气摘要到 Telegram"
```

#### 2. 预览模式（不写入文件）

```bash
npx openclaw-gen "PR 审查助手" --dry-run
npx openclaw-gen "PR 审查助手" -d
```

#### 3. 交互模式

```bash
# 进入问答流程
npx openclaw-gen

# CLI 会依次询问：
# 1. 项目类型 (productivity/communication/development/research/automation)
# 2. 使用平台 (Telegram/Discord/Slack/Web)
# 3. 需要的功能
```

#### 4. 查看模板列表

```bash
npx openclaw-gen --templates
npx openclaw-gen -t
```

#### 5. 指定模板

```bash
npx openclaw-gen "管理社交媒体" --template social-media-manager
```

#### 6. 指定输出目录

```bash
npx openclaw-gen "任务助手" --output ./my-openclaw-project
```

#### 7. 通过 ClawHub 使用

```bash
# 在 ClawHub 项目中使用
claw gen "你的需求"

# 查看帮助
claw gen --help
```

---

## 文档

- **[API 文档](docs/API.md)** - CLI 使用说明、配置文件格式、程序化 API
- **[模板开发指南](docs/TEMPLATE_GUIDE.md)** - 如何创建新模板、模板字段说明、示例代码

## 项目结构

```
openclaw-template-generator/
├── src/
│   ├── ai/              # AI 集成 (OpenAI 兼容)
│   │   └── openai.ts    # OpenAI 客户端和解析逻辑
│   ├── generator/       # 配置生成器
│   │   └── index.ts     # 主生成逻辑
│   └── templates/       # 模板加载器
│       └── index.ts     # 模板管理
├── templates/           # 预设模板
│   ├── daily-assistant/
│   ├── weather-bot/
│   ├── github-monitor/
│   ├── email-assistant/
│   ├── social-media-manager/
│   ├── research-assistant/
│   └── finance-tracker/
├── bin/
│   └── cli.ts           # CLI 入口点
├── docs/
│   ├── API.md           # API 文档
│   └── TEMPLATE_GUIDE.md # 模板开发指南
└── package.json
```

## 模板结构

每个模板目录包含：

```
[template-name]/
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

### 模板字段

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 模板唯一标识符 |
| `description` | 是 | 简短描述 |
| `prompts` | 是 | 触发关键词数组 |
| `tags` | 否 | 标签数组 |
| `files` | 是 | 文件映射 |

## 开发

```bash
# 安装依赖
npm install

# 开发模式 (热重载)
npm run dev

# 构建
npm run build

# 运行 CLI
npm run cli -- "你的需求"

# 运行测试
npm test
```

### 添加新模板

1. 在 `templates/` 下创建新目录
2. 添加 `template.json` 和必要的配置文件
3. 使用 `--templates` 验证加载
4. 参考 [模板开发指南](docs/TEMPLATE_GUIDE.md)

## 依赖

- **Node.js** >= 18
- **OpenAI API** 或兼容 API (MiniMax 等)
- TypeScript 5.x

## 许可证

MIT
