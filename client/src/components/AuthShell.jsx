import { FlaskConical } from 'lucide-react';

/** 登录 / 注册页共用外壳：左侧品牌区 + 右侧表单区 */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-slate-900 p-12 text-white lg:flex lg:flex-col">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse at 30% 20%, black, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 30% 20%, black, transparent 70%)',
          }}
        />
        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
            <FlaskConical size={20} />
          </span>
          <div>
            <p className="text-base font-semibold tracking-tight">Lab Hub</p>
            <p className="text-xs text-slate-400">芳香与健康实验室 · 内部平台</p>
          </div>
        </div>

        <div className="relative mt-auto max-w-md">
          <h2 className="text-2xl font-semibold leading-snug tracking-tight">
            实验室公告、SOP、实验数据和论文存储
            <br />
           
          </h2>
          <ul className="mt-8 space-y-3 text-sm text-slate-400">
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
              公告与常用工具入口
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
              SOP、仪器与试剂盒指南、全组协作沉淀
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
              成果与原始数据NAS路径
            </li>
          </ul>
        </div>

        <p className="relative mt-12 text-xs text-slate-500">仅限课题组内部成员使用，请勿外传账号。</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <FlaskConical size={18} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">Lab Hub</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>

          <div className="mt-7">{children}</div>

          {footer && <div className="mt-6 text-center text-xs text-slate-500">{footer}</div>}

          <p className="mt-10 text-center text-[11px] text-slate-400">Lab Hub · 课题组内部资料</p>
          <p className="mt-3 text-center text-xs">
            <a href="/" className="text-slate-500 hover:text-slate-900">← 返回芳香与健康实验室官网</a>
          </p>
        </div>
      </main>
    </div>
  );
}
