import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import { UPLOAD_DIR } from '../config.js';
import { prisma } from '../lib/prisma.js';
import { ALLOWED_EXT, extOf } from '../lib/uploadTypes.js';
import { ah, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

const CATEGORIES = ['SOP', 'INSTRUMENT', 'TIPS'];
const authorSelect = { select: { id: true, name: true } };

router.get(
  '/',
  ah(async (req, res) => {
    const { search = '', category = '' } = req.query;
    const where = {};
    if (CATEGORIES.includes(category)) where.category = category;
    if (String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q } },
        { fileName: { contains: q } },
        { tags: { contains: q } },
      ];
    }
    const list = await prisma.wiki.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: { author: authorSelect },
    });
    res.json(list);
  }),
);

router.get(
  '/:id',
  ah(async (req, res) => {
    const item = await prisma.wiki.findUnique({
      where: { id: req.params.id },
      include: { author: authorSelect },
    });
    if (!item) return res.status(404).json({ error: '文档不存在' });
    res.json(item);
  }),
);

/** 删除文档时同步清理磁盘文件 */
function removeUpload(filePath) {
  if (!filePath) return;
  const name = path.basename(filePath);
  if (!/^[\w.-]+$/.test(name)) return;
  fsp.unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
}

const normalize = (body) => {
  const title = String(body?.title || '').trim();
  const category = CATEGORIES.includes(body?.category) ? body.category : 'SOP';
  const tags = String(body?.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .join(',');
  const filePath =
    typeof body?.filePath === 'string' && /^\/uploads\/[\w.-]+$/.test(body.filePath)
      ? body.filePath
      : null;
  const fileName = String(body?.fileName || '').trim().slice(0, 200) || null;
  // 文件类型以服务器上实际存储的扩展名为准，不信任客户端传值
  const ext = extOf(filePath || '');
  const fileType = ALLOWED_EXT.has(ext) ? ext.slice(1).toUpperCase() : null;
  const fileSize = Number.isInteger(body?.fileSize) && body.fileSize >= 0 ? body.fileSize : null;
  return { title, category, tags: tags || null, filePath, fileName, fileType, fileSize };
};

router.post(
  '/',
  ah(async (req, res) => {
    const data = normalize(req.body);
    if (!data.title) return res.status(400).json({ error: '标题不能为空' });
    if (!data.filePath) return res.status(400).json({ error: '请先上传文件' });
    if (!data.fileType) return res.status(400).json({ error: '该文件类型不受支持' });
    const item = await prisma.wiki.create({
      data: { ...data, authorId: req.user.id },
      include: { author: authorSelect },
    });
    res.status(201).json(item);
  }),
);

router.put(
  '/:id',
  ah(async (req, res) => {
    const data = normalize(req.body);
    if (!data.title) return res.status(400).json({ error: '标题不能为空' });
    if (!data.filePath) return res.status(400).json({ error: '请先上传文件' });
    if (!data.fileType) return res.status(400).json({ error: '该文件类型不受支持' });

    const existing = await prisma.wiki.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: '文档不存在' });
    if (req.user.role !== 'ADMIN' && existing.authorId !== req.user.id) {
      return res.status(403).json({ error: '仅管理员或作者本人可编辑' });
    }

    const item = await prisma.wiki.update({
      where: { id: req.params.id },
      data,
      include: { author: authorSelect },
    });
    if (existing.filePath && existing.filePath !== data.filePath) removeUpload(existing.filePath);
    res.json(item);
  }),
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    const item = await prisma.wiki.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ error: '文档不存在' });
    if (req.user.role !== 'ADMIN' && item.authorId !== req.user.id) {
      return res.status(403).json({ error: '仅管理员或作者本人可删除' });
    }
    await prisma.wiki.delete({ where: { id: req.params.id } });
    removeUpload(item.filePath);
    res.status(204).end();
  }),
);

export default router;
