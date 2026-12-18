import axios from "axios";

const normalizeApiBaseUrl = () => {
  const configured = (import.meta.env.VITE_API_URL || "").trim();
  const fallback = import.meta.env.DEV ? "http://localhost:5000/api" : "";
  const rawUrl = (configured || fallback).replace(/\/+$/, "");

  if (!rawUrl) {
    return "";
  }

  return rawUrl.endsWith("/api") ? rawUrl : `${rawUrl}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl();

const AUTH_PUBLIC_PATHS = new Set(["/", "/login", "/register"]);

let isRedirectingToLogin = false;

/**
 * Clears authentication keys while preserving theme and UI preferences.
 */
const clearAuthSession = () => {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
  } catch {
    // Ignore storage removal errors
  }
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach Bearer token to non-auth requests
apiClient.interceptors.request.use(
  (config) => {
    const requestUrl = config.url || "";
    const isAuthEndpoint =
      requestUrl.startsWith("/auth/login") ||
      requestUrl.startsWith("/auth/register");

    if (!isAuthEndpoint) {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // Ignore storage read errors
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Detect expired or invalid JWT 401 responses, clear session, and redirect safely
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || "";
    const isAuthEndpoint =
      requestUrl.startsWith("/auth/login") ||
      requestUrl.startsWith("/auth/register");

    if (status === 401 && !isAuthEndpoint) {
      clearAuthSession();

      if (typeof window !== "undefined") {
        const currentPath = window.location.pathname;
        if (!AUTH_PUBLIC_PATHS.has(currentPath) && !isRedirectingToLogin) {
          isRedirectingToLogin = true;
          window.location.replace("/login");
        }
      }
    }

    return Promise.reject(error);
  }
);

// Auth
export const registerUser = async (userData) => {
  const response = await apiClient.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  isRedirectingToLogin = false;
  const response = await apiClient.post("/auth/login", userData);
  return response.data;
};

// Profile
export const getProfile = async () => {
  const response = await apiClient.get("/profile");
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await apiClient.put("/profile", profileData);
  return response.data;
};

// Attendance
export const getAttendance = async () => {
  const response = await apiClient.get("/attendance");
  return response.data;
};

export const addAttendance = async (attendanceData) => {
  const response = await apiClient.post("/attendance", attendanceData);
  return response.data;
};

export const deleteAttendance = async (id) => {
  const response = await apiClient.delete(`/attendance/${id}`);
  return response.data;
};

// Tasks
export const getTasks = async () => {
  const response = await apiClient.get("/tasks");
  return response.data;
};

export const addTask = async (taskData) => {
  const response = await apiClient.post("/tasks", taskData);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await apiClient.delete(`/tasks/${id}`);
  return response.data;
};

export const updateTask = async (id, taskData) => {
  const response = await apiClient.put(`/tasks/${id}`, taskData);
  return response.data;
};

// Progress
export const getProgress = async () => {
  const response = await apiClient.get("/progress");
  return response.data;
};

export const getInternProgress = async (userId) => {
  const response = await apiClient.get(`/progress/${userId}`);
  return response.data;
};

// Reports
export const getReports = async () => {
  const response = await apiClient.get("/reports");
  return response.data;
};

export const addReport = async (reportData) => {
  const response = await apiClient.post("/reports", reportData);
  return response.data;
};

export const updateReport = async (id, reportData) => {
  const response = await apiClient.put(`/reports/${id}`, reportData);
  return response.data;
};

export const deleteReport = async (id) => {
  const response = await apiClient.delete(`/reports/${id}`);
  return response.data;
};

// Dashboard
export const getDashboardStats = async () => {
  const response = await apiClient.get("/dashboard");
  return response.data;
};

// Users
export const getInterns = async () => {
  const response = await apiClient.get("/users/interns");
  return response.data;
};

// Feedback
export const getFeedbacks = async () => {
  const response = await apiClient.get("/feedback");
  return response.data;
};

export const addFeedback = async (feedbackData) => {
  const response = await apiClient.post("/feedback", feedbackData);
  return response.data;
};

export const updateFeedback = async (id, feedbackData) => {
  const response = await apiClient.put(`/feedback/${id}`, feedbackData);
  return response.data;
};

export const deleteFeedback = async (id) => {
  const response = await apiClient.delete(`/feedback/${id}`);
  return response.data;
};

// Workforce Analytics (Mentor Only)
export const getWorkforceAnalytics = async (filters = {}) => {
  const params = {};
  if (filters.internId) params.internId = filters.internId;
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;

  const response = await apiClient.get("/analytics/workforce", { params });
  return response.data;
};

// Employee Attrition Intelligence (Mentor Only)
export const uploadAttritionDataset = async (file, onProgress) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post("/attrition/upload", formData, {
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percent);
      }
    },
  });

  return response.data;
};

export const getAttritionDatasets = async () => {
  const response = await apiClient.get("/attrition/datasets");
  return response.data;
};

export const getAttritionDatasetAnalytics = async (datasetId) => {
  const response = await apiClient.get(`/attrition/datasets/${datasetId}`);
  return response.data;
};

export const deleteAttritionDataset = async (datasetId) => {
  const response = await apiClient.delete(`/attrition/datasets/${datasetId}`);
  return response.data;
};
