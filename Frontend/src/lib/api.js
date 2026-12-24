const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = 45000;

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

export async function apiFetch(
  path,
  { method = 'GET', body, headers = {}, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}
) {
  const isFormData = body instanceof FormData;
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', forwardAbort, { once: true });
    }
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      signal: controller.signal,
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        'X-Requested-With': 'XMLHttpRequest',
        ...headers,
      },
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      let message = data?.error;
      if (!message) {
        if ([502, 503, 504].includes(response.status)) {
          message = 'Server is waking up or temporarily unavailable. Please try again in a moment.';
        } else {
          message = `Request failed (${response.status})`;
        }
      }
      const err = new Error(message);
      err.status = response.status;
      err.details = data?.details;
      err.data = data;
      throw err;
    }

    return data;
  } catch (err) {
    if (timedOut) {
      const timeoutErr = new Error(
        'Request timed out. The server may be waking up — please try again.'
      );
      timeoutErr.code = 'ETIMEDOUT';
      throw timeoutErr;
    }
    if (err instanceof TypeError && /fetch/i.test(err.message)) {
      const networkErr = new Error(
        'Unable to reach the API server. Please check your connection and try again.'
      );
      networkErr.code = 'ENETWORK';
      throw networkErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
}

export const portfolioApi = {
  getPublic: () => apiFetch('/api/portfolio'),
  sendContact: (payload) => apiFetch('/api/contact', { method: 'POST', body: payload }),
  subscribe: (email) => apiFetch('/api/newsletter', { method: 'POST', body: { email } }),
};

export const authApi = {
  status: () => apiFetch('/api/auth/status'),
  me: () => apiFetch('/api/auth/me'),
  login: (payload) => apiFetch('/api/auth/login', { method: 'POST', body: payload }),
  logout: () => apiFetch('/api/auth/logout', { method: 'POST' }),
  changePassword: (payload) =>
    apiFetch('/api/auth/change-password', { method: 'POST', body: payload }),
};

export const adminApi = {
  summary: () => apiFetch('/api/admin/summary'),
  getProfile: () => apiFetch('/api/admin/profile'),
  updateProfile: (payload) => apiFetch('/api/admin/profile', { method: 'PUT', body: payload }),
  getSections: () => apiFetch('/api/admin/sections'),
  updateSections: (sections) =>
    apiFetch('/api/admin/sections', { method: 'PUT', body: { sections } }),

  list: (slug) => apiFetch(`/api/admin/${slug}`),
  create: (slug, payload) => apiFetch(`/api/admin/${slug}`, { method: 'POST', body: payload }),
  update: (slug, id, payload) =>
    apiFetch(`/api/admin/${slug}/${id}`, { method: 'PUT', body: payload }),
  remove: (slug, id) => apiFetch(`/api/admin/${slug}/${id}`, { method: 'DELETE' }),
  reorder: (slug, ids) =>
    apiFetch(`/api/admin/${slug}/reorder`, { method: 'PUT', body: { ids } }),

  getMessages: () => apiFetch('/api/admin/messages'),
  markMessageRead: (id, isRead) =>
    apiFetch(`/api/admin/messages/${id}`, { method: 'PATCH', body: { isRead } }),
  deleteMessage: (id) => apiFetch(`/api/admin/messages/${id}`, { method: 'DELETE' }),

  getSubscribers: () => apiFetch('/api/admin/subscribers'),
  deleteSubscriber: (id) => apiFetch(`/api/admin/subscribers/${id}`, { method: 'DELETE' }),

  listUploads: () => apiFetch('/api/admin/uploads'),
  uploadFile: (file, purpose = 'image') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('purpose', purpose);
    return apiFetch('/api/admin/uploads', { method: 'POST', body: fd, timeoutMs: 60000 });
  },
  deleteUpload: (id) => apiFetch(`/api/admin/uploads/${id}`, { method: 'DELETE' }),
};
