# CLAUDE.md — 博客长期维护规则

本文件记录 AI & Code Lab 技术博客的长期维护约定。修改项目时先阅读本文件。

## 项目信息

- GitHub 用户名：`Dzhongzhong`
- GitHub 仓库：`Dzhongzhong/PPU`
- 仓库地址：<https://github.com/Dzhongzhong/PPU>
- 博客首页：<https://dzhongzhong.github.io/PPU/>
- 技术栈：GitHub Pages、Jekyll、Markdown、HTML、CSS、JavaScript
- 站点 `baseurl`：`/PPU`
- 站点 `url`：`https://dzhongzhong.github.io`
- GitHub Pages：`main` 分支、`/(root)` 目录、Jekyll 构建
- 旧 GitHub 用户名 `circus11-11` 不再使用，不要写入任何链接或配置

## 内容与语言

- 默认使用中文撰写说明和博客，保留常用英文技术术语。
- 新增博客时，首页“最新文章”表格会自动读取 `site.posts`；需要推荐时同步更新 `index.html` 的“精选教程”卡片。
- 新增页面时，同步更新 `_includes/site-nav.html` 导航。
- 保留已有博客和已有对外链接，不随意重命名或删除已发布页面。
- 技术教程中的可变项目名、文件名、目录名、环境名，优先实现为交互式变量和命令生成器。
- 每个交互式指南必须在变量输入区之后、教程目录/正文之前提供快捷命令面板，给出 3–8 条后文会用到的高频命令；快捷命令必须随变量实时更新，不能成为另一套硬编码副本。
- 所有可执行终端命令尽量提供一键复制按钮，并显示复制成功或失败提示。
- 教程中的路径示例优先使用引号包裹，避免空格或特殊字符导致命令出错。

## 页面结构与视觉

- 所有页面默认使用 `_layouts/default.html`：固定顶部导航、页面标题区、正文和页脚都在布局中统一处理。
- 不要在页面正文里重复引入 `site.css` 或重复 `{% include site-nav.html %}`；布局已经统一加载。
- 普通页面和文章由布局显示标题；需要自定义头部时，在 front matter 设置 `hide_title: true`，并由页面内容提供标题区。
- 页面专属 CSS 通过 front matter 的 `extra_css` 数组加载，例如：

```yaml
extra_css:
  - /assets/css/ppu.css
```

- 首页 `index.html` 保持为纯 HTML + Liquid，不要改回 Markdown，避免表格内的 HTML 被 Markdown 误判为代码块。
- 视觉结构参考 Stanford CS329Z：固定顶部导航、居中标题、章节式 `h2`、日期/分类/文章表格。
- 主色为深紫色，变量定义在 `assets/css/site.css` 的 `:root` 与 `assets/css/ppu.css` 的共享作用域中。不要重新引入绿色、红色或青绿色作为主强调色；警告和错误提示可保留黄色/红色语义色。
- 移动端导航由 `assets/js/site.js` 控制展开/收起，修改断点时要与 `site.css` 中的 `max-width: 800px` 保持一致。

## 交互式页面约定

- 交互页面引入共享样式 `assets/css/ppu.css`；该文件通过 `:is(#ppu-guide, #unzip-guide)` 同时作用于两个交互页，新增交互页时需要把新页面 ID 加入该作用域。页面专属样式放在独立 CSS 中。
- PPU 环境恢复页使用 `PROJECT_NAME` 和 `ENV_NAME` 两个变量：环境路径为 `/workspace/<PROJECT_NAME>/envs/<ENV_NAME>`，备份包名按 `<ENV_NAME>_env.tar.gz`、新备份按 `<ENV_NAME>_env_new.tar.gz` 生成。默认环境名为 `visdiff`，项目名为空。
- 快捷命令面板复用 `.ppu-quick-panel`、`.ppu-quick-list`、`.ppu-quick-item`、`.ppu-quick-copy`；PPU 面板提供 7 条命令，ZIP 面板提供 6 条命令。ZIP 的方式 A/B 必须标注“二选一”，不要让用户连续执行。
- 快捷命令和正文命令共用 `data-command` 键；复制按钮使用 `data-copy`，依赖变量用 `data-depends` 标记。非法输入时只禁用依赖该变量的按钮。
- 命令生成逻辑全部在浏览器本地运行，不依赖后端或付费 API。
- 所有用户输入必须进行白名单校验：
  - 项目名、目录名只允许英文字母、数字、下划线、短横线，且以字母或数字开头。
  - ZIP 文件名必须以 `.zip` 结尾，禁止路径分隔符、引号、换行、空格和 Shell 特殊字符。
  - 禁止路径穿越（`..`、`/`、`\`）。
- 使用 `textContent` 或其他安全方式渲染用户输入，禁止把输入拼进 `innerHTML`。
- 复制内容必须是纯文本，不能包含 HTML。
- 输入非法时显示明确错误，并禁用依赖该变量的复制按钮。
- 可使用 `localStorage` 保存非敏感变量，便于下次访问；不要保存任何凭据。
- 变量变化时实时更新所有路径、命令和说明，不需要刷新页面。

## 安全与隐私

- 不允许提交密码、API Key、Token、私钥、真实服务器凭据或未公开实验数据。
- 公开博客中不要放虚拟环境压缩包、服务器配置文件或敏感截图。
- 不要为了测试网页连接真实 PPU 服务器，或执行实际解压、删除、覆盖文件等操作。
- 涉及删除内容、修改仓库可见性、域名、账户设置或破坏性操作时，先向用户确认。
- 不要未经许可删除现有文章、分支或强制推送。

## Git 与部署

- 修改前检查 `git status`，不要覆盖未提交的本地修改。
- 不使用 `git reset --hard`、`git push --force` 等破坏性命令。
- 提交前检查 `git diff`、`git diff --check`，只提交本次相关文件，避免 `git add .` 带入无关文件。
- 提交信息使用清晰的中文或英文，例如 `feat: add interactive PPU ZIP extraction guide`。
- 普通博客更新在完成本地测试后提交并推送 `main`。
- 推送后检查 GitHub Pages 构建状态，访问首页和新增页面确认部署成功。
- 未确认部署结果前，不要声称网站已经上线。

## 本地测试

- 检查默认变量、修改项目名、修改压缩包名、修改目标目录时的命令生成结果。
- 检查 PPU 页修改 `ENV_NAME` 后，备份包名、环境路径、解压/激活/重新备份命令以及快捷命令面板是否同步变化；`SR + visdiff` 隐藏迁移警告，其他合法组合显示警告。
- 检查两个快捷命令面板的条目数（PPU 7 条、ZIP 6 条）、复制按钮、非法输入禁用状态，以及手机端长命令是否正确换行。
- 检查所有复制按钮复制的是正确的纯文本命令。
- 检查恢复默认值、非法输入提示、按钮禁用状态。
- 检查原有 PPU 环境恢复页面仍然正常。
- 检查首页、文章页、新页面、CSS、JavaScript 加载正常，浏览器控制台没有明显错误。
- 检查固定导航、页面标题区、首页最新文章表格和移动端导航展开/收起。
- 检查移动端布局和代码块横向滚动。
- 如果本地没有 Jekyll 环境，至少使用静态页面/浏览器测试命令生成逻辑，并在推送后检查 GitHub Pages 构建结果。
