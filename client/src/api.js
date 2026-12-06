
const API_BASE_URL = "http://localhost:5000";

// Get saved login token
export function getToken() {
  return localStorage.getItem("token");
}

// Save login details
function saveLogin(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}

// Common API request function
async function apiRequest(path, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.headers || {})
  };

  if (!(options.body instanceof FormData) && options.body) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

// Backend health check
export async function testBackend() {
  return apiRequest("/api/health");
}

// Register
export async function registerUser(name, email, password) {
  const data = await apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password })
  });

  saveLogin(data);
  return data;
}

// Login
export async function loginUser(email, password) {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });

  saveLogin(data);
  return data;
}

// Logout
export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// Get current saved user
export function getCurrentUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

// Get all notes
export async function getNotes() {
  const data = await apiRequest("/api/notes");
  return data.notes;
}

// Upload a note
export async function uploadNote(title, subject, file) {
  const formData = new FormData();

  formData.append("title", title);
  formData.append("subject", subject);
  formData.append("file", file);

  return apiRequest("/api/notes/upload", {
    method: "POST",
    body: formData
  });
}

// Download a note
export async function downloadNote(noteId, fileName) {
  const response = await fetch(
    `${API_BASE_URL}/api/notes/${noteId}/download`,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Could not download note");
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();

  window.URL.revokeObjectURL(url);
}
