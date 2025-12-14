type BoolEnv = "true" | "false" | undefined;

const getEnv = (key: string, defaultValue?: string): string => {
  const value = import.meta.env[key as keyof ImportMetaEnv] as string | undefined;
  if (value === undefined || value === "") {
    return defaultValue ?? "";
  }
  return value;
};

const getBooleanEnv = (key: string, defaultValue = false): boolean => {
  const value = getEnv(key, defaultValue ? "true" : "false") as BoolEnv;
  return value === "true";
};

export const APP_ENV = {
  apiBaseUrl: getEnv("VITE_API_BASE_URL"),
  appTitle: getEnv("VITE_APP_TITLE", "UniApp Vue3 Pinia Starter"),
  enableMock: getBooleanEnv("VITE_ENABLE_MOCK"),
};
