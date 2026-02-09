import axios from "axios";

/**
 * Shared Axios instance.
 * When you provide your CRUD endpoints, we will use this client for all requests.
 */
export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080",
  timeout: 30_000,
});

// Request interceptor to handle FormData correctly
http.interceptors.request.use((config) => {
  // If the data is FormData, remove Content-Type header so axios can set it with boundary
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  } else if (!config.headers["Content-Type"]) {
    // Set Content-Type for JSON requests if not already set
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

