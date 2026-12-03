import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { CLIENT_DIST, DATA_DIR, PORT, SITE_DIR, UPLOAD_DIR } from './config.js';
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

// 内部平台旧地址（合并前挂在根路径）统一跳转到 /hub 下，保留原有书签可用
const LEGACY_HUB_PATHS = ['/login', '/register', '/wiki', '/datasets', '/members'];
app.get(LEGACY_HUB_PATHS.flatMap((p) => [p, `${p}/*`]), (req, res) => res.redirect(301, `/hub${req.originalUrl}`));

// 实验室官网：公开的多页面静态站点（/、/research.html、/team.html …）
app.use(express.static(SITE_DIR, { extensions: ['html'] }));

// 内部平台：React 单页应用，挂载在 /hub，需登录使用
const hubIndex = path.join(CLIENT_DIST, 'index.html');
// Express 默认不区分末尾斜杠，只对不带斜杠的 /hub 做跳转，避免 /hub/ 循环重定向
app.get('/hub', (req, res, next) => (req.originalUrl.startsWith('/hub/') ? next() : res.redirect(301, '/hub/')));
app.use('/hub', express.static(CLIENT_DIST, { index: false }));
app.get('/hub/*', (_req, res) => {
  if (!fs.existsSync(hubIndex)) {
    return res.status(503).type('text/plain').send('内部平台前端尚未构建，请先执行 npm run build');
  }
  res.sendFile(hubIndex);
});

// 其余地址：页面请求返回官网 404 页，接口请求返回 JSON
const site404 = path.join(SITE_DIR, '404.html');
app.use((req, res) => {
  if (req.method === 'GET' && !req.path.startsWith('/api') && fs.existsSync(site404)) return res.status(404).sendFile(site404);
  res.status(404).json({ error: '接口不存在' });
});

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
    console.log(`实验室官网: http://localhost:${PORT}/`);
    console.log(`内部平台 Lab Hub: http://localhost:${PORT}/hub/`);
    console.log(`数据目录: ${DATA_DIR}`);
  });
}

start().catch(async (err) => {
  console.error('启动失败:', err);
  await prisma.$disconnect();
  process.exit(1);
});
