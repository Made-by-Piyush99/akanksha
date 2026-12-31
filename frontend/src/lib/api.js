const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function resolveMediaUrl(pathOrUrl) {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${API_BASE}${pathOrUrl}`;
}

function getCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[2]) : '';
}

let memoryCsrfToken = '';

export function setCsrfToken(token) {
  memoryCsrfToken = token || '';
}

export function getCsrfToken() {
  return memoryCsrfToken || getCookie('birthday_csrf_token');
}

async function request(path, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());

  const finalHeaders = { ...headers };
  if (!(body instanceof FormData) && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }
  if (isMutating) {
    const csrf = getCsrfToken();
    if (csrf) {
      finalHeaders['X-CSRF-Token'] = csrf;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: finalHeaders,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    const message =
      payload?.error?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.error?.code || 'REQUEST_FAILED';
    error.details = payload?.error?.details || null;
    throw error;
  }

  return payload.data;
}

export function uploadWithProgress(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}${path}`, true);
    xhr.withCredentials = true;

    const csrf = getCsrfToken();
    if (csrf) {
      xhr.setRequestHeader('X-CSRF-Token', csrf);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let payload = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && payload?.success) {
        resolve(payload.data);
      } else {
        const message =
          payload?.error?.message || `Upload failed with status ${xhr.status}`;
        reject(new Error(message));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during upload. Please check your connection.'));
    };

    xhr.send(formData);
  });
}

export const api = {
  getPublicBirthday: () => request('/api/public/birthday'),
  unlockPasscode: (pin) =>
    request('/api/public/unlock', { method: 'POST', body: { pin } }),
  submitPublicWish: (data) =>
    request('/api/public/wishes', { method: 'POST', body: data }),
  getSetupStatus: () => request('/api/admin/setup-status'),
  getSession: () => request('/api/admin/session'),
  login: async (username, password) => {
    const data = await request('/api/admin/login', {
      method: 'POST',
      body: { username, password, clientType: 'web' },
    });
    if (data?.csrfToken) setCsrfToken(data.csrfToken);
    return data;
  },
  logout: async () => {
    const data = await request('/api/admin/logout', { method: 'POST' });
    setCsrfToken('');
    return data;
  },
  changePassword: (data) =>
    request('/api/admin/password', { method: 'PUT', body: data }),
  getAdminSettings: () => request('/api/admin/settings'),
  updateBirthday: (data) =>
    request('/api/admin/birthday', { method: 'PUT', body: data }),
  uploadProfilePhoto: (formData, onProgress) =>
    uploadWithProgress('/api/admin/profile-photo', formData, onProgress),
  deleteProfilePhoto: () =>
    request('/api/admin/profile-photo', { method: 'DELETE' }),
  updateLetter: (data) =>
    request('/api/admin/letter', { method: 'PUT', body: data }),
  updateSurprise: (data) =>
    request('/api/admin/surprise', { method: 'PUT', body: data }),
  updateScratchCard: (data) =>
    request('/api/admin/scratch-card', { method: 'PUT', body: data }),
  uploadSurprisePhoto: (formData, onProgress) =>
    uploadWithProgress('/api/admin/surprise-photo', formData, onProgress),
  deleteSurprisePhoto: () =>
    request('/api/admin/surprise-photo', { method: 'DELETE' }),
  updateTheme: (data) =>
    request('/api/admin/theme', { method: 'PUT', body: data }),
  uploadPhoto: (formData, onProgress) =>
    uploadWithProgress('/api/admin/photos', formData, onProgress),
  updatePhoto: (id, data) =>
    request(`/api/admin/photos/${id}`, { method: 'PUT', body: data }),
  reorderPhotos: (orderedIds) =>
    request('/api/admin/photos/reorder', {
      method: 'PUT',
      body: { orderedIds },
    }),
  deletePhoto: (id) =>
    request(`/api/admin/photos/${id}`, { method: 'DELETE' }),
  createQuizQuestion: (data) =>
    request('/api/admin/quiz', { method: 'POST', body: data }),
  updateQuizQuestion: (id, data) =>
    request(`/api/admin/quiz/${id}`, { method: 'PUT', body: data }),
  deleteQuizQuestion: (id) =>
    request(`/api/admin/quiz/${id}`, { method: 'DELETE' }),
  createReason: (text) =>
    request('/api/admin/reasons', { method: 'POST', body: { text } }),
  deleteReason: (id) =>
    request(`/api/admin/reasons/${id}`, { method: 'DELETE' }),
  updateWishesSettings: (data) =>
    request('/api/admin/wishes/settings', { method: 'PUT', body: data }),
  setWishApproval: (id, isApproved) =>
    request(`/api/admin/wishes/${id}/approval`, {
      method: 'PUT',
      body: { isApproved },
    }),
  deleteWish: (id) =>
    request(`/api/admin/wishes/${id}`, { method: 'DELETE' }),
  updateMusicSettings: (data) =>
    request('/api/admin/music/settings', { method: 'PUT', body: data }),
  useBuiltinMusic: () =>
    request('/api/admin/music/builtin', { method: 'POST' }),
  uploadMusic: (formData, onProgress) =>
    uploadWithProgress('/api/admin/music/upload', formData, onProgress),
  deleteMusic: () => request('/api/admin/music', { method: 'DELETE' }),
  updateWelcomeCake: (data) =>
    request('/api/admin/welcome-cake', { method: 'PUT', body: data }),
  updateAnimations: (data) =>
    request('/api/admin/animations', { method: 'PUT', body: data }),
  updateKawaiiFun: (data) =>
    request('/api/admin/kawaii-fun', { method: 'PUT', body: data }),
  uploadSticker: (slot, formData, onProgress) =>
    uploadWithProgress(`/api/admin/stickers/${slot}`, formData, onProgress),
  deleteSticker: (slot) =>
    request(`/api/admin/stickers/${slot}`, { method: 'DELETE' }),
  createAppNotification: (data) =>
    request('/api/admin/notifications', { method: 'POST', body: data }),
  deleteAppNotification: (id) =>
    request(`/api/admin/notifications/${id}`, { method: 'DELETE' }),
  createAdminNote: (data) =>
    request('/api/admin/notes', { method: 'POST', body: data }),
  updateAdminNote: (id, data) =>
    request(`/api/admin/notes/${id}`, { method: 'PUT', body: data }),
  deleteAdminNote: (id) =>
    request(`/api/admin/notes/${id}`, { method: 'DELETE' }),
};
