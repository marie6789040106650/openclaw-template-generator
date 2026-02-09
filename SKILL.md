---
name: openclaw-gen
description: AI-powered template generator for OpenClaw. 输入自然语言需求，自动生成完整的 OpenClaw 项目配置（AGENTS.md、workflows、MEMORY.md 等）。内置 15 个预设模板，涵盖日程管理、GitHub 监控、天气机器人等多种场景。
user-invocable: true
metadata:
  openclaw:
    emoji: 🛠️
    requires:
      bins: ["node"]
---

# OpenClaw Template Generator

AI 驱动的 OpenClaw 项目脚手架生成器。

## 功能

- **自然语言输入**：用中文描述需求，AI 自动生成配置
- **15 个预设模板**：开箱即用，满足常见场景
- **AI 智能推荐**：自动推荐合适的 Skills 和 Workflows
- **一键部署**：生成的配置可直接复制到 OpenClaw 使用
- **完全兼容**：遵循 OpenClaw 官方标准，持续兼容更新

## 🤖 Agent 使用指南

当用户需要创建新项目时，Agent 应该：

1. 确认需求
2. 调用 openclaw-gen 生成配置
3. 提示用户如何部署

### Agent 调用命令

```bash
cd ~/.openclaw/workspace/skills/openclaw-gen
npm run cli -- "用户需求描述"
```

### 示例对话

```
用户："帮我创建一个天气助手"
Agent："好的，我用 openclaw-gen 生成配置..."

# Agent 执行：
cd ~/.openclaw/workspace/skills/openclaw-gen
npm run cli -- "每天早上 7 点发送天气到 Telegram"

# 输出：
# ✅ 配置已生成到 ./output/
# 📁 生成的文件:
#   • AGENTS.md
#   • workflows/weather.yaml
#   • MEMORY.md
#   • README.md

Agent："配置已生成！请运行以下命令部署：
# 1. 复制到工作区
cp -r output/* ~/.openclaw/workspace/

# 2. 重启 OpenClaw
openclaw gateway restart"
```

## 使用场景

| 场景 | 命令 |
|------|------|
| 天气助手 | `npx openclaw-gen "每天早上 7 点发送天气到 Telegram"` |
| GitHub 监控 | `npx openclaw-gen "监控我的 GitHub PR 并发送通知"` |
| 日程助手 | `npx openclaw-gen "每天提醒我完成任务并汇总进度"` |
| 会议管理 | `npx openclaw-gen "帮我管理会议日程和纪要"` |
| 健身追踪 | `npx openclaw-gen "追踪我的健身计划和目标"` |

## 快速开始

### 安装

```bash
# 方式 1: 直接使用 npx（推荐）
npx openclaw-gen "你的需求"

# 方式 2: 全局安装
npm install -g openclaw-template-generator
openclaw-gen "你的需求"

# 方式 3: 通过 ClawHub 安装
clawhub install openclaw-template-generator
```

### 环境配置

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env，填入 API Key
# 推荐使用 OpenClaw 已配置的 MiniMaxi
export MINIMAXI_API_KEY="你的 API Key"
export MINIMAXI_MODEL="abab6.5s-chat"
```

### 基础用法

```bash
# 查看所有模板
npx openclaw-gen --templates

# 直接生成
npx openclaw-gen "每天早上发送天气摘要到 Telegram"

# 预览模式（只显示配置，不写入文件）
npx openclaw-gen "PR 审查助手" --dry-run

# 指定输出目录
npx openclaw-gen "任务助手" --output ./my-project

# 交互模式
npx openclaw-gen
```

## 内置模板

| 模板 | 描述 | 标签 |
|------|------|------|
| daily-assistant | 每日任务助手 | productivity, daily, reminder |
| weather-bot | 天气摘要机器人 | communication, weather |
| github-monitor | GitHub 仓库监控 | development, github |
| email-assistant | 邮件助手 | communication, email |
| social-media-manager | 社交媒体管理 | communication, social |
| research-assistant | 研究助手 | research, automation |
| finance-tracker | 财务追踪 | productivity, finance |
| devops-monitor | DevOps 监控 | development, devops |
| personal-assistant | 个人助手 | productivity, personal |
| fitness-tracker | 健身追踪 | health, fitness |
| language-learner | 语言学习 | learning, education |
| meeting-assistant | 会议助手 | productivity, meeting |
| reading-companion | 阅读伴侣 | productivity, reading |
| travel-planner | 旅行规划 | productivity, travel |
| content-creator | 内容创作 | productivity, content |

## 命令行参数

| 参数 | 短格式 | 说明 |
|------|--------|------|
| `--templates` | `-t` | 列出所有可用模板 |
| `--dry-run` | `-d` | 预览模式，不写入文件 |
| `--output <dir>` | `-o` | 指定输出目录 |
| `--help` | `-h` | 显示帮助信息 |

## 生成的文件

```
模板生成:
├── AGENTS.md          → Agent 角色定义
├── skills/README.md   → 所需 Skills 列表
├── workflows/*.yaml  → 工作流配置
├── MEMORY.md          → 记忆配置
└── README.md          → 使用说明
```

## 使用 OpenClaw 已配置的 AI

项目支持复用 OpenClaw 的 MiniMaxi 配置，无需额外配置：

```bash
# 设置 MiniMaxi（使用 OpenClaw 的配置）
export MINIMAXI_API_KEY="你的 MiniMaxi Key"
export MINIMAXI_MODEL="abab6.5s-chat"
export MINIMAXI_BASE_URL="https://api.minimaxi.com/v1"

# 运行
npx openclaw-gen "天气助手"
```

## 部署到 OpenClaw

```bash
# 生成配置
npx openclaw-gen "天气助手"

# 复制到 OpenClaw workspace
cp -r output/* ~/.openclaw/workspace/

# 重启 OpenClaw
openclaw gateway restart
```

## 开发

```bash
# 安装依赖
npm install

# 开发模式（热重载）
npm run dev

# 构建
npm run build

# 运行 CLI
npm run cli -- "你的需求"
```

## 依赖

- **Node.js** >= 18
- **AI API**：OpenAI、MiniMaxi 或兼容 API
- **OpenClaw**：用于运行生成的配置

## 相关链接

- GitHub: https://github.com/marie6789040106650/openclaw-template-generator
- ClawHub: https://clawhub.com/skills/openclaw-gen
- OpenClaw: https://github.com/openclaw/openclaw

## 许可证

MIT
