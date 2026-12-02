import { useCallback, useEffect, useState } from 'react';
import { Mail, ShieldCheck, UserCog, UserPen } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Modal from '../components/Modal.jsx';
import { EmptyState, FormError, PageLoading } from '../components/Ui.jsx';
import { IDENTITIES } from '../constants.js';

export default function Members() {
  const { user, setUser } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [target, setTarget] = useState(null);
  const [form, setForm] = useState(null);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMembers = useCallback(async () => {
    try {
      const list = await api('/members');
      setMembers(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const openEditor = (member) => {
    setTarget(member);
    setForm({
      grade: member.grade || '',
      researchFocus: member.researchFocus || '',
      email: member.email,
      password: '',
      identity: member.identity,
      role: member.role,
    });
    setModalError('');
  };

  const save = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);
    try {
      const payload = {
        grade: form.grade,
        researchFocus: form.researchFocus,
        email: form.email,
      };
      if (form.password) payload.password = form.password;
      if (isAdmin) {
        payload.identity = form.identity;
        payload.role = form.role;
      }
      const updated = await api(`/members/${target.id}`, { method: 'PUT', body: payload });
      if (updated.id === user?.id) setUser(updated);
      setTarget(null);
      await loadMembers();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`确认将「${target.name}」移出成员名单？该操作不可恢复。`)) return;
    try {
      await api(`/members/${target.id}`, { method: 'DELETE' });
      setTarget(null);
      await loadMembers();
    } catch (err) {
      setModalError(err.message);
    }
  };

  const groups = IDENTITIES.map((identity) => ({
    identity,
    list: members.filter((member) => member.identity === identity),
  })).filter((group) => group.list.length > 0);

  const others = members.filter((member) => !IDENTITIES.includes(member.identity));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">成员名单</h1>
          <p className="page-desc">共 {members.length} 位成员。个人资料可自行维护，身份与角色由管理员调整。</p>
        </div>
        <button type="button" className="btn-outline" onClick={() => openEditor(user)}>
          <UserPen size={15} /> 编辑我的资料
        </button>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoading />
      ) : members.length === 0 ? (
        <div className="card">
          <EmptyState title="暂无成员" />
        </div>
      ) : (
        <div className="space-y-7">
          {groups.map((group) => (
            <section key={group.identity}>
              <div className="mb-2.5 flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">{group.identity}</h2>
                <span className="rounded-full bg-slate-100 px-1.5 text-[11px] leading-5 text-slate-500">
                  {group.list.length}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.list.map((member) => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    isSelf={member.id === user?.id}
                    canManage={isAdmin || member.id === user?.id}
                    onEdit={() => openEditor(member)}
                  />
                ))}
              </div>
            </section>
          ))}

          {others.length > 0 && (
            <section>
              <h2 className="mb-2.5 text-sm font-semibold text-slate-900">其他</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((member) => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    isSelf={member.id === user?.id}
                    canManage={isAdmin || member.id === user?.id}
                    onEdit={() => openEditor(member)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <Modal
        open={Boolean(target)}
        title={target?.id === user?.id ? '编辑我的资料' : `管理成员 · ${target?.name || ''}`}
        description={isAdmin ? '管理员可调整身份、角色，或删除成员。' : '修改年级、研究方向、邮箱与登录密码。'}
        onClose={() => setTarget(null)}
        footer={
          <>
            {isAdmin && target && target.id !== user?.id && (
              <button type="button" className="btn-danger mr-auto" onClick={remove}>
                移出名单
              </button>
            )}
            <button type="button" className="btn-outline" onClick={() => setTarget(null)}>
              取消
            </button>
            <button type="submit" form="member-form" className="btn-primary" disabled={saving}>
              {saving ? '保存中…' : '保存'}
            </button>
          </>
        }
      >
        {form && target && (
          <form id="member-form" onSubmit={save} className="space-y-4">
            <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
              <span className="font-medium text-slate-800">{target.name}</span>
              <span className="ml-2 text-xs text-slate-400">{target.email}</span>
            </div>

            {isAdmin && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">身份</label>
                  <select
                    className="input"
                    value={form.identity}
                    onChange={(e) => setForm((prev) => ({ ...prev, identity: e.target.value }))}
                  >
                    {IDENTITIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">角色</label>
                  <select
                    className="input"
                    value={form.role}
                    onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                  >
                    <option value="MEMBER">普通成员</option>
                    <option value="ADMIN">管理员</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">年级</label>
                <input
                  className="input"
                  placeholder="2024级"
                  value={form.grade}
                  onChange={(e) => setForm((prev) => ({ ...prev, grade: e.target.value }))}
                />
              </div>
              <div>
                <label className="label">邮箱</label>
                <input
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="label">研究方向</label>
              <input
                className="input"
                placeholder="例如：食品风味分析 / HPLC 方法开发"
                value={form.researchFocus}
                onChange={(e) => setForm((prev) => ({ ...prev, researchFocus: e.target.value }))}
              />
            </div>

            <div>
              <label className="label">新密码</label>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                placeholder="留空则不修改，至少 6 位"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              />
            </div>

            <FormError message={modalError} />
          </form>
        )}
      </Modal>
    </div>
  );
}

function MemberCard({ member, isSelf, canManage, onEdit }) {
  return (
    <div className="card flex items-start gap-3 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-medium text-white">
        {member.name?.slice(0, 1) || '?'}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-semibold text-slate-900">{member.name}</span>
          {member.role === 'ADMIN' && (
            <span className="badge border-brand-100 bg-brand-50 text-brand-700">
              <ShieldCheck size={11} /> 管理员
            </span>
          )}
          {isSelf && <span className="badge border-slate-200 bg-slate-50 text-slate-500">我</span>}
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {member.grade || '未填写年级'}
          {member.researchFocus ? ` · ${member.researchFocus}` : ''}
        </p>
        <a
          href={`mailto:${member.email}`}
          className="mt-1 flex items-center gap-1 truncate text-xs text-brand-600 hover:text-brand-700"
        >
          <Mail size={12} /> {member.email}
        </a>
      </div>
      {canManage && (
        <button type="button" className="btn-ghost shrink-0 px-1.5 py-1" title="编辑资料" onClick={onEdit}>
          <UserCog size={15} />
        </button>
      )}
    </div>
  );
}
