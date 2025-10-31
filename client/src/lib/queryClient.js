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
  const response = await fetch(...args);

  if (!response.ok) {
    await throwResponseError(response);
  }

  return response.json();
}

export async function apiRequest(method, url, data) {
  const options = {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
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
