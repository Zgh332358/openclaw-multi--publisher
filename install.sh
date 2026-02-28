#!/bin/bash

set -e

echo "🔧 Installing openclaw-multi-publisher..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is required. Install from https://nodejs.org"
  exit 1
fi

# 安装依赖
echo "📦 Installing dependencies..."
npm install

# 构建
echo "🔨 Building..."
npm run build

# 复制配置文件
if [ ! -f "config.json" ]; then
  echo "📝 Creating config.json from example..."
  cp config.example.json config.json
  echo "⚠️  Please edit config.json and add your API credentials."
else
  echo "✅ config.json exists, skipping."
fi

echo "✅ Installation complete!"
echo ""
echo "Next steps:"
echo "1. Edit config.json with your platform credentials"
echo "2. Prepare your article Markdown (see examples/demo-content.md)"
echo "3. Run: npm start publish -i examples/demo-content.md --platforms all"
echo ""
echo "For help: npm start --help"
