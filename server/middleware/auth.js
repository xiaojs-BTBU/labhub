import jwt from 'jsonwebtoken';
import { AUTH_COOKIE, JWT_SECRET } from '../config.js';
import { prisma } from '../lib/prisma.js';

export const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  identity: true,
  grade: true,
  researchFocus: true,
  createdAt: true,
};

const authUserSelect = { ...safeUserSelect, tokenVersion: true };

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function readCookie(req, name) {
  const raw = req.headers.cookie;
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    if (part.slice(0, index).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

/** 写入 httpOnly 登录 Cookie（SameSite=Lax，HTTPS 下自动加 Secure） */
export function setAuthCookie(req, res, token) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure,
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, { path: '/' });
}

export function signToken(user) {
  return jwt.sign({ id: user.id, tv: user.tokenVersion || 0 }, JWT_SECRET, { expiresIn: '7d' });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : null;
  const token = bearer || readCookie(req, AUTH_COOKIE);
  if (!token) return res.status(401).json({ error: '请先登录' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    prisma.user
      .findUnique({ where: { id: payload.id }, select: authUserSelect })
      .then((user) => {
        if (!user) return res.status(401).json({ error: '账号不存在或已被删除' });
        // 修改密码会递增 tokenVersion，使旧登录态立即失效
        if ((payload.tv || 0) !== user.tokenVersion) {
          return res.status(401).json({ error: '登录状态已失效，请重新登录' });
        }
        const { tokenVersion: _tv, ...safe } = user;
        req.user = safe;
        next();
      })
      .catch(next);
  } catch {
    return res.status(401).json({ error: '登录状态已失效，请重新登录' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'ADMIN') return res.status(403).json({ error: '仅管理员可执行该操作' });
  next();
}

/** 包装 async 路由，统一交给错误处理中间件 */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
