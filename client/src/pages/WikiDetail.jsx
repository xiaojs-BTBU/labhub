import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Pencil, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { WIKI_CATEGORY_STYLES, WIKI_FILE_INLINE, wikiCategoryLabel, wikiFileLabel } from '../constants.js';
import { formatDate } from '../format.js';
import { FormError, PageLoading, Spinner } from '../components/Ui.jsx';

export default function WikiDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const previewRef = useRef(null);

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rendering, setRendering] = useState(false);
  const [previewError, setPreviewError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/wiki/${id}`)
      .then((data) => active && setItem(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!item || item.fileType !== 'DOCX' || !item.filePath) return undefined;
    let cancelled = false;
    (async () => {
      setRendering(true);
      setPreviewError('');
      try {
        const res = await fetch(item.filePath, { credentials: 'include' });
        if (!res.ok) throw new Error('文件加载失败，请刷新重试');
        const blob = await res.blob();
        const { renderAsync } = await import('docx-preview');
        if (cancelled || !previewRef.current) return;
        previewRef.current.innerHTML = '';
        await renderAsync(blob, previewRef.current, null, {
          className: 'docx',
          inWrapper: true,
          ignoreLastRenderedPageBreak: true,
        });
      } catch (err) {
        if (!cancelled) setPreviewError(err.message || '文档预览失败，可下载后查看');
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [item]);

  const onDelete = async () => {
    if (!window.confirm('确定删除这篇文档？对应文件也会一并删除。')) return;
    try {
      await api(`/wiki/${id}`, { method: 'DELETE' });
      navigate('/wiki');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <PageLoading />;
  if (error && !item) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <FormError message={error} />
        <Link to="/wiki" className="btn-outline btn-xs">
          <ArrowLeft size={14} /> 返回列表
        </Link>
      </div>
    );
  }
  if (!item) return null;

  const canEdit = user?.role === 'ADMIN' || user?.id === item.authorId;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to="/wiki" className="mb-3 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800">
            <ArrowLeft size={14} /> 返回 SOP 与手册
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`badge ${WIKI_CATEGORY_STYLES[item.category] || WIKI_CATEGORY_STYLES.SOP}`}>
              {wikiCategoryLabel(item.category)}
            </span>
            {item.fileType && <span className="badge border-slate-200 bg-white text-slate-500">{item.fileType}</span>}
          </div>
          <h1 className="mt-2 text-xl font-semibold leading-8 text-slate-900 sm:text-2xl">{item.title}</h1>
          <p className="mt-1 text-xs text-slate-400">
            {item.author?.name || '未知'} · 更新于 {formatDate(item.updatedAt)}
            {item.tags ? ` · ${item.tags}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {item.filePath && (
            <a
              href={item.filePath}
              download={item.fileName || undefined}
              className="btn-outline btn-xs"
            >
              <Download size={14} /> 下载原件
            </a>
          )}
          {canEdit && (
            <>
              <Link to={`/wiki/${item.id}/edit`} className="btn-outline btn-xs">
                <Pencil size={14} /> 编辑
              </Link>
              <button type="button" className="btn-ghost btn-xs text-rose-600" onClick={onDelete}>
                <Trash2 size={14} /> 删除
              </button>
            </>
          )}
        </div>
      </div>

      <FormError message={error} />

      <div className="card overflow-hidden">
        {item.fileType === 'PDF' && item.filePath ? (
          <iframe
            src={item.filePath}
            title={item.title}
            className="h-[78vh] w-full bg-white"
          />
        ) : item.fileType === 'DOCX' && item.filePath ? (
          <div className="relative">
            {rendering && (
              <div className="flex items-center justify-center gap-2 border-b border-slate-100 bg-white px-4 py-3 text-sm text-slate-500">
                <Spinner /> 正在渲染 Word 文档…
              </div>
            )}
            {previewError && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <span>{previewError}</span>
                <a href={item.filePath} download={item.fileName || undefined} className="btn-outline btn-xs">
                  <Download size={14} /> 下载查看
                </a>
              </div>
            )}
            <div ref={previewRef} className="docx-view" />
          </div>
        ) : item.filePath && WIKI_FILE_INLINE.has(item.fileType) ? (
          <div className="flex justify-center bg-slate-100 p-4">
            <img
              src={item.filePath}
              alt={item.fileName || item.title}
              className="max-h-[78vh] max-w-full bg-white object-contain shadow-sm"
            />
          </div>
        ) : item.filePath ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center text-slate-500">
            <FileText size={22} />
            <p className="max-w-md break-all text-sm font-medium text-slate-700">{item.fileName || '附件'}</p>
            <p className="text-xs">{wikiFileLabel(item.fileType)}不支持网页内预览，请下载原件查看</p>
            <a href={item.filePath} download={item.fileName || undefined} className="btn-outline btn-xs mt-2">
              <Download size={14} /> 下载原件
            </a>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-slate-500">
            <FileText size={22} />
            <p className="text-sm">该文档尚未上传文件</p>
            {canEdit && (
              <Link to={`/wiki/${item.id}/edit`} className="btn-outline btn-xs mt-2">
                去上传
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
