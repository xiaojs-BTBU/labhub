import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { ah, requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  ah(async (req, res) => {
    const list = await prisma.announcement.findMany({
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(list);
  }),
);

router.post(
  '/',
  requireAdmin,
  ah(async (req, res) => {
    const title = String(req.body?.title || '').trim();
    const content = String(req.body?.content || '').trim();
    if (!title || !content) return res.status(400).json({ error: '标题与内容不能为空' });
    const item = await prisma.announcement.create({
      data: { title, content, isPinned: Boolean(req.body?.isPinned) },
    });
    res.status(201).json(item);
  }),
);

router.put(
  '/:id',
  requireAdmin,
  ah(async (req, res) => {
    const data = {};
    if (typeof req.body?.title === 'string') data.title = req.body.title.trim();
    if (typeof req.body?.content === 'string') data.content = req.body.content.trim();
    if (typeof req.body?.isPinned === 'boolean') data.isPinned = req.body.isPinned;
    const item = await prisma.announcement.update({ where: { id: req.params.id }, data });
    res.json(item);
  }),
);

router.delete(
  '/:id',
  requireAdmin,
  ah(async (req, res) => {
    await prisma.announcement.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;
