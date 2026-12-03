import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** 项目根目录 */
export const ROOT = path.resolve(__dirname, '..');

/** 数据目录：开发为 ./data，容器内为 /app/data */
export const DATA_DIR = path.resolve(ROOT, process.env.DATA_DIR || 'data');

/** Wiki 图片目录 */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(DATA_DIR, 'uploads'));

/** 内部平台前端构建产物（挂载在 /hub） */
export const CLIENT_DIST = path.join(ROOT, 'client', 'dist');

/** 实验室官网静态页面（挂载在网站根路径 /） */
export const SITE_DIR = path.join(ROOT, 'site');

const DEV_SECRET = 'labhub-dev-secret-change-me';

/** JWT 密钥：生产环境必须显式配置，避免使用公开的默认值 */
export const JWT_SECRET = (() => {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('生产环境必须配置 JWT_SECRET（不能留空或使用默认值）');
  }
  return DEV_SECRET;
})();

/** 登录态 Cookie 名称 */
export const AUTH_COOKIE = 'labhub_token';

const toMb = (value, fallbackMb) => {
  const n = Number(value);
  return (Number.isFinite(n) && n > 0 ? Math.floor(n) : fallbackMb) * 1024 * 1024;
};

/** 单张图片上限，默认 50MB */
export const UPLOAD_MAX_BYTES = toMb(process.env.UPLOAD_MAX_MB, 50);

/** 每个用户每日上传总量上限，默认 500MB */
export const UPLOAD_DAILY_BYTES = toMb(process.env.UPLOAD_DAILY_MB, 500);

export const INVITE_CODE = (process.env.LAB_INVITE_CODE || '').trim();

export const INIT_ADMIN_PASSWORD = process.env.INIT_ADMIN_PASSWORD || 'admin123456';

/** 首页「群晖 Drive 数据盘」快捷入口地址（仅在数据库为空、初始化示例数据时写入） */
export const NAS_DRIVE_URL = (process.env.NAS_DRIVE_URL || 'https://drive.lab.local').trim();

export const PORT = Number(process.env.PORT || 3000);

const toPosix = (p) => p.replace(/\\/g, '/');

/**
 * 统一解析 SQLite 路径：
 * - 未配置时使用 $DATA_DIR/labhub.db
 * - 相对路径统一按项目根目录解析（避免 Prisma 相对 schema 目录造成的歧义）
 * - 绝对路径原样使用（Docker 中为 /app/data/labhub.db）
 */
export const DATABASE_URL = (() => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const raw = (process.env.DATABASE_URL || '').trim();
  if (!raw) return `file:${toPosix(path.join(DATA_DIR, 'labhub.db'))}`;
  const matched = /^file:(.+)$/.exec(raw);
  if (!matched) return raw;
  const filePath = matched[1];
  if (path.isAbsolute(filePath)) return `file:${toPosix(filePath)}`;
  return `file:${toPosix(path.resolve(ROOT, filePath))}`;
})();

// Prisma Client 在实例化时读取该变量
process.env.DATABASE_URL = DATABASE_URL;
