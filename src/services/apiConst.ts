const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export const HAS_REMOTE_API = API_BASE_URL.length > 0;

export const API_URLS = {
  project: `${API_BASE_URL}/api/v1/project/`,
  designer: `${API_BASE_URL}/api/v1/designer/`,
  issue: `${API_BASE_URL}/api/v1/issue/`,
  comment: `${API_BASE_URL}/api/v1/comment/`,
};
