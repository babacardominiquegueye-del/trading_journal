const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function getToken() {
  return localStorage.getItem("token");
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  auth: {
    register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
    login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
    me: () => request("/auth/me"),
  },
  trades: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request(`/trades${q ? "?" + q : ""}`);
    },
    create: (body) => request("/trades", { method: "POST", body: JSON.stringify(body) }),
    update: (id, body) => request(`/trades/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id) => request(`/trades/${id}`, { method: "DELETE" }),
    stats: () => request("/trades/stats"),
  },
};
