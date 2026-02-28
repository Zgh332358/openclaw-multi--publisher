# OpenClaw 多平台发布 Skill

将技术文章自动发布到知乎、小红书、微信公众号等平台。

## ✨ 功能

- 统一 Markdown 输入，自动适配各平台格式
- 支持图片上传与转换
- 自动处理各平台 API 限制（长度、频率）
- 提供完整排障指南

## 📦 支持平台

- ✅ 知乎（专栏文章）
- ✅ 小红书（笔记）
- ✅ 微信公众号（草稿）

## 🚀 快速开始

### 1. 克隆并安装

```bash
git clone https://github.com/yourusername/openclaw-multi-publisher.git
cd openclaw-multi-publisher
npm install
npm run build
```

### 2. 配置平台凭据

复制 `config.example.json` 为 `config.json` 并根据需要编辑：

#### Option A: API 方式（知乎、微信）
```json
{
  "zhihu": {
    "apiKey": "your_zhihu_api_key",
    "columnId": "your_column_id"
  },
  "wechat": {
    "appId": "your_wechat_app_id",
    "appSecret": "your_wechat_app_secret"
  }
}
```

#### Option B: Browser Automation（小红书）
```json
{
  "xiaohongshu": {
    "useBrowser": true
  }
}
```
> 首次使用需先安装 `agent-browser`: `agent-browser install`

### 3. 运行示例

```bash
# 预览（不实际发布）
npm start publish --input examples/demo-content.md --platforms all --dryRun

# 发布到所有配置的平台
npm start publish --input examples/demo-content.md --platforms all

# 只发布到小红书（浏览器模式）
npm start publish --input examples/demo-content.md --platforms xiaohongshu
```

### 4. Docker 部署（可选）

```bash
# 构建镜像
docker build -t multi-publisher .

# 运行（需挂载 config.json 和 content 目录）
docker run --rm -v $(pwd)/config.json:/app/config.json -v $(pwd)/content:/app/content multi-publisher
```

## 🏗️ 项目结构

```
openclaw-multi-publisher/
├── src/
│   ├── index.ts          # 主入口
│   ├── platforms/        # 各平台实现
│   │   ├── zhihu.ts
│   │   ├── xiaohongshu.ts
│   │   └── wechat.ts
│   ├── formatters/       # 格式转换
│   │   ├── markdown.ts
│   │   └── html.ts
│   └── utils/
│       ├── image-upload.ts
│       └── rate-limit.ts
├── examples/
│   ├── demo-content.md   # 示例文章
│   └── config.example.json
├── tests/                # 单元测试
├── docker-compose.yml    # 容器化部署
├── SKILL.md              # OpenClaw Skill 描述
└── package.json
```

## 🛠️ 开发

### 本地调试

```bash
npm run dev -- --input your-article.md --platform zhihu
```

### 运行测试

```bash
npm test
```

## 🔑 平台接入指南

### 知乎专栏

1. 访问 [知乎开放平台](https://open.zhihu.com/)
2. 注册开发者账号（个人/企业均可）
3. 创建「专栏文章」应用，获得 `access_token`
4. 在专栏后台获取 `columnId`（URL 中的 ID）
5. 配置中填入：
   ```json
   {
     "zhihu": {
       "apiKey": "YOUR_ACCESS_TOKEN",
       "columnId": "YOUR_COLUMN_ID"
     }
   }
   ```

### 小红书

小红书没有官方公开 API，有两种方式：

#### 方式 A：Cookie API（不稳定）
使用 Web 端模拟请求，但小红书经常改接口，不推荐。

1. 浏览器登录 [小红书](https://www.xiaohongshu.com/)
2. F12 → Application → Cookies → 找到 `session` 值
3. 配置中填入：
   ```json
   {
     "xiaohongshu": {
       "sessionId": "YOUR_SESSION_COOKIE",
       "userId": "YOUR_USER_ID"
     }
   }
   ```
4. **警告**：session 可能过期，且接口可能随时失效

#### 方式 B：Browser Automation（推荐）⭐
使用 `agent-browser` 技能模拟真实用户操作，无需 API，自动处理验证码。

1. 确保 `agent-browser` 已安装：
   ```bash
   agent-browser install
   ```

2. 在配置中设置：
   ```json
   {
     "xiaohongshu": {
       "useBrowser": true
     }
   }
   ```

3. 首次运行时，会打开浏览器窗口，请**手动登录**小红书。
4. 登录完成后，按 Enter 键继续。程序会自动填充内容、上传图片、点击发布。
5. 支持真实图片上传（自动选择文件）

**优势**：
- ✅ 无需逆向 API，随网页改版自动适应
- ✅ 可处理验证码、滑块等安全机制
- ✅ 支持本地上传图片（真实文件选择）
- ✅ 使用你真实的登录状态

### 微信公众号

1. 访问 [微信公众平台](https://mp.weixin.qq.com/)
2. 开发 → 基本配置 → 获取 AppID 和 AppSecret
3. 确保已启用「服务器配置」（IP 白名单）
4. 配置中填入：
   ```json
   {
     "wechat": {
       "appId": "YOUR_APP_ID",
       "appSecret": "YOUR_APP_SECRET"
     }
   }
   ```
5. 发布草稿后，需在管理后台「群发」才能正式推送

---

## 📋 排障指引

### 常见错误

| 错误码 | 原因 | 解决方案 |
|--------|------|----------|
| `ZHIHU_AUTH_FAILED` | API Key 无效 | 检查知乎开放平台应用配置 |
| `XIAOHONGSHU_RATE_LIMIT` | 发布频率超限 | 小红书每日限 5 篇，调整发布间隔 |
| `WECHAT_CONTENT_TOO_LONG` | 微信文章超 60000 字 | 自动截断或分篇发布 |
| `IMAGE_UPLOAD_FAILED` | 图片格式不支持 | 仅支持 JPG/PNG，小于 5MB |

### 调试模式

启用详细日志：

```bash
DEBUG=publisher:* npm start publish ...
```

### 日志查看

日志文件位置：`~/.openclaw/workspace/openclaw-multi-publisher/logs/`

---

## 🔌 OpenClaw Skill 集成

将此目录复制到 `~/.openclaw/skills/` 或通过 ClawHub 安装：

```bash
clawhub install openclaw-multi-publisher
```

然后在 OpenClaw 配置中启用：

```yaml
skills:
  - openclaw-multi-publisher
```

---

## 🤝 贡献

欢迎 PR！请确保：
- 通过 `npm test`
- 添加新平台时同步更新排障文档

## 📄 License

MIT
