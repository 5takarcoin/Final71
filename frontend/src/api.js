export async function apiRequest(path, options = {}) {
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  const baseHeaders = isFormData
    ? {}
    : {
        'Content-Type': 'application/json',
      };

  // Use full backend URL instead of relying on proxy
  const backendBase =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_BACKEND_URL) ||
    'http://localhost:1008';
  const fullUrl = path.startsWith('http') ? path : `${backendBase}${path}`;

  const token =
    typeof window !== 'undefined' ? window.localStorage.getItem('auth_token') : null;

  const response = await fetch(fullUrl, {
    ...options,
    headers: {
      ...baseHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}
