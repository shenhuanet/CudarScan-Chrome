# CudarScan - Chrome 扩展构建说明

## 项目结构

```
CudarScan/
├── src/                    # 源代码目录
│   ├── background.js      # Service Worker 入口文件（后台脚本）
│   ├── content.js         # 内容脚本（注入到网页中）
│   ├── decoder.js         # 二维码/条形码解码模块（ZXing库封装）
│   ├── popup.html         # 扩展弹窗页面（HTML）
│   └── popup.js           # 扩展弹窗页面逻辑（JavaScript）
├── dist/                   # 构建输出目录（自动生成）
├── icons/                  # 扩展图标资源（16px, 48px, 128px）
├── manifest.json          # Chrome扩展配置文件（Manifest V3）
├── package.json           # Node.js 依赖配置和脚本命令
├── vite.config.js         # Vite 构建工具配置文件
├── .gitignore             # Git 版本控制忽略文件配置
└── BUILD.md               # 本构建说明文档
```

## 安装依赖

在项目根目录下运行：

```bash
npm install
```

这将安装 Vite 和 @zxing/library 依赖。

## 构建项目

### 生产构建

```bash
npm run build
```

构建完成后，所有文件将输出到 `dist/` 目录。

### 开发模式（监听文件变化）

```bash
npm run dev
```

## 加载扩展到 Chrome

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择 `dist/` 目录

## 技术说明

- **打包工具**: Vite 5.x（快速现代化的前端构建工具）
- **条码识别库**: @zxing/library（ZXing 的 JavaScript 实现）
- **模块系统**: ES Modules（原生 JavaScript 模块）
- **扩展规范**: Chrome Extension Manifest V3
- **后台机制**: Service Worker（替代传统的 background page）

## 工作原理

1. **构建流程**:
   - Vite 将 `src/` 目录下的所有源代码打包成优化的 JavaScript 文件
   - 自动处理 `@zxing/library` 等第三方依赖的导入和打包
   - 构建后自动复制 `manifest.json` 和 `icons/` 到 `dist/` 目录

2. **扩展架构**:
   - **background.js**: Service Worker，处理后台任务和消息通信（Manifest V3）
   - **content.js**: 内容脚本，注入到网页中捕获图像数据并进行条码识别
   - **decoder.js**: 解码模块，封装 ZXing 库提供条码/二维码识别功能
   - **popup.html/js**: 用户交互界面，显示识别结果和操作控制

## 注意事项

- 不要直接修改 `dist/` 目录中的文件，它们会在每次构建时被覆盖
- 所有源代码修改应在 `src/` 目录中进行
- 确保在加载扩展前已完成构建
