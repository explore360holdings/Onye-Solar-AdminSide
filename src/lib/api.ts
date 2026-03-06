const API_BASE_URL = import.meta.env.VITE_API_URL;

export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
}

export interface ApiError {
  message: string;
  status?: number;
}

// ----------------------
// Token Helpers
// ----------------------
export const getAuthToken = (): string | null => {
  return localStorage.getItem("authToken");
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem("authToken", token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem("authToken");
};

// ----------------------
// Core API Request
// ----------------------
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();

  // Base headers
  let headers: HeadersInit = {
  ...(options.headers || {}),
};


  // Add Content-Type if not FormData
  if (!(options.body instanceof FormData)) {
    headers = {
      ...headers,
      "Content-Type": "application/json",
    };
  }

  // Add Authorization last to avoid being overridden
  if (token) {
    headers = {
      ...headers,
      Authorization: `Bearer ${token}`,
    };
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);

    // ----------------------
    // Handle specific statuses
    // ----------------------
    if (response.status === 401) {
      removeAuthToken();
      window.location.href = "/";  
      throw new Error("Authentication required. Please log in.");
    }

    if (response.status === 429) {
      const retryAfter = response.headers.get("Retry-After");
      const waitTime = retryAfter ? parseInt(retryAfter) : 60;
      throw new Error(
        `Too many requests. Please wait ${waitTime} seconds before trying again.`
      );
    }

    if (response.status === 404) {
      throw new Error("API endpoint not found. Please check the URL.");
    }

    if (response.status === 500) {
      // Log actual error for debugging and try to extract message
      try {
        const serverError = await response.json();
        console.error("🚨 Backend 500 Error:", serverError);
        const errorMessage = serverError.message || "Server error. Please try again later.";
        throw new Error(errorMessage);
      } catch (parseError) {
        try {
          const errorText = await response.text();
          console.error("🚨 Backend 500 Error:", errorText);
          throw new Error("Server error. Please try again later.");
        } catch {
          console.error("🚨 Backend 500 Error: Unknown server error");
          throw new Error("Server error. Please try again later.");
        }
      }
    }

    // ----------------------
    // Generic error handling
    // ----------------------
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage =
          errorData.message || errorData.error || errorMessage;
      } catch {
        try {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        } catch {
          // ignore
        }
      }
      throw new Error(errorMessage);
    }

    // ----------------------
    // Success → return JSON
    // ----------------------
    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Network error");
  }
}

// ----------------------
// HTTP Method Shortcuts
// ----------------------
export const api = {
  get: <T>(endpoint: string) => apiRequest<T>(endpoint),

  post: <T>(endpoint: string, data: any) =>
    apiRequest<T>(endpoint, {
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  put: <T>(endpoint: string, data: any) =>
    apiRequest<T>(endpoint, {
      method: "PUT",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  delete: <T>(endpoint: string) =>
    apiRequest<T>(endpoint, {
      method: "DELETE",
    }),

  patch: <T>(endpoint: string, data: any) =>
    apiRequest<T>(endpoint, {
      method: "PATCH",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),
};
