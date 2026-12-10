# Folio Reader（模块化酒馆极简阅读器扩展）

## 目录结构
- `manifest.json`：扩展配置
- `index.js`：入口加载器 + 扩展面板「一键更新插件」按钮
- `modules/`：8 个独立模块，改哪里就只替换对应的单个文件
  - `01-core.js`：核心样式、主题、图标、标注
  - `02-chat.js`：正文渲染、滚动、编辑弹窗
  - `03-font.js`：字体管理
  - `04-hud.js`：顶栏、底栏、设置菜单
  - `05-music.js`：音乐播放器
  - `06-txt.js`：TXT 阅读与摘抄
  - `07-shelf.js`：角色卡书架
  - `08-sidebar.js`：侧边栏

## 首次安装
1. 解压后，把根目录里的 `manifest.json`、`index.js`、`README.md` 和整个 `modules` 文件夹上传到你的 GitHub 公开仓库。
2. 在酒馆打开 **扩展 → 安装扩展**，贴上仓库链接安装。
3. 刷新后，去酒馆助手里关闭或删除原来的 8 个旧脚本。

## 以后局部更新
改了哪个模块，就只去 GitHub 的 `modules/` 文件夹里覆盖那一个 `.js` 文件，然后在酒馆 **扩展 → Folio Reader → 点「一键更新插件」** 即可。
