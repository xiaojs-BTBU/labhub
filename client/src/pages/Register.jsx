import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { FormError, Spinner } from '../components/Ui.jsx';
import { IDENTITIES } from '../constants.js';
import { useAuth } from '../auth.jsx';

const initialForm = { name: '', email: '', password: '', inviteCode: '', identity: '硕士生', grade: '' };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ ...form, email: form.email.trim() });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="加入课题组空间"
      subtitle="注册需要实验室邀请码，请向管理员索取。"
      footer={
        <>
          已有账号？
          <Link to="/login" className="ml-1 font-medium text-brand-600 hover:text-brand-700">
            返回登录
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="name">
              姓名
            </label>
            <input id="name" required className="input" placeholder="张三" value={form.name} onChange={update('name')} />
          </div>
          <div>
            <label className="label" htmlFor="grade">
              年级
            </label>
            <input id="grade" className="input" placeholder="2024级" value={form.grade} onChange={update('grade')} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="email">
            邮箱
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="username"
            className="input"
            placeholder="name@lab.cn"
            value={form.email}
            onChange={update('email')}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="password">
              密码
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="input"
              placeholder="至少 6 位"
              value={form.password}
              onChange={update('password')}
            />
          </div>
          <div>
            <label className="label" htmlFor="identity">
              身份
            </label>
            <select id="identity" className="input" value={form.identity} onChange={update('identity')}>
              {IDENTITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="inviteCode">
            实验室邀请码
          </label>
          <input
            id="inviteCode"
            required
            className="input"
            placeholder="向管理员获取"
            value={form.inviteCode}
            onChange={update('inviteCode')}
          />
        </div>

        <FormError message={error} />

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting && <Spinner className="border-white/40 border-t-white" />}
          {submitting ? '创建中…' : '注册并进入'}
        </button>
      </form>
    </AuthShell>
  );
}
