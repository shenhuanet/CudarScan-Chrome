# CudarScan - Chrome Extension

![CudarScan Logo](icons/icon128.png)

## 项目简介

CudarScan 是一款功能强大的 Chrome 浏览器扩展程序，专为快速、便捷地扫描和识别网页上的二维码和条形码而设计。它利用先进的 `@zxing/library` 库，为用户提供高效且准确的扫描体验。无论是识别产品信息、访问链接还是获取其他编码数据，CudarScan 都能助您一臂之力。

## 功能特性

*   **二维码/条形码扫描**: 快速识别网页上的各种二维码和条形码。
*   **右键菜单集成**: 方便地通过右键菜单对网页内容进行扫描。
*   **通知功能**: 扫描结果将通过浏览器通知及时告知用户。
*   **弹出窗口**: 提供直观的用户界面，方便进行操作和查看信息。
*   **后台服务**: 确保扩展程序在后台稳定运行，提供持续的服务。
*   **内容脚本**: 深度集成到网页中，实现无缝的扫描体验。

## 功能演示

**通过右键菜单快速扫描:**
![Right-click scan demonstration](screenshots/scan.png)

**简洁的弹出界面:**
![Popup interface](screenshots/popup.png)

## 安装指南

### 从源代码安装 (开发者模式)

如果您希望从源代码安装 CudarScan，请按照以下步骤操作：

1.  **克隆仓库**:
    ```bash
    git clone https://github.com/shenhuanet/CudarScan-Chrome.git
    cd CudarScan-Chrome
    ```

2.  **安装依赖**:
    确保您已安装 Node.js 和 npm。然后运行以下命令安装项目依赖：
    ```bash
    npm install
    ```

3.  **构建项目**:
    运行构建命令以生成扩展程序文件：
    ```bash
    npm run build
    ```
    构建成功后，您将在 `dist` 目录下找到生成的文件。

4.  **在 Chrome 浏览器中加载扩展程序**:
    *   打开 Chrome 浏览器，并在地址栏输入 `chrome://extensions`，然后按回车键。
    *   打开右上角的“**开发者模式**”开关。
    *   点击“**加载已解压的扩展程序**”按钮。
    *   选择您项目目录下的 `dist` 文件夹。
    *   CudarScan 扩展程序现在应该已经成功加载并显示在您的扩展程序列表中。

## 使用说明

1.  **激活扩展**: 安装完成后，CudarScan 图标将出现在 Chrome 浏览器的工具栏中。
2.  **扫描网页内容**:
    *   **右键菜单**: 在任何包含二维码或条形码的网页上，右键点击图片或页面空白处，会出现“使用 CudarScan 扫描”选项。
    *   **点击扩展图标**: 点击工具栏中的 CudarScan 图标，将打开一个弹出窗口，您可以在其中进行扫描操作或查看相关信息。
3.  **查看扫描结果**: 扫描成功后，结果将通过浏览器通知显示，或在扩展程序的弹出窗口中展示。

## 开源许可

本项目遵循 Apache 2.0 开源许可协议。详情请参阅 [LICENSE](LICENSE) 文件。

## GitHub 仓库

您可以在 GitHub 上找到本项目的源代码：
[https://github.com/shenhuanet/CudarScan-Chrome](https://github.com/shenhuanet/CudarScan-Chrome)

---
