/** 允许上传的扩展名（白名单）：上传接口与 Wiki 接口共用 */
export const ALLOWED_EXT = new Set([
  // 文档
  '.pdf', '.docx', '.pptx', '.xlsx', '.ppt', '.xls', '.txt', '.md', '.csv',
  // 压缩包
  '.zip', '.7z',
  // 图片
  '.png', '.jpg', '.jpeg', '.gif', '.webp',
]);

/** 允许浏览器内联展示的类型；其余一律以附件下载，避免同源脚本执行 */
export const INLINE_EXT = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.gif', '.webp']);

/** 明确拒绝的可脚本 / 可执行类型，用于给出更清楚的提示 */
export const BLOCKED_EXT = new Set([
  '.html', '.htm', '.xhtml', '.shtml', '.svg', '.xml', '.js', '.mjs', '.cjs',
  '.exe', '.msi', '.bat', '.cmd', '.ps1', '.sh', '.vbs', '.jar', '.scr', '.dll',
]);

/** 取小写扩展名（含点），无扩展名返回空串 */
export const extOf = (name) => {
  const lower = String(name || '').toLowerCase();
  const dot = lower.lastIndexOf('.');
  return dot === -1 ? '' : lower.slice(dot);
};
