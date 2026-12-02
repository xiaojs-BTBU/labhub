import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { ah, requireAdmin, requireAuth, safeUserSelect } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

const IDENTITIES = ['导师', '博士生', '硕士生', '本科生', '校友'];
const ROLES = ['ADMIN', 'MEMBER'];

router.get(
  '/',
  ah(async (req, res) => {
    const list = await prisma.user.findMany({
      orderBy: [{ createdAt: 'asc' }],
      select: safeUserSelect,
    });
    res.json(list);
  }),
);

router.put(
  '/:id',
  ah(async (req, res) => {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) return res.status(404).json({ error: '成员不存在' });

    const isSelf = req.user.id === target.id;
    const isAdmin = req.user.role === 'ADMIN';
    if (!isSelf && !isAdmin) return res.status(403).json({ error: '无权修改其他成员信息' });

    const data = {};
    if (typeof req.body?.name === 'string' && req.body.name.trim()) data.name = req.body.name.trim();
    if (typeof req.body?.grade === 'string') data.grade = req.body.grade.trim() || null;
    if (typeof req.body?.researchFocus === 'string') data.researchFocus = req.body.researchFocus.trim() || null;

    if (typeof req.body?.email === 'string' && req.body.email.trim()) {
      const email = req.body.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: '邮箱格式不正确' });
      if (email !== target.email) {
        const exists = await prisma.user.findUnique({ where: { email } });
        if (exists) return res.status(409).json({ error: '该邮箱已被使用' });
        data.email = email;
      }
    }

    if (typeof req.body?.password === 'string' && req.body.password) {
      if (req.body.password.length < 6) return res.status(400).json({ error: '密码至少 6 位' });
      data.password = await bcrypt.hash(req.body.password, 10);
      // 密码被修改后，该成员已有的登录态全部失效
      data.tokenVersion = { increment: 1 };
    }

    // 身份与角色仅管理员可修改
    if (isAdmin) {
      if (IDENTITIES.includes(req.body?.identity)) data.identity = req.body.identity;
      if (ROLES.includes(req.body?.role)) data.role = req.body.role;
    }

    const user = await prisma.user.update({
      where: { id: target.id },
      data,
      select: safeUserSelect,
    });
    res.json(user);
  }),
);

router.delete(
  '/:id',
  requireAdmin,
  ah(async (req, res) => {
    if (req.params.id === req.user.id) return res.status(400).json({ error: '不能删除当前登录账号' });
    await prisma.user.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;
