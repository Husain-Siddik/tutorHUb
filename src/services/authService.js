import api from "./api";
import { useAuthStore } from "../store/authStore";

/**
 * Login user with email and password
 */
export const login = async (email, password) => {
  const response = await api.post("/auth/login", { email, password });
  const { user, accessToken, refreshToken } = response.data?.data || {};

  if (accessToken && refreshToken) {
    useAuthStore.getState().setTokens(accessToken, refreshToken);
  }
  if (user) {
    useAuthStore.getState().setUser(user);
  }

  return { user, accessToken, refreshToken };
};

/**
 * Register new user (STUDENT or TUTOR)
 */
export const register = async ({ name, email, password, role }) => {
  const response = await api.post("/auth/register", {
    name,
    email,
    password,
    role,
  });
  const { user, accessToken, refreshToken } = response.data?.data || {};

  if (accessToken && refreshToken) {
    useAuthStore.getState().setTokens(accessToken, refreshToken);
  }
  if (user) {
    useAuthStore.getState().setUser(user);
  }

  return { user, accessToken, refreshToken };
};

/**
 * Logout current user and clear local session
 */
export const logout = async () => {
  const refreshToken = localStorage.getItem("refreshToken");

  try {
    if (refreshToken) {
      await api.post("/auth/logout", { refreshToken });
    }
  } catch (error) {
    console.error("Backend logout failed:", error);
  } finally {
    useAuthStore.getState().clearAuth();
  }
};

/**
 * Fetch current authenticated user profile
 */
export const getMe = async () => {
  const response = await api.get("/auth/me");
  const user = response.data?.data || null;

  if (user) {
    useAuthStore.getState().setUser(user);
  }

  return user;
};

export default {
  login,
  register,
  logout,
  getMe,
};
