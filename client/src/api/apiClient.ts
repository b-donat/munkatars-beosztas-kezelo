interface ApiErrorResponse {
  msg?: string;
}

export async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const hasBody = options.body !== undefined;

  const res = await fetch(url, {
    credentials: "include",
    ...options,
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
      // Nem JSON volt a válasz
    }
    throw new Error(msg);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}
