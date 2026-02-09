# 模板开发指南

## 目录

- [概述](#概述)
- [创建新模板](#创建新模板)
- [模板字段说明](#模板字段说明)
- [示例代码](#示例代码)
- [最佳实践](#最佳实践)
- [测试模板](#测试模板)

---

## 概述

OpenClaw Template Generator 使用模板系统来快速生成 OpenClaw 项目配置。每个模板是一个完整的项目预设，包含 Agent 定义、所需 Skills、工作流配置和记忆设置。

### 模板类型

当前支持的模板类型：

| 类型 | 描述 | 场景示例 |
|------|------|----------|
| `productivity` | 生产力工具 | 任务管理、日程安排 |
| `communication` | 通讯助手 | 邮件、消息聚合 |
| `development` | 开发工具 | PR 审查、代码分析 |
| `research` | 研究助手 | 信息抓取、摘要生成 |
| `automation` | 自动化 | 定时任务、流程自动化 |

---

## 创建新模板

### 步骤 1: 创建模板目录

在 `templates/` 目录下创建新文件夹：

```bash
mkdir templates/my-custom-template
```

### 步骤 2: 创建模板配置文件

创建 `template.json` 文件：

```json
{
  "name": "my-custom-template",
  "description": "我的自定义模板描述",
  "prompts": ["关键词1", "关键词2"],
  "tags": ["productivity", "custom"],
  "files": {
    "AGENTS.md": "...",
    "skills/README.md": "...",
    "workflows/main.yaml": "...",
    "MEMORY.md": "...",
    "README.md": "..."
  }
}
```

### 步骤 3: 编写模板文件

根据需求编写各个配置文件（见下文详细说明）。

### 步骤 4: 测试模板

```bash
# 查看模板是否加载
npx openclaw-gen --templates

# 测试生成
npx openclaw-gen "关键词1 相关需求"
```

---

## 模板字段说明

### template.json 完整结构

```json
{
  "name": "template-name",
  "description": "模板简短描述（50字以内）",
  "prompts": [
    "触发关键词1",
    "触发关键词2",
    "触发关键词3"
  ],
  "tags": [
    "category1",
    "category2"
  ],
  "files": {
    "AGENTS.md": "# Agent 定义内容...",
    "skills/README.md": "# 技能列表...",
    "workflows/workflow1.yaml": "# 工作流1...",
    "MEMORY.md": "# 记忆配置...",
    "README.md": "# 使用说明..."
  }
}
```

### 字段详解

#### `name` (必填)

- **类型:** string
- **格式:** 小写字母、中划线（kebab-case）
- **示例:** `"daily-assistant"`, `"github-monitor"`
- **限制:** 唯一标识符，不可重复

#### `description` (必填)

- **类型:** string
- **长度:** 建议 50 字以内
- **格式:** 中文描述，简洁明了
- **示例:** `"每日任务助手：提醒、汇总、任务管理"`

#### `prompts` (必填)

- **类型:** string[]
- **作用:** 匹配用户输入的关键词
- **建议:** 包含中文和英文关键词
- **示例:**
  ```json
  "prompts": [
    "每日", "daily", "日程", "schedule",
    "提醒", "reminder", "任务管理"
  ]
  ```

#### `tags` (推荐)

- **类型:** string[]
- **作用:** 模板分类和检索
- **常用标签:**
  - `productivity` - 生产力
  - `communication` - 通讯
  - `development` - 开发
  - `research` - 研究
  - `automation` - 自动化
  - `daily` - 日常
  - `monitoring` - 监控

#### `files` (必填)

模板包含的文件映射，键为文件名，值为文件内容。

---

## 示例代码

### 示例 1: 完整的 template.json

```json
{
  "name": "email-assistant",
  "description": "邮件助手：摘要、提醒、自动化处理",
  "prompts": ["邮件", "email", "邮箱", "gmail", "outlook"],
  "tags": ["communication", "email", "automation"],
  "files": {
    "AGENTS.md": "# AGENTS.md - Email Assistant\n\n_Your intelligent email management assistant_\n\n## Core Identity\n\n- **Role:** Email management specialist\n- **Personality:** Efficient, organized, privacy-conscious\n- **Communication Style:** Professional and clear\n\n## Responsibilities\n\n- Email sorting and prioritization\n- Important email summaries\n- Automated email responses\n- Email-based reminders\n\n## Preferences\n\n- Flag urgent emails immediately\n- Summarize newsletters\n- Schedule email sends\n",
    "skills/README.md": "# Required Skills\n\n## Core Skills\n- `email` - Email reading and sending\n\n## Optional Skills\n- `gmail` - Gmail specific integration\n- `outlook` - Outlook integration\n\n## Installation\n\n```bash\nnpx clawhub@latest install email\n```\n",
    "workflows/morning-digest.yaml": "# Morning Email Digest\n\ntrigger:\n  type: time\n  value: \"8:00 AM\"\n\nactions:\n  - Fetch unread emails\n  - Filter important emails\n  - Generate summary\n  - Send digest\n\ncontext:\n  category: email\n  priority: high\n",
    "MEMORY.md": "# Email Assistant Memory\n\n## User Preferences\n\n- **Email Provider:** [gmail/outlook]\n- **Important Senders:** []\n- **Keywords for Flagging:** [urgent, important, asap]\n\n## Filter Rules\n\n- Newsletters: Archive + Label\n- Promotions: Archive\n- Primary: Priority\n",
    "README.md": "# Email Assistant Template\n\n## Overview\n\nManage your emails intelligently:\n- Morning email digest\n- Important email detection\n- Automated filtering\n\n## Quick Start\n\n1. Install required skills:\n   ```bash\n   npx clawhub@latest install email\n   ```\n\n2. Configure your email provider in MEMORY.md\n\n3. Set up filters for your needs\n"
  }
}
```

### 示例 2: AGENTS.md 模板

```markdown
# AGENTS.md - [Agent Name]

_简短描述_

## Core Identity

- **Role:** [角色名称]
- **Personality:** [性格特点：友善、专业、高效等]
- **Communication Style:** [沟通风格：简洁、详细、幽默等]

## Responsibilities

- [职责1]
- [职责2]
- [职责3]

## Preferences

- [偏好设置]
- [工作方式偏好]

## Memory

- [需要记忆的内容类型]
- [长期记忆要点]
```

### 示例 3: 工作流配置 (YAML)

```yaml
# [工作流名称]

trigger:
  type: time           # 触发类型
  value: "9:00 AM"     # 触发值

actions:
  - 动作1
  - 动作2
  - 动作3

context:
  category: [类别]      # 如: morning, evening, alert
  priority: high        # high/medium/low/critical
```

#### 支持的触发类型

| 类型 | 描述 | 示例值 |
|------|------|--------|
| `time` | 定时触发 | `"8:00 AM"`, `"09:00"` |
| `event` | 事件触发 | `"github.pr.opened"` |
| `webhook` | Webhook 触发 | URL |
| `manual` | 手动触发 | - |

### 示例 4: skills/README.md 模板

```markdown
# Required Skills

## Core Skills
- `skill-name-1` - 技能简短描述
- `skill-name-2` - 技能简短描述

## Optional Skills
- `optional-skill` - 可选技能描述

## Installation

```bash
npx clawhub@latest install skill-name-1
npx clawhub@latest install skill-name-2
```
```

### 示例 5: MEMORY.md 模板

```markdown
# [模板名] Memory

## User Preferences

- **Preference 1:** 值
- **Preference 2:** 值
- **Preference 3:** 值

## Long-Term Goals

- 目标1
- 目标2

## Patterns

- 行为模式1
- 行为模式2
```

---

## 最佳实践

### 1. 关键词优化

确保 `prompts` 包含足够的触发词：

```json
// ✅ 好 - 包含中英文、变体
"prompts": ["天气", "weather", "天气预报", "天气摘要"]

// ❌ 差 - 关键词太少
"prompts": ["天气"]
```

### 2. 文件组织

保持模板结构清晰：

```
my-template/
├── template.json          # 必需：元数据
├── AGENTS.md             # 必需：Agent 定义
├── skills/
│   └── README.md         # 必需：技能列表
├── workflows/
│   ├── main.yaml         # 推荐：主工作流
│   └── alerts.yaml        # 可选：备用工作流
├── MEMORY.md             # 推荐：记忆配置
└── README.md             # 推荐：使用说明
```

### 3. 描述清晰

description 应该简洁说明模板用途：

```json
// ✅ 好
"description": "每日任务助手：提醒、汇总、任务管理"

// ❌ 差
"description": "这是一个很棒的模板，可以帮助用户做很多事情"
```

### 4. 标签合理

使用标准化的标签：

```json
// ✅ 好
"tags": ["productivity", "daily", "reminder"]

// ❌ 避免自定义标签
"tags": ["my-custom-tag", "special"]
```

### 5. Workflow 优先级

合理设置工作流优先级：

```yaml
context:
  priority: high      # 关键任务
  # 或
  priority: medium    # 常规任务
  # 或
  priority: low       # 后台任务
```

---

## 测试模板

### 1. 验证模板加载

```bash
# 列出所有模板，确认新模板出现
npx openclaw-gen --templates
```

### 2. 验证关键词匹配

```bash
# 使用模板关键词测试
npx openclaw-gen "我的关键词"
```

### 3. 验证生成结果

```bash
# 预览模式查看生成内容
npx openclaw-gen "测试需求" --dry-run
```

### 4. 完整测试流程

```bash
# 1. 查看模板列表
npx openclaw-gen -t

# 2. 使用模板生成
npx openclaw-gen "天气相关需求" -d

# 3. 检查输出文件
cat output/AGENTS.md
```

---

## 模板清单

创建新模板时，请确保包含以下内容：

- [ ] `template.json` - 模板元数据
- [ ] `AGENTS.md` - Agent 角色定义
- [ ] `skills/README.md` - 所需技能
- [ ] `workflows/*.yaml` - 至少一个工作流
- [ ] `MEMORY.md` - 记忆配置
- [ ] `README.md` - 使用说明

---

## 相关资源

- [API 文档](./API.md)
- [OpenClaw 主项目](https://github.com/openclaw)
- [Skills 列表](https://docs.openclaw.dev/skills)
