import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { ah, requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  ah(async (req, res) => {
    const list = await prisma.quickLink.findMany({ orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }] });
    res.json(list);
  }),
);

const normalize = (body) => ({
  title: String(body?.title || '').trim(),
  url: String(body?.url || '').trim(),
  description: String(body?.description || '').trim() || null,
  icon: String(body?.icon || '').trim() || 'link',
  sortOrder: Number.isFinite(Number(body?.sortOrder)) ? Number(body.sortOrder) : 0,
});

router.post(
  '/',
  requireAdmin,
  ah(async (req, res) => {
    const data = normalize(req.body);
    if (!data.title || !data.url) return res.status(400).json({ error: '名称与链接不能为空' });
    const item = await prisma.quickLink.create({ data });
    res.status(201).json(item);
  }),
);

router.put(
  '/:id',
  requireAdmin,
  ah(async (req, res) => {
    const data = normalize(req.body);
    if (!data.title || !data.url) return res.status(400).json({ error: '名称与链接不能为空' });
    const item = await prisma.quickLink.update({ where: { id: req.params.id }, data });
    res.json(item);
  }),
);

router.delete(
  '/:id',
  requireAdmin,
  ah(async (req, res) => {
    await prisma.quickLink.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;
