interface ApiErrorResponse {
  msg?: string;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);

    this.name = "ApiError";
    this.status = status;
  }
}

export async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const hasBody = options.body !== undefined;

  const res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    let msg = "A művelet sikertelen.";

    try {
      const err = (await res.json()) as ApiErrorResponse;

      if (err.msg) {
        msg = err.msg;
      }
    } catch {
      // A válasz nem JSON formátumú.
    }

    throw new ApiError(msg, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
