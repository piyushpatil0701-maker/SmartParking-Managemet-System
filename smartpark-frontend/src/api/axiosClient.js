import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
});

// PRD section 3: the Active User Switcher sends X-User-Id (no auth in this version).
let activeUserId = null;
export const setActiveUserHeader = (id) => {
  activeUserId = id;
};
client.interceptors.request.use((cfg) => {
  if (activeUserId) cfg.headers['X-User-Id'] = String(activeUserId);
  return cfg;
});

export function errorMessage(err, fallback = 'Something went wrong.') {
  if (err?.response) {
    const { status, data } = err.response;
    if (data?.fieldErrors) {
      const msgs = Array.isArray(data.fieldErrors)
        ? data.fieldErrors.map((f) => f.message || String(f))
        : Object.entries(data.fieldErrors).map(([k, v]) => `${k}: ${v}`);
      if (msgs.length) return msgs.join(' · ');
    }
    if (data?.message) return data.message;
    if (data?.detail) return data.detail;
    if (status === 500) return 'The server hit an error. Check the backend console for the stack trace.';
    return data?.error || `Request failed (${status}).`;
  }
  if (err?.request) return 'Cannot reach the backend on port 8080. Is it running?';
  return err?.message || fallback;
}

export default client;
