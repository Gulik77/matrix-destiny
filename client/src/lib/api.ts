const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

const getHeaders = (token?: string) => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const api = {
  async register(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },
  async upload(token: string, file: File) {
    const form = new FormData();
    form.append("photo", file);
    const res = await fetch(`${API_BASE}/uploads`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    return res.json();
  },
  async analyze(
    token: string,
    payload: {
      imagePath?: string;
      type: string;
      aspects: string[];
      question?: string;
      numbers?: number[];
    }
  ) {
    const res = await fetch(`${API_BASE}/analysis`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  async history(token: string) {
    const res = await fetch(`${API_BASE}/history`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
  async adminOverview(token: string) {
    const res = await fetch(`${API_BASE}/admin/overview`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
  async adminUsers(token: string) {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
  async adminUpdatePlan(token: string, id: string, plan: string) {
    const res = await fetch(`${API_BASE}/admin/users/${id}/plan`, {
      method: "PATCH",
      headers: getHeaders(token),
      body: JSON.stringify({ plan }),
    });
    return res.json();
  },
  async adminResetUploads(token: string, id: string) {
    const res = await fetch(`${API_BASE}/admin/users/${id}/reset-uploads`, {
      method: "POST",
      headers: getHeaders(token),
    });
    return res.json();
  },
  async adminAnalyses(token: string) {
    const res = await fetch(`${API_BASE}/admin/analyses`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
  async adminSupport(token: string) {
    const res = await fetch(`${API_BASE}/admin/support`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
  async me(token: string) {
    const res = await fetch(`${API_BASE}/me`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
  async billingHistory(token: string) {
    const res = await fetch(`${API_BASE}/billing/history`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
  async support(token: string, payload: { subject: string; message: string }) {
    const res = await fetch(`${API_BASE}/support`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  async createSubscription(token: string) {
    const res = await fetch(`${API_BASE}/billing/paypal/create-subscription`, {
      method: "POST",
      headers: getHeaders(token),
    });
    return res.json();
  },
  async confirmSubscription(token: string, subscriptionId: string) {
    const res = await fetch(`${API_BASE}/billing/paypal/confirm`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify({ subscriptionId }),
    });
    return res.json();
  },
};
