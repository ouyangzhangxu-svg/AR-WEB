# Git 分支与 GitHub 配置

## 1. 默认分支策略

推荐 GitHub Flow：

- `main`：始终保持可发布，只通过 PR 合并。
- `feature/*`：新功能。
- `fix/*`：缺陷修复。
- `docs/*`：文档变更。
- `refactor/*`：不改变外部行为的重构。
- `chore/*`：依赖、CI 和工程维护。

主题分支应短生命周期，及时从 `main` 更新并在合并后删除。默认使用 Squash merge，保证 `main` 一次 PR 对应一个清晰提交。存在固定发布列车或独立验收环境时，可增加 `develop`，但需复制 `main` 的保护规则。

## 2. 初始化与关联远程仓库

```bash
git init -b main
git add .
git commit -m "chore: initialize repository governance"
gh auth login
gh repo create <OWNER>/<REPOSITORY> --source=. --remote=origin --push --private
```

创建团队仓库时优先使用组织仓库，并按最小权限授予成员 `Read`、`Triage`、`Write`、`Maintain` 或 `Admin`。

## 3. 必做自定义

编辑 `.github/CODEOWNERS`：

```text
* @your-org/maintainers
/src/ @your-org/developers
/docs/ @your-org/docs
/.github/ @your-org/maintainers
```

代码所有者必须存在，并对仓库具有显式写权限；组织团队需可见。最后匹配的规则优先，因此更具体的路径放在后面。

## 4. `main` 分支保护

仓库页面进入 `Settings` → `Rules` → `Rulesets` → `New branch ruleset`：

1. 名称填写 `protect-main`，状态设为 `Active`。
2. Target branches 选择默认分支 `main`。
3. 不配置常规绕过者；仅为紧急恢复保留最小管理员角色。
4. 启用 `Restrict deletions` 与 `Block force pushes`。
5. 启用 `Require a pull request before merging`。
6. 要求至少 1 个批准；高风险/多人团队建议 2 个。
7. 启用 `Dismiss stale pull request approvals when new commits are pushed`。
8. 启用 `Require review from Code Owners` 和 `Require conversation resolution`。
9. 启用 `Require status checks to pass`，选择 CI 完成一次后出现的检查 `Repository hygiene`。
10. 启用 `Require branches to be up to date before merging`；高流量仓库可改用 Merge Queue。
11. 如团队已统一签名工具，再启用 `Require signed commits`。

注意：先推送工作流并让它成功运行一次，再把检查设为必需，避免选择不到检查名称。

## 5. Pull Request 与合并设置

在 `Settings` → `General` → `Pull Requests`：

- 开启 `Allow squash merging`。
- 可关闭 merge commit 与 rebase merge，保持历史一致。
- 开启 `Automatically delete head branches`。
- 团队成熟后可开启 Auto-merge。

所有变更应关联 Issue，填写 PR 模板，并附带测试证据和开发日志。

## 6. Codex 与 GitHub

1. 为目标仓库设置 Codex cloud。
2. 打开 Codex 的代码审查设置页，为仓库启用 Code review。
3. PR 中评论 `@codex review` 发起审查；稳定后可启用 Automatic reviews。
4. Codex 会读取本仓库的 `AGENTS.md`，其中 `Code Review Rules` 用于约束审查重点。

Codex 审查不能替代测试、分支保护和人工批准。

## 7. 外部案例复用准则

实现新功能前，先查询官方实现和成熟开源仓库。记录在开发日志中：链接、采用的版本或 commit、许可证、复用方式、安全检查和本地改动。禁止仅因 star 数高就复制代码，也不要引入许可证不兼容的片段。

推荐观察以下仓库的治理结构：

- GitHub Docs：`.github/` 中集中维护 Issue、PR、CODEOWNERS、Actions 与贡献指南。
- Microsoft VS Code：使用结构化 Issue 模板、CODEOWNERS 和大量自动化工作流支撑大型协作。
- Kubernetes：采用明确的所有者机制、PR 模板和安全政策处理大规模贡献。
- Rust：将 Issue 模板、工作流和项目治理文档纳入版本控制。

## 8. 上线检查表

- [ ] CODEOWNERS 中没有占位符，所有 owner 都有写权限。
- [ ] CI 在 `main` 和一个测试 PR 上均成功运行。
- [ ] `main` ruleset 已启用，普通成员无法直推或强推。
- [ ] PR 需要批准、对话解决、代码所有者审核和 CI 通过。
- [ ] 仓库可见性、成员权限、Actions 权限符合最小权限原则。
- [ ] 已添加适用的 LICENSE、SECURITY.md 和真实开发命令。
