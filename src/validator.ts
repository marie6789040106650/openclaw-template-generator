/**
 * Configuration Validator for OpenClaw Template Generator
 * Validates generated configuration files, checks required fields, and verifies skill dependencies.
 */

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const TEMPLATES_DIR = path.join(PROJECT_ROOT, 'templates');
const SKILLS_DIR = path.join(PROJECT_ROOT, '../skills');

interface ValidationResult {
  template: string;
  status: 'pass' | 'fail' | 'warning';
  errors: string[];
  warnings: string[];
  metadata?: {
    name?: string;
    description?: string;
    skills?: string[];
    prompts?: string[];
  };
}

interface ValidatorOptions {
  skipSkillsCheck?: boolean;
  verbose?: boolean;
  template?: string;
}

/**
 * Main validator class for template configurations
 */
export class ConfigValidator {
  private templatesDir: string;
  private skillsDir: string;
  private results: ValidationResult[] = [];

  constructor(templatesDir: string = TEMPLATES_DIR, skillsDir: string = SKILLS_DIR) {
    this.templatesDir = templatesDir;
    this.skillsDir = skillsDir;
  }

  /**
   * Validate a single template configuration
   */
  async validateTemplate(templateName: string, options: ValidatorOptions = {}): Promise<ValidationResult> {
    const result: ValidationResult = {
      template: templateName,
      status: 'pass',
      errors: [],
      warnings: []
    };

    const templatePath = path.join(this.templatesDir, templateName);
    const templateJsonPath = path.join(templatePath, 'template.json');

    // Check if template directory exists
    if (!await fs.pathExists(templatePath)) {
      result.status = 'fail';
      result.errors.push(`Template directory not found: ${templatePath}`);
      return result;
    }

    // Check if template.json exists
    if (!await fs.pathExists(templateJsonPath)) {
      result.status = 'fail';
      result.errors.push(`template.json not found in ${templateName}`);
      return result;
    }

    // Read and parse template.json
    let templateConfig: any;
    try {
      const content = await fs.readFile(templateJsonPath, 'utf-8');
      templateConfig = JSON.parse(content);
      result.metadata = {
        name: templateConfig.name,
        description: templateConfig.description,
        prompts: templateConfig.prompts,
        skills: []
      };
    } catch (error: any) {
      result.status = 'fail';
      result.errors.push(`Failed to parse template.json: ${error.message}`);
      return result;
    }

    // Validate required fields
    this.validateRequiredFields(templateConfig, result);

    // Validate field formats
    this.validateFieldFormats(templateConfig, result);

    // Extract and validate skills if present in files
    const skills = this.extractSkillsFromTemplate(templateConfig);
    result.metadata.skills = skills;

    if (!options.skipSkillsCheck && skills.length > 0) {
      await this.validateSkillsExist(skills, result);
    }

    // Validate referenced files exist
    await this.validateReferencedFiles(templateConfig, templatePath, result);

    // Verbose output
    if (options.verbose) {
      console.log(`  ✓ Name: ${templateConfig.name}`);
      console.log(`  ✓ Description: ${templateConfig.description?.substring(0, 50)}...`);
      console.log(`  ✓ Prompts: ${templateConfig.prompts?.length || 0} defined`);
      console.log(`  ✓ Tags: ${templateConfig.tags?.join(', ') || 'none'}`);
      if (skills.length > 0) {
        console.log(`  ✓ Skills required: ${skills.join(', ')}`);
      }
    }

    return result;
  }

  /**
   * Validate all templates
   */
  async validateAll(options: ValidatorOptions = {}): Promise<ValidationResult[]> {
    this.results = [];

    if (!await fs.pathExists(this.templatesDir)) {
      console.error(`❌ Templates directory not found: ${this.templatesDir}`);
      return [];
    }

    const templates = await fs.readdir(this.templatesDir);
    const templateDirs = templates.filter(t => 
      fs.pathExistsSync(path.join(this.templatesDir, t)) && 
      !t.startsWith('.')
    );

    console.log(`\n🔍 Validating ${templateDirs.length} templates...\n`);

    for (const template of templateDirs) {
      if (options.template && template !== options.template) {
        continue;
      }
      const result = await this.validateTemplate(template, options);
      this.results.push(result);
    }

    return this.results;
  }

  /**
   * Generate validation report
   */
  generateReport(): string {
    const passed = this.results.filter(r => r.status === 'pass');
    const failed = this.results.filter(r => r.status === 'fail');
    const warnings = this.results.filter(r => r.warnings.length > 0 && r.status !== 'fail');

    let report = '\n';
    report += '═══════════════════════════════════════════════════════════════\n';
    report += '           OpenClaw Template Validation Report\n';
    report += '═══════════════════════════════════════════════════════════════\n\n';

    report += `📊 Summary:\n`;
    report += `   ✓ Passed:   ${passed.length}\n`;
    report += `   ✗ Failed:   ${failed.length}\n`;
    report += `   ⚠ Warnings: ${warnings.length}\n`;
    report += `   📁 Total:   ${this.results.length}\n\n`;

    if (failed.length > 0) {
      report += '═══════════════════════════════════════════════════════════════\n';
      report += '                     FAILED TEMPLATES\n';
      report += '═══════════════════════════════════════════════════════════════\n\n';

      for (const result of failed) {
        report += `❌ ${result.template}\n`;
        for (const error of result.errors) {
          report += `   └── ${error}\n`;
        }
        report += '\n';
      }
    }

    if (warnings.length > 0) {
      report += '═══════════════════════════════════════════════════════════════\n';
      report += '                     WARNINGS\n';
      report += '═══════════════════════════════════════════════════════════════\n\n';

      for (const result of warnings) {
        report += `⚠️  ${result.template}\n`;
        for (const warning of result.warnings) {
          report += `   └── ${warning}\n`;
        }
        report += '\n';
      }
    }

    if (passed.length > 0) {
      report += '═══════════════════════════════════════════════════════════════\n';
      report += '                     PASSED TEMPLATES\n';
      report += '═══════════════════════════════════════════════════════════════\n\n';

      for (const result of passed) {
        const name = result.metadata?.name || result.template;
        const skills = result.metadata?.skills?.length > 0 
          ? ` [Skills: ${result.metadata.skills.join(', ')}]` 
          : '';
        report += `✅ ${name}${skills}\n`;
      }
    }

    report += '\n═══════════════════════════════════════════════════════════════\n';
    
    const exitCode = failed.length > 0 ? 1 : 0;
    report += `Exit Code: ${exitCode}\n`;
    report += '═══════════════════════════════════════════════════════════════\n';

    return report;
  }

  /**
   * Validate required fields in template.json
   */
  private validateRequiredFields(config: any, result: ValidationResult): void {
    const requiredFields = ['name', 'description', 'prompts'];
    
    for (const field of requiredFields) {
      if (!config[field]) {
        result.status = result.status === 'pass' ? 'fail' : result.status;
        result.errors.push(`Missing required field: ${field}`);
      }
    }

    if (config.name && !/^[a-z0-9-]+$/.test(config.name)) {
      result.warnings.push(`Template name should use lowercase with hyphens: ${config.name}`);
    }

    if (config.prompts && !Array.isArray(config.prompts)) {
      result.errors.push('Field "prompts" must be an array');
    }

    if (config.tags && !Array.isArray(config.tags)) {
      result.warnings.push('Field "tags" should be an array');
    }
  }

  /**
   * Validate field formats
   */
  private validateFieldFormats(config: any, result: ValidationResult): void {
    if (config.prompts && config.prompts.length === 0) {
      result.warnings.push('No prompts defined - template may not be triggered');
    }

    if (config.name && config.name.length > 50) {
      result.warnings.push('Template name is quite long (>50 characters)');
    }

    if (config.description && config.description.length > 200) {
      result.warnings.push('Description is quite long (>200 characters)');
    }
  }

  /**
   * Extract skill names from template configuration
   */
  private extractSkillsFromTemplate(config: any): string[] {
    const skills = new Set<string>();

    // Check skills/README.md content
    if (config.files?.['skills/README.md']) {
      const skillRegex = /[`'"]?([a-zA-Z0-9_-]+)[`'"]?\s*(?:-|\*)\s*(?:skill|tool)/gi;
      const matches = config.files['skills/README.md'].matchAll(skillRegex);
      for (const match of matches) {
        skills.add(match[1]);
      }

      // Also look for npx clawhub install patterns
      const installRegex = /npx\s+clawhub@latest\s+install\s+([a-zA-Z0-9_-]+)/g;
      const installMatches = config.files['skills/README.md'].matchAll(installRegex);
      for (const match of installMatches) {
        skills.add(match[1]);
      }
    }

    // Check AGENTS.md for skill references
    if (config.files?.['AGENTS.md']) {
      const skillRefRegex = /(?:skill|tool)[:\s]+[`"']?([a-zA-Z0-9_-]+)[`"']?/gi;
      const matches = config.files['AGENTS.md'].matchAll(skillRefRegex);
      for (const match of matches) {
        skills.add(match[1]);
      }
    }

    return Array.from(skills);
  }

  /**
   * Validate that required skills exist
   */
  private async validateSkillsExist(skills: string[], result: ValidationResult): Promise<void> {
    // Check if skills directory exists
    const skillsDirExists = await fs.pathExists(this.skillsDir);
    
    if (!skillsDirExists) {
      result.warnings.push(`Skills directory not found: ${this.skillsDir} (skipping skill validation)`);
      return;
    }

    const installedSkills = await fs.readdir(this.skillsDir).catch(() => []);
    const missingSkills: string[] = [];
    const availableSkills: string[] = [];

    for (const skill of skills) {
      // Check if skill directory exists or is a known external skill
      const skillPath = path.join(this.skillsDir, skill);
      const skillExists = await fs.pathExists(skillPath);
      
      if (skillExists) {
        availableSkills.push(skill);
      } else {
        // Check if it's a known external skill (from common patterns)
        const knownExternalSkills = ['web-search', 'duckduckgo-search', 'web-fetch', 'notes', 'writing-assist', 'seo'];
        if (knownExternalSkills.includes(skill)) {
          availableSkills.push(`${skill} (external)`);
        } else {
          missingSkills.push(skill);
        }
      }
    }

    if (missingSkills.length > 0) {
      result.warnings.push(`Missing skills (not installed): ${missingSkills.join(', ')}`);
    }

    if (availableSkills.length > 0 && missingSkills.length === 0) {
      result.warnings.push(`Skills available: ${availableSkills.join(', ')}`);
    }
  }

  /**
   * Validate that referenced files in template exist
   */
  private async validateReferencedFiles(config: any, templatePath: string, result: ValidationResult): Promise<void> {
    if (!config.files || typeof config.files !== 'object') {
      return;
    }

    const fileMappings: Record<string, string> = {
      'AGENTS.md': 'AGENTS.md',
      'MEMORY.md': 'MEMORY.md',
      'README.md': 'README.md',
      'skills/README.md': 'skills/README.md'
    };

    for (const [jsonKey, filePath] of Object.entries(fileMappings)) {
      if (config.files[jsonKey]) {
        const fullPath = path.join(templatePath, filePath);
        if (await fs.pathExists(fullPath)) {
          if (result.status === 'pass') {
            // Silent check
          }
        } else {
          result.warnings.push(`Referenced file not found: ${filePath}`);
        }
      }
    }

    // Check workflows
    if (config.files?.['workflows/daily-content.yaml'] || config.files?.['workflows/review.yaml']) {
      const workflowsPath = path.join(templatePath, 'workflows');
      if (await fs.pathExists(workflowsPath)) {
        const workflows = await fs.readdir(workflowsPath);
        if (workflows.length === 0) {
          result.warnings.push('Workflows directory is empty');
        }
      }
    }
  }

  /**
   * Print results in console-friendly format
   */
  printResults(): void {
    const report = this.generateReport();
    console.log(report);
  }
}

/**
 * CLI interface
 */
export async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const options: ValidatorOptions = {
    skipSkillsCheck: args.includes('--skip-skills'),
    verbose: args.includes('--verbose'),
    template: args.find(a => a.startsWith('--template='))?.split('=')[1]
  };

  const validator = new ConfigValidator();
  
  if (options.template) {
    await validator.validateTemplate(options.template, options);
  } else {
    await validator.validateAll(options);
  }

  validator.printResults();

  // Exit with appropriate code
  const failed = validator.results.filter(r => r.status === 'fail');
  process.exit(failed.length > 0 ? 1 : 0);
}

// Export for use as module
export { TEMPLATES_DIR, SKILLS_DIR };

// Run if called directly
main().catch(console.error);
