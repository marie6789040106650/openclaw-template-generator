#!/bin/bash
#
# OpenClaw Template Generator - One-Click Deployment Script
# Installs required skills and deploys template configuration to OpenClaw workspace
#

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
TEMPLATES_DIR="$PROJECT_ROOT/templates"
SKILLS_DIR="$PROJECT_ROOT/../skills"
WORKSPACE_DIR="$HOME/.openclaw/workspace"

# Default template (can be overridden)
TEMPLATE_NAME=""
AUTO_INSTALL_SKILLS=true
DRY_RUN=false
VERBOSE=false

# Functions
print_header() {
    echo -e "\n${CYAN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${CYAN}  $1${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════════════════${NC}\n"
}

print_step() {
    echo -e "${BLUE}📦 $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${CYAN}ℹ️  $1${NC}"
}

# Usage information
usage() {
    cat << EOF
${BOLD}NAME${NC}
    $(basename "$0") - One-click deployment script for OpenClaw templates

${BOLD}SYNOPSIS${NC}
    $(basename "$0") [TEMPLATE_NAME] [OPTIONS]

${BOLD}DESCRIPTION${NC}
    Deploys OpenClaw template configurations to your workspace.
    Installs required skills, copies configuration files, and validates the installation.

${BOLD}ARGUMENTS${NC}
    TEMPLATE_NAME
        Name of the template to deploy. If not provided, interactive selection will be shown.

${BOLD}OPTIONS${NC}
    -h, --help
        Show this help message

    --no-install
        Skip automatic skill installation

    --dry-run
        Show what would be done without making changes

    --verbose
        Show detailed output

    --list-templates
        List all available templates

    --validate-only
        Only run validation without deployment

${BOLD}EXAMPLES${NC}
    # Interactive mode (select template)
    ./scripts/deploy.sh

    # Deploy specific template
    ./scripts/deploy.sh content-creator

    # Deploy without installing skills
    ./scripts/deploy.sh content-creator --no-install

    # Dry run to see what would happen
    ./scripts/deploy.sh content-creator --dry-run

${BOLD}ENVIRONMENT${NC}
    OPENCLAW_WORKSPACE
        Path to OpenClaw workspace (default: ~/.openclaw/workspace)

${BOLD}EXIT CODES${NC}
    0   Success
    1   Error occurred
    2   Invalid arguments

EOF
    exit 0
}

# Parse command line arguments
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                usage
                ;;
            --no-install)
                AUTO_INSTALL_SKILLS=false
                shift
                ;;
            --dry-run)
                DRY_RUN=true
                shift
                ;;
            --verbose)
                VERBOSE=true
                shift
                ;;
            --list-templates)
                list_templates
                exit 0
                ;;
            --validate-only)
                VALIDATE_ONLY=true
                shift
                ;;
            -*)
                print_error "Unknown option: $1"
                echo "Use --help for usage information"
                exit 2
                ;;
            *)
                TEMPLATE_NAME="$1"
                shift
                ;;
        esac
    done
}

# List available templates
list_templates() {
    print_header "Available Templates"
    
    if [ ! -d "$TEMPLATES_DIR" ]; then
        print_error "Templates directory not found: $TEMPLATES_DIR"
        exit 1
    fi
    
    local count=0
    while IFS= read -r template; do
        if [ -f "$template/template.json" ]; then
            local name=$(basename "$template")
            local description=$(grep -o '"description": *"[^"]*"' "$template/template.json" 2>/dev/null | cut -d'"' -f4 || echo "No description")
            echo -e "  ${CYAN}$name${NC}"
            echo -e "     $description"
            echo
            count=$((count + 1))
        fi
    done < <(find "$TEMPLATES_DIR" -maxdepth 1 -mindepth 1 -type d | sort)
    
    echo -e "Total: $count templates"
}

# Check prerequisites
check_prerequisites() {
    print_step "Checking prerequisites..."
    
    local errors=0
    
    # Check if templates directory exists
    if [ ! -d "$TEMPLATES_DIR" ]; then
        print_error "Templates directory not found: $TEMPLATES_DIR"
        errors=$((errors + 1))
    fi
    
    # Check if template.json exists for specified template
    if [ -n "$TEMPLATE_NAME" ]; then
        if [ ! -f "$TEMPLATES_DIR/$TEMPLATE_NAME/template.json" ]; then
            print_error "Template not found: $TEMPLATE_NAME"
            print_info "Use --list-templates to see available templates"
            errors=$((errors + 1))
        fi
    fi
    
    # Check Node.js availability
    if ! command -v node &> /dev/null; then
        print_warning "Node.js not found - some validations may be skipped"
    fi
    
    # Check npm availability
    if ! command -v npm &> /dev/null; then
        print_warning "npm not found - some validations may be skipped"
    fi
    
    if [ $errors -gt 0 ]; then
        print_error "Prerequisites check failed"
        exit 1
    fi
    
    print_success "Prerequisites check passed"
}

# Select template interactively
select_template() {
    if [ -n "$TEMPLATE_NAME" ]; then
        return 0
    fi
    
    print_step "Selecting template..."
    
    # Get list of templates
    local templates=()
    local descriptions=()
    
    for template in "$TEMPLATES_DIR"*/; do
        if [ -d "$template" ] && [ -f "$template/template.json" ]; then
            local name=$(basename "$template")
            local description=$(grep -o '"description": *"[^"]*"' "$template/template.json" 2>/dev/null | cut -d'"' -f4 || echo "No description")
            templates+=("$name")
            descriptions+=("$description")
        fi
    done
    
    if [ ${#templates[@]} -eq 0 ]; then
        print_error "No templates found"
        exit 1
    fi
    
    # Show selection menu
    echo -e "\n${BOLD}Select a template to deploy:${NC}\n"
    
    local i=1
    for ((i=1; i<=${#templates[@]}; i++)); do
        echo -e "  ${CYAN}$i${NC}. ${templates[$((i-1))]}"
        echo -e "     ${descriptions[$((i-1))]}"
        echo
    done
    
    # Get user selection
    read -p "Enter template number (1-${#templates[@]}): " selection
    
    # Validate selection
    if ! [[ "$selection" =~ ^[0-9]+$ ]] || [ "$selection" -lt 1 ] || [ "$selection" -gt ${#templates[@]} ]; then
        print_error "Invalid selection: $selection"
        exit 1
    fi
    
    TEMPLATE_NAME="${templates[$((selection-1))]}"
    print_success "Selected template: $TEMPLATE_NAME"
}

# Extract required skills from template
extract_skills() {
    local template_json="$TEMPLATES_DIR/$TEMPLATE_NAME/template.json"
    
    # Extract skills from skills/README.md
    local skills_readme="$TEMPLATES_DIR/$TEMPLATE_NAME/skills/README.md"
    if [ -f "$skills_readme" ]; then
        grep -oE 'npx\s+clawhub@latest\s+install\s+[a-zA-Z0-9_-]+' "$skills_readme" 2>/dev/null | awk '{print $NF}' | sort -u
        return
    fi
    
    # Extract from template.json files section
    if command -v node &> /dev/null && [ -f "$template_json" ]; then
        node -e "
            const fs = require('fs');
            try {
                const config = JSON.parse(fs.readFileSync('$template_json', 'utf8'));
                const content = config.files?.['skills/README.md'] || '';
                const matches = content.matchAll(/npx\s+clawhub@latest\s+install\s+([a-zA-Z0-9_-]+)/g);
                const skills = [...new Set([...matches].map(m => m[1]))];
                console.log(skills.join('\n'));
            } catch (e) {}
        " 2>/dev/null
    fi
}

# Install required skills
install_skills() {
    if [ "$AUTO_INSTALL_SKILLS" = false ]; then
        print_info "Skipping skill installation (--no-install flag)"
        return 0
    fi
    
    local skills=$(extract_skills)
    
    if [ -z "$skills" ]; then
        print_info "No skills required for this template"
        return 0
    fi
    
    print_step "Installing required skills..."
    echo -e "\nSkills to install:\n"
    echo -e "${CYAN}$skills${NC}\n"
    
    if [ "$DRY_RUN" = true ]; then
        print_info "[DRY RUN] Would install: $skills"
        return 0
    fi
    
    local errors=0
    for skill in $skills; do
        echo -n "Installing $skill... "
        if npx clawhub@latest install "$skill" &>/dev/null; then
            echo -e "${GREEN}✓${NC}"
        else
            echo -e "${RED}✗${NC}"
            print_warning "Failed to install: $skill (may already be installed or unavailable)"
            errors=$((errors + 1))
        fi
    done
    
    if [ $errors -gt 0 ]; then
        print_warning "$errors skill(s) failed to install"
    else
        print_success "All skills installed successfully"
    fi
}

# Deploy template configuration
deploy_template() {
    local template_path="$TEMPLATES_DIR/$TEMPLATE_NAME"
    local output_dir="$WORKSPACE_DIR/$TEMPLATE_NAME"
    
    print_step "Deploying template: $TEMPLATE_NAME"
    
    if [ "$DRY_RUN" = true ]; then
        print_info "[DRY RUN] Would create directory: $output_dir"
        print_info "[DRY RUN] Would copy files from: $template_path"
        return 0
    fi
    
    # Create output directory
    mkdir -p "$output_dir"
    
    # Copy template files
    local files_copied=0
    
    # Copy AGENTS.md
    if [ -f "$template_path/AGENTS.md" ]; then
        cp "$template_path/AGENTS.md" "$output_dir/"
        files_copied=$((files_copied + 1))
    fi
    
    # Copy MEMORY.md
    if [ -f "$template_path/MEMORY.md" ]; then
        cp "$template_path/MEMORY.md" "$output_dir/"
        files_copied=$((files_copied + 1))
    fi
    
    # Copy README.md
    if [ -f "$template_path/README.md" ]; then
        cp "$template_path/README.md" "$output_dir/"
        files_copied=$((files_copied + 1))
    fi
    
    # Copy workflows
    if [ -d "$template_path/workflows" ]; then
        cp -r "$template_path/workflows/"* "$output_dir/" 2>/dev/null || true
        if [ -n "$(ls -A "$template_path/workflows" 2>/dev/null)" ]; then
            files_copied=$((files_copied + 1))
        fi
    fi
    
    # Copy skills directory
    if [ -d "$template_path/skills" ]; then
        cp -r "$template_path/skills/"* "$output_dir/" 2>/dev/null || true
    fi
    
    # Copy template.json for reference
    cp "$template_path/template.json" "$output_dir/"
    files_copied=$((files_copied + 1))
    
    print_success "Copied $files_copied file(s) to $output_dir"
}

# Run validation
run_validation() {
    print_step "Running template validation..."
    
    if ! command -v npm &> /dev/null; then
        print_warning "npm not found - skipping validation"
        return 0
    fi
    
    cd "$PROJECT_ROOT"
    
    if [ "$DRY_RUN" = true ]; then
        print_info "[DRY RUN] Would run: npm run validate"
        return 0
    fi
    
    if npm run validate -- --template="$TEMPLATE_NAME" 2>&1; then
        print_success "Validation passed"
    else
        print_warning "Validation completed with warnings or errors"
    fi
}

# Verify installation
verify_installation() {
    print_step "Verifying installation..."
    
    local output_dir="$WORKSPACE_DIR/$TEMPLATE_NAME"
    
    if [ ! -d "$output_dir" ]; then
        print_error "Installation verification failed: directory not created"
        return 1
    fi
    
    local files=()
    [ -f "$output_dir/AGENTS.md" ] && files+=("AGENTS.md")
    [ -f "$output_dir/MEMORY.md" ] && files+=("MEMORY.md")
    [ -f "$output_dir/README.md" ] && files+=("README.md")
    [ -f "$output_dir/template.json" ] && files+=("template.json")
    [ -d "$output_dir/workflows" ] && files+=("workflows/")
    
    if [ ${#files[@]} -eq 0 ]; then
        print_error "No files found in deployment directory"
        return 1
    fi
    
    print_success "Installation verified"
    echo -e "\nDeployed files:"
    for file in "${files[@]}"; do
        echo -e "  ${GREEN}✓${NC} $file"
    done
}

# Print usage instructions
print_instructions() {
    cat << EOF

${BOLD}═══════════════════════════════════════════════════════════════${NC}
${BOLD}                   Deployment Complete!${NC}
${BOLD}═══════════════════════════════════════════════════════════════${NC}

${GREEN}✅ Template '$TEMPLATE_NAME' has been deployed to:${NC}
   $WORKSPACE_DIR/$TEMPLATE_NAME

${CYAN}Next Steps:${NC}

1. ${BOLD}Configure your template${NC}
   Edit the following files to customize:
   - MEMORY.md - Set your preferences and identity
   - AGENTS.md - Customize agent behavior

2. ${BOLD}Review workflows${NC}
   Check and modify workflow configurations:
   - $WORKSPACE_DIR/$TEMPLATE_NAME/workflows/

3. ${BOLD}Start using your template${NC}
   The template is now active in your OpenClaw workspace!

${CYAN}Quick Commands:${NC}

   # View template documentation
   cat $WORKSPACE_DIR/$TEMPLATE_NAME/README.md

   # Edit configuration
   nano $WORKSPACE_DIR/$TEMPLATE_NAME/MEMORY.md

   # List all templates
   npm run deploy -- --list-templates

${YELLOW}Need Help?${NC}
   Check the docs directory or README.md for more information.

EOF
}

# Main execution
main() {
    # Parse arguments
    parse_args "$@"
    
    print_header "OpenClaw Template Deployment"
    
    # Check prerequisites
    check_prerequisites
    
    # Select template if not specified
    select_template
    
    # Install skills
    install_skills
    
    # Deploy template
    deploy_template
    
    # Run validation
    if command -v npm &> /dev/null && [ -f "$PROJECT_ROOT/package.json" ]; then
        run_validation
    fi
    
    # Verify installation
    if ! verify_installation; then
        print_error "Installation verification failed"
        exit 1
    fi
    
    # Print instructions
    print_instructions
    
    print_success "Deployment completed successfully!"
}

# Run main function
main "$@"
