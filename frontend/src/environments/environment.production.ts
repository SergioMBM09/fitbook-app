declare global {
  interface Window {
    __FITBOOK_CONFIG__?: {
      apiUrl?: string;
    };
  }
}

export const environment = {
  production: true,
  apiUrl: typeof window !== 'undefined' ? window.__FITBOOK_CONFIG__?.apiUrl || '/api' : '/api'
};
