---
layout: default
title: "PPU 平台 ZIP 压缩包解压操作指南：项目名与目标目录自动替换"
date: 2026-12-03
categories: [Linux, PPU, 文件管理]
tags: [Linux, PPU, ZIP, unzip, 文件管理, GitHub-Pages]
---

<link rel="stylesheet" href="{{ '/assets/css/site.css' | relative_url }}">

{% include site-nav.html %}

通过 MobaXterm 或其他上传工具，把 Windows 本地的 `Baselines.zip` 上传到 PPU 服务器的项目文件夹后，可以直接在 Linux 终端解压，不需要激活 Python 虚拟环境。

这篇教程同时提供了一个 **可以实际操作的交互式版本**：输入项目文件夹名、ZIP 文件名和目标目录名，所有路径、检查命令和解压命令都会同步变化，并可一键复制。

**[打开交互式 ZIP 解压指南 →]({{ '/unzip/' | relative_url }})**

## 背景

上传完成后的典型位置是：

```text
/workspace/SR/Baselines.zip
```

目标是把压缩包内容解压到：

```text
/workspace/SR/Baselines/
```

其中 `SR` 不是固定值。交互式页面支持把它改成 `SR2`、`MyProject` 等任意合法目录名，并自动生成对应的命令。

## 1. 检查压缩包是否上传成功

确认压缩包存在，并查看文件大小：

```bash
ls -lh "/workspace/SR/Baselines.zip"
```

如果没有输出，或提示 `No such file or directory`，说明上传路径或文件名不一致。先修正路径，不要继续解压。

## 2. 查看压缩包内部结构

解压之前，先列出压缩包内的前 20 项：

```bash
unzip -l "/workspace/SR/Baselines.zip" | head -n 20
```

通过输出判断压缩包是否已经包含 `Baselines` 顶层文件夹：

- 如果路径形如 `Baselines/main.py`，说明压缩包**已经包含**顶层目录，应选择**方式 B**。
- 如果只看到 `main.py`、`src/...` 等路径，**没有** `Baselines/` 这一层，则应选择**方式 A**。

## 3. 解压方式 A：指定目标文件夹

如果压缩包内部没有 `Baselines` 顶层文件夹，使用 `-d` 指定解压目录：

```bash
cd "/workspace/SR" && unzip "Baselines.zip" -d "Baselines"
```

解压后的预期目录：

```text
/workspace/SR/Baselines/
```

## 4. 解压方式 B：直接解压

如果压缩包内部已经包含 `Baselines` 顶层文件夹，直接在当前项目目录中解压：

```bash
cd "/workspace/SR" && unzip "Baselines.zip"
```

这样可以避免生成：

```text
/workspace/SR/Baselines/Baselines/
```

> **方式 A 和方式 B 是两种不同的解压方式，根据压缩包内部结构选择其中一种，不需要连续执行两种方式。**
> 方式 B 只有在确认压缩包具有预期顶层目录时，才可以认为输出目录符合预期。

## 5. 检查解压结果

```bash
ls -lh "/workspace/SR/Baselines/"
```

正常情况下，应能看到 `Baselines/` 下的文件列表，而不是又一层同名目录。

## 6. 进入解压后的项目

```bash
cd "/workspace/SR/Baselines"
```

解压 ZIP 不需要激活 Python 虚拟环境。`unzip` 是系统命令，直接在服务器终端执行即可；如果后续要运行 Python 代码，再按环境恢复指南激活对应的 venv。

## 7. 注意事项

- 解压 ZIP 压缩包不需要激活 Python 虚拟环境。
- 首先检查压缩包是否存在。
- 首先检查压缩包内部目录结构。
- 只解压来源可信的压缩包。
- 避免出现双层同名目录。
- 注意目标目录中的已有文件。
- 不默认使用 `unzip -o` 强制覆盖文件。
- 不默认删除已有项目目录或原始压缩包。
- 如果系统没有安装 `unzip`，终端会提示 `unzip: command not found`。请联系服务器管理员安装，不要擅自修改服务器系统环境。

## 交互式版本

以上命令中的 `SR`、`Baselines.zip` 和 `Baselines` 都可以在网页中实时修改。打开下面的页面，输入自己的变量即可生成完整命令，并逐条复制：

**[PPU 平台 ZIP 压缩包解压操作指南（交互式） →]({{ '/unzip/' | relative_url }})**
