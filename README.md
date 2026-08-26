# 项目名称

> 一句话说明项目解决的问题、目标用户和核心价值。

这是一个面向 Codex + GitHub 协作开发的通用仓库模板。它预置了持久化智能体规则、开发记录、ADR、多智能体报告、Issue/PR 模板、CODEOWNERS 和基础 CI。

## 快速开始

### 1. 复制并初始化

```bash
git init -b main
git add .
git commit -m "chore: initialize repository governance"
```

### 2. 替换必要占位符

- 将 `.github/CODEOWNERS` 中的 `@YOUR_GITHUB_USERNAME` 替换为有仓库写权限的 GitHub 用户或团队。
- 修改本 README 的项目名称、简介和实际开发命令。
- 在 `AGENTS.md` 中填写真实的 lint、test、build 命令。
- 根据技术栈扩展 `.gitignore` 与 `.github/workflows/ci.yml`。

### 3. 关联 GitHub

使用 GitHub CLI：

```bash
gh auth login
gh repo create <OWNER>/<REPOSITORY> --source=. --remote=origin --push --private
```

若远程仓库已存在：

```bash
git remote add origin git@github.com:<OWNER>/<REPOSITORY>.git
git push -u origin main
```

随后按 [`docs/github-setup.md`](docs/github-setup.md) 开启分支保护、CODEOWNERS 审核和 Codex 代码审查。

## 推荐开发流程

```bash
git switch main
git pull --ff-only
git switch -c feature/<topic>

# 开发、测试、更新 docs/development-log

git add <files>
git commit -m "feat(scope): describe the change"
git push -u origin feature/<topic>
gh pr create --fill
```

默认采用 GitHub Flow：`main` 始终可发布，开发使用短生命周期主题分支并通过 PR 合并。只有在存在固定发布列车、独立验收环境或长期版本冻结时，才增加 `develop` 分支，并对它应用与 `main` 相同的检查。

## 目录结构

```text
.
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── .editorconfig
├── .gitattributes
├── .gitignore
├── .github/
│   ├── CODEOWNERS
│   ├── pull_request_template.md
│   ├── ISSUE_TEMPLATE/
│   └── workflows/ci.yml
├── docs/
│   ├── architecture.md
│   ├── github-setup.md
│   ├── development-log/
│   ├── decisions/
│   └── agent-reports/
├── src/
└── tests/
```

## 开发命令

项目选定技术栈后替换以下示例：

```bash
# 安装依赖：<command>
# 本地开发：<command>
# 静态检查：<command>
# 运行测试：<command>
# 构建产物：<command>
```

## 文档规则

- 架构概览：`docs/architecture.md`
- 每次开发记录：`docs/development-log/YYYY-MM-DD-<topic>.md`
- 架构决策：`docs/decisions/ADR-NNNN-<topic>.md`
- 多智能体汇总：`docs/agent-reports/YYYY-MM-DD-<topic>.md`

## 许可证

在公开发布前添加适合项目的 `LICENSE`，并在引入外部代码时核对许可证兼容性。
