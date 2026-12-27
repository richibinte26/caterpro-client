const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function api(path, { body, headers, ...options } = {}) {
  if (!API_URL) throw new ApiError("API URL is not configured", 0);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { ...(body && { "Content-Type": "application/json" }), ...headers },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Cannot reach the server", 0);
  }

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new ApiError(result?.message || "Request failed", response.status, result?.errors);
  }

  return result;
}