import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, Search, Tag, User } from 'lucide-react';
import { api } from '../api.js';
import { WIKI_CATEGORIES, WIKI_CATEGORY_STYLES, wikiCategoryLabel } from '../constants.js';
import { formatDate } from '../format.js';
import { EmptyState, PageLoading } from '../components/Ui.jsx';

const FILTERS = [{ value: '', label: '全部' }, ...WIKI_CATEGORIES];

export default function WikiList() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/wiki?category=${encodeURIComponent(category)}&search=${encodeURIComponent(query)}`)
      .then((data) => active && setList(data))
      .catch(() => active && setList([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [category, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">SOP 与仪器指南</h1>
          <p className="page-desc">实验流程、仪器操作与踩坑记录，以文档或附件归档。</p>
        </div>
        <Link to="/wiki/new" className="btn-primary">
          <FilePlus2 size={16} /> 新建文档
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="搜索标题、文件名或标签…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setCategory(item.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                category === item.value
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoading />
      ) : list.length === 0 ? (
        <div className="card">
          <EmptyState
            title="没有找到文档"
            description={query || category ? '换个关键词或分类试试。' : '创建第一篇 SOP，把经验留给后来人。'}
            action={
              <Link to="/wiki/new" className="btn-outline btn-xs mt-2">
                新建文档
              </Link>
            }
          />
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((item) => (
            <Link
              key={item.id}
              to={`/wiki/${item.id}`}
              className="card flex flex-col p-5 transition hover:border-slate-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`badge ${WIKI_CATEGORY_STYLES[item.category] || WIKI_CATEGORY_STYLES.SOP}`}>
                  {wikiCategoryLabel(item.category)}
                </span>
                <span className="text-xs text-slate-400">{formatDate(item.updatedAt)}</span>
              </div>
              <h2 className="mt-3 text-[15px] font-semibold leading-6 text-slate-900">{item.title}</h2>
              <p className="mt-1.5 line-clamp-1 text-sm text-slate-500">
                {item.fileType ? `${item.fileType} · ` : ''}
                {item.fileName || '未上传文件'}
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <User size={13} /> {item.author?.name || '未知'}
                </span>
                {item.tags && (
                  <span className="flex min-w-0 items-center gap-1">
                    <Tag size={13} />
                    <span className="truncate">{item.tags}</span>
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
