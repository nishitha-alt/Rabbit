import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

// Attach token automatically
axiosInstance.interceptors.request.use(
  (config) => {
    // Read token from userToken key (set by authSlice)
    const token = localStorage.getItem("userToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ FIX: Only auto-logout on auth-specific routes.
// Previously this triggered on ANY 401 (e.g. guest cart requests),
// which silently wiped the admin user's localStorage and cleared Redux state,
// making user.role === null → Admin button disappeared.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    const isAuthRoute =
      url.includes("/api/users/profile") ||
      url.includes("/api/orders") ||
      url.includes("/api/admin");

    if (status === 401 && isAuthRoute) {
      localStorage.removeItem("userInfo");
      localStorage.removeItem("userToken");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;