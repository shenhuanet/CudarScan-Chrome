const uploadInput = document.getElementById('upload');
const thumbnailImg = document.getElementById('thumbnail');
const resultDiv = document.getElementById('result');
const placeholder = document.getElementById('placeholder');

// Load cached result on popup open
chrome.storage.local.get(['lastDecodeResult'], (data) => {
  if (data.lastDecodeResult) {
    resultDiv.className = 'success';
    resultDiv.innerHTML = `
      <div class="result-label">✅ 解析成功 (缓存)</div>
      <div class="result-content">${escapeHtml(data.lastDecodeResult)}</div>
    `;
  }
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
    
    // 清空之前的结果并重置样式
    resultDiv.innerHTML = '';
    resultDiv.className = '';

    // Send image data to background script for decoding
    chrome.runtime.sendMessage({ type: 'decode-image', imageDataUrl: e.target.result });
  };
  reader.readAsDataURL(file);
});

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'decode-result') {
    if (message.data) {
      resultDiv.className = 'success';
      resultDiv.innerHTML = `
        <div class="result-label">✅ 解析成功</div>
        <div class="result-content">${escapeHtml(message.data)}</div>
      `;
    } else {
      resultDiv.className = 'error';
      resultDiv.innerHTML = `
        <div class="result-label">❌ 解析失败</div>
        <div class="result-content">未检测到条码或二维码</div>
      `;
    }
  }
});

// HTML 转义函数，防止 XSS 攻击
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
