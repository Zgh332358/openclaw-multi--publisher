---
title: "OpenClaw 101：从零开始构建你的 AI 助手"
tags: ["OpenClaw", "StepFun", "AI"]
date: 2025-02-28
---

# OpenClaw 101：从零开始构建你的 AI 助手

## 简介

OpenClaw 是一个开源的 AI 助手框架，让你能在任何平台上运行自己的智能助理。

## 为什么选择 OpenClaw？

- ✅ 跨平台支持（WhatsApp、Telegram、Web 等）
- ✅ 模块化的 Skills 系统
- ✅ 支持 StepFun、OpenAI 等多种模型
- ✅ 本地优先，保护隐私

## 快速体验

```bash
# 1. 安装 OpenClaw
npm install -g openclaw

# 2. 初始化配置
openclaw init

# 3. 启动网关
openclaw gateway start

# 4. 创建第一个 agent
openclaw agent create my-assistant
```

## StepFun 模型集成

OpenClaw 对 StepFun 模型提供原生支持：

```yaml
# config.yaml
models:
  - name: step-3.5-max
    provider: stepfun
    apiKey: ${STEPFUN_API_KEY}
```

## 常见问题

### Q: 网关无法启动？

A: 检查端口占用，确保 8080 端口空闲。

### Q: 消息收不到？

A: 确认 Channel 配置正确，且已配对。

---

## 总结

OpenClaw 让你轻松构建个性化 AI 助手。开始你的旅程吧！
