import axios from 'axios';
import i18n, { DEFAULT_LANGUAGE } from '../i18n';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const lang = i18n.language || DEFAULT_LANGUAGE;
  config.headers = config.headers || {};
  config.headers['X-Lang'] = lang;
  if ((config.method || 'get').toLowerCase() === 'get') {
    config.params = { lang, ...(config.params || {}) };
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred while communicating with the server.';
    return Promise.reject(new Error(message));
  }
);

export const apiClient = {
  // Projects
  getProjects: async (params = {}) => {
    try {
      const res = await api.get('/projects', { params: { published: true, ...params } });
      return res.data?.items || res.data || [];
    } catch (err) {
      console.warn('API getProjects failed, falling back:', err.message);
      return null;
    }
  },

  getProjectBySlug: async (slug) => {
    try {
      const res = await api.get(`/projects/${slug}`);
      return res.data;
    } catch (err) {
      console.warn(`API getProjectBySlug(${slug}) failed:`, err.message);
      return null;
    }
  },

  // Services
  getServices: async (params = {}) => {
    try {
      const res = await api.get('/services', { params: { published: true, ...params } });
      return res.data?.items || res.data || [];
    } catch (err) {
      console.warn('API getServices failed, falling back:', err.message);
      return null;
    }
  },

  getServiceBySlug: async (slug) => {
    try {
      const res = await api.get(`/services/${slug}`);
      return res.data;
    } catch (err) {
      console.warn(`API getServiceBySlug(${slug}) failed:`, err.message);
      return null;
    }
  },

  // Team
  getTeam: async (params = {}) => {
    try {
      const res = await api.get('/team', { params: { published: true, ...params } });
      return res.data?.items || res.data || [];
    } catch (err) {
      console.warn('API getTeam failed, falling back:', err.message);
      return null;
    }
  },

  // Blog
  getBlogPosts: async (params = {}) => {
    try {
      const res = await api.get('/blog', { params: { published: true, ...params } });
      return res.data?.items || res.data || [];
    } catch (err) {
      console.warn('API getBlogPosts failed, falling back:', err.message);
      return null;
    }
  },

  getBlogPostBySlug: async (slug) => {
    try {
      const res = await api.get(`/blog/${slug}`);
      return res.data;
    } catch (err) {
      console.warn(`API getBlogPostBySlug(${slug}) failed:`, err.message);
      return null;
    }
  },

  // Site Settings
  getSettings: async () => {
    const lang = i18n.language || DEFAULT_LANGUAGE;
    const cacheKey = `griffin_site_settings_${lang}`;
    try {
      const res = await api.get('/settings', { params: { lang } });
      if (res?.data) {
        try {
          localStorage.setItem(cacheKey, JSON.stringify(res.data));
        } catch (_) {}
      }
      return res.data;
    } catch (err) {
      console.warn('API getSettings failed, falling back:', err.message);
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) return JSON.parse(cached);
      } catch (_) {}
      return null;
    }
  },

  getCachedSettings: () => {
    const lang = i18n.language || DEFAULT_LANGUAGE;
    const cacheKey = `griffin_site_settings_${lang}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (_) {}
    return null;
  },

  // Website Pages
  getPage: async (slug) => {
    try {
      const res = await api.get(`/pages/${slug}`);
      return res.data;
    } catch (err) {
      console.warn(`API getPage(${slug}) failed:`, err.message);
      return null;
    }
  },

  // Submit Inquiry (Contact & Quote)
  submitInquiry: async (inquiryData) => {
    const res = await api.post('/inquiries', {
      language: i18n.language || DEFAULT_LANGUAGE,
      ...inquiryData,
    });
    return res.data || res;
  },

  // Subscribe to Newsletter
  subscribeNewsletter: async (email, source = 'blog') => {
    const res = await api.post('/newsletter/subscribe', { email, source });
    return res;
  },
};

export default apiClient;

