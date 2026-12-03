import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, Database, FlaskConical, Globe, Home, LogOut, Menu, Users, X } from 'lucide-react';
import { useAuth } from '../auth.jsx';

const NAV_ITEMS = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/wiki', label: 'SOP 与手册', icon: BookOpen },
  { to: '/datasets', label: '数据台账', icon: Database },
  { to: '/members', label: '成员名单', icon: Users },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <NavLink to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <FlaskConical size={18} strokeWidth={2.2} />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-semibold tracking-tight text-slate-900">Lab Hub 内部平台</span>
              <span className="hidden text-[11px] text-slate-400 sm:block">芳香与健康实验室</span>
            </span>
          </NavLink>

          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <a href="/" className="btn-ghost px-2" title="返回实验室官网">
              <Globe size={16} />
              <span className="hidden lg:inline">实验室官网</span>
            </a>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-sm font-medium text-slate-800">{user?.name}</span>
              <span
                className={`badge ${
                  user?.role === 'ADMIN'
                    ? 'border-brand-100 bg-brand-50 text-brand-700'
                    : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                {user?.role === 'ADMIN' ? '管理员' : user?.identity || '成员'}
              </span>
            </div>
            <button type="button" onClick={handleLogout} className="btn-ghost px-2" title="退出登录">
              <LogOut size={17} />
              <span className="hidden sm:inline">退出</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="btn-ghost px-2 md:hidden"
              aria-label="菜单"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white px-3 py-2 md:hidden">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm ${
                      isActive ? 'bg-slate-900 text-white' : 'text-slate-600'
                    }`
                  }
                >
                  <Icon size={16} />
                  {item.label}
                </NavLink>
              );
            })}
            <div className="mt-1 flex items-center justify-between border-t border-slate-100 px-3 py-2.5 text-xs text-slate-400 sm:hidden">
              <span>
                {user?.name} · {user?.role === 'ADMIN' ? '管理员' : user?.identity}
              </span>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2 text-center text-xs text-slate-400">
        Lab Hub · 课题组内部资料，请勿外传 · <a href="/" className="hover:text-slate-600">返回实验室官网</a>
      </footer>
    </div>
  );
}
