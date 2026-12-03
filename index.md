---
layout: default
title: 首页
---

# 👋 欢迎来到 AI & Code Lab

分享人工智能、Python 编程、科研计算环境与技术实践。

> 从一篇能真正解决问题的技术笔记开始，逐步建立自己的知识库。

## 🚀 精选教程

### [PPU Python 环境恢复操作指南（可交互，一键复制命令）]({{ '/ppu/' | relative_url }})

将 Windows 本地的虚拟环境备份上传到 PPU 服务器，在网页输入一次项目目录名称，全部路径自动变化，支持逐条复制命令。

[**打开交互式恢复指南 →**]({{ '/ppu/' | relative_url }})

---

## 📝 最新文章

{% for post in site.posts %}
### [{{ post.title }}]({{ post.url | relative_url }})

<small>📅 {{ post.date | date: "%Y-%m-%d" }}</small>

{{ post.excerpt | strip_html | truncate: 170 }}

[阅读全文 →]({{ post.url | relative_url }})

---
{% endfor %}

## 关于这个博客

这里记录 AI、编程、环境搭建和实验过程中遇到的问题，以及能够重复使用的解决方案。

[关于我]({{ '/about/' | relative_url }}) · [交互式 PPU 指南]({{ '/ppu/' | relative_url }})
