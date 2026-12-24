export interface ApiErrorDetail {
  field?: string;
  issue: string;
}

export interface ApiErrorResponse {
  error?: {
    code?: string;
    message?: string;
    details?: ApiErrorDetail[];
  };
  detail?: string;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: ApiErrorDetail[];
  retryAfter?: number;

  constructor(
    status: number,
    payload: { code: string; message: string; details?: ApiErrorDetail[] },
    retryAfter?: number,
  ) {
    super(payload.message);
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
    this.retryAfter = retryAfter;
  }
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const rawRetry = response.headers.get('Retry-After');
    const parsedRetry = rawRetry ? Number.parseInt(rawRetry, 10) : NaN;
    const retryAfter = Number.isFinite(parsedRetry) && parsedRetry > 0 ? parsedRetry : undefined;

    const body = (await response.json().catch(() => null)) as ApiErrorResponse | null;
    const errObj = body?.error;
    throw new ApiError(
      response.status,
      {
        code: errObj?.code ?? `HTTP_${response.status}`,
        message: errObj?.message ?? body?.detail ?? (response.statusText || 'Request failed'),
        details: errObj?.details,
      },
      retryAfter,
    );
  }

  return (await response.json()) as T;
}
