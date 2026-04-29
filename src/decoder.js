// 导入 ZXing 库
import {
    BarcodeFormat,
    RGBLuminanceSource,
    BinaryBitmap,
    HybridBinarizer,
    MultiFormatReader,
    DecodeHintType,
} from '@zxing/library';

/**
 * 将BarcodeFormat枚举值映射为字符串格式名称
 * @param format BarcodeFormat枚举值
 * @returns 格式名称字符串
 */
function mapBarcodeFormat(format) {
    const formatMap = {
        [BarcodeFormat.QR_CODE]: 'QR_CODE',
        [BarcodeFormat.CODE_128]: 'CODE_128',
        [BarcodeFormat.EAN_13]: 'EAN_13',
        [BarcodeFormat.EAN_8]: 'EAN_8',
        [BarcodeFormat.CODE_39]: 'CODE_39',
        [BarcodeFormat.CODE_93]: 'CODE_93',
        [BarcodeFormat.UPC_A]: 'UPC_A',
        [BarcodeFormat.UPC_E]: 'UPC_E',
        [BarcodeFormat.DATA_MATRIX]: 'DATA_MATRIX',
        [BarcodeFormat.PDF_417]: 'PDF_417',
        [BarcodeFormat.AZTEC]: 'AZTEC',
        [BarcodeFormat.CODABAR]: 'CODABAR',
        [BarcodeFormat.ITF]: 'ITF',
        [BarcodeFormat.RSS_14]: 'RSS_14',
        [BarcodeFormat.RSS_EXPANDED]: 'RSS_EXPANDED',
        [BarcodeFormat.UPC_EAN_EXTENSION]: 'UPC_EAN_EXTENSION',
        [BarcodeFormat.MAXICODE]: 'MAXICODE'
    };
    return formatMap[format] || 'UNKNOWN';
}

/**
 * 解码base64格式的图片,使用ZXing库识别一维码和二维码
 * @param sourceUrl data:image/png;base64,开头的字符串
 * @returns 解码结果对象 {success, data, format, error}
 */
export async function decode(sourceUrl) {
    console.log('url', sourceUrl);
    try {
        // 1. 将 Base64 转换为 ImageBitmap (Service Worker 支持此 API)
        const response = await fetch(sourceUrl);
        if (!response.ok) throw new Error('图片资源加载失败');
        const blob = await response.blob();
        const imageBitmap = await createImageBitmap(blob);
        // 2. 使用 OffscreenCanvas 获取像素数据
        const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(imageBitmap, 0, 0);
        const imageData = ctx.getImageData(0, 0, imageBitmap.width, imageBitmap.height);
        // 3. 准备 ZXing 解析
        const hints = new Map();
        hints.set(DecodeHintType.TRY_HARDER, true);
        // 4. 创建阅读器并解码
        const reader = new MultiFormatReader();
        reader.setHints(hints);
        // 5. 使用 RGBLuminanceSource 处理原生像素数据
        const len = imageData.data.length / 4;
        const luminances = new Uint8ClampedArray(len);
        for (let i = 0; i < len; i++) {
            // 灰度化公式: 0.299R + 0.587G + 0.114B
            luminances[i] = (
                (imageData.data[i * 4] * 77 +
                    imageData.data[i * 4 + 1] * 150 +
                    imageData.data[i * 4 + 2] * 29) >> 8
            );
        }
        // 6. 创建 RGBLuminanceSource
        const source = new RGBLuminanceSource(luminances, imageBitmap.width, imageBitmap.height);
        const bitmap = new BinaryBitmap(new HybridBinarizer(source));

        const result = reader.decode(bitmap);
        console.log('scan result', result.getText())
        imageBitmap.close();
        return {
            success: true,
            data: result.getText(),
            format: mapBarcodeFormat(result.getBarcodeFormat()),
        };
    } catch (error) {
        if (error.name === 'NotFoundException') {
            return {
                success: false,
                error: '未找到条码/二维码',
            };
        } else {
            console.log('scan error:', error.message)
            return {
                success: false,
                error: '无效元素',
            };
        }
    }
}