import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FolderTree,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { api, downloadCsv } from '../api.js';
import { useAuth } from '../auth.jsx';
import Modal from '../components/Modal.jsx';
import { EmptyState, FormError, PageLoading } from '../components/Ui.jsx';
import {
  DATASET_CATEGORIES,
  NAS_RULES,
  datasetCategoryStyle,
  nasPlaceholder,
  nasPrefix,
} from '../constants.js';
import { formatDate } from '../format.js';
import { copyText } from '../clipboard.js';

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 8 }, (_, i) => CURRENT_YEAR + 1 - i);

function makeInitialForm(user, category = '原始数据', year = CURRENT_YEAR) {
  return {
    title: '',
    category,
    year,
    nasPath: nasPrefix(category, year),
    ownerName: user?.name || '',
    description: '',
  };
}

export default function Datasets() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [records, setRecords] = useState([]);
  const [years, setYears] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', year: '' });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [guideOpen, setGuideOpen] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(makeInitialForm(user));
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  const toastTimer = useRef(null);
  const copiedTimer = useRef(null);

  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(toastTimer.current);
      clearTimeout(copiedTimer.current);
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search.trim()), 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();
    if (filters.category) params.set('category', filters.category);
    if (filters.year) params.set('year', filters.year);
    if (debouncedSearch) params.set('search', debouncedSearch);
    const query = params.toString();
    return query ? `?${query}` : '';
  }, [filters.category, filters.year, debouncedSearch]);

  const loadRecords = useCallback(async () => {
    try {
      const list = await api(`/datasets${buildQuery()}`);
      setRecords(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  const loadYears = useCallback(async () => {
    try {
      const all = await api('/datasets');
      setYears([...new Set(all.map((item) => item.year))].sort((a, b) => b - a));
    } catch {
      /* 年份下拉失败不影响主流程 */
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    loadYears();
  }, [loadYears]);

  const openModal = () => {
    setForm(makeInitialForm(user));
    setModalError('');
    setModalOpen(true);
  };

  const updateCategory = (category) => {
    setForm((prev) => {
      const oldPrefix = nasPrefix(prev.category, prev.year);
      const newPrefix = nasPrefix(category, prev.year);
      const nasPath = prev.nasPath.startsWith(oldPrefix)
        ? `${newPrefix}${prev.nasPath.slice(oldPrefix.length)}`
        : prev.nasPath;
      return { ...prev, category, nasPath };
    });
  };

  const updateYear = (year) => {
    setForm((prev) => {
      const oldPrefix = nasPrefix(prev.category, prev.year);
      const newPrefix = nasPrefix(prev.category, year);
      const nasPath = prev.nasPath.startsWith(oldPrefix)
        ? `${newPrefix}${prev.nasPath.slice(oldPrefix.length)}`
        : prev.nasPath;
      return { ...prev, year, nasPath };
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);
    try {
      await api('/datasets', { method: 'POST', body: form });
      setModalOpen(false);
      await Promise.all([loadRecords(), loadYears()]);
      notify('记录已添加');
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (record) => {
    if (!window.confirm(`确认删除记录「${record.title}」？`)) return;
    try {
      await api(`/datasets/${record.id}`, { method: 'DELETE' });
      await Promise.all([loadRecords(), loadYears()]);
      notify('记录已删除');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCopy = async (record) => {
    const ok = await copyText(record.nasPath);
    if (!ok) {
      notify('复制失败，请手动选择路径');
      return;
    }
    setCopiedId(record.id);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopiedId(null), 1800);
    notify('NAS 路径已复制');
  };

  const exportCsv = async () => {
    try {
      const blob = await downloadCsv(`/datasets/export${buildQuery()}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LabHub数据台账_${formatDate(new Date())}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify('CSV 已导出');
    } catch (err) {
      setError(err.message);
    }
  };

  const canDelete = (record) => isAdmin || record.uploaderId === user?.id;
  const hasFilter = Boolean(filters.category || filters.year || debouncedSearch);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">成果与数据台账</h1>
          <p className="page-desc">只登记群晖 NAS 路径索引，大文件请直接存入数据盘。</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-outline" onClick={exportCsv}>
            <Download size={15} /> 导出 CSV
          </button>
          <button type="button" className="btn-primary" onClick={openModal}>
            <Plus size={15} /> 新增记录
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <section className="card overflow-hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
          onClick={() => setGuideOpen((v) => !v)}
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <FolderTree size={16} className="text-slate-400" />
            群晖 NAS 归档指引
          </span>
          <span className="flex items-center gap-2 text-xs text-slate-400">
            <span className="hidden sm:inline">统一英文目录，便于检索与备份</span>
            <ChevronDown size={16} className={`transition-transform ${guideOpen ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {guideOpen && (
          <div className="grid gap-3 border-t border-slate-100 px-5 py-4 md:grid-cols-3">
            {NAS_RULES.map((rule, index) => (
              <div key={rule.category} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    {index + 1}. {rule.category}
                  </span>
                  <span className="text-[11px] text-slate-400">{rule.hint}</span>
                </div>
                <code className="mt-2 block break-all font-mono text-[11.5px] leading-5 text-slate-700">
                  {rule.rule}
                </code>
                <p className="mt-1.5 break-all font-mono text-[11px] text-slate-400">例：{rule.example}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="搜索名称、负责人、路径或说明…"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
          />
        </div>
        <div className="flex gap-2">
          <select
            className="input sm:w-40"
            value={filters.category}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
          >
            <option value="">全部类别</option>
            {DATASET_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.value}
              </option>
            ))}
          </select>
          <select
            className="input sm:w-32"
            value={filters.year}
            onChange={(e) => setFilters((prev) => ({ ...prev, year: e.target.value }))}
          >
            <option value="">全部年份</option>
            {YEAR_OPTIONS.concat(years.filter((y) => !YEAR_OPTIONS.includes(y))).map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {hasFilter && (
            <button
              type="button"
              className="btn-ghost shrink-0"
              onClick={() => setFilters({ search: '', category: '', year: '' })}
            >
              重置
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <PageLoading />
        ) : records.length === 0 ? (
          <EmptyState
            title="暂无记录"
            description={hasFilter ? '没有符合筛选条件的记录。' : '把第一份原始数据或论文的 NAS 路径登记进来。'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="th">名称</th>
                  <th className="th">类别</th>
                  <th className="th">年份</th>
                  <th className="th">负责人</th>
                  <th className="th">群晖路径</th>
                  <th className="th">简要说明</th>
                  <th className="th text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/60">
                    <td className="td min-w-40 font-medium text-slate-900">{record.title}</td>
                    <td className="td">
                      <span className={`badge ${datasetCategoryStyle(record.category)}`}>{record.category}</span>
                    </td>
                    <td className="td tabular-nums text-slate-500">{record.year}</td>
                    <td className="td whitespace-nowrap text-slate-600">{record.ownerName || '—'}</td>
                    <td className="td">
                      <div className="flex items-center gap-1.5">
                        <code
                          className="max-w-[240px] truncate rounded bg-slate-100 px-2 py-1 font-mono text-[11.5px] text-slate-700"
                          title={record.nasPath}
                        >
                          {record.nasPath}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(record)}
                          className="btn-ghost shrink-0 px-1.5 py-1"
                          title="复制路径"
                        >
                          {copiedId === record.id ? (
                            <Check size={14} className="text-emerald-600" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="td max-w-56 text-slate-500">{record.description || '—'}</td>
                    <td className="td text-right">
                      {canDelete(record) && (
                        <button
                          type="button"
                          className="btn-ghost px-1.5 py-1 text-slate-400 hover:text-red-600"
                          title="删除记录"
                          onClick={() => remove(record)}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title="新增数据记录"
        description="只登记路径，不传文件。路径前缀会随类别与年份自动更新。"
        onClose={() => setModalOpen(false)}
        width="max-w-xl"
        footer={
          <>
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>
              取消
            </button>
            <button type="submit" form="dataset-form" className="btn-primary" disabled={saving}>
              {saving ? '保存中…' : '保存记录'}
            </button>
          </>
        }
      >
        <form id="dataset-form" onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">名称</label>
            <input
              className="input"
              required
              placeholder="例如：HPLC 方法学验证原始数据"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">类别</label>
              <select className="input" value={form.category} onChange={(e) => updateCategory(e.target.value)}>
                {DATASET_CATEGORIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.value}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">年份</label>
              <select
                className="input"
                value={form.year}
                onChange={(e) => updateYear(Number(e.target.value))}
              >
                {YEAR_OPTIONS.concat(years.filter((y) => !YEAR_OPTIONS.includes(y))).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">群晖 NAS 路径</label>
            <input
              className="input font-mono text-[13px]"
              required
              value={form.nasPath}
              placeholder={nasPlaceholder(form.category, form.year)}
              onChange={(e) => setForm((prev) => ({ ...prev, nasPath: e.target.value }))}
            />
            <p className="mt-1.5 break-all font-mono text-[11px] text-slate-400">
              示例：{nasPlaceholder(form.category, form.year)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">负责人</label>
              <input
                className="input"
                placeholder="姓名"
                value={form.ownerName}
                onChange={(e) => setForm((prev) => ({ ...prev, ownerName: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">简要说明</label>
              <input
                className="input"
                placeholder="实验条件 / 数据量等"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>

          <FormError message={modalError} />
        </form>
      </Modal>

      {toast && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
