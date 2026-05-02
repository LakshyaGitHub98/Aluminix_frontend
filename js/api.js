// ============================================================
// ALUMINIX AI — API Configuration
// ============================================================

const API_BASE = 'http://localhost:8000/api'; // Update to your backend URL

const API = {
  base: API_BASE,
  endpoints: {
    login:    `${API_BASE}/auth/login`,
    signup:   `${API_BASE}/auth/signup`,
    predict:  `${API_BASE}/predict`,
    result:   `${API_BASE}/result`,
  }
};

// Helper: get auth token
function getToken() {
  return localStorage.getItem('token');
}

// Helper: set auth token
function setToken(token) {
  localStorage.setItem('token', token);
}

// Helper: remove auth token (logout)
function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Helper: save user info
function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

// Helper: get user info
function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {};
  } catch {
    return {};
  }
}

// Generic fetch wrapper with auth headers
async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  return response;
}