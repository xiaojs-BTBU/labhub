import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookMarked,
  Brain,
  Cloud,
  Database,
  FileText,
  FlaskConical,
  Github,
  Globe,
  HardDrive,
  Link as LinkIcon,
  Megaphone,
  Pencil,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Modal from '../components/Modal.jsx';
import { EmptyState, FormError, PageLoading } from '../components/Ui.jsx';
import { WIKI_CATEGORY_STYLES, wikiCategoryLabel } from '../constants.js';
import { formatDate, formatDateTime } from '../format.js';

const ICON_OPTIONS = [
  { value: 'hard-drive', label: '数据盘', Icon: HardDrive },
  { value: 'book-marked', label: '文献', Icon: BookMarked },
  { value: 'brain', label: '智能分析', Icon: Brain },
  { value: 'flask', label: '实验', Icon: FlaskConical },
  { value: 'database', label: '数据库', Icon: Database },
  { value: 'file', label: '文档', Icon: FileText },
  { value: 'cloud', label: '云端', Icon: Cloud },
  { value: 'globe', label: '网站', Icon: Globe },
  { value: 'github', label: '代码', Icon: Github },
  { value: 'link', label: '通用', Icon: LinkIcon },
];

const ICON_MAP = Object.fromEntries(ICON_OPTIONS.map((item) => [item.value, item.Icon]));

const emptyLink = { title: '', url: '', description: '', icon: 'link', sortOrder: 0 };
const emptyAnnouncement = { title: '', content: '', isPinned: false };

export default function Home() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [announcements, setAnnouncements] = useState([]);
  const [links, setLinks] = useState([]);
  const [recentWikis, setRecentWikis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [announcementModal, setAnnouncementModal] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState(emptyAnnouncement);
  const [linkModal, setLinkModal] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [linkForm, setLinkForm] = useState(emptyLink);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [announcementList, linkList, wikiList] = await Promise.all([
        api('/announcements'),
        api('/links'),
        api('/wiki'),
      ]);
      setAnnouncements(announcementList);
      setLinks(linkList);
      setRecentWikis(wikiList.slice(0, 5));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const currentYear = useMemo(() => new Date().getFullYear(), []);

  const openAnnouncementModal = () => {
    setAnnouncementForm(emptyAnnouncement);
    setModalError('');
    setAnnouncementModal(true);
  };

  const submitAnnouncement = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);
    try {
      await api('/announcements', { method: 'POST', body: announcementForm });
      setAnnouncementModal(false);
      await loadAll();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePin = async (item) => {
    try {
      await api(`/announcements/${item.id}`, { method: 'PUT', body: { isPinned: !item.isPinned } });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeAnnouncement = async (item) => {
    if (!window.confirm(`确认删除公告「${item.title}」？`)) return;
    try {
      await api(`/announcements/${item.id}`, { method: 'DELETE' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const openLinkModal = (link = null) => {
    setEditingLink(link);
    setLinkForm(link ? { ...emptyLink, ...link } : emptyLink);
    setModalError('');
    setLinkModal(true);
  };

  const submitLink = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);
    try {
      if (editingLink) {
        await api(`/links/${editingLink.id}`, { method: 'PUT', body: linkForm });
      } else {
        await api('/links', { method: 'POST', body: linkForm });
      }
      setLinkModal(false);
      await loadAll();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeLink = async (link) => {
    if (!window.confirm(`确认删除快捷入口「${link.title}」？`)) return;
    try {
      await api(`/links/${link.id}`, { method: 'DELETE' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">组内门户</h1>
          <p className="page-desc">公告、常用工具与知识库更新，集中在这里。</p>
        </div>
        <p className="hidden text-xs text-slate-400 sm:block">
          {formatDate(new Date())} · {currentYear} 学年
        </p>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Megaphone size={17} className="text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-900">公告栏</h2>
            </div>
            {isAdmin && (
              <button type="button" className="btn-outline btn-xs" onClick={openAnnouncementModal}>
                <Plus size={14} /> 发布公告
              </button>
            )}
          </div>

          {announcements.length === 0 ? (
            <EmptyState title="暂无公告" description="管理员发布的通知会出现在这里。" />
          ) : (
            <div className="divide-y divide-slate-100">
              {announcements.map((item) => (
                <article key={item.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.isPinned && (
                          <span className="badge border-amber-100 bg-amber-50 text-amber-700">
                            <Pin size={11} /> 置顶
                          </span>
                        )}
                        <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.content}</p>
                      <p className="mt-2 text-xs text-slate-400">{formatDateTime(item.createdAt)}</p>
                    </div>
                    {isAdmin && (
                      <div className="flex shrink-0 gap-0.5">
                        <button
                          type="button"
                          className="btn-ghost px-1.5 py-1"
                          title={item.isPinned ? '取消置顶' : '置顶'}
                          onClick={() => togglePin(item)}
                        >
                          <Pin size={14} className={item.isPinned ? 'text-amber-600' : ''} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost px-1.5 py-1 text-slate-400 hover:text-red-600"
                          title="删除公告"
                          onClick={() => removeAnnouncement(item)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">最近更新</h2>
            <Link to="/wiki" className="text-xs text-brand-600 hover:text-brand-700">
              全部文档
            </Link>
          </div>
          {recentWikis.length === 0 ? (
            <EmptyState title="暂无文档" description="在 SOP 与手册中创建第一篇文档。" />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentWikis.map((item) => (
                <Link key={item.id} to={`/wiki/${item.id}`} className="block px-5 py-3 transition hover:bg-slate-50">
                  <span className={`badge ${WIKI_CATEGORY_STYLES[item.category] || WIKI_CATEGORY_STYLES.SOP}`}>
                    {wikiCategoryLabel(item.category)}
                  </span>
                  <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-5 text-slate-800">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.author?.name || '未知作者'} · {formatDate(item.updatedAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">工具快捷入口</h2>
            <p className="text-xs text-slate-400">点击卡片在新标签页打开外部工具。</p>
          </div>
          {isAdmin && (
            <button type="button" className="btn-outline btn-xs" onClick={() => openLinkModal()}>
              <Plus size={14} /> 添加入口
            </button>
          )}
        </div>

        {links.length === 0 ? (
          <div className="card">
            <EmptyState title="暂无快捷入口" description="管理员可添加群晖、Zotero、NotebookLM 等常用工具。" />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link) => {
              const Icon = ICON_MAP[link.icon] || LinkIcon;
              return (
                <div
                  key={link.id}
                  className="card group relative p-4 transition hover:border-slate-300 hover:shadow-md"
                >
                  <a href={link.url} target="_blank" rel="noreferrer" className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                      <Icon size={19} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1 text-sm font-medium text-slate-900">
                        <span className="truncate">{link.title}</span>
                        <ArrowUpRight
                          size={14}
                          className="shrink-0 text-slate-300 transition group-hover:text-slate-500"
                        />
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-slate-500">
                        {link.description || link.url}
                      </span>
                    </span>
                  </a>
                  {isAdmin && (
                    <div className="absolute right-2 top-2 flex gap-0.5 rounded-lg bg-white/90 opacity-100 shadow-sm transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                      <button
                        type="button"
                        className="btn-ghost px-1.5 py-1"
                        title="编辑"
                        onClick={() => openLinkModal(link)}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn-ghost px-1.5 py-1 text-slate-400 hover:text-red-600"
                        title="删除"
                        onClick={() => removeLink(link)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Modal
        open={announcementModal}
        title="发布公告"
        description="置顶公告会显示在公告栏最上方。"
        onClose={() => setAnnouncementModal(false)}
        footer={
          <>
            <button type="button" className="btn-outline" onClick={() => setAnnouncementModal(false)}>
              取消
            </button>
            <button type="submit" form="announcement-form" className="btn-primary" disabled={saving}>
              {saving ? '发布中…' : '发布'}
            </button>
          </>
        }
      >
        <form id="announcement-form" onSubmit={submitAnnouncement} className="space-y-4">
          <div>
            <label className="label">标题</label>
            <input
              className="input"
              required
              value={announcementForm.title}
              onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="例如：本周五组会时间调整"
            />
          </div>
          <div>
            <label className="label">内容</label>
            <textarea
              className="input min-h-32 resize-y"
              required
              value={announcementForm.content}
              onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, content: e.target.value }))}
              placeholder="填写公告正文…"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={announcementForm.isPinned}
              onChange={(e) => setAnnouncementForm((prev) => ({ ...prev, isPinned: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-300"
            />
            置顶该公告
          </label>
          <FormError message={modalError} />
        </form>
      </Modal>

      <Modal
        open={linkModal}
        title={editingLink ? '编辑快捷入口' : '添加快捷入口'}
        onClose={() => setLinkModal(false)}
        footer={
          <>
            <button type="button" className="btn-outline" onClick={() => setLinkModal(false)}>
              取消
            </button>
            <button type="submit" form="link-form" className="btn-primary" disabled={saving}>
              {saving ? '保存中…' : '保存'}
            </button>
          </>
        }
      >
        <form id="link-form" onSubmit={submitLink} className="space-y-4">
          <div>
            <label className="label">名称</label>
            <input
              className="input"
              required
              value={linkForm.title}
              onChange={(e) => setLinkForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="群晖 Drive 数据盘"
            />
          </div>
          <div>
            <label className="label">链接</label>
            <input
              className="input"
              required
              type="url"
              value={linkForm.url}
              onChange={(e) => setLinkForm((prev) => ({ ...prev, url: e.target.value }))}
              placeholder="https://"
            />
          </div>
          <div>
            <label className="label">简介</label>
            <input
              className="input"
              value={linkForm.description || ''}
              onChange={(e) => setLinkForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="一句话说明用途"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">图标</label>
              <select
                className="input"
                value={linkForm.icon || 'link'}
                onChange={(e) => setLinkForm((prev) => ({ ...prev, icon: e.target.value }))}
              >
                {ICON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">排序</label>
              <input
                className="input"
                type="number"
                value={linkForm.sortOrder ?? 0}
                onChange={(e) => setLinkForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))}
              />
            </div>
          </div>
          <FormError message={modalError} />
        </form>
      </Modal>
    </div>
  );
}
