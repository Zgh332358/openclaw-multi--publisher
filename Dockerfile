FROM node:20-alpine AS builder

WORKDIR /app

# 复制依赖文件
COPY package*.json ./
RUN npm ci --only=production

# 复制源码
COPY . .

# 构建 TypeScript
RUN npm run build

# 生产镜像
FROM node:20-alpine

WORKDIR /app

# 从 builder 复制依赖和编译结果
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./

# 复制配置文件（会通过 volume 覆盖）
COPY config.example.json ./config.example.json

# 创建日志目录
RUN mkdir -p logs

EXPOSE 3000

CMD ["node", "dist/index.js", "--help"]
