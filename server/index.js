import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { CLIENT_DIST, DATA_DIR, PORT, UPLOAD_DIR } from './config.js';
import { prisma } from './lib/prisma.js';
import { seed } from './lib/seed.js';
import authRoutes from './routes/auth.js';
import announcementRoutes from './routes/announcements.js';
import linkRoutes from './routes/links.js';
import wikiRoutes from './routes/wiki.js';
import datasetRoutes from './routes/datasets.js';
import memberRoutes from './routes/members.js';
import uploadRoutes from './routes/upload.js';
import { INLINE_EXT } from './lib/uploadTypes.js';
import { requireAuth } from './middleware/auth.js';

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/links', linkRoutes);
app.use('/api/wiki', wikiRoutes);
app.use('/api/datasets', datasetRoutes);
app.use('/api/members', memberRoutes);
app.use('/api', uploadRoutes);

// Wiki 附件需登录后访问，避免内部资料通过文件链接外泄
app.use(
  '/uploads',
  requireAuth,
  express.static(UPLOAD_DIR, {
    maxAge: '30d',
    index: false,
    setHeaders: (res, filePath) => {
      res.setHeader('Cache-Control', 'private, max-age=2592000');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      // 不可内联预览的类型一律按附件下载，防止 HTML / SVG 等在同源执行脚本
      if (!INLINE_EXT.has(path.extname(filePath).toLowerCase())) {
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
      }
    },
  }),
);

// 前端静态资源 + SPA 路由回退
const indexHtml = path.join(CLIENT_DIST, 'index.html');
app.use(express.static(CLIENT_DIST, { index: false }));
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
  if (!fs.existsSync(indexHtml)) {
    return res.status(503).type('text/plain').send('前端尚未构建，请先在 client 目录执行 npm run build');
  }
  res.sendFile(indexHtml);
});

app.use((req, res) => res.status(404).json({ error: '接口不存在' }));

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: '请求体不是合法的 JSON' });
  if (err?.code === 'P2025') return res.status(404).json({ error: '记录不存在' });
  if (err?.code === 'P2002') return res.status(409).json({ error: '数据已存在，请检查唯一字段' });
  console.error('[api error]', err);
  res.status(500).json({ error: '服务器内部错误' });
});

async function start() {
  await seed();
  app.listen(PORT, () => {
    console.log(`Lab Hub 已启动: http://localhost:${PORT}`);
    console.log(`数据目录: ${DATA_DIR}`);
  });
}

start().catch(async (err) => {
  console.error('启动失败:', err);
  await prisma.$disconnect();
  process.exit(1);
});
