#!/bin/sh
set -e

# 数据目录（默认 /app/data，可通过 DATA_DIR 覆盖）
DATA_DIR="${DATA_DIR:-/app/data}"
UPLOAD_DIR="${UPLOAD_DIR:-$DATA_DIR/uploads}"
export DATA_DIR UPLOAD_DIR

mkdir -p "$DATA_DIR" "$UPLOAD_DIR"

# Docker 中默认使用绝对路径数据库文件
DATABASE_URL="${DATABASE_URL:-file:$DATA_DIR/labhub.db}"
export DATABASE_URL

echo "[labhub] 同步数据库结构: $DATABASE_URL"
npx prisma db push --skip-generate

echo "[labhub] 启动服务..."
exec node server/index.js
