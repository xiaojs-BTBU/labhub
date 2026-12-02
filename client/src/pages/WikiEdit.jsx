import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Save, Upload, X } from 'lucide-react';
import { api } from '../api.js';
import { FormError, PageLoading } from '../components/Ui.jsx';
import { WIKI_CATEGORIES, WIKI_FILE_ACCEPT, WIKI_FILE_EXT_SET, wikiFileLabel } from '../constants.js';

const MAX_MB = 50;

const extOf = (name) => {
  const i = name.lastIndexOf('.');
  return i === -1 ? '' : name.slice(i).toLowerCase();
};
const fileTypeOf = (name) => extOf(name).slice(1).toUpperCase();
const sizeText = (bytes) => (bytes ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : '');

export default function WikiEdit() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [loading, setLoading] = useState(editing);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    category: 'SOP',
    tags: '',
    filePath: '',
    fileName: '',
    fileType: '',
    fileSize: 0,
  });

  useEffect(() => {
    if (!editing) return undefined;
    let active = true;
    api(`/wiki/${id}`)
      .then((item) => {
        if (!active) return;
        setForm({
          title: item.title || '',
          category: item.category || 'SOP',
          tags: item.tags || '',
          filePath: item.filePath || '',
          fileName: item.fileName || '',
          fileType: item.fileType || '',
          fileSize: item.fileSize || 0,
        });
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [editing, id]);

  const onPickFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');

    const ext = extOf(file.name);
    if (ext === '.doc') {
      setError('不支持旧版 .doc，请在 Word 中另存为 .docx 或 PDF');
      return;
    }
    if (!WIKI_FILE_EXT_SET.has(ext.slice(1))) {
      setError('不支持该文件类型，请选择 PDF / Word / PPT / Excel / 文本 / 压缩包或图片');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`文件不能超过 ${MAX_MB}MB`);
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const { url } = await api('/upload', { method: 'POST', body });
      setForm((prev) => ({
        ...prev,
        filePath: url,
        fileName: file.name,
        fileType: fileTypeOf(file.name),
        fileSize: file.size,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.filePath) {
      setError('请先上传文件');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        category: form.category,
        tags: form.tags,
        filePath: form.filePath,
        fileName: form.fileName,
        fileSize: form.fileSize,
      };
      const item = editing
        ? await api(`/wiki/${id}`, { method: 'PUT', body: payload })
        : await api('/wiki', { method: 'POST', body: payload });
      navigate(`/wiki/${item.id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) return <PageLoading />;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <Link to={editing ? `/wiki/${id}` : '/wiki'} className="btn-outline btn-xs">
          <ArrowLeft size={14} /> 返回
        </Link>
        <div>
          <h1 className="page-title">{editing ? '编辑文档' : '新建文档'}</h1>
          <p className="page-desc">上传文档或附件，组内成员登录后即可在线查看与下载。</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="card space-y-5 p-5 sm:p-6">
        <div>
          <label className="label" htmlFor="wiki-title">标题</label>
          <input
            id="wiki-title"
            className="input"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="例如：质粒 DNA 提取标准操作规程"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="wiki-category">分类</label>
            <select
              id="wiki-category"
              className="input"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            >
              {WIKI_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="wiki-tags">标签</label>
            <input
              id="wiki-tags"
              className="input"
              value={form.tags}
              onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
              placeholder="逗号分隔，如：DNA,提取,入门"
            />
          </div>
        </div>

        <div>
          <span className="label">文档文件</span>
          {form.filePath ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <FileText size={18} className="shrink-0 text-slate-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">{form.fileName}</p>
                <p className="text-xs text-slate-500">
                  {wikiFileLabel(form.fileType)}
                  {form.fileSize ? ` · ${sizeText(form.fileSize)}` : ''}
                </p>
              </div>
              <button type="button" className="btn-outline btn-xs" onClick={() => inputRef.current?.click()}>
                更换
              </button>
              <button
                type="button"
                className="btn-ghost btn-xs text-rose-600"
                onClick={() => setForm((prev) => ({ ...prev, filePath: '', fileName: '', fileType: '', fileSize: 0 }))}
              >
                <X size={14} /> 移除
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-slate-500 transition hover:border-slate-400 hover:text-slate-700 disabled:opacity-60"
            >
              <Upload size={20} />
              <span className="text-sm font-medium">{uploading ? '上传中…' : '点击选择文件'}</span>
              <span className="text-xs text-slate-400">
                PDF / Word / PPT / Excel / 文本 / 压缩包 / 图片，单文件不超过 {MAX_MB}MB
              </span>
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={WIKI_FILE_ACCEPT}
            className="hidden"
            onChange={onPickFile}
          />
          <p className="mt-2 text-xs text-slate-400">
            PDF 与图片可直接在页面内查看，Word 按页近似预览；PPT、Excel、压缩包等以下载方式查看。旧版 .doc 请另存为 .docx。
          </p>
        </div>

        <FormError message={error} />

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <Link to={editing ? `/wiki/${id}` : '/wiki'} className="btn-outline">
            取消
          </Link>
          <button type="submit" className="btn-primary" disabled={saving || uploading}>
            <Save size={16} /> {saving ? '保存中…' : '保存文档'}
          </button>
        </div>
      </form>
    </div>
  );
}
