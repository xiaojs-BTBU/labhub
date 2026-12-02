export const WIKI_CATEGORIES = [
  { value: 'SOP', label: '实验 SOP' },
  { value: 'INSTRUMENT', label: '仪器与试剂盒指南' },
  { value: 'TIPS', label: '避坑指南' },
];

export const WIKI_CATEGORY_STYLES = {
  SOP: 'border-blue-100 bg-blue-50 text-blue-700',
  INSTRUMENT: 'border-amber-100 bg-amber-50 text-amber-700',
  TIPS: 'border-emerald-100 bg-emerald-50 text-emerald-700',
};

export const wikiCategoryLabel = (value) =>
  WIKI_CATEGORIES.find((item) => item.value === value)?.label || value;

/** 可上传的文件扩展名（与服务端 uploadTypes.js 保持一致） */
const WIKI_FILE_EXT = [
  'pdf', 'docx', 'pptx', 'xlsx', 'ppt', 'xls', 'txt', 'md', 'csv',
  'zip', '7z', 'png', 'jpg', 'jpeg', 'gif', 'webp',
];

export const WIKI_FILE_ACCEPT = WIKI_FILE_EXT.map((ext) => `.${ext}`).join(',');

export const WIKI_FILE_EXT_SET = new Set(WIKI_FILE_EXT);

/** 可在网页内直接预览的类型，其余以附件形式下载 */
export const WIKI_FILE_INLINE = new Set(['PDF', 'PNG', 'JPG', 'JPEG', 'GIF', 'WEBP']);

const WIKI_FILE_LABELS = {
  PDF: 'PDF 文档',
  DOCX: 'Word 文档',
  PPTX: 'PowerPoint 文档',
  PPT: 'PowerPoint 文档',
  XLSX: 'Excel 表格',
  XLS: 'Excel 表格',
  TXT: '文本文件',
  MD: 'Markdown 文件',
  CSV: 'CSV 表格',
  ZIP: 'ZIP 压缩包',
  '7Z': '7Z 压缩包',
  PNG: '图片',
  JPG: '图片',
  JPEG: '图片',
  GIF: '图片',
  WEBP: '图片',
};

export const wikiFileLabel = (fileType) =>
  WIKI_FILE_LABELS[String(fileType || '').toUpperCase()] || '附件';

export const IDENTITIES = ['导师', '博士生', '硕士生', '本科生', '校友'];

export const DATASET_CATEGORIES = [
  { value: '原始数据', style: 'border-slate-200 bg-slate-100 text-slate-700' },
  { value: '毕业论文', style: 'border-violet-100 bg-violet-50 text-violet-700' },
  { value: '发表论文', style: 'border-emerald-100 bg-emerald-50 text-emerald-700' },
];

export const datasetCategoryStyle = (value) =>
  DATASET_CATEGORIES.find((item) => item.value === value)?.style || 'border-slate-200 bg-slate-100 text-slate-700';

export const NAS_RULES = [
  {
    category: '原始数据',
    rule: '\\01_RawData\\{Year}\\{ProjectOrExp}_{Name}',
    example: '\\01_RawData\\2026\\HPLC_ZhangSan',
    hint: '按年份 / 实验名_姓名归档',
  },
  {
    category: '毕业论文',
    rule: '\\02_Theses\\{Year}_{Degree}\\{Name}',
    example: '\\02_Theses\\2026_Master\\ZhangSan',
    hint: '按年份_学位 / 姓名归档',
  },
  {
    category: '发表论文',
    rule: '\\03_Publications\\{Year}_{Journal}_{FirstAuthor}',
    example: '\\03_Publications\\2026_FoodChem_ZhangSan',
    hint: '按年份_期刊_第一作者归档',
  },
];

export function nasPrefix(category, year) {
  if (category === '毕业论文') return `\\02_Theses\\${year}_`;
  if (category === '发表论文') return `\\03_Publications\\${year}_`;
  return `\\01_RawData\\${year}\\`;
}

export function nasPlaceholder(category, year) {
  if (category === '毕业论文') return `\\02_Theses\\${year}_Master\\ZhangSan`;
  if (category === '发表论文') return `\\03_Publications\\${year}_FoodChem_ZhangSan`;
  return `\\01_RawData\\${year}\\HPLC_ZhangSan`;
}
