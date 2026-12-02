import { FlaskConical } from 'lucide-react';

export function Spinner({ className = '' }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700 ${className}`}
    />
  );
}

export function PageLoading() {
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-400">
      <Spinner /> 加载中…
    </div>
  );
}

export function EmptyState({ title = '暂无内容', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <FlaskConical size={18} />
      </div>
      <p className="text-sm font-medium text-slate-700">{title}</p>
      {description && <p className="max-w-sm text-xs text-slate-400">{description}</p>}
      {action}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{message}</p>;
}
