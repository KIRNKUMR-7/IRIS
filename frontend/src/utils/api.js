import axios from "axios";

// Use the current hostname so it works both locally and remotely
const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL ||
  `http://${window.location.hostname}:8000`;

const API_BASE = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("iris_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("iris_token");
      localStorage.removeItem("iris_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
