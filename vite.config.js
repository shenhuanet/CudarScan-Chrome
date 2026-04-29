import { defineConfig } from 'vite';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';

// 简单的文件复制插件
function copyStaticFiles() {
  return {
    name: 'copy-static-files',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist');
      const sourceDir = __dirname;
      
      // 需要复制的文件和目录（支持自定义目标路径）
      const itemsToCopy = [
        { src: 'manifest.json', dest: 'manifest.json' },
        { src: 'icons', dest: 'icons' },
        { src: 'src/popup.html', dest: 'popup.html' },
        { src: 'src/popup.js', dest: 'popup.js' }
      ];
      
      itemsToCopy.forEach(item => {
        const sourcePath = resolve(sourceDir, item.src);
        const destPath = resolve(distDir, item.dest);

        if (existsSync(sourcePath)) {
          const stat = statSync(sourcePath);
          
          if (stat.isDirectory()) {
            // 递归复制目录
            copyDirectory(sourcePath, destPath);
          } else {
            // 复制文件
            copyFileSync(sourcePath, destPath);
            console.log(`Copied: ${item.src} -> ${item.dest}`);
          }
        }
      });
    }
  };
}

function copyDirectory(src, dest) {
  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }
  
  const entries = readdirSync(src, { withFileTypes: true });
  
  entries.forEach(entry => {
    const srcPath = resolve(src, entry.name);
    const destPath = resolve(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  });
}

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        background: resolve(__dirname, 'src/background.js'),
        content: resolve(__dirname, 'src/content.js'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  plugins: [copyStaticFiles()],
});
