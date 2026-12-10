# Folio Reader（酒馆极简阅读器扩展）

将 8 个模块整合为单个 SillyTavern / TauriTavern 第三方扩展，支持在扩展面板内**一键更新**，不再需要逐个导入酒馆助手脚本。

## 首次安装（3 步）

1. 在 GitHub 新建一个公开仓库（例如 `folio-reader`），把压缩包解压后的 **`manifest.json`**、**`index.js`**、**`README.md`** 直接上传到仓库根目录。
2. 打开酒馆 → 顶部 **扩展（Extensions）** → **安装扩展（Install extension）** → 粘贴你的 GitHub 仓库链接并安装。
3. **重要**：安装并刷新后，去酒馆助手里**关闭或删除原来的 8 个旧脚本**，避免重复加载冲突。

## 以后怎么一键更新

1. 拿到新版 `index.js` 后，去你的 GitHub 仓库里直接覆盖上传 `index.js`（或同时更新 `manifest.json`）。
2. 在酒馆里打开 **扩展 → Folio Reader → 点击「一键更新插件」**，拉取完成后会自动刷新生效。
