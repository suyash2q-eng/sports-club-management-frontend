/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_SEED_DATA?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT?: string;
  readonly VITE_AUTH_MODE?: string;
  readonly VITE_ADMIN_URL?: string;
  readonly VITE_API_BROWSER_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
