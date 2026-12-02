import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { ah, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

const CATEGORIES = ['原始数据', '毕业论文', '发表论文'];
const uploaderSelect = { select: { id: true, name: true } };

function buildWhere(query) {
  const where = {};
  const { category, year, search } = query;
  if (CATEGORIES.includes(category)) where.category = category;
  if (year && Number.isFinite(Number(year))) where.year = Number(year);
  if (String(search || '').trim()) {
    const q = String(search).trim();
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { ownerName: { contains: q } },
      { nasPath: { contains: q } },
    ];
  }
  return where;
}

router.get(
  '/',
  ah(async (req, res) => {
    const list = await prisma.dataRecord.findMany({
      where: buildWhere(req.query),
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
      include: { uploader: uploaderSelect },
    });
    res.json(list);
  }),
);

router.post(
  '/',
  ah(async (req, res) => {
    const title = String(req.body?.title || '').trim();
    const category = CATEGORIES.includes(req.body?.category) ? req.body.category : CATEGORIES[0];
    const year = Number(req.body?.year);
    const nasPath = String(req.body?.nasPath || '').trim();

    if (!title) return res.status(400).json({ error: '名称不能为空' });
    if (!Number.isInteger(year) || year < 1990 || year > 2100) return res.status(400).json({ error: '年份不正确' });
    if (!nasPath) return res.status(400).json({ error: '群晖 NAS 路径不能为空' });

    const item = await prisma.dataRecord.create({
      data: {
        title,
        category,
        year,
        nasPath,
        description: String(req.body?.description || '').trim() || null,
        ownerName: String(req.body?.ownerName || '').trim() || null,
        uploaderId: req.user.id,
      },
      include: { uploader: uploaderSelect },
    });
    res.status(201).json(item);
  }),
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    const item = await prisma.dataRecord.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ error: '记录不存在' });
    if (req.user.role !== 'ADMIN' && item.uploaderId !== req.user.id) {
      return res.status(403).json({ error: '仅管理员或录入者可删除' });
    }
    await prisma.dataRecord.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

router.get(
  '/export',
  ah(async (req, res) => {
    const list = await prisma.dataRecord.findMany({
      where: buildWhere(req.query),
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
      include: { uploader: uploaderSelect },
    });

    const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const header = ['名称', '类别', '年份', '负责人', '群晖路径', '简要说明', '录入人', '录入时间'];
    const rows = list.map((row) =>
      [
        row.title,
        row.category,
        row.year,
        row.ownerName || '',
        row.nasPath,
        row.description || '',
        row.uploader?.name || '',
        new Date(row.createdAt).toISOString().slice(0, 10),
      ]
        .map(escape)
        .join(','),
    );

    const csv = `\uFEFF${header.map(escape).join(',')}\r\n${rows.join('\r\n')}`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="labhub-datasets.csv"');
    res.send(csv);
  }),
);

export default router;
