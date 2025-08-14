const fs = require('fs');
const path = require('path');

// 创建发布目录
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir);
}

// 复制必要文件到发布目录
const filesToCopy = ['main.js', 'manifest.json'];
filesToCopy.forEach(file => {
  const srcPath = path.join(__dirname, file);
  const destPath = path.join(distDir, file);
  
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied ${file} to dist directory`);
  } else {
    console.error(`File ${file} not found`);
  }
});

console.log('Plugin build completed. Files in dist directory can be used for installation.');