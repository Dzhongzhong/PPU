---
layout: default
title: "PPU Python 环境恢复操作指南：项目名与环境名自动替换与一键复制"
date: 2026-12-02
categories: [Python, PPU]
tags: [Python, PPU, Linux, GitHub-Pages, 环境恢复]
---

当 PPU 服务器重置后，可以使用事先从服务器下载到 Windows 的 `visdiff_env.tar.gz` 文件恢复 Python 虚拟环境，避免重复安装依赖。

这篇教程提供了一个 **可以实际操作的交互式版本**：输入项目文件夹名和环境名（例如项目 `SR`、环境 `visdiff`），页面会先给出 7 条常用快捷命令；所有示例路径、恢复命令、激活命令、检查命令和备份命令都会同步变化，并可一键复制。

**[打开完整图文与交互式操作指南 →]({{ '/ppu/' | relative_url }})**

## 流程概览

1. Windows 本地保留备份文件 `<环境名>_env.tar.gz`（例如 `visdiff_env.tar.gz`）。
2. 服务器启动后，创建目标项目环境目录。
3. 使用 MobaXterm 上传备份文件。
4. 解压、激活 Python 环境。
5. 检查 Python 和 PPU 运行情况，进入实验代码目录。
6. 更新依赖后，重新打包并保存环境备份。

> **注意环境可迁移性：** 普通 Python `venv` 可能记录原有绝对路径。网页能够自动替换命令里的项目名和环境名，但无法保证原压缩包在新路径下仍可直接运行。详情请阅读完整指南中的“重要限制与排查”。
