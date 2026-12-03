# AI & Code Lab — PPU 技术博客

这是部署在 GitHub Pages 上的个人技术博客，使用 Jekyll + Markdown + HTML/CSS/JavaScript 构建，主要记录 PPU 服务器、Python 环境和科研计算中的可复用操作。

页面结构参考 Stanford CS329Z 课程站点：固定顶部导航、居中标题区、章节式内容与日期/分类表格；主色由原本的红色改为深紫色。

- 博客首页：<https://dzhongzhong.github.io/PPU/>
- GitHub 仓库：<https://github.com/Dzhongzhong/PPU>
- 站点基路径：`/PPU`

## 当前博客

| 文章 | 分类 | 地址 |
| --- | --- | --- |
| PPU Python 环境恢复操作指南（交互式） | Python / PPU / 环境配置 | <https://dzhongzhong.github.io/PPU/ppu/> |
| PPU 平台 ZIP 压缩包解压操作指南（交互式） | Linux / PPU / 文件管理 | <https://dzhongzhong.github.io/PPU/unzip/> |

两篇交互式指南都支持在浏览器中修改变量、实时生成命令、逐条复制，不依赖后端服务；变量输入区之后、教程目录之前都提供了快捷命令面板。

## 交互式变量与快捷命令

| 页面 | 可修改变量 | 快捷命令 |
| --- | --- | --- |
| PPU Python 环境恢复 | `PROJECT_NAME`、`ENV_NAME` | 7 条：创建目录、检查备份、解压、激活、验证、进入代码、重新备份 |
| PPU ZIP 解压 | `PROJECT_NAME`、`ZIP_NAME`、`TARGET_DIR` | 6 条：检查压缩包、查看结构、方式 A、方式 B、检查结果、进入目录 |

- PPU 环境恢复页默认环境名为 `visdiff`；备份包名按 `<ENV_NAME>_env.tar.gz`、新备份按 `<ENV_NAME>_env_new.tar.gz` 生成。
- 两个页面都会在输入合法后实时更新快捷命令和下方全部示例；输入非法时显示字段错误，并禁用依赖该变量的复制按钮。
- ZIP 页面的方式 A 与方式 B 互斥，页面中用醒目提示说明“二选一，不要连续执行”。

## 目录结构

```text
PPU/
├── _config.yml                 # Jekyll 配置（url、baseurl、主题）
├── _layouts/
│   └── default.html            # 全站布局：固定导航、页面标题、页脚
├── _includes/
│   └── site-nav.html           # 固定顶部导航
├── _posts/                     # Markdown 文章
├── index.html                  # 首页与文章表格（纯 HTML + Liquid）
├── about.md                    # 关于页
├── ppu/index.html              # PPU Python 环境恢复交互页
├── unzip/index.html            # PPU ZIP 解压交互页
├── assets/
│   ├── css/
│   │   ├── site.css            # 全站布局、导航与首页样式
│   │   ├── ppu.css             # 交互式指南共享样式
│   │   └── unzip.css           # ZIP 页面专属样式
│   └── js/
│       ├── site.js             # 移动端导航展开/收起
│       ├── ppu.js              # 环境恢复命令生成器
│       └── unzip.js            # ZIP 解压命令生成器
├── assets/images/
│   └── favicon.svg             # 站点图标
├── CLAUDE.md                   # 长期维护规则
└── README.md
```

## 页面结构与主题

- `_layouts/default.html` 统一输出 `<head>`、固定导航、页面标题和页脚，并加载 `assets/css/style.css`（Cayman 主题）与 `assets/css/site.css`。
- 普通页面和文章默认由布局显示标题；标题下方会显示日期和分类（文章）或描述（页面）。
- 需要自定义页面头部时，在 front matter 中设置 `hide_title: true`，页面内容自行提供标题区。
- 页面专属 CSS 通过 front matter 的 `extra_css` 数组加载，例如：

```yaml
extra_css:
  - /assets/css/ppu.css
```

- 首页使用 `index.html` 而非 Markdown，避免表格内的 HTML 被 Markdown 误判为代码块。
- 深紫色主题变量定义在 `assets/css/site.css` 的 `:root` 中；交互式指南的变量定义在 `assets/css/ppu.css` 的 `:is(#ppu-guide, #unzip-guide)` 作用域中。

## 本地运行

需要 Ruby 和 Jekyll。首次使用：

```bash
gem install jekyll
```

在仓库根目录启动本地预览：

```bash
jekyll serve --baseurl "/PPU"
```

然后访问 <http://localhost:4000/PPU/>。

> `_config.yml` 中的 `baseurl` 是 `/PPU`，与 GitHub Pages 项目站点路径一致。如果本地不需要子路径，可以临时使用 `jekyll serve --baseurl ""`，但提交前不要修改线上配置。

## 添加新文章

1. 在 `_posts/` 新建 `YYYY-MM-DD-your-title.md`。
2. 添加 front matter：

```markdown
---
layout: default
title: "文章标题"
date: 2026-12-03
categories: [Linux, PPU]
tags: [Linux, PPU, unzip]
---

正文内容……
```

3. 首页“最新文章”表格会自动读取 `site.posts`，无需手动维护。
4. 本地预览确认后提交。

## 添加新的交互式命令生成器

建议复用现有结构：

1. 新建页面目录，例如 `your-tool/index.html`，front matter 中设置 `permalink: /your-tool/`、`hide_title: true`。
2. 通过 `extra_css` 引入 `assets/css/ppu.css`；需要额外样式时再新建独立 CSS。
3. 在变量输入区之后、教程目录之前加入快捷命令面板（3–8 条），复用 `.ppu-quick-panel`、`.ppu-quick-list`、`.ppu-quick-item` 等共享样式；互斥操作（例如 ZIP 的方式 A/B）必须明确标注“二选一”。
4. 页面根元素使用独立 `id`。共享样式目前通过 `:is(#ppu-guide, #unzip-guide)` 作用于两个交互页；新增页面时需把新页面 ID 加入该作用域，或编写独立样式。
5. 新建 `assets/js/your-tool.js`，只在浏览器本地生成命令；快捷命令和正文命令使用同一套 `data-command` 键，确保变量变化时同步更新。
6. 所有用户输入必须经过白名单校验，禁止路径分隔符、引号、换行和 Shell 特殊字符。
7. 使用 `textContent` 渲染用户输入，避免 XSS。
8. 为每条命令提供复制按钮，并处理复制失败提示。
9. 更新首页卡片和 `_posts/` 中的文章入口。

## GitHub Pages 部署

当前部署方式：

- 仓库为 Public。
- 发布分支：`main`。
- 发布目录：`/(root)`。
- GitHub Pages 使用 Jekyll 构建，无需自定义 GitHub Actions。
- 站点地址：<https://dzhongzhong.github.io/PPU/>。

推送 `main` 后，GitHub Pages 会重新构建。可在仓库 `Actions` 页面查看 `pages build and deployment` 任务，或直接访问线上地址确认。

## 提交与维护流程

```bash
git status
git diff
git diff --check
git add <本次修改的文件>
git commit -m "docs: describe your change"
git push origin main
```

维护约定：

- 不提交密码、Token、API Key、私钥、服务器凭据或真实实验数据。
- 不删除已有文章或对外链接；需要删除时先确认。
- 不强制推送，不使用 `git reset --hard` 丢弃未提交内容。
- 修改后在本地检查命令生成、快捷命令面板、复制按钮、导航、移动端布局和原有页面。
- 推送后检查 GitHub Pages 构建结果，再报告线上链接。
