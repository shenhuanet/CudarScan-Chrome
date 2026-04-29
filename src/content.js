/**
 * Content Script - 处理页面元素截图
 * 用于将选中的DOM元素转换为base64图片
 */

/**
 * 将SVG元素转换为PNG格式的base64图片
 * @param svgElement SVG元素
 * @returns PNG格式的Base64字符串
 */
async function svgToBase64(svgElement) {
    // 克隆SVG元素以避免修改原始元素
    const clonedSvg = svgElement.cloneNode(true);

    // 获取SVG的尺寸
    const rect = svgElement.getBoundingClientRect();
    const width = rect.width || svgElement.getAttribute('width') || 300;
    const height = rect.height || svgElement.getAttribute('height') || 150;

    // 设置必要的属性
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clonedSvg.setAttribute('width', width);
    clonedSvg.setAttribute('height', height);

    // 序列化SVG
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clonedSvg);

    // 创建Image对象加载SVG
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            // 创建canvas并绘制SVG
            const canvas = document.createElement('canvas');
            canvas.width = width * window.devicePixelRatio;
            canvas.height = height * window.devicePixelRatio;
            const ctx = canvas.getContext('2d');

            if (!ctx) {
                reject(new Error('无法获取Canvas上下文'));
                return;
            }

            // 缩放以适应设备像素比
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
            ctx.drawImage(img, 0, 0, width, height);

            // 转换为PNG格式的base64
            const pngBase64 = canvas.toDataURL('image/png');
            resolve(pngBase64);
        };

        img.onerror = () => {
            reject(new Error('SVG图片加载失败'));
        };

        // 将SVG字符串转换为data URL
        const svgBase64 = btoa(unescape(encodeURIComponent(svgString)));
        img.src = `data:image/svg+xml;base64,${svgBase64}`;
    });
}

/**
 * 使用html2canvas将DOM元素转换为base64图片
 * @param element DOM元素
 * @returns Base64字符串
 */
async function elementToBase64(element) {
    // 创建canvas
    const rect = element.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // 处理SVG相关元素（包括 svg、rect、g 等）
    const tagName = element.tagName.toLowerCase();
    if (tagName === 'svg') {
        return svgToBase64(element);
    }

    // 如果是 rect 或 g 标签，向上查找父级 svg
    if (tagName === 'rect' || tagName === 'g') {
        let parentSvg = element.closest('svg');
        if (parentSvg) {
            return svgToBase64(parentSvg);
        }
    }

    // 处理Canvas元素
    if (element.tagName.toLowerCase() === 'canvas') {
        return element.toDataURL('image/png');
    }

    return null;
}

/**
 * 获取鼠标选中的元素
 * @returns 选中的元素或null
 */
function getSelectedElement() {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        let element = range.commonAncestorContainer;

        // 如果是文本节点，获取其父元素
        if (element.nodeType === Node.TEXT_NODE) {
            element = element.parentElement;
        }

        return element;
    }
    return null;
}

function createResultPopup(result) {
    // 1. 如果已存在旧弹窗则移除
    const oldPopup = document.getElementById('zxing-result-popup');
    if (oldPopup) oldPopup.remove();

    // 2. 判断是否为 URL
    const isUrl = /^(http|https):\/\/[^ "]+$/.test(result.data);
    const displayContent = isUrl
        ? `<a href="${result.data}" target="_blank" style="color: #1a73e8; word-break: break-all;">${result.data}</a>`
        : `<span style="word-break: break-all;">${result.data}</span>`;

    // 3. 创建容器
    const container = document.createElement('div');
    container.id = 'zxing-result-popup';

    // 4. 编写 innerHTML (加入了一些基础样式)
    container.innerHTML = `
    <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
     width: 300px; background: white; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 999999; padding: 16px; border-radius: 8px; font-family: sans-serif;
       border: 1px solid #eee;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <strong style="font-size: 14px; color: #555;">扫描结果</strong>
        <button id="close-popup" style="background: none; border: none; cursor: pointer; font-size: 18px;">&times;</button>
      </div>
      
      <div style="display: inline-flex; align-items: center; gap: 6px; background: #f0f4f9; padding: 6px 12px;
       border-radius: 40px; font-size: 12px; font-weight: 500; color: #1a5bbf; margin-bottom: 16px;">
                ${result.format}
            </div>
      
      <div style="background: #f8fafd; border-radius: 18px; padding: 14px 16px; margin-bottom: 24px; border: 1px solid #eef2f8;">
                <div style="font-size: 13px; line-height: 1.5; word-break: break-all; overflow-wrap: break-word; color: #1f2a48;
                 font-family: 'SF Mono', 'JetBrains Mono', monospace; font-weight: 450;">
                    ${displayContent}
                </div>
            </div>
      
      <button id="close-btn" style="width: 100%; background: #1a73e8; color: white; border: none; 
                                   padding: 8px; border-radius: 4px; cursor: pointer; font-size: 13px;">
        关闭
      </button>
    </div>
  `;

    document.body.appendChild(container);

    // 5. 事件绑定：关闭
    document.getElementById('close-popup').onclick = () => container.remove();

    // 6. 事件绑定：关闭
    document.getElementById('close-btn').onclick = () => container.remove();
}

/**
 * 获取右键点击位置的元素
 * 通过监听contextmenu事件记录最后点击的元素
 */
let lastContextMenuElement = null;

document.addEventListener('contextmenu', (event) => {
    lastContextMenuElement = event.target;
}, true);

/**
 * 监听来自background的消息
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSelectedElement') {
        const element = lastContextMenuElement || getSelectedElement();
        if (!element) {
            sendResponse({success: false, error: '未找到选中元素'});
            return true;
        }
        elementToBase64(element).then(base64 => {
            if (base64) {
                sendResponse({
                    success: true,
                    base64: base64,
                    tagName: element.tagName.toLowerCase()
                });
            } else {
                sendResponse({
                    success: false,
                    error: '无效元素'
                });
            }
        }).catch(error => {
            sendResponse({
                success: false,
                error: error.message || '获取元素失败'
            });
        });
        return true;
    }
    if (request.action === 'showResult') {
        createResultPopup(request.result);
    }
});
