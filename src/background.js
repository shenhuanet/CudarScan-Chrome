// 导入解码函数
import {decode} from './decoder.js';

/**
 * 创建右键菜单
 */
function createContextMenu() {
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({
            id: 'cudar-scan',
            title: 'Cudar-Scan',
            contexts: ['all']
        }, () => {
            if (chrome.runtime.lastError) {
                console.error('创建右键菜单失败:', chrome.runtime.lastError);
            } else {
                console.log('右键菜单创建成功');
            }
        });
    });
}

/**
 * 扩展安装时初始化
 */
chrome.runtime.onInstalled.addListener(() => {
    console.log('Cudar-Scan 扩展已安装');
    createContextMenu();
});

/**
 * 扩展启动时初始化
 */
chrome.runtime.onStartup.addListener(() => {
    console.log('Cudar-Scan 扩展已启动');
    createContextMenu();
});

/**
 * 将扫描结果添加到历史记录
 */
async function addToHistory(data) {
    if (!data) return;
    
    const { scanHistory = [] } = await chrome.storage.local.get(['scanHistory']);
    
    const newItem = {
        content: data,
        timestamp: new Date().toISOString()
    };
    
    // 始终添加新记录到顶部，并只保留最近5条
    const newHistory = [newItem, ...scanHistory].slice(0, 5); 
    await chrome.storage.local.set({ scanHistory: newHistory });
}

/**
 * 处理右键菜单点击事件
 * Requirements: 2.1, 2.2
 */
async function handleContextMenuClick(info, tab) {
    if (info.menuItemId !== 'cudar-scan') {
        return;
    }
    let result;
    try {
        // 处理图片类型
        if (info.mediaType === 'image') {
            console.log('handle image', info.srcUrl)
            result = await decode(info.srcUrl);
        } else if (tab && tab.id) {
            console.log('handle svg')
            const response = await chrome.tabs.sendMessage(tab.id, {action: 'getSelectedElement'});
            if (response && response.success) {
                result = await decode(response.base64);
            } else {
                result = {
                    success: false,
                    error: response?.error || '无法获取选中元素'
                };
            }
        }
    } catch (e) {
        result = {success: false, error: e.message};
    }
    if (result) {
        showResult(result);
        if (result.success) {
            await addToHistory(result.data);
            chrome.tabs.sendMessage(tab.id, {action: 'showResult', result: result});
        }
    }
}

/**
 * 显示解码结果
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */
function showResult(result) {
    if (result.success) {
        // 成功时显示data和format信息
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: '扫描成功',
            message: `数据: ${result.data}\n格式: ${result.format}`,
            priority: 2
        });
    } else {
        // 失败时显示error信息
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: '扫描失败',
            message: result.error || '未知错误',
            priority: 2
        });
    }
}

/**
 * 注册右键菜单点击监听器
 */
chrome.contextMenus.onClicked.addListener(handleContextMenuClick);

/**
 * Listen for messages from the popup.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'decode-image') {
    (async () => {
      const result = await decode(message.imageDataUrl);
      // Cache the result and add to history
      if (result.success) {
        await addToHistory(result.data);
      }
      // Send result back to the popup
      chrome.runtime.sendMessage({ type: 'decode-result', data: result.data });
    })();
    // Return true to indicate that we will send a response asynchronously.
    return true;
  }
});
