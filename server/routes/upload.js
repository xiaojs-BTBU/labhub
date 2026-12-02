import { Router } from 'express';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { UPLOAD_DAILY_BYTES, UPLOAD_DIR, UPLOAD_MAX_BYTES } from '../config.js';
import { ALLOWED_EXT, BLOCKED_EXT, extOf } from '../lib/uploadTypes.js';
import { requireAuth } from '../middleware/auth.js';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_MB = Math.round(UPLOAD_MAX_BYTES / 1024 / 1024);
const DAILY_MB = Math.round(UPLOAD_DAILY_BYTES / 1024 / 1024);
const SUPPORTED_HINT = '支持 PDF / Word / PPT / Excel / TXT / MD / CSV / ZIP / 7Z 与常见图片';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: UPLOAD_MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const deny = (message) => {
      const error = new Error(message);
      error.expose = true;
      cb(error);
    };
    const ext = extOf(file.originalname);
    if (ext === '.doc') {
      return deny('不支持旧版 .doc，请在 Word 中另存为 .docx 或 PDF');
    }
    if (BLOCKED_EXT.has(ext)) {
      return deny('出于安全考虑，不支持 HTML / SVG 等可脚本或可执行文件');
    }
    if (!ALLOWED_EXT.has(ext)) {
      return deny(`不支持该文件类型，${SUPPORTED_HINT}`);
    }
    cb(null, true);
  },
});

const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const OLE_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const SEVEN_ZIP_MAGIC = Buffer.from([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]);
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** 读取文件头（最多 1KB） */
async function readHead(filePath) {
  const handle = await fsp.open(filePath, 'r');
  try {
    const buf = Buffer.alloc(1024);
    const { bytesRead } = await handle.read(buf, 0, 1024, 0);
    return buf.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

/** 判断 ZIP 类文件（docx / pptx / xlsx）是否包含指定内部条目 */
async function zipHasEntry(filePath, entryName) {
  const head = await readHead(filePath);
  if (!head.subarray(0, 4).equals(ZIP_MAGIC)) return false;

  const needle = Buffer.from(entryName);
  const stream = fs.createReadStream(filePath, { highWaterMark: 64 * 1024 });
  let tail = Buffer.alloc(0);
  try {
    for await (const chunk of stream) {
      const buf = Buffer.concat([tail, chunk]);
      if (buf.includes(needle)) {
        stream.destroy();
        return true;
      }
      tail = buf.subarray(Math.max(0, buf.length - needle.length + 1));
    }
  } finally {
    stream.destroy();
  }
  return false;
}

/** 按扩展名校验文件真实内容，防止仅改扩展名伪装 */
async function verifyFile(filePath, ext) {
  const head = await readHead(filePath);
  switch (ext) {
    case '.docx':
      return zipHasEntry(filePath, 'word/document.xml');
    case '.pptx':
      return zipHasEntry(filePath, 'ppt/presentation.xml');
    case '.xlsx':
      return zipHasEntry(filePath, 'xl/workbook.xml');
    case '.ppt':
    case '.xls':
      return head.subarray(0, 8).equals(OLE_MAGIC);
    case '.zip':
      return head.subarray(0, 4).equals(ZIP_MAGIC);
    case '.7z':
      return head.subarray(0, 6).equals(SEVEN_ZIP_MAGIC);
    case '.pdf':
      // PDF 允许头部有少量前导字节，标准要求 %PDF- 出现在前 1024 字节内
      return head.indexOf('%PDF-') !== -1;
    case '.png':
      return head.subarray(0, 8).equals(PNG_MAGIC);
    case '.jpg':
    case '.jpeg':
      return head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case '.gif': {
      const signature = head.toString('ascii', 0, 6);
      return signature === 'GIF87a' || signature === 'GIF89a';
    }
    case '.webp':
      return (
        head.length >= 12 &&
        head.toString('ascii', 0, 4) === 'RIFF' &&
        head.toString('ascii', 8, 12) === 'WEBP'
      );
    case '.txt':
    case '.md':
    case '.csv':
      // 纯文本类无固定魔数，退而校验是文本而非二进制
      return head.length > 0 && !head.includes(0);
    default:
      return false;
  }
}

// 按用户统计当日上传量（内存计数，重启清零，单容器部署足够）
const usage = new Map();
const todayKey = () => new Date().toISOString().slice(0, 10);

function usedBytes(userId) {
  const row = usage.get(userId);
  return row && row.day === todayKey() ? row.bytes : 0;
}

function addBytes(userId, bytes) {
  const day = todayKey();
  const row = usage.get(userId);
  if (!row || row.day !== day) usage.set(userId, { day, bytes });
  else row.bytes += bytes;
}

const router = Router();

router.post('/upload', requireAuth, (req, res, next) => {
  if (usedBytes(req.user.id) >= UPLOAD_DAILY_BYTES) {
    return res.status(429).json({ error: `今日上传额度（${DAILY_MB}MB）已用完，请明天再试` });
  }

  upload.single('file')(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: `文件不能超过 ${MAX_MB}MB` });
      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({ error: '一次只能上传一个文件' });
      }
      return res.status(400).json({ error: err.expose ? err.message : '上传失败，请检查文件格式' });
    }
    if (!req.file) return res.status(400).json({ error: '未接收到文件' });

    const filePath = req.file.path;
    try {
      const ext = extOf(req.file.filename);
      if (!(await verifyFile(filePath, ext))) {
        await fsp.unlink(filePath).catch(() => {});
        return res.status(400).json({ error: '文件内容与格式不符' });
      }
      if (usedBytes(req.user.id) + req.file.size > UPLOAD_DAILY_BYTES) {
        await fsp.unlink(filePath).catch(() => {});
        return res.status(429).json({ error: `超出今日上传额度（${DAILY_MB}MB）` });
      }
      addBytes(req.user.id, req.file.size);
      res.status(201).json({ url: `/uploads/${req.file.filename}` });
    } catch (error) {
      await fsp.unlink(filePath).catch(() => {});
      next(error);
    }
  });
});

export default router;
