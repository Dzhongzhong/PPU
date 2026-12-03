# AI & Code Lab — PPU Python 环境恢复博客模板

这是一个可直接部署到 GitHub Pages 的 Jekyll 博客，包含完整的 PPU Python 环境恢复交互教程。

## 最重要的功能

打开 `/ppu/`，在顶部输入项目目录名，例如 `SR`、`SR2`、`MyProject`。本页所有相关路径及命令会自动更新，每一段都可一键复制。不需要修改网站源代码。

仅支持字母、数字、下划线和连字符的单层项目目录名，且需以字母或数字开头，以避免 shell 路径注入。

**重要**：归档的 Python `venv` 可能含有原来的绝对路径。更改页面上的目录名不能保证整个虚拟环境可以迁移。指南内有路径一致性检查。

## 部署到 GitHub Pages

1. 注册并登录 https://github.com 。
2. 创建**公开**仓库，名称严格为 `你的GitHub用户名.github.io`。
3. 下载本站的 zip 包，并**先在 Windows 解压**。不要把未解压的 zip 文件直接上传到仓库。
4. 在仓库的 Code 页面点击 `Add file` → `Upload files`，将解压后的这些**文件及文件夹本身**上传到仓库的**根目录**（不是再套一层 `ppu-blog-starter` 目录）：
   - `_config.yml`
   - `index.md`
   - `about.md`
   - `ppu/`
   - `assets/`
   - `_posts/`
   - `README.md`
5. 点击 `Commit changes`，提交到默认分支 `main`。
6. 打开仓库 `Settings` → `Pages`，在 `Build and deployment` 中选 `Deploy from a branch`、`main`、`/(root)`，点 `Save`。
7. 等 GitHub Pages 部署成功后，访问：
   - 首页：`https://你的用户名.github.io/`
   - 交互式 PPU 指南：`https://你的用户名.github.io/ppu/`
8. 若出现 404 或页面未更新，请查看仓库 `Actions` → Pages 构建任务并稍后刷新。

## 后续发 Markdown 博客

在 `_posts/` 中创建 `YYYY-MM-DD-your-title.md`，文件顶部放 Jekyll front matter：

```markdown
---
layout: default
title: "我的新文章"
date: 2026-12-02
---

# 我的新文章

正文内容……
```

GitHub Pages 重新构建后，文章会自动出现在首页“最新文章”。

## 更改博客名称

修改根目录 `_config.yml` 的 `title` 和 `description`，再提交。

## 文件结构

```
_config.yml
index.md
about.md
_posts/2026-12-02-ppu-python-env-recovery.md
ppu/index.html
assets/css/ppu.css
assets/js/ppu.js
README.md
```

## 注意

- 不需要 GitHub Actions 配置文件或服务器端程序；GitHub Pages 的 Jekyll 构建和浏览器端 JavaScript 即可。
- `visdiff_env.tar.gz` 是用于 PPU 服务器的虚拟环境压缩包，**不要上传到公开的 GitHub 博客仓库**。
- 公开网站中不要放 API Key、密码、私人数据或敏感代码。
