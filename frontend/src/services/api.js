const base = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

async function request(path, method = 'GET', data) {
  const response = await fetch(base + path, {
    method,
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'Loopline', ...(data === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: data === undefined ? undefined : JSON.stringify(data),
  });

  if (response.status === 204) return null;
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(result?.message || 'Loopline could not complete the request.');
    error.status = response.status;
    throw error;
  }
  if (result === null) throw new Error('Loopline received an invalid API response.');
  return result;
}

const part = encodeURIComponent;
export const api = {
  session: () => request('/session'),
  demo: () => request('/session/demo', 'POST'),
  login: (data) => request('/session/login', 'POST', data),
  register: (data) => request('/session/register', 'POST', data),
  logout: () => request('/session/logout', 'POST'),
  feed: (following) => request('/feed?following=' + following),
  suggestions: () => request('/profiles/suggested'),
  profile: (handle) => request('/profiles/' + part(handle)),
  profilePosts: (handle) => request('/profiles/' + part(handle) + '/posts'),
  edit: (data) => request('/profiles/me', 'PUT', data),
  follow: (handle, active) => request('/profiles/' + part(handle) + '/follow', 'PUT', { active }),
  search: (query) => request('/search?q=' + part(query)),
  post: (data) => request('/posts', 'POST', data),
  like: (id, active) => request('/posts/' + part(id) + '/like', 'PUT', { active }),
  comments: (id) => request('/posts/' + part(id) + '/comments'),
  comment: (id, text) => request('/posts/' + part(id) + '/comments', 'POST', { text }),
};
