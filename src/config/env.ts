const rawSeed = import.meta.env.VITE_ENABLE_SEED_DATA;
const rawApiBase = import.meta.env.VITE_API_BASE_URL;
const rawTimeout = import.meta.env.VITE_API_TIMEOUT;
const rawGoogleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export const env = {
  seedEnabled: rawSeed === undefined ? true : rawSeed === "true",
  apiBaseUrl: (rawApiBase || "/api").replace(/\/+$/, ""),
  apiTimeout: Number(rawTimeout) > 0 ? Number(rawTimeout) : 15000,
  googleClientId: rawGoogleClientId || "",
  isProduction: import.meta.env.PROD,
  appName: "Sports Club · Matchday FC",
};
