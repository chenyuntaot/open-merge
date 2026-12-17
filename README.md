<p align="center">
  <img src="src/assets/openmerge-icon.png" alt="OpenMerge" width="128">
</p>

<p align="center">
  <strong>OpenMerge</strong><br>
  受 Rebased 和 Openidea 启发的 Git 客户端。
</p>

打开一个文件夹之后，主区域是 Git 提交记录，下方控制台横跨整行，左侧是提交和项目。分支列表可以从记录左侧展开。

Git 操作沿用 Openidea 里现成的流程：提交、部分提交、变更列表、贮藏、搁置、分支、合并、变基、冲突、追溯、工作树、签名和克隆。编辑器用来查看和修改文件、差异和冲突，改动会进入变更列表。另外有一个终端，也可以通过 SSH 打开远程仓库。

## 从源码运行

需要 Node.js 22、pnpm 和 Rust 1.100。

```bash
pnpm install
pnpm tauri dev
```

## 来源

代码改自 [Openidea](https://github.com/l0ng-ai/openidea)，产品想法参考 [Rebased](https://github.com/detachhead/rebased)。

## 许可

[Apache 2.0](LICENSE)。第三方素材见 [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md)。

与 JetBrains 无关。IntelliJ IDEA 是 JetBrains s.r.o. 的商标。
