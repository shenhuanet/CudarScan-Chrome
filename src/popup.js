const uploadInput = document.getElementById('upload');
const thumbnailImg = document.getElementById('thumbnail');
const placeholder = document.getElementById('placeholder');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

// Load history on popup open
chrome.storage.local.get(['scanHistory'], (data) => {
  renderHistory(data.scanHistory || []);
});

uploadInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    thumbnailImg.src = e.target.result;
    thumbnailImg.classList.add('show');
    placeholder.style.display = 'none';

    // Send image data to background script for decoding
    chrome.runtime.sendMessage({ type: 'decode-image', imageDataUrl: e.target.result });
  };
  reader.readAsDataURL(file);
});

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'decode-result') {
    // Always refresh history when a result comes in (success or failure, though background only adds success)
    chrome.storage.local.get(['scanHistory'], (data) => {
      renderHistory(data.scanHistory || []);
    });
    
    if (!message.data) {
      alert('❌ 解析失败: 未检测到条码或二维码');
    }
  }
});

// Clear history
clearHistoryBtn.addEventListener('click', () => {
  if (confirm('确定清空所有扫描记录吗？')) {
    chrome.storage.local.set({ scanHistory: [] }, () => {
      renderHistory([]);
    });
  }
});

// Render history list
function renderHistory(history) {
  if (!history || history.length === 0) {
    historyList.innerHTML = '<div class="empty-history">暂无扫描记录</div>';
    return;
  }

  historyList.innerHTML = '';
  history.forEach((item) => {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.title = '点击复制内容';
    
    const time = new Date(item.timestamp).toLocaleString();
    
    historyItem.innerHTML = `
      <div class="history-item-content">${escapeHtml(item.content)}</div>
      <div class="history-item-time">${time}</div>
    `;
    
    historyItem.addEventListener('click', () => {
      copyToClipboard(item.content);
      showCopyFeedback(historyItem);
    });
    
    historyList.appendChild(historyItem);
  });
}

// Copy to clipboard
function copyToClipboard(text) {
  const el = document.createElement('textarea');
  el.value = text;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  document.body.removeChild(el);
}

// Show copy feedback
function showCopyFeedback(element) {
  const originalBg = element.style.background;
  element.style.background = '#e6fffa';
  const timeDiv = element.querySelector('.history-item-time');
  const originalTime = timeDiv.textContent;
  timeDiv.textContent = '📋 已复制到剪贴板';
  timeDiv.style.color = '#38a169';
  
  setTimeout(() => {
    element.style.background = originalBg;
    timeDiv.textContent = originalTime;
    timeDiv.style.color = '#999';
  }, 1500);
}

// HTML 转义函数，防止 XSS 攻击
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
