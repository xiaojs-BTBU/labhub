# ---------- 阶段 1：构建前端 ----------
FROM node:22-alpine AS client-build

WORKDIR /app/client

COPY client/package*.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# ---------- 阶段 2：运行时（后端 + 静态文件） ----------
FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production

# Prisma 在 alpine 下依赖 openssl
RUN apk add --no-cache openssl

COPY package*.json ./
# 先拷贝 schema：postinstall 的 prisma generate 需要读取它
COPY prisma ./prisma
RUN npm ci --omit=dev

COPY server ./server
COPY site ./site
COPY scripts ./scripts
COPY --from=client-build /app/client/dist ./client/dist

COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

EXPOSE 3000

CMD ["./docker-entrypoint.sh"]
