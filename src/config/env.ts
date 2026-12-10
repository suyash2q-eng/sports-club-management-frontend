const rawSeed = import.meta.env.VITE_ENABLE_SEED_DATA;
const rawApiBase = import.meta.env.VITE_API_BASE_URL;
const rawTimeout = import.meta.env.VITE_API_TIMEOUT;
const rawAuthMode = import.meta.env.VITE_AUTH_MODE;

export const env = {
  seedEnabled: rawSeed === undefined ? true : rawSeed === "true",
  apiBaseUrl: (rawApiBase || "/api").replace(/\/+$/, ""),
  apiTimeout: Number(rawTimeout) > 0 ? Number(rawTimeout) : 15000,
  authMode: rawAuthMode === "bearer" ? "bearer" : "session",
  isProduction: import.meta.env.PROD,
  appName: "Sports Club · Matchday FC",
};
