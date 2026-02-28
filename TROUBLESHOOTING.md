# 排障指南

本文件记录各平台的常见问题及解决方案。

## 📋 通用排查步骤

1. **确认 API 凭证有效**
   - 登录对应平台开发者中心，检查 token/secret 是否过期
   - 确保账号有发布权限（专栏作者、小红书专业号、微信公众号管理员）

2. **检查网络连通性**
   ```bash
   curl -I https://api.zhihu.com
   curl -I https://www.xiaohongshu.com
   curl -I https://api.weixin.qq.com
   ```

3. **开启调试日志**
   ```bash
   DEBUG=publisher:* npm run publish -i article.md
   ```

4. **查看日志文件**：`logs/` 目录

---

## 🎯 知乎

### ZHIHU_AUTH_FAILED
- **原因**：API Key 无效或无权限
- **解决**：
  1. 访问 [知乎开放平台](https://open.zhihu.com/)
  2. 创建应用 → 获取 `access_token`
  3. 确认应用有「专栏文章」权限
  4. 在配置中填入正确的 `columnId`

### 内容格式问题
- **现象**：API 返回 400，提示内容违规
- **解决**：知乎不支持某些 HTML 标签（如 `<script>`、`<iframe>`）
  - 检查 Markdown 是否包含非法元素
  - 图片必须使用 HTTPS 外链（不支持本地上传，需提前上传图床）

---

## 🎯 小红书

### XIAOHONGSHU_RATE_LIMIT
- **限制**：普通用户每天最多 5 篇笔记
- **解决**：
  - 升级「专业号」可能有更高额度
  - 使用多个账号轮询（需多个 session）
  - 调整发布频率

### XIAOHONGSHU_AUTH_FAILED
- **原因**：`sessionId` 过期
- **解决**（仅 Cookie 模式）：
  1. 浏览器登录小红书（www.xiaohongshu.com）
  2. F12 → Application → Cookies → 找到 `session` 值
  3. 更新 `config.json` 中的 `sessionId`
- **推荐**：切换到 `useBrowser: true` 方式，避免 Cookie 问题

### Browser Automation 问题（useBrowser: true）

#### 浏览器窗口不出现
- **原因**：`agent-browser` 默认 headless=false 但可能仍有问题
- **解决**：
  ```bash
  # 检查 agent-browser 是否安装
  agent-browser --version
  # 重新安装
  agent-browser install --with-deps
  ```

#### 无法找到页面元素
- **原因**：小红书页面结构更新，选择器失效
- **解决**：
  1. 用 `agent-browser snapshot -i` 手动查看当前页面元素
  2. 调整 `xiaohongshu-browser.ts` 中的查找逻辑
  3. 提交 PR 更新技能

#### 图片上传失败
- **原因**：文件路径不存在或格式不支持
- **解决**：
  - 确保图片路径正确（相对路径基于工作目录）
  - 支持格式：JPG、PNG、WebP，< 5MB
  - 检查浏览器弹窗是否被拦截

#### 需要手动输入验证码
- **正常现象**：首次登录或异地登录会触发
- **解决**：在浏览器窗口中手动完成验证，然后继续
- **预防**：保持登录状态，避免频繁切换账号

### 内容过长/图片问题
- **限制**：笔记正文 ≤ 1000 字，图片 ≤ 9 张
- **解决**：
  - `formatForXiaohongshu` 会自动截断
  - 使用浏览器模式可以真实上传图片（无图床依赖）

---

## 🎯 微信公众号

### WECHAT_AUTH_FAILED
- **原因**：`appId`/`appSecret` 错误
- **解决**：
  1. 访问 [微信公众平台](https://mp.weixin.qq.com/)
  2. 开发 → 基本配置 → 获取 AppID 和 AppSecret
  3. 确保已启用「服务器配置」

### WECHAT_CONTENT_TOO_LONG
- **限制**：
  - 标题 ≤ 64 字符
  - 正文 ≤ 60000 字符
  - 摘要 ≤ 54 字符
- **解决**：
  - 提前检查长度（`npm run check-length` 可新增）
  - 自动截断或分篇发布

### 图片上传问题
- **现状**：微信公众号需通过 `media/upload` API 上传图片
- **TODO**：在 `wechat.ts` 中实现图片上传逻辑
- **临时方案**：手动上传封面图，`thumb_media_id` 留空将使用默认

---

## 🐛 Docker 部署问题

### 容器无法启动
- **现象**：`docker-compose up` 报错
- **检查**：
  ```bash
  docker logs openclaw-publisher
  ```
  - 是否缺少 `config.json`？（需通过 volume 挂载）
  - `content/article.md` 是否存在？

### 文件权限
- **问题**：容器内无权限写日志
- **解决**：确保 `./logs` 目录可写
  ```bash
  mkdir -p logs && chmod 755 logs
  ```

---

## 🔧 开发调试

### 运行单元测试
```bash
npm test
```

### 本地 dry-run 预览
```bash
npm run dev -- --input examples/demo-content.md --platforms zhihu --dryRun
```

### 查看 API 原始请求/响应
```bash
DEBUG=publisher:axios npm run publish ...
```

---

## 📞 获取帮助

- GitHub Issues: https://github.com/yourusername/openclaw-multi-publisher/issues
- OpenClaw Discord: https://discord.com/invite/clawd

---

**维护建议**：遇到新问题，先在 TROUBLESHOOTING.md 添加条目，再反馈社区。
