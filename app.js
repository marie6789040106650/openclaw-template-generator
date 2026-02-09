/**
 * OpenClaw Template Generator - 前端逻辑
 * 处理模板生成、预览和下载功能
 */

// ========================================
// 模板数据
// ========================================
const TEMPLATES = [
    {
        id: 'web-app',
        name: 'Web 应用',
        icon: '🌐',
        description: '完整的 Web 应用项目',
        config: {
            type: 'web-app',
            name: 'my-web-app',
            version: '1.0.0',
            framework: 'react',
            features: ['routing', 'state-management', 'api-client'],
            styling: 'tailwind',
            testing: 'jest'
        }
    },
    {
        id: 'cli-tool',
        name: 'CLI 工具',
        icon: '💻',
        description: '命令行工具开发',
        config: {
            type: 'cli-tool',
            name: 'my-cli-tool',
            version: '1.0.0',
            framework: 'node',
            features: ['command-line', 'config-file', 'interactive'],
            packaging: 'npm'
        }
    },
    {
        id: 'api-server',
        name: 'API 服务器',
        icon: '🔌',
        description: '后端 API 服务',
        config: {
            type: 'api-server',
            name: 'my-api-server',
            version: '1.0.0',
            framework: 'express',
            database: 'postgresql',
            authentication: 'jwt',
            documentation: 'swagger'
        }
    },
    {
        id: 'microservice',
        name: '微服务',
        icon: '🏗️',
        description: '微服务架构组件',
        config: {
            type: 'microservice',
            name: 'my-service',
            version: '1.0.0',
            framework: 'go',
            communication: 'grpc',
            deployment: 'docker',
            orchestration: 'kubernetes'
        }
    },
    {
        id: 'mobile-app',
        name: '移动应用',
        icon: '📱',
        description: '跨平台移动应用',
        config: {
            type: 'mobile-app',
            name: 'my-mobile-app',
            version: '1.0.0',
            framework: 'react-native',
            features: ['push-notifications', 'offline-storage', 'analytics'],
            platforms: ['ios', 'android']
        }
    },
    {
        id: 'library',
        name: '代码库',
        icon: '📚',
        description: '开源库或 SDK',
        config: {
            type: 'library',
            name: 'my-library',
            version: '1.0.0',
            language: 'typescript',
            features: ['type-definitions', 'bundler', 'ci-cd'],
            registry: 'npm'
        }
    }
];

// ========================================
// 应用状态
// ========================================
const state = {
    selectedTemplate: null,
    requirementText: '',
    generatedConfig: null,
    isFormatted: true
};

// ========================================
// DOM 元素
// ========================================
const elements = {
    themeToggle: document.getElementById('themeToggle'),
    iconMoon: document.querySelector('.icon-moon'),
    iconSun: document.querySelector('.icon-sun'),
    requirementInput: document.getElementById('requirementInput'),
    charCount: document.getElementById('charCount'),
    templateGrid: document.getElementById('templateGrid'),
    configPreview: document.getElementById('configPreview'),
    generateBtn: document.getElementById('generateBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    copyBtn: document.getElementById('copyBtn'),
    formatBtn: document.getElementById('formatBtn'),
    toastContainer: document.getElementById('toastContainer'),
    loadingOverlay: document.getElementById('loadingOverlay')
};

// ========================================
// 初始化
// ========================================
function init() {
    loadTheme();
    renderTemplates();
    bindEvents();
    updateCharCount();
    showInitialPreview();
}

/**
 * 加载主题设置
 */
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

/**
 * 更新主题图标显示
 */
function updateThemeIcon(theme) {
    if (theme === 'dark') {
        elements.iconMoon.style.display = 'none';
        elements.iconSun.style.display = 'block';
    } else {
        elements.iconMoon.style.display = 'block';
        elements.iconSun.style.display = 'none';
    }
}

/**
 * 切换主题
 */
function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

// ========================================
// 模板渲染
// ========================================
function renderTemplates() {
    elements.templateGrid.innerHTML = TEMPLATES.map(template => `
        <div class="template-card" data-template-id="${template.id}">
            <div class="icon">${template.icon}</div>
            <h3>${template.name}</h3>
            <p>${template.description}</p>
        </div>
    `).join('');
}

/**
 * 选择模板
 */
function selectTemplate(templateId) {
    state.selectedTemplate = TEMPLATES.find(t => t.id === templateId);
    
    // 更新 UI
    document.querySelectorAll('.template-card').forEach(card => {
        card.classList.remove('selected');
        if (card.dataset.templateId === templateId) {
            card.classList.add('selected');
        }
    });
    
    // 如果已有需求描述，自动重新生成
    if (state.requirementText.trim()) {
        generateConfig();
    }
}

// ========================================
// 字符计数
// ========================================
function updateCharCount() {
    const length = elements.requirementInput.value.length;
    elements.charCount.textContent = length;
}

// ========================================
// 配置生成
// ========================================
function generateConfig() {
    state.requirementText = elements.requirementInput.value.trim();
    
    if (!state.selectedTemplate) {
        showToast('请先选择一个模板', 'error');
        return;
    }
    
    // 显示 loading
    elements.loadingOverlay.style.display = 'flex';
    
    // 模拟异步生成（实际可调用 CLI/API）
    setTimeout(() => {
        try {
            // 生成配置
            const config = buildConfig();
            state.generatedConfig = config;
            
            // 更新预览
            updatePreview(config);
            
            // 启用下载按钮
            elements.downloadBtn.disabled = false;
            
            showToast('配置生成成功！', 'success');
        } catch (error) {
            console.error('生成配置失败:', error);
            showToast('生成配置失败，请重试', 'error');
        } finally {
            elements.loadingOverlay.style.display = 'none';
        }
    }, 800);
}

/**
 * 构建配置对象
 */
function buildConfig() {
    const baseConfig = JSON.parse(JSON.stringify(state.selectedTemplate.config));
    
    // 添加需求描述
    if (state.requirementText) {
        baseConfig.description = state.requirementText;
        baseConfig.requirements = parseRequirements(state.requirementText);
    }
    
    // 添加时间戳
    baseConfig.generatedAt = new Date().toISOString();
    
    // 添加 OpenClaw 元数据
    baseConfig.openclaw = {
        version: '1.0.0',
        generator: 'web-ui',
        templateId: state.selectedTemplate.id
    };
    
    return baseConfig;
}

/**
 * 解析需求文本为结构化数据
 */
function parseRequirements(text) {
    const keywords = {
        '认证': 'authentication',
        '用户': 'user',
        '数据库': 'database',
        'API': 'api',
        '缓存': 'caching',
        '队列': 'queue',
        '搜索': 'search',
        '文件上传': 'file-upload',
        '实时': 'realtime',
        '支付': 'payment'
    };
    
    const detected = [];
    for (const [cn, en] of Object.entries(keywords)) {
        if (text.includes(cn) || text.toLowerCase().includes(en.toLowerCase())) {
            detected.push(en);
        }
    }
    
    return detected.length > 0 ? detected : null;
}

/**
 * 更新预览区
 */
function updatePreview(config) {
    const formatted = state.isFormatted 
        ? JSON.stringify(config, null, 2) 
        : JSON.stringify(config);
    
    // 简单的语法高亮
    const highlighted = syntaxHighlight(formatted);
    elements.configPreview.innerHTML = highlighted;
}

/**
 * 简单的语法高亮
 */
function syntaxHighlight(json) {
    return json
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"([^"]+)":/g, '<span class="property">"$1"</span>:')
        .replace(/: "([^"]+)"/g, ': <span class="string">"$1"</span>')
        .replace(/: (\d+)/g, ': <span class="number">$1</span>')
        .replace(/: (true|false)/g, ': <span class="value">$1</span>')
        .replace(/(\/\/[^\n]*)/g, '<span class="comment">$1</span>');
}

// ========================================
// 格式化切换
// ========================================
function toggleFormat() {
    state.isFormatted = !state.isFormatted;
    elements.formatBtn.innerHTML = state.isFormatted 
        ? `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/></svg> 格式化`
        : `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16"/></svg> 压缩`;
    
    if (state.generatedConfig) {
        updatePreview(state.generatedConfig);
    }
}

// ========================================
// 复制功能
// ========================================
function copyConfig() {
    if (!state.generatedConfig) {
        showToast('没有可复制的配置', 'error');
        return;
    }
    
    const text = JSON.stringify(state.generatedConfig, null, 2);
    navigator.clipboard.writeText(text).then(() => {
        showToast('已复制到剪贴板', 'success');
    }).catch(() => {
        showToast('复制失败，请手动复制', 'error');
    });
}

// ========================================
// 下载功能
// ========================================
function downloadConfig() {
    if (!state.generatedConfig) {
        showToast('没有可下载的配置', 'error');
        return;
    }
    
    const config = state.generatedConfig;
    const fileName = `${config.name || 'openclaw-config'}.json`;
    const content = JSON.stringify(config, null, 2);
    
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast(`已下载 ${fileName}`, 'success');
}

// ========================================
// 初始预览
// ========================================
function showInitialPreview() {
    const placeholder = `// 选择模板并描述需求后，配置将显示在这里

// 示例配置结构：
{
  "type": "project-type",
  "name": "project-name",
  "version": "1.0.0",
  "features": [],
  "openclaw": {
    "version": "1.0.0",
    "generator": "web-ui"
  }
}`;
    
    elements.configPreview.textContent = placeholder;
}

// ========================================
// Toast 通知
// ========================================
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>',
        error: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>',
        info: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
    };
    
    toast.innerHTML = `${icons[type]} <span>${message}</span>`;
    elements.toastContainer.appendChild(toast);
    
    // 3秒后移除
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ========================================
// 事件绑定
// ========================================
function bindEvents() {
    // 主题切换
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // 字符计数
    elements.requirementInput.addEventListener('input', updateCharCount);
    
    // 模板选择
    elements.templateGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.template-card');
        if (card) {
            selectTemplate(card.dataset.templateId);
        }
    });
    
    // 生成配置
    elements.generateBtn.addEventListener('click', generateConfig);
    
    // 下载配置
    elements.downloadBtn.addEventListener('click', downloadConfig);
    
    // 复制配置
    elements.copyBtn.addEventListener('click', copyConfig);
    
    // 格式化切换
    elements.formatBtn.addEventListener('click', toggleFormat);
    
    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter 生成配置
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            generateConfig();
        }
        
        // Ctrl/Cmd + S 下载配置
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            if (!elements.downloadBtn.disabled) {
                downloadConfig();
            }
        }
    });
}

// ========================================
// CLI/API 集成接口
// ========================================
/**
 * 调用 OpenClaw CLI 生成配置
 * 注意：此函数为预留接口，实际使用时需配置 CLI 路径
 */
async function callOpenClawCLI(requirements, templateId) {
    try {
        // 示例：使用 fetch 调用后端 API
        // const response = await fetch('/api/generate', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ requirements, templateId })
        // });
        // return await response.json();
        
        // 或使用 spawn 调用本地 CLI
        // const { spawn } = require('child_process');
        // const cli = spawn('openclaw', ['generate', '--template', templateId], {
        //     cwd: process.cwd()
        // });
        
        return null; // 当前使用内置生成逻辑
    } catch (error) {
        console.error('CLI 调用失败:', error);
        throw error;
    }
}

// ========================================
// 启动应用
// ========================================
document.addEventListener('DOMContentLoaded', init);
