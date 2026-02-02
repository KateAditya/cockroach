import { QueryClient } from "@tanstack/react-query";

async function throwResponseError(response) {
  let message;

  try {
    const data = await response.json();
    message = data.message || response.statusText;
  } catch (e) {
    message = response.statusText;
  }

  const error = new Error(message);
  error.status = response.status;
  throw error;
}

async function fetchWrapper(...args) {
  const [url, options = {}] = args;
  const adminToken = localStorage.getItem("adminToken");
  const customerToken = localStorage.getItem("customerToken");

  const headers = { ...options.headers };

  // Decide which token to use based on the URL
  if (url.includes("/api/admin")) {
    if (adminToken) headers["Authorization"] = `Bearer ${adminToken}`;
  } else {
    // For all other routes, prefer customer token, fallback to admin token if needed
    if (customerToken) {
      headers["Authorization"] = `Bearer ${customerToken}`;
    } else if (adminToken) {
      headers["Authorization"] = `Bearer ${adminToken}`;
    }
  }

  options.headers = headers;

  try {
    const response = await fetch(url, options);

    if (response.status === 401 || response.status === 403) {
      // Clear tokens if they are invalid
      if (adminToken && url.includes("/admin")) {
        localStorage.removeItem("adminToken");
      } else if (customerToken) {
        localStorage.removeItem("customerToken");
      }
    }

    if (!response.ok) {
      await throwResponseError(response);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  } catch (error) {
    throw error;
  }
}

export async function apiRequest(method, url, data) {
  // Ensure URL starts with /api
  const apiUrl = url.startsWith('/api') ? url : `/api${url.startsWith('/') ? '' : '/'}${url}`;

  const headers = {
    ...(data && { "Content-Type": "application/json" }),
  };

  const options = {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  };

  return fetchWrapper(apiUrl, options);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const [url] = queryKey;
        // Ensure URL starts with /api
        const apiUrl = url.startsWith('/api') ? url : `/api${url.startsWith('/') ? '' : '/'}${url}`;
        return fetchWrapper(apiUrl);
      },
      refetchOnWindowFocus: false,
      retry: false,
      staleTime: Infinity,
    },
  },
});
