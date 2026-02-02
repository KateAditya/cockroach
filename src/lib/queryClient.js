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

  if (adminToken) {
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${adminToken}`,
    };
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    await throwResponseError(response);
  }

  return response.json();
}

export async function apiRequest(method, url, data) {
  const adminToken = localStorage.getItem("adminToken");

  const headers = {
    ...(data && { "Content-Type": "application/json" }),
    ...(adminToken && { Authorization: `Bearer ${adminToken}` }),
  };

  const options = {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  };

  return fetchWrapper(url, options);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const [url] = queryKey;
        return fetchWrapper(url);
      },
      refetchOnWindowFocus: false,
      retry: false,
      staleTime: Infinity,
    },
  },
});
