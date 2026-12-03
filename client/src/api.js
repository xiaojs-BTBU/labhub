/** 内部平台挂载路径（由 Vite 的 base 推导，如 `/hub/`），避免在多处硬编码 */
const BASE_URL = import.meta.env.BASE_URL;
const LOGIN_PATH = `${BASE_URL}login`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/**
 * 统一请求封装：登录态放在 httpOnly Cookie 中，前端不接触 token。
 * allow401 用于探测当前登录状态（如 /auth/me），401 时不跳转登录页。
 */
export async function api(path, { method = 'GET', body, allow401 = false } = {}) {
  const headers = {};
  let payload;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`/api${path}`, { method, headers, body: payload, credentials: 'same-origin' });

  if (res.status === 401 && !allow401 && path !== '/auth/login' && path !== '/auth/register') {
    if (window.location.pathname !== LOGIN_PATH) window.location.replace(LOGIN_PATH);
    throw new ApiError('登录状态已失效，请重新登录', 401);
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || '请求失败，请稍后重试', res.status);
  return data;
}

export async function downloadCsv(path) {
  const res = await fetch(`/api${path}`, { credentials: 'same-origin' });
  if (!res.ok) throw new ApiError('导出失败，请稍后重试', res.status);
  return res.blob();
}
