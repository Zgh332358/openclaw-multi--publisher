# 贡献指南

感谢考虑为 `openclaw-multi-publisher` 做贡献！

## 📦 开发环境

```bash
git clone <your-fork>
cd openclaw-multi-publisher
npm install
cp config.example.json config.json
# 编辑 config.json 填入测试凭证
npm run build
npm test
```

## 🔧 开发流程

1. **创建特性分支**
   ```bash
   git checkout -b feature/amazing-feature
   ```

2. **编写代码**
   - 遵循 TypeScript 规范（严格模式）
   - 添加单元测试（`tests/` 目录）
   - 更新 README 和排障文档

3. **本地验证**
   ```bash
   npm run lint   # 如果有 lint 配置
   npm test
   npm run build
   ```

4. **提交 PR**
   - 清晰描述问题和解决方案
   - 关联相关 Issue
   - 确保 CI 通过（如果有）

## 📐 代码风格

- 使用 2 空格缩进
- 类型优先，任何公开函数需有类型注解
- 错误处理：使用自定义 `PublishError` 包含 `code` 和 `hint`
- 日志：使用 `logger.info/warn/error`

## 🧪 测试规范

- 每个 platform adapter 需有对应测试
- mock API 响应，避免真实调用
- 覆盖成功和失败场景

示例：
```typescript
describe('ZhihuAdapter', () => {
  it('should throw AUTH_FAILED on 401', async () => {
    const adapter = new ZhihuAdapter({ apiKey: 'bad', columnId: '123' });
    await expect(adapter.publish(mockContent)).rejects.toMatchObject({
      code: 'ZHIHU_AUTH_FAILED'
    });
  });
});
```

## 🎯 添加新平台

1. 在 `src/platforms/` 创建 `newplatform.ts`
2. 继承 `BaseAdapter`，实现 `publish()`
3. 在 `src/publisher.ts` 的 `adapters` 中注册
4. 更新 `formatters/index.ts` 的 `formatForPlatform()` 分支
5. 更新 `README.md` 和 `TROUBLESHOOTING.md`
6. 添加单元测试

## 📝 许可证

MIT。贡献即表示您同意许可证条款。

---

有问题？开 Issue 讨论！🚀
