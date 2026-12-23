<p align="center">
  <img src="src/assets/openmerge-icon.png" alt="OpenMerge 应用图标" width="128" height="128">
</p>

<h1 align="center">OpenMerge</h1>

<p align="center">面向 macOS、Windows 和 Linux 的桌面 Git 客户端。</p>

<p align="center">
  <a href="https://github.com/chenyuntaot/open-merge/releases/latest"><img src="https://img.shields.io/github/v/release/chenyuntaot/open-merge?label=release&amp;color=2563eb" alt="最新发布版本"></a>
  <a href="#下载安装"><img src="https://img.shields.io/badge/platforms-macOS%20%7C%20Windows%20%7C%20Linux-475569" alt="支持 macOS、Windows 和 Linux"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-475569" alt="Apache 2.0 许可证"></a>
</p>

<p align="center">
  <a href="https://chenyuntaot.github.io/openmerge-site/"><strong>官网</strong></a> ·
  <a href="https://github.com/chenyuntaot/open-merge/releases/latest"><strong>下载最新版</strong></a> ·
  <a href="#主要功能">主要功能</a> ·
  <a href="#从源码运行">从源码运行</a> · <a href="CONTRIBUTING.md">贡献指南</a>
</p>

## 下载安装

在 [GitHub Releases](https://github.com/chenyuntaot/open-merge/releases) 的 **Assets** 中，按系统和处理器架构选择安装包。三个平台均提供 x64 和 ARM64 版本。提交、切换分支和推送等操作需要本机安装 [Git](https://git-scm.com/downloads)。

| 系统    | 下载文件                                      |
| ------- | --------------------------------------------- |
| macOS   | `.dmg`                                        |
| Windows | `-setup.exe`、`.msi` 或 `portable.zip` 便携版 |
| Linux   | `.AppImage`、`.deb` 或 `.rpm`                 |

如果你正在使用 v0.1.64，请从 GitHub Releases 手动安装首个支持应用内更新的版本。安装后即可在应用内检查后续更新。

## 主要功能

- 查看**提交历史**、追溯文件改动，并在分支面板中切换分支、合并或变基。
- 用**变更列表**组织改动，支持部分提交、提交签名、贮藏和搁置。
- 在**内置编辑器**中查看差异、修改文件和解决合并冲突，改动会进入变更列表。
- 克隆仓库、管理 **Git 工作树**、使用内置终端，或通过 **SSH** 打开远程仓库。

## 从源码运行

准备 Node.js 22（22.22.2 或更新的 22.x 版本）、pnpm 11、Rust 1.100 和 [Tauri 系统依赖](https://v2.tauri.app/start/prerequisites/)。

```bash
git clone https://github.com/chenyuntaot/open-merge.git
cd open-merge
pnpm install
pnpm tauri dev
```

## 来源与许可

OpenMerge 基于 [OpenIDEA](https://github.com/l0ng-ai/openidea)，产品设计参考 [Rebased](https://github.com/detachhead/rebased)。

[Apache 2.0](LICENSE)。第三方素材见 [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md)。

与 JetBrains 无关。IntelliJ IDEA 是 JetBrains s.r.o. 的商标。
