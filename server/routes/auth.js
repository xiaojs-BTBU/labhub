import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { INVITE_CODE } from '../config.js';
import { prisma } from '../lib/prisma.js';
import { ah, clearAuthCookie, requireAuth, safeUserSelect, setAuthCookie, signToken } from '../middleware/auth.js';

const router = Router();

const IDENTITIES = ['导师', '博士生', '硕士生', '本科生', '校友'];

router.post(
  '/login',
  ah(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) return res.status(400).json({ error: '请填写邮箱与密码' });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }

    const { password: _pwd, tokenVersion: _tv, ...safe } = user;
    setAuthCookie(req, res, signToken(user));
    res.json({ user: safe });
  }),
);

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.status(204).end();
});

router.post(
  '/register',
  ah(async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const inviteCode = String(req.body?.inviteCode || '').trim();
    const identity = IDENTITIES.includes(req.body?.identity) ? req.body.identity : '硕士生';
    const grade = String(req.body?.grade || '').trim() || null;

    if (!name || !email || !password) return res.status(400).json({ error: '姓名、邮箱与密码不能为空' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: '邮箱格式不正确' });
    if (password.length < 6) return res.status(400).json({ error: '密码至少 6 位' });
    if (!INVITE_CODE) return res.status(500).json({ error: '服务端未配置实验室邀请码，暂无法注册' });
    if (inviteCode !== INVITE_CODE) return res.status(403).json({ error: '实验室邀请码错误' });

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ error: '该邮箱已注册' });

    const user = await prisma.user.create({
      data: { name, email, password: await bcrypt.hash(password, 10), identity, grade },
      select: safeUserSelect,
    });

    setAuthCookie(req, res, signToken(user));
    res.status(201).json({ user });
  }),
);

router.get(
  '/me',
  requireAuth,
  ah(async (req, res) => res.json(req.user)),
);

router.put(
  '/me',
  requireAuth,
  ah(async (req, res) => {
    const data = {};
    if (typeof req.body?.name === 'string' && req.body.name.trim()) data.name = req.body.name.trim();
    if (typeof req.body?.grade === 'string') data.grade = req.body.grade.trim() || null;
    if (typeof req.body?.researchFocus === 'string') data.researchFocus = req.body.researchFocus.trim() || null;

    if (typeof req.body?.email === 'string' && req.body.email.trim()) {
      const email = req.body.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: '邮箱格式不正确' });
      if (email !== req.user.email) {
        const exists = await prisma.user.findUnique({ where: { email } });
        if (exists) return res.status(409).json({ error: '该邮箱已被使用' });
        data.email = email;
      }
    }

    if (typeof req.body?.password === 'string' && req.body.password) {
      if (req.body.password.length < 6) return res.status(400).json({ error: '密码至少 6 位' });
      data.password = await bcrypt.hash(req.body.password, 10);
      data.tokenVersion = { increment: 1 };
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: { ...safeUserSelect, tokenVersion: true },
    });
    setAuthCookie(req, res, signToken(updated));
    const { tokenVersion: _tv, ...user } = updated;
    res.json(user);
  }),
);

export default router;
