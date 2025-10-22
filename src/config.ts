import pkg from "../package.json";

export const Config = {
    ENV: import.meta.env.VITE_ENV_NAME,
    API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
    WEB_BASE_URL: import.meta.env.VITE_WEB_BASE_URL,
    APP_VERSION: pkg.version + '-' + import.meta.env.VITE_ENV_NAME,
};