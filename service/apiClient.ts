import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
  clearAuthCookies,
} from "./cookieService";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:8082";
const AUTH_URL =
  process.env.NEXT_PUBLIC_AUTH_URL?.replace(/\/$/, "") || "http://localhost:3001";

export interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  _retry?: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  timestamp?: string;
}

class ApiError extends Error {
  status: number;
  data?: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Handle refreshing expired access tokens using the refresh token.
 */
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
      throw new Error("Refresh failed");
    }

    const data: ApiResponse<{
      accessToken: string;
      refreshToken: string;
    }> = await res.json();

    if (data.data?.accessToken) {
      setAccessToken(data.data.accessToken);
      if (data.data.refreshToken) {
        setRefreshToken(data.data.refreshToken);
      }
      return data.data.accessToken;
    }
    return null;
  } catch (err) {
    clearAuthCookies();
    return null;
  }
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  const currentPath = window.location.pathname + window.location.search;
  const loginUrl = `${AUTH_URL}/auth/login?app=admin&returnPath=${encodeURIComponent(
    currentPath
  )}`;
  window.location.href = loginUrl;
}

/**
 * Base Interceptor Client
 */
export async function apiClient<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  // 1. REQUEST INTERCEPTOR: Attach Authorization header and common headers
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (!options.skipAuth) {
    const token = getAccessToken();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const mergedOptions: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, mergedOptions);

    // 2. RESPONSE INTERCEPTOR: Handle 401 Unauthorized & Token Refresh
    if (response.status === 401 && !options._retry && !options.skipAuth) {
      if (isRefreshing) {
        // Queue this request while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          headers.set("Authorization", `Bearer ${newToken}`);
          return fetch(url, { ...mergedOptions, headers }).then((res) =>
            handleResponse<T>(res)
          );
        });
      }

      options._retry = true;
      isRefreshing = true;

      const newToken = await refreshAccessToken();
      isRefreshing = false;

      if (newToken) {
        processQueue(null, newToken);
        headers.set("Authorization", `Bearer ${newToken}`);
        const retryResponse = await fetch(url, {
          ...mergedOptions,
          headers,
        });
        return handleResponse<T>(retryResponse);
      } else {
        processQueue(new Error("Session expired"), null);
        redirectToLogin();
        throw new ApiError("Session expired. Please log in again.", 401);
      }
    }

    return handleResponse<T>(response);
  } catch (error: any) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error?.message || "Network error. Please try again.", 500);
  }
}

async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const contentType = response.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorMessage =
      data?.message ||
      (response.status === 403
        ? "Access forbidden. Host privileges required."
        : response.status === 401
        ? "Unauthorized request."
        : `Request failed with status ${response.status}`);

    throw new ApiError(errorMessage, response.status, data);
  }

  return data as ApiResponse<T>;
}

/**
 * Convenient REST methods
 */
export const http = {
  get: <T = any>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: "GET" }),
  post: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  put: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  patch: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    apiClient<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  delete: <T = any>(endpoint: string, options?: RequestOptions) =>
    apiClient<T>(endpoint, { ...options, method: "DELETE" }),
};
