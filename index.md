---
layout: default
title: 首页
---

<link rel="stylesheet" href="{{ '/assets/css/site.css' | relative_url }}">

{% include site-nav.html %}

<div class="home-hero">
<div class="home-eyebrow">AI &amp; CODE LAB / NOTES &amp; GUIDES</div>
<h1>👋 欢迎来到 AI &amp; Code Lab</h1>
<p>分享人工智能、Python 编程、科研计算环境与技术实践。这里的教程尽量做成可以边看边用的交互式文档：输入一次变量，路径和命令自动更新，复制后即可在服务器执行。</p>
<div class="home-chips"><span class="home-chip">Python</span><span class="home-chip">PPU</span><span class="home-chip">Linux</span><span class="home-chip">科研环境</span></div>
</div>

## 🚀 精选教程

<div class="article-grid">
<article class="article-card">
<div class="article-tags"><span class="article-tag">Python</span><span class="article-tag">PPU</span><span class="article-tag">环境配置</span></div>
<h3><a href="{{ '/ppu/' | relative_url }}">PPU Python 环境恢复操作指南</a></h3>
<p>通过备份压缩包快速恢复 Python 虚拟环境，支持动态项目目录和一键复制命令。</p>
<a class="article-cta" href="{{ '/ppu/' | relative_url }}">打开交互式指南 →</a>
</article>
<article class="article-card">
<div class="article-tags"><span class="article-tag">Linux</span><span class="article-tag">PPU</span><span class="article-tag">文件管理</span></div>
<h3><a href="{{ '/unzip/' | relative_url }}">PPU 平台 ZIP 压缩包解压操作指南</a></h3>
<p>在 PPU 服务器上解压 ZIP 文件，支持项目名、压缩包名及目标目录动态配置和一键复制。</p>
<a class="article-cta" href="{{ '/unzip/' | relative_url }}">打开交互式指南 →</a>
</article>
</div>

<h2 id="posts">📝 最新文章</h2>

{% for post in site.posts %}
<article class="home-post">
<h3><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h3>
<small>📅 {{ post.date | date: "%Y-%m-%d" }}{% if post.categories.size > 0 %} · {{ post.categories | join: " / " }}{% endif %}</small>
<p>{{ post.excerpt | strip_html | truncate: 170 }}</p>
<a href="{{ post.url | relative_url }}">阅读全文 →</a>
</article>
<hr>
{% endfor %}

## 关于这个博客

这里记录 AI、编程、环境搭建和实验过程中遇到的问题，以及能够重复使用的解决方案。

<p><a href="{{ '/about/' | relative_url }}">关于我</a> · <a href="{{ '/ppu/' | relative_url }}">PPU 环境恢复</a> · <a href="{{ '/unzip/' | relative_url }}">ZIP 文件解压</a> · <a href="https://github.com/Dzhongzhong/PPU" target="_blank" rel="noopener noreferrer">GitHub 仓库</a></p>

<footer class="site-footer">
<p>© AI &amp; Code Lab · 使用 GitHub Pages + Jekyll 构建</p>
</footer>
