import type { ApiError, Contact, ContactForm, User } from "./types";

let csrfToken: string | null = null;

async function responseError(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status}).`;
  let fieldErrors: Record<string, string> | undefined;
  try {
    const body = (await response.json()) as {
      message?: string;
      fieldErrors?: Record<string, string>;
    };
    message = body.message ?? message;
    fieldErrors = body.fieldErrors;
  } catch {
    if (response.status === 401) {
      message = "Your session has expired. Please sign in again.";
    }
  }
  return Object.assign(new Error(message), { status: response.status, fieldErrors });
}

export async function refreshCsrfToken(): Promise<void> {
  const response = await fetch("/api/csrf", {
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    throw await responseError(response);
  }
  const body = (await response.json()) as { token: string };
  csrfToken = body.token;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (init.method && !["GET", "HEAD", "OPTIONS"].includes(init.method.toUpperCase())) {
    if (!csrfToken) {
      await refreshCsrfToken();
    }
    headers.set("X-CSRF-TOKEN", csrfToken ?? "");
  }
  const response = await fetch(path, {
    ...init,
    headers,
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw await responseError(response);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  currentUser: () => request<User>("/api/auth/me"),

  async login(email: string, password: string): Promise<void> {
    if (!csrfToken) {
      await refreshCsrfToken();
    }
    const body = new URLSearchParams({ email, password });
    await request<void>("/do_login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    await refreshCsrfToken();
  },

  async logout(): Promise<void> {
    await request<void>("/logout", { method: "POST" });
    csrfToken = null;
    await refreshCsrfToken();
  },

  register: (body: {
    name: string;
    email: string;
    password: string;
    about: string;
    agreement: boolean;
  }) => request<User>("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),

  contacts: (filters: URLSearchParams) =>
    request<Contact[]>(`/api/contacts?${filters.toString()}`),
  contact: (id: string) => request<Contact>(`/api/contacts/${id}`),
  createContact: (body: ContactForm) =>
    request<Contact>("/api/contacts", { method: "POST", body: JSON.stringify(body) }),
  updateContact: (id: string, body: ContactForm) =>
    request<Contact>(`/api/contacts/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteContact: (id: number) => request<void>(`/api/contacts/${id}`, { method: "DELETE" }),
  toggleFavorite: (id: number) =>
    request<Contact>(`/api/contacts/${id}/favorite`, { method: "POST" }),
  profile: () => request<User>("/api/user/profile"),
  updateProfile: (body: Pick<User, "name" | "about">) =>
    request<User>("/api/user/profile", { method: "PUT", body: JSON.stringify(body) }),
  changePassword: (body: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => request<void>("/api/user/password", { method: "POST", body: JSON.stringify(body) }),
};
